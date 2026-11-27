import { createConnection, type ConnectionOptions } from "mysql2/promise";
import { poolOptions } from "./config";
import { isReady } from "./pool";

/**
 * Whether the database answers. A query that fails with a connection-class error (the server went away, refused the
 * connection, or never answered within the query timeout) starts a probe: `SELECT 1` once right away, then every
 * 2 s while it fails. One failed probe marks the database down; the first probe that answers marks it up again and
 * wakes everything waiting in `whenUp()`. Deterministic errors (bad SQL, a duplicate key) never change the state.
 * Ideas from WHIP's `db_health.lua` / `db_guard.lua` (LGPL-3.0) and kora_sql's retry classes (GPL-3.0).
 */

const resource = GetCurrentResourceName();

/** mysql2 / Node error codes that mean "no answer from the server", not "the statement is wrong". */
const CONNECTION_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "EPIPE",
  "ENOTFOUND",
  "EHOSTUNREACH",
  "PROTOCOL_CONNECTION_LOST",
  "PROTOCOL_SEQUENCE_TIMEOUT",
  "ER_SERVER_SHUTDOWN",
  "ER_CON_COUNT_ERROR",
  "ER_TOO_MANY_USER_CONNECTIONS",
  "ER_SERVER_GONE_ERROR",
  "CR_SERVER_GONE_ERROR",
  "CR_SERVER_LOST",
  "CR_CONNECTION_ERROR",
]);

/** Whether an error (or any error in its `cause` chain) is the answer timeout (the statement may still run). */
export function isTimeoutError(error: unknown): boolean {
  for (let e = error, depth = 0; e && depth < 5; depth++) {
    if (typeof e !== "object") return false;
    const { code, cause } = e as { code?: unknown; cause?: unknown };
    if (code === "PROTOCOL_SEQUENCE_TIMEOUT") return true;
    e = cause;
  }
  return false;
}

/** Whether an error (or any error in its `cause` chain) is a lost / refused / timed-out connection. */
export function isConnectionError(error: unknown): boolean {
  for (let e = error, depth = 0; e && depth < 5; depth++) {
    if (typeof e !== "object") return false;
    const { code, fatal, cause } = e as {
      code?: unknown;
      fatal?: unknown;
      cause?: unknown;
    };
    if (typeof code === "string" && CONNECTION_CODES.has(code)) return true;
    if (fatal === true) return true;
    e = cause;
  }
  return false;
}

type State = "up" | "checking" | "down";
let state: State = "up";
/** Date.now() of the last connection-class failure (0 = none yet). */
let lastLostAt = 0;
let wakeUp: (() => void) | null = null;
let upPromise: Promise<void> = Promise.resolve();
const listeners = new Set<(up: boolean) => void>();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function setState(next: State): void {
  if (next === state) return;
  const wasUp = state === "up";
  state = next;
  if (next === "up") {
    wakeUp?.();
    wakeUp = null;
    upPromise = Promise.resolve();
  } else if (wasUp) {
    upPromise = new Promise((r) => (wakeUp = r));
  }
  const up = next === "up";
  if (next !== "checking")
    for (const fn of listeners)
      try {
        fn(up);
      } catch (error) {
        console.error(error);
      }
}

/**
 * `SELECT 1` on a connection of its own, outside the pool: a pool full of statements that timed out (they keep
 * running on the server) cannot hold the probe up.
 */
let sideOptions: ConnectionOptions | null = null;
/** Options for a connection outside the pool (the probe, KILL QUERY), read once. */
function side(): ConnectionOptions {
  if (!sideOptions) {
    const {
      connectionLimit: _limit,
      maxIdle: _maxIdle,
      idleTimeout: _idle,
      ...options
    } = poolOptions(1);
    sideOptions = { ...options, connectTimeout: 5000 };
  }
  return sideOptions;
}

/**
 * Stops a statement that timed out on the server (`KILL QUERY` from a side connection): dropping its connection alone
 * leaves it running, and the pool's replacement would let server threads grow past the pool size.
 */
export async function killQuery(threadId: number): Promise<void> {
  try {
    const conn = await createConnection(side());
    try {
      await conn.query({
        sql: "KILL QUERY ?",
        values: [threadId],
        timeout: 5000,
      });
    } finally {
      conn.destroy();
    }
  } catch {
    // Already finished, or the database is down (the probe reports that).
  }
}

async function probe(): Promise<boolean> {
  try {
    const conn = await createConnection(side());
    try {
      await conn.query({ sql: "SELECT 1", timeout: 5000 });
      return true;
    } finally {
      conn.destroy();
    }
  } catch {
    return false;
  }
}

async function watch(): Promise<void> {
  if (await probe()) return setState("up");
  setState("down");
  console.log(
    `^1${resource}: the database stopped answering; writes are kept and retried when it is back^0`,
  );
  const since = Date.now();
  while (!(await probe())) await wait(2000);
  setState("up");
  console.log(
    `^2${resource}: the database answers again (down ${Math.round((Date.now() - since) / 1000)} s)^0`,
  );
}

/** Called by the engine for every failed query; a connection-class error starts the probe (once at a time). */
export function noteFailure(error: unknown): void {
  if (!isConnectionError(error)) return;
  lastLostAt = Date.now();
  if (state !== "up" || !isReady()) return;
  setState("checking");
  void watch();
}

export const health = {
  /** True unless a failed query left the database unanswered (checking or down). */
  isUp: (): boolean => state === "up",
  /**
   * Whether a query failed for a lost connection at or after `since` (Date.now()): lets a caller whose API answers
   * false instead of throwing (`transaction`) tell an outage from a bad statement, even when the probe answered.
   */
  lostSince: (since: number): boolean => lastLostAt >= since,
  /** Resolves at once while up, else when the next probe answers. */
  whenUp: (): Promise<void> => upPromise,
  /** Called with false when the database goes down and true when it is back. Returns an unsubscribe. */
  onChange(fn: (up: boolean) => void): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  isConnectionError,
  isTimeoutError,
};
