import { performance } from "node:perf_hooks";
import type { FieldPacket, PoolConnection } from "mysql2/promise";
import {
  executeType,
  parseArguments,
  parseExecute,
  parseTransaction,
  type Params,
} from "./args";
import { queryTimeout } from "./config";
import { isTimeoutError, killQuery, noteFailure } from "./health";
import { logQuery } from "./log";
import { getPool } from "./pool";
import { fixBlobs, shapeResult, type QueryType } from "./result";
import { typeCastExecute } from "./typeCast";

/**
 * The query core every entry point uses. Each call throws on failure; the callers decide how failures surface
 * (our TS API rethrows, the oxmysql-compatible exports follow oxmysql's callback rules).
 */

const resourceName = GetCurrentResourceName();

/** Wakes this resource right away so the promise continuation of a finished query runs without waiting a tick. */
const wake = (): void => ScheduleResourceTick(resourceName);

/** Schema changes may run for minutes on a big table: they never get the answer timeout. */
const SCHEMA_CHANGE = /^\s*(CREATE|ALTER|DROP|TRUNCATE|RENAME|OPTIMIZE)\b/i;

/** The answer timeout for one statement (undefined = none). */
function timeoutFor(sql: string): number | undefined {
  const ms = queryTimeout();
  return ms > 0 && !SCHEMA_CHANGE.test(sql) ? ms : undefined;
}

/** Lets the health watch see every failure (a lost connection starts the probe), then rethrows it. */
async function watched<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    noteFailure(error);
    throw error;
  }
}

/**
 * Drops a connection whose statement timed out: mysql2's timeout only rejects, so the statement is stopped on the
 * server (`KILL QUERY`) and the connection destroyed, never handed back to the pool still busy.
 */
function dropTimedOut(conn: PoolConnection): void {
  void killQuery(conn.threadId);
  conn.destroy();
}

/** `work` on a pool connection of its own, released after it, dropped when it timed out. */
async function onOwnConnection<T>(
  work: (conn: PoolConnection) => Promise<T>,
): Promise<T> {
  const own = await (await getPool()).getConnection();
  try {
    const result = await work(own);
    own.release();
    return result;
  } catch (error) {
    if (isTimeoutError(error)) dropTimedOut(own);
    else own.release();
    throw error;
  }
}

async function textQuery(
  conn: PoolConnection | null,
  sql: string,
  values: unknown[],
): Promise<unknown> {
  wake();
  return watched(async () => {
    const timeout = timeoutFor(sql);
    if (conn || timeout === undefined) {
      const target = conn ?? (await getPool());
      const [result, fields] = await target.query({ sql, values, timeout });
      fixBlobs(result, fields as FieldPacket[] | undefined);
      return result;
    }
    return onOwnConnection(async (own) => {
      const [result, fields] = await own.query({ sql, values, timeout });
      fixBlobs(result, fields as FieldPacket[] | undefined);
      return result;
    });
  });
}

export async function runQuery(
  resource: string,
  type: QueryType,
  query: unknown,
  params: Params,
): Promise<unknown> {
  const [sql, values] = parseArguments(query, params);
  const started = performance.now();
  const result = await textQuery(null, sql, values);
  logQuery(resource, sql, performance.now() - started, values, result);
  return shapeResult(type, result);
}

/**
 * Prepared statements (binary protocol). Several value lists run the statement once each. `unpack` shapes each
 * result like `prepare` does: INSERT → id, UPDATE/DELETE → affected rows, SELECT → first row (or its only value).
 */
export async function runExecute(
  resource: string,
  query: unknown,
  params: unknown,
  unpack: boolean,
): Promise<unknown> {
  if (typeof query !== "string")
    throw new Error(
      `Expected query to be a string but received ${typeof query} instead.`,
    );
  const type = executeType(query);
  const batches = parseExecute(query, params);
  const pool = await getPool();
  const timeout = timeoutFor(query);
  const results: unknown[] = [];

  for (const values of batches.length ? batches : [[]]) {
    wake();
    const started = performance.now();
    const options = { sql: query, values, typeCast: typeCastExecute, timeout };
    // A timed statement runs on a connection of its own, like text queries (`onOwnConnection`).
    const [result, fields] = await watched(() =>
      timeout === undefined
        ? pool.execute(options)
        : onOwnConnection((own) => own.execute(options)),
    );
    fixBlobs(result, fields as FieldPacket[] | undefined);
    logQuery(resource, query, performance.now() - started, values, result);
    if (!unpack) results.push(result);
    else if (type) results.push(shapeResult(type, result));
    else {
      const row: unknown = Array.isArray(result) ? result[0] : null;
      const keys = row && typeof row === "object" ? Object.keys(row) : [];
      results.push(
        keys.length === 1
          ? (row as Record<string, unknown>)[keys[0] as string]
          : (row ?? null),
      );
    }
  }
  return results.length === 1 ? results[0] : results;
}

/** Every step on one connection; commits when all succeed, rolls back and throws otherwise. */
export async function runTransaction(
  resource: string,
  queries: unknown,
  params: Params,
): Promise<true> {
  const steps = parseTransaction(queries, params);
  const conn = await watched(async () => (await getPool()).getConnection());
  let dropped = false;
  // mysql2's beginTransaction / commit send no timeout: on a black-holed socket they would wait for TCP to give up.
  const timeout = queryTimeout() > 0 ? queryTimeout() : undefined;
  try {
    await watched(() => conn.query({ sql: "START TRANSACTION", timeout }));
    for (const step of steps) {
      const started = performance.now();
      const result = await textQuery(conn, step.sql, step.values);
      logQuery(
        resource,
        step.sql,
        performance.now() - started,
        step.values,
        result,
      );
    }
    // A COMMIT that fails on a dead connection counts as one (callers retry through `health`). Whether a COMMIT whose
    // answer timed out went in is the caller's question (money batches carry a marker row).
    await watched(() => conn.query({ sql: "COMMIT", timeout }));
    return true;
  } catch (error) {
    // A timed-out step or COMMIT: the statement is stopped and the connection dropped, which rolls back what did
    // not commit.
    if (isTimeoutError(error)) {
      dropped = true;
      dropTimedOut(conn);
      throw error;
    }
    // A rollback on a black-holed connection could wait for TCP keepalive (hours): after 5 s the connection is
    // dropped instead, which rolls the transaction back on the server.
    const rolledBack = await Promise.race([
      conn.rollback().then(
        () => true,
        () => false,
      ),
      new Promise<false>((resolve) => setTimeout(() => resolve(false), 5000)),
    ]);
    if (!rolledBack) {
      dropped = true;
      conn.destroy();
    }
    throw error;
  } finally {
    if (!dropped) conn.release();
  }
}

export type TransactionQuery = (
  sql: string,
  params?: Params,
) => Promise<unknown>;

/**
 * An interactive transaction: `work` runs queries on one connection and returns false to roll back. Times out
 * after 30 s (queries after that throw). Resolves true when committed.
 */
export async function runStartTransaction(
  work: (query: TransactionQuery) => Promise<boolean | void>,
): Promise<boolean> {
  const conn = await watched(async () => (await getPool()).getConnection());
  let closed = false;
  const timer = setTimeout(() => (closed = true), 30_000);
  const timeout = queryTimeout() > 0 ? queryTimeout() : undefined;
  let dropped = false;
  try {
    await watched(() => conn.query({ sql: "START TRANSACTION", timeout }));
    const commit = await work(async (query, params) => {
      if (closed)
        throw new Error("Transaction has timed out after 30 seconds.");
      const [sql, values] = parseArguments(query, params);
      return textQuery(conn, sql, values);
    });
    if (closed) throw new Error("Transaction has timed out after 30 seconds.");
    if (commit === false) {
      await conn.rollback();
      return false;
    }
    await watched(() => conn.query({ sql: "COMMIT", timeout }));
    return true;
  } catch (error) {
    if (isTimeoutError(error)) {
      dropped = true;
      dropTimedOut(conn);
      throw error;
    }
    await conn.rollback().catch(() => undefined);
    throw error;
  } finally {
    clearTimeout(timer);
    closed = true;
    if (!dropped) conn.release();
  }
}
