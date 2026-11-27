/** A whole number from `min` to `max`, both included. */
export const randomInt = (min: number, max: number): number =>
  min + Math.floor(Math.random() * (max - min + 1));

/** One random item of a list, undefined when it is empty. */
export const pickRandom = <T>(list: readonly T[]): T | undefined =>
  list[Math.floor(Math.random() * list.length)];

/** True with a chance of `percent` (0-100). */
export const rollChance = (percent: number): boolean =>
  Math.random() * 100 < percent;

/** One entry of a list picked by its `weight` (0 or less never picked); undefined when nothing can be picked. */
export function pickWeighted<T extends { weight: number }>(
  list: readonly T[],
): T | undefined {
  const total = list.reduce((sum, e) => sum + Math.max(0, e.weight), 0);
  if (total <= 0) return undefined;
  let roll = Math.random() * total;
  for (const entry of list) {
    roll -= Math.max(0, entry.weight);
    if (roll < 0) return entry;
  }
  return undefined;
}
