/** Pack schema version this build reads natively. */
export const CURRENT_PACK_SCHEMA = 1;

type Migration = (raw: Record<string, unknown>) => Record<string, unknown>;

/**
 * migrations[n] upgrades a pack from version n to n + 1. When the format changes, bump
 * CURRENT_PACK_SCHEMA and add one entry here (in its own file); never edit old packs.
 */
const migrations: Readonly<Record<number, Migration>> = {};

export type MigrationResult =
  | { readonly ok: true; readonly data: Record<string, unknown> }
  | { readonly ok: false; readonly error: string };

export function migratePack(raw: unknown): MigrationResult {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, error: 'pack is not an object' };
  }
  let data = raw as Record<string, unknown>;
  let version = data['schemaVersion'];
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'missing or invalid schemaVersion' };
  }
  if (version > CURRENT_PACK_SCHEMA) {
    return { ok: false, error: `schemaVersion ${version} is newer than supported ${CURRENT_PACK_SCHEMA}` };
  }
  while (version < CURRENT_PACK_SCHEMA) {
    const step = migrations[version];
    if (step === undefined) return { ok: false, error: `no migration from schemaVersion ${version}` };
    data = { ...step(data), schemaVersion: version + 1 };
    version += 1;
  }
  return { ok: true, data };
}
