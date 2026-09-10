export const composeDraftStorageKey = 'tortuga.compose-draft.v1';

export interface ComposeDraft {
  subject: string;
  body: string;
  selected: string[];
  testEmail: string;
}

function isComposeDraft(value: unknown): value is ComposeDraft {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;

  const draft = value as Record<string, unknown>;
  return typeof draft.subject === 'string'
    && typeof draft.body === 'string'
    && Array.isArray(draft.selected)
    && draft.selected.every(email => typeof email === 'string')
    && typeof draft.testEmail === 'string';
}

export function readComposeDraft(storage: Pick<Storage, 'getItem'>): ComposeDraft | null {
  try {
    const rawDraft = storage.getItem(composeDraftStorageKey);
    if (rawDraft === null) return null;

    const parsedDraft: unknown = JSON.parse(rawDraft);
    if (!isComposeDraft(parsedDraft)) return null;

    return {
      subject: parsedDraft.subject,
      body: parsedDraft.body,
      selected: [...parsedDraft.selected],
      testEmail: parsedDraft.testEmail,
    };
  } catch {
    return null;
  }
}

export function writeComposeDraft(storage: Pick<Storage, 'setItem'>, draft: ComposeDraft): void {
  try {
    storage.setItem(composeDraftStorageKey, JSON.stringify(draft));
  } catch {
    // sessionStorage can be unavailable in private browsing or when full.
  }
}

export function clearComposeDraft(storage: Pick<Storage, 'removeItem'>): void {
  try {
    storage.removeItem(composeDraftStorageKey);
  } catch {
    // Treat unavailable storage as an absent draft.
  }
}
