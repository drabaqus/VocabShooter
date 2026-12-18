import { describe, expect, it } from 'vitest';
import { CURRENT_PACK_SCHEMA, migratePack } from '../../src/content/migrations';

describe('migratePack', () => {
  it('passes current packs through', () => {
    const raw = { schemaVersion: CURRENT_PACK_SCHEMA, id: 'x' };
    expect(migratePack(raw)).toEqual({ ok: true, data: raw });
  });

  it.each([null, 'text', [], {}, { schemaVersion: 0 }, { schemaVersion: '1' }])('rejects %j', (raw) => {
    expect(migratePack(raw).ok).toBe(false);
  });

  it('rejects packs newer than this build', () => {
    const result = migratePack({ schemaVersion: CURRENT_PACK_SCHEMA + 1 });
    expect(result.ok).toBe(false);
  });
});
