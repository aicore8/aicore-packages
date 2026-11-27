import { PLAYER_BAGS } from "@aicore8/shared";
import { stateBoolean } from "../fivem/state/mirror";
import type { Guard } from "./gate";
import { PlayerState } from "./state";

/**
 * Whether a player's hands are free: not handcuffed (ai-police's `cuffed` bag) and not downed (ai-death's `dead` bag).
 * Inventories, item use, giving and picking up check it on the server, so a cuffed or downed player cannot use items
 * whatever the client sends (as qb-inventory's isdead / inlaststand / ishandcuffed checks; idea from WHIP's
 * `hands.lua`, LGPL-3.0, and kora_inventory's restraint check, GPL-3.0). Created on first use.
 */
let bags: { cuffed: PlayerState<boolean>; dead: PlayerState<boolean> } | null =
  null;
const states = () =>
  (bags ??= {
    cuffed: new PlayerState(PLAYER_BAGS.cuffed, stateBoolean),
    dead: new PlayerState(PLAYER_BAGS.dead, stateBoolean),
  });

export const hands = {
  /** False while the player is cuffed or downed. A memory read. */
  free(source: number): boolean {
    const { cuffed, dead } = states();
    return cuffed.get(source) !== true && dead.get(source) !== true;
  },
  /** Runs `fn(source)` when a player's hands stop being free (cuffed or downed). Returns the unsubscribe. */
  onBlocked(fn: (source: number) => void): () => void {
    const { cuffed, dead } = states();
    const listener = (source: number, value: boolean | undefined) => {
      if (value === true) fn(source);
    };
    const offs = [cuffed.onChange(listener), dead.onChange(listener)];
    return () => offs.forEach((off) => off());
  },
};

/** A client input guard: refuses quietly while the player is cuffed or downed. */
export const handsFree = (): Guard => (source) => hands.free(source);
