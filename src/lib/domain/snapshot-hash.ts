import { createHash } from "node:crypto";

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalize);
  }
  if (value !== null && typeof value === "object") {
    const sortedKeys = Object.keys(value as Record<string, unknown>).sort();
    const normalized: Record<string, unknown> = {};
    for (const key of sortedKeys) {
      normalized[key] = canonicalize((value as Record<string, unknown>)[key]);
    }
    return normalized;
  }
  return value;
}

/**
 * Produces a deterministic SHA-256 hex hash of an aggregated monthly financial snapshot.
 * Used to detect any add, edit, or delete on transactions/budgets after an AI report was generated.
 */
export function computeSnapshotHash(payload: unknown): string {
  const canonicalJson = JSON.stringify(canonicalize(payload));
  return createHash("sha256").update(canonicalJson, "utf8").digest("hex");
}
