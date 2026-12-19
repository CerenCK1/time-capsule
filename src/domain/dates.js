// Turkey has used UTC+3 all year round since 2016.
const OFFSET_MS = 3 * 60 * 60 * 1000;

// '2026-12-19' -> '2026-12-18T21:00:00.000Z' (midnight in Turkey). Returns null for an invalid date.
export function opensOnToOpensAt(opensOn) {
  if (typeof opensOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(opensOn)) return null;
  const midnight = new Date(`${opensOn}T00:00:00.000Z`);
  // JavaScript turns 2026-02-30 into 2 March, so check that the day did not change.
  if (Number.isNaN(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== opensOn) return null;
  return new Date(midnight.getTime() - OFFSET_MS).toISOString();
}

// '2026-12-18T21:00:00.000Z' -> '2026-12-19'
export function opensAtToOpensOn(opensAt) {
  return new Date(new Date(opensAt).getTime() + OFFSET_MS).toISOString().slice(0, 10);
}
