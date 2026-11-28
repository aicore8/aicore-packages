/** Server-only helpers. Import from "@aicore8/lib/server". */

import { mysql } from "@aicore8/mysql";
import type { AiPlayerData } from "@aicore8/shared";
import {
  PLAYER_DATA_EVENT,
  PLAYER_DATA_PATCH_EVENT,
  type PlayerDataKey,
} from "../fivem/playerData";

/** The player who sent the net event being handled. Read it before the first `await`: FiveM resets it. */
export function eventSource(): number {
  return Number(globalThis.source);
}

/** Whether the player is still connected. */
export function isOnline(source: number): boolean {
  return Boolean(GetPlayerName(String(source)));
}

/**
 * Runs database writes one after another (memory is the truth, the table follows in order). A write that fails
 * because the database stopped answering (lost or refused connection, answer timeout) is kept: the queue waits until
 * the database answers again and runs it once more, so an outage delays writes instead of losing them. Any other
 * failure (bad SQL, a duplicate key) is logged with `label` and does not stop the writes after it. `idle()` resolves
 * when all queued writes are done.
 */
export class WriteQueue {
  private tail: Promise<void> = Promise.resolve();

  constructor(
    private readonly onError: (label: string, error: unknown) => void,
  ) {}

  push(label: string, task: () => Promise<unknown>): void {
    this.tail = this.tail.then(() => this.run(label, task));
  }

  private async run(label: string, task: () => Promise<unknown>): Promise<void> {
    // Answer timeouts while the database still answers (the probe passed): the statement itself is too slow, so
    // after a few it is reported instead of looping forever.
    let slow = 0;
    for (;;) {
      try {
        await task();
        return;
      } catch (error) {
        if (!mysql.health.isConnectionError(error))
          return this.onError(label, error);
        // Never a tight loop: a second apart even when the probe already answered.
        await Promise.all([
          mysql.health.whenUp(),
          new Promise((resolve) => setTimeout(resolve, 1000)),
        ]);
        // Counted once the probe is done: a timeout while the database answers again is the statement's own.
        if (
          mysql.health.isTimeoutError(error) &&
          mysql.health.isUp() &&
          ++slow >= 3
        )
          return this.onError(label, error);
      }
    }
  }

  idle(): Promise<void> {
    return this.tail;
  }
}

/** Pushes one value of `AiPlayerData` to its owner's client (`onPlayerData` there). Only ai-core calls this. */
export function sendPlayerData<K extends PlayerDataKey>(
  source: number,
  key: K,
  value: AiPlayerData[K],
): void {
  emitNet(PLAYER_DATA_EVENT, source, key, value);
}

/** Pushes only the changed entries of a map value (money); the client merges them into what it has. */
export function patchPlayerData<K extends PlayerDataKey>(
  source: number,
  key: K,
  patch: Partial<AiPlayerData[K]>,
): void {
  emitNet(PLAYER_DATA_PATCH_EVENT, source, key, patch);
}

export { RateLimit, SourceLock } from "./rateLimit";
export { DataFile } from "./dataFile";
export { AdminPanel } from "./admin/panel";
export { aiLog, aiLogChannels } from "./log";
export { notify } from "./notify";
export { inventory } from "./inventory";
export { online, type JobStateChange } from "./online/online";
export { vehicleKeys } from "./vehicleKeys";
export { vehicleType } from "./vehicle/vehicleType";
export { spawnVehicle, type SpawnVehicleOptions } from "./vehicle/spawn";
export { randomPlate } from "./vehicle/plate";
export {
  nearestVehicleAt,
  nearestVehicleTo,
  vehicleNearPlayer,
} from "./vehicle/nearby";
export { entityFromNet, pedFromNet, vehicleFromNet } from "./netEntity";
export {
  nearestPlayerTo,
  playersNear,
  playersNearCoords,
  playersNearEntity,
} from "./proximity";
export { coordsOf, entityCoords, isNear, vehicleOf } from "./position";
export { AreaStream } from "./areaStream/areaStream";
export type { AreaItem } from "./areaStream/grid";
export type { AreaStreamOptions } from "./areaStream/options";
export {
  Cooldowns,
  KeyedCooldowns,
  onCharacter,
  PlayerMap,
  type CharacterHandlers,
} from "./players";
export { PendingActions } from "./pending";
export { KeyWatchers } from "./watchers";
export { progressFor, type ProgressForOptions } from "./progressFor";
export { definitions } from "./definitions";
export {
  minigameFor,
  type MinigameForOptions,
  type MinigameOutcome,
} from "./minigameFor";
export {
  addCommand,
  type CommandArgs,
  type CommandHandler,
  type CommandOptions,
} from "./command/addCommand";
export { onClientCallback, triggerClientCallback } from "./callback";
export { onClientEvent } from "./netEvent";
export {
  ClientGate,
  hasCharacter,
  isAdmin,
  near,
  type ClientInputOptions,
  type Guard,
  type ParsedInputOptions,
} from "./gate";
export { hands, handsFree } from "./hands";
export { createDatabaseTables } from "./database";
export {
  callExport,
  isResourceStarted,
  optionalExport,
  provideExport,
  registerExport,
  resourceExport,
} from "../fivem/exports";
export { createLocale, loadLocaleTexts, LOCALE_CONVAR } from "../fivem/locale";
export {
  ByResource,
  caller,
  onStop,
  plateOf,
  Reasons,
} from "../fivem/byResource";
export { every, type EveryOptions, type Job } from "../fivem/scheduler/every";
export { EntityState, GlobalGroup, GlobalKey, PlayerState } from "./state";
export {
  stateBoolean,
  stateNumber,
  stateString,
  type StateParse,
} from "../fivem/state/mirror";
export { world } from "./world";
export { prison } from "./prison";
export { phone } from "./phone";
export { dispatch } from "./dispatch";
export { money } from "./money";
export { jobs } from "./jobs";
export {
  onWeaponDamage,
  type DamageVictimKind,
  type WeaponDamage,
  type WeaponDamageFilter,
} from "./weaponDamage";
export {
  buckets,
  type BucketChangeHandler,
  type BucketEntityKind,
  type BucketList,
  type EntityBucketFilter,
  type PlayerBucketFilter,
} from "./buckets";
export { medical } from "./medical";
export { billing } from "./billing";
export { banking } from "./banking";
export { mdt } from "./mdt";
export { warrants } from "./warrants";
export { ems } from "./ems";
export { appearance } from "./appearance";
export { needs, stress } from "./stress";
export { fuel } from "./fuel";
export { doors } from "./doors";
export { garages } from "./garages";
export { characters } from "./characters";
export { illegal } from "./illegal";
export { bans } from "./bans";
export { isPrimeTime } from "./primeTime";
export { enhanced } from "./enhanced/enhanced";
export {
  createColshape,
  deleteColshape,
  hasColshapes,
  onColshape,
} from "../fivem/colshape";
export { vehicleCondition, type VehicleCondition } from "./vehicle/condition";
