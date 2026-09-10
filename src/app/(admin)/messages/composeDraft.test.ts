import { describe, expect, it } from 'vitest';

import {
  clearComposeDraft,
  composeDraftStorageKey,
  readComposeDraft,
  writeComposeDraft,
} from './composeDraft';

const draft = {
  subject: 'Subject',
  body: 'Body',
  selected: ['one@example.com', 'two@example.com'],
  testEmail: 'test@example.com',
};

function createStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

describe('compose draft storage', () => {
  it('round-trips a draft', () => {
    const storage = createStorage();

    writeComposeDraft(storage, draft);

    expect(readComposeDraft(storage)).toEqual(draft);
  });

  it('returns null for malformed JSON', () => {
    const storage = createStorage({ [composeDraftStorageKey]: '{' });

    expect(readComposeDraft(storage)).toBeNull();
  });

  it('returns null for a draft with the wrong shape', () => {
    const storage = createStorage({
      [composeDraftStorageKey]: JSON.stringify({ ...draft, selected: ['one@example.com', 42] }),
    });

    expect(readComposeDraft(storage)).toBeNull();
  });

  it('returns null when reading storage throws', () => {
    const storage = { getItem: () => { throw new Error('Storage unavailable'); } };

    expect(readComposeDraft(storage)).toBeNull();
  });

  it('does not throw when writing storage throws', () => {
    const storage = { setItem: () => { throw new Error('Storage full'); } };

    expect(() => writeComposeDraft(storage, draft)).not.toThrow();
  });

  it('clears the saved draft', () => {
    const storage = createStorage({ [composeDraftStorageKey]: JSON.stringify(draft) });

    clearComposeDraft(storage);

    expect(readComposeDraft(storage)).toBeNull();
  });
});
