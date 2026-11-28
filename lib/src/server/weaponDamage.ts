import { createLogger } from "../shared";
import { PlayerMap } from "./players";

const log = createLogger(GetCurrentResourceName());

/** What the victim of a hit is. */
export type DamageVictimKind = "player" | "npc" | "vehicle" | "object";

/** One hit as the engine's `weaponDamageEvent` tells it, read once for every subscriber. */
export interface WeaponDamage {
  /** The player who fired. */
  readonly attacker: number;
  /** The entity hit (0 when it is gone or not networked any more). */
  readonly victim: number;
  /** Network id of the entity hit. */
  readonly victimNetId: number;
  /** The player whose own ped was hit, else null. */
  readonly victimPlayer: number | null;
  readonly victimKind: DamageVictimKind | null;
  /** Weapon hash (signed, as `GetHashKey`). */
  readonly weapon: number;
  /** The damage the client sent, or null when the game takes it from the weapon's metadata. */
  readonly damage: number | null;
  /** The attacker's client marks the hit instantly lethal (such as a critical headshot); sent for damage type 3 only, else false. */
  readonly willKill: boolean;
  readonly silenced: boolean;
  /** The part hit (an index); sent for damage types 2-3 only, else 0. */
  readonly component: number;
  /** Network ids of every entity the hit is for: the one the client named first, then the rest (target players' peds when it named none). */
  readonly victimNetIds: number[];
  /** A subscriber of this resource cancelled it (other resources' cancels are not seen). */
  readonly cancelled: boolean;
  /**
   * Stops the victim's owner applying the damage (the engine cancels the event); any subscriber may call it, only
   * while its handler runs (not after an await). The shooter's own screen may still show the hit.
   */
  cancel(): void;
}

/** Victim filters match when any entity the hit is for fits (`victimNetIds`); `victim` and `victimPlayer` on the hit are the first. */
export interface WeaponDamageFilter {
  /** Only hits fired by this player; the subscription ends by itself when they drop. */
  attacker?: number;
  /** Only hits on this player's own ped; the subscription ends by itself when they drop. */
  victimPlayer?: number;
  /** Only hits on these kinds of victim. */
  victim?: DamageVictimKind | readonly DamageVictimKind[];
  /** Only these weapons (names like "WEAPON_PISTOL" or hashes). */
  weapon?: string | number | readonly (string | number)[];
  /** true: only hits the attacker's client marks instantly lethal (`willKill`); false: only the others. */
  lethal?: boolean;
}

/** The engine's event data (docs.fivem.net server events, `weaponDamageEvent`); only the fields read here. */
interface RawDamage {
  hitGlobalId?: number;
  hitGlobalIds?: number[];
  weaponType?: number;
  overrideDefaultDamage?: boolean;
  weaponDamage?: number;
  willKill?: boolean;
  silenced?: boolean;
  hitComponent?: number;
}

interface Subscription {
  handler: (hit: WeaponDamage) => void;
  victimPlayer: number | undefined;
  kinds: ReadonlySet<DamageVictimKind> | null;
  weapons: ReadonlySet<number> | null;
  lethal: boolean | undefined;
  errors: number;
}

/** Subscriptions without a player filter. */
const any = new Set<Subscription>();
/** By `attacker` (a `victimPlayer` filter on them is checked after the victim is known). */
let byAttacker: PlayerMap<Set<Subscription>> | null = null;
/** By `victimPlayer`, without `attacker`. */
let byVictim: PlayerMap<Set<Subscription>> | null = null;
let total = 0;
let listening = false;
let lateCancelWarned = false;
/** Reused per hit (the engine never runs this event inside itself); a copy, so a handler may unsubscribe. */
const due: Subscription[] = [];

const KIND_OF_TYPE: Record<number, DamageVictimKind> = {
  2: "vehicle",
  3: "object",
};

const weaponHash = (w: string | number): number =>
  typeof w === "number" ? w | 0 : GetHashKey(w) | 0;

/** The player whose own ped this is: a player always owns their ped, so only the owner is checked. */
function playerOfPed(ped: number): number | null {
  const owner = NetworkGetEntityOwner(ped);
  return owner > 0 && GetPlayerPed(String(owner)) === ped ? owner : null;
}

class Hit implements WeaponDamage {
  cancelled = false;
  done = false;

  constructor(
    readonly attacker: number,
    readonly victim: number,
    readonly victimNetId: number,
    readonly victimPlayer: number | null,
    readonly victimKind: DamageVictimKind | null,
    readonly weapon: number,
    readonly damage: number | null,
    readonly willKill: boolean,
    readonly silenced: boolean,
    readonly component: number,
    readonly victimNetIds: number[],
  ) {}

  cancel(): void {
    if (this.done) {
      if (!lateCancelWarned) {
        lateCancelWarned = true;
        log.warn(
          "hit.cancel() after the handler returned does nothing: cancel before any await",
        );
      }
      return;
    }
    this.cancelled = true;
  }
}

function collect(
  set: Set<Subscription> | undefined,
  weapon: number,
  lethal: boolean,
): void {
  if (!set) return;
  for (const s of set)
    if (
      (!s.weapons || s.weapons.has(weapon)) &&
      (s.lethal === undefined || s.lethal === lethal)
    )
      due.push(s);
}

function damaged(sender: unknown, data: unknown): void {
  const attacker = Number(sender);
  if (!Number.isFinite(attacker) || typeof data !== "object" || data === null)
    return;
  const raw = data as RawDamage;
  const weapon = (raw.weaponType ?? 0) | 0;
  const lethal = raw.willKill === true;
  due.length = 0;
  // Cheap filters first: the victim natives run only when some subscriber may still want the hit.
  collect(any, weapon, lethal);
  collect(byAttacker?.get(attacker), weapon, lethal);
  if (due.length === 0 && !byVictim?.size) return;

  // Every entity the hit is for: the one the client named first, then hitGlobalIds (a hit the client named no entity
  // for carries only the target players' peds there). Victim filters match any of them, so a second target named
  // only in the list is not missed.
  const victimNetIds: number[] = [];
  if (raw.hitGlobalId) victimNetIds.push(raw.hitGlobalId);
  if (Array.isArray(raw.hitGlobalIds))
    for (const id of raw.hitGlobalIds)
      if (typeof id === "number" && id && !victimNetIds.includes(id))
        victimNetIds.push(id);
  const victimNetId = victimNetIds[0] ?? 0;
  let victim = 0;
  let victimPlayer: number | null = null;
  let victimKind: DamageVictimKind | null = null;
  const hitPlayers = new Set<number>();
  const hitKinds = new Set<DamageVictimKind>();
  for (const id of victimNetIds) {
    const entity = NetworkGetEntityFromNetworkId(id);
    if (!entity || !DoesEntityExist(entity)) continue;
    const type = GetEntityType(entity);
    const player = type === 1 ? playerOfPed(entity) : null;
    const kind =
      type === 1 ? (player === null ? "npc" : "player") : KIND_OF_TYPE[type];
    if (player !== null) hitPlayers.add(player);
    if (kind) hitKinds.add(kind);
    if (id === victimNetId) {
      victim = entity;
      victimPlayer = player;
      victimKind = kind ?? null;
    }
  }
  for (const player of hitPlayers)
    collect(byVictim?.get(player), weapon, lethal);
  if (due.length === 0) return;

  const hit = new Hit(
    attacker,
    victim,
    victimNetId,
    victimPlayer,
    victimKind,
    weapon,
    raw.overrideDefaultDamage === true && typeof raw.weaponDamage === "number"
      ? raw.weaponDamage
      : null,
    lethal,
    raw.silenced === true,
    raw.hitComponent ?? 0,
    victimNetIds,
  );
  for (const s of due) {
    if (s.victimPlayer !== undefined && !hitPlayers.has(s.victimPlayer))
      continue;
    if (s.kinds && ![...hitKinds].some((k) => s.kinds?.has(k))) continue;
    try {
      s.handler(hit);
    } catch (error) {
      // The first error, then one line per 100: a broken handler would otherwise print on every hit of a gunfight.
      if (s.errors++ % 100 === 0)
        log.error(
          `weapon damage handler failed (${s.errors} time(s))`,
          error,
        );
    }
  }
  due.length = 0;
  hit.done = true;
  if (hit.cancelled) CancelEvent();
}

function keyedAdd(
  map: PlayerMap<Set<Subscription>>,
  key: number,
  sub: Subscription,
): () => boolean {
  let set = map.get(key);
  if (!set) map.set(key, (set = new Set()));
  set.add(sub);
  return () => {
    const current = map.get(key);
    if (!current?.delete(sub)) return false;
    if (current.size === 0) map.delete(key);
    return true;
  };
}

/**
 * A player's hit on a networked entity owned by another client (the engine's `weaponDamageEvent`; a hit on an entity
 * the shooter owns, a shot that hits nothing and deaths are not this: deaths are ai-core's `onPedDeath` data).
 * `handler(hit)` gets the hit read once (victim entity, player, kind, weapon, damage); `hit.cancel()` stops the
 * damage (a safe zone). The handler runs synchronously: cancel before any await. Filters run before any victim
 * native; `attacker` / `victimPlayer` subscriptions are keyed and end when that player drops. Returns the
 * unsubscribe. One engine listener per resource, only while it has subscriptions; never listen to the raw event.
 */
export function onWeaponDamage(
  handler: (hit: WeaponDamage) => void,
  filter: WeaponDamageFilter = {},
): () => void {
  const sub: Subscription = {
    handler,
    victimPlayer: filter.victimPlayer,
    kinds:
      filter.victim === undefined
        ? null
        : new Set(
            typeof filter.victim === "string" ? [filter.victim] : filter.victim,
          ),
    weapons:
      filter.weapon === undefined
        ? null
        : new Set(
            (typeof filter.weapon === "object"
              ? filter.weapon
              : [filter.weapon]
            ).map(weaponHash),
          ),
    lethal: filter.lethal,
    errors: 0,
  };
  let remove: () => boolean;
  if (filter.attacker !== undefined) {
    byAttacker ??= new PlayerMap({ onDrop: (_, set) => dropped(set.size) });
    remove = keyedAdd(byAttacker, filter.attacker, sub);
  } else if (filter.victimPlayer !== undefined) {
    byVictim ??= new PlayerMap({ onDrop: (_, set) => dropped(set.size) });
    remove = keyedAdd(byVictim, filter.victimPlayer, sub);
  } else {
    any.add(sub);
    remove = () => any.delete(sub);
  }
  total++;
  if (!listening) {
    listening = true;
    on("weaponDamageEvent", damaged);
  }
  return () => {
    if (remove()) dropped(1);
  };
}

/** `count` subscriptions ended; the engine listener goes with the last one. */
function dropped(count: number): void {
  total -= count;
  if (total > 0 || !listening) return;
  listening = false;
  removeEventListener("weaponDamageEvent", damaged);
}
