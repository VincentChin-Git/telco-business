import { normalizeForComparison } from './convert';

export function valuesAreEqual(value1: unknown, value2: unknown): boolean {
  return (
    JSON.stringify(normalizeForComparison(value1)) ===
    JSON.stringify(normalizeForComparison(value2))
  );
}

export function compareFields(
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>,
): Record<string, { old: unknown; new: unknown }> {
  const changes: Record<string, { old: unknown; new: unknown }> = {};

  for (const [field, newValue] of Object.entries(incoming)) {
    const oldValue = existing[field];

    if (!valuesAreEqual(oldValue, newValue)) {
      changes[field] = {
        old: normalizeForComparison(oldValue),
        new: normalizeForComparison(newValue),
      };
    }
  }

  return changes;
}
