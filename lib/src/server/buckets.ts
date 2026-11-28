import { CORE } from "@aicore8/shared";
import { resourceExport } from "../fivem/exports";
import { createLogger } from "../shared";
import { PlayerMap } from "./players";

const core = resourceExport(CORE.resource);
const log = createLogger(GetCurrentResourceName());

/** One routing bucket or several. */
export type BucketList = number | readonly number[];

export interface PlayerBucketFilter {
  /** Only this player; the subscription ends by itself when they drop. */
  source?: number;
  /** Only moves into one of these buckets. */
  to?: BucketList;
  /** Only moves out of one of these buckets. */
  from?: BucketList;
}

export type BucketEntityKind = "ped" | "vehicle" | "object";

export interface EntityBucketFilter {
  /** Only this entity (unsubscribe when done with it: nothing ends it by itself). */
  entity?: number;
  /** Only moves into one of these buckets. */
  to?: BucketList;
  /** Only moves out of one of these buckets. */
  from?: BucketList;
  /** Only this kind of entity. */
  type?: BucketEntityKind;
  /** false: leave out players' own peds (a player's own change is `onPlayerChange`). Default: included. */
  playerPeds?: boolean;
}

/** (player source or entity handle, new bucket, old bucket) */
export type BucketChangeHandler = (
  id: number,
  bucket: number,
  oldBucket: number,
) => void;

interface Subscription {
  handler: BucketChangeHandler;
  to: ReadonlySet<number> | null;
  from: ReadonlySet<number> | null;
  /** `GetEntityType` value, 0 = any. */
  type: number;
  playerPeds: boolean;
}

const ENTITY_TYPE: Record<BucketEntityKind, number> = {
  ped: 1,
  vehicle: 2,
  object: 3,
};

const toSet = (list: BucketList | undefined): ReadonlySet<number> | null =>
  list === undefined ? null : new Set(typeof list === "number" ? [list] : list);

/** Subscriptions of one event: every id, or keyed by one id. */
class Subscribers {
  readonly any = new Set<Subscription>();
  keyed: Map<number, Set<Subscription>> | null = null;

  constructor(private readonly perPlayer: boolean) {}

  add(key: number | undefined, sub: Subscription): () => void {
    if (key === undefined) {
      this.any.add(sub);
      return () => void this.any.delete(sub);
    }
    // Created on the first keyed subscription: a PlayerMap registers the resource's drop listener.
    this.keyed ??= this.perPlayer ? new PlayerMap() : new Map();
    const keyed = this.keyed;
    let set = keyed.get(key);
    if (!set) keyed.set(key, (set = new Set()));
    set.add(sub);
    return () => {
      const current = keyed.get(key);
      if (!current?.delete(sub)) return;
      if (current.size === 0) keyed.delete(key);
    };
  }

  /** A copy: a handler may unsubscribe (itself or another) while the event runs. */
  of(id: number): Subscription[] {
    const keyed = this.keyed?.get(id);
    if (this.any.size === 0) return keyed ? [...keyed] : [];
    return keyed ? [...this.any, ...keyed] : [...this.any];
  }
}

const players = new Subscribers(true);
const entities = new Subscribers(false);
let playerListening = false;
let entityListening = false;

function run(sub: Subscription, id: number, bucket: number, old: number): void {
  try {
    sub.handler(id, bucket, old);
  } catch (error) {
    log.error("bucket change handler failed", error);
  }
}

const passes = (sub: Subscription, bucket: number, old: number): boolean =>
  (!sub.to || sub.to.has(bucket)) && (!sub.from || sub.from.has(old));

function playerChanged(player: unknown, bucket: unknown, old: unknown): void {
  const source = Number(player);
  if (!Number.isFinite(source) || typeof bucket !== "number") return;
  const oldBucket = typeof old === "number" ? old : 0;
  for (const sub of players.of(source))
    if (passes(sub, bucket, oldBucket)) run(sub, source, bucket, oldBucket);
}

function entityChanged(entity: unknown, bucket: unknown, old: unknown): void {
  const id = Number(entity);
  if (!Number.isFinite(id) || typeof bucket !== "number") return;
  const oldBucket = typeof old === "number" ? old : 0;
  let type = -1;
  let playerPed: boolean | null = null;
  for (const sub of entities.of(id)) {
    if (!passes(sub, bucket, oldBucket)) continue;
    if (sub.type !== 0 || !sub.playerPeds) {
      if (type === -1) type = DoesEntityExist(id) ? GetEntityType(id) : 0;
      if (sub.type !== 0 && type !== sub.type) continue;
      if (!sub.playerPeds && type === 1) {
        playerPed ??= IsPedAPlayer(id);
        if (playerPed) continue;
      }
    }
    run(sub, id, bucket, oldBucket);
  }
}

/** Routing buckets from ai-core's allocator: no two scripts ever share one; never `base + n` per script. */
export const buckets = {
  /** A free bucket for this resource (no population, strict lockdown); `tag` names it in logs ("property:12"). */
  acquire: (tag: string): number => core.AcquireBucket(tag),
  /** Gives a bucket back once its players are out; every bucket of a stopped resource goes back by itself. */
  release: (id: number): boolean => core.ReleaseBucket(id),

  /**
   * A player moved to another routing bucket (the engine's `onPlayerBucketChange`, any script's
   * `SetPlayerRoutingBucket`): `handler(source, bucket, oldBucket)`, filtered by player and buckets. Returns the
   * unsubscribe. One engine listener per resource, added with the first subscription; never listen to the raw event.
   */
  onPlayerChange(
    handler: BucketChangeHandler,
    filter: PlayerBucketFilter = {},
  ): () => void {
    if (!playerListening) {
      playerListening = true;
      on("onPlayerBucketChange", playerChanged);
    }
    return players.add(filter.source, {
      handler,
      to: toSet(filter.to),
      from: toSet(filter.from),
      type: 0,
      playerPeds: true,
    });
  },

  /**
   * An entity moved to another routing bucket (the engine's `onEntityBucketChange`): `handler(entity, bucket,
   * oldBucket)`, filtered by entity, buckets, kind and player peds. Returns the unsubscribe. One engine listener per
   * resource, added with the first subscription (a resource that only watches players never gets entity changes).
   */
  onEntityChange(
    handler: BucketChangeHandler,
    filter: EntityBucketFilter = {},
  ): () => void {
    if (!entityListening) {
      entityListening = true;
      on("onEntityBucketChange", entityChanged);
    }
    return entities.add(filter.entity, {
      handler,
      to: toSet(filter.to),
      from: toSet(filter.from),
      type: filter.type ? ENTITY_TYPE[filter.type] : 0,
      playerPeds: filter.playerPeds ?? true,
    });
  },
};
