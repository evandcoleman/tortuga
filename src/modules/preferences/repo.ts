import { eq } from 'drizzle-orm';

import type { Db } from '@/kernel/db/client';

import { recipientPreferences } from './schema';

export type MessageCategory = 'digest' | 'announcements';

export interface Preferences {
  digest: boolean;
  announcements: boolean;
}

const DEFAULT_PREFERENCES: Preferences = { digest: true, announcements: true };

/** Returns a recipient's message preferences, defaulting to opted-in-to-everything when no row exists. */
export function getPreferences(db: Db, email: string): Preferences {
  const row = db.select().from(recipientPreferences).where(eq(recipientPreferences.email, email)).get();
  if (!row) return DEFAULT_PREFERENCES;
  return { digest: row.digest, announcements: row.announcements };
}

/** Merges `partial` onto the recipient's existing preferences (or defaults) and upserts the row. */
export function upsertPreferences(db: Db, email: string, partial: Partial<Preferences>): Preferences {
  const current = getPreferences(db, email);
  const next: Preferences = { ...current, ...partial };
  const now = new Date();
  db.insert(recipientPreferences).values({
    email,
    digest: next.digest,
    announcements: next.announcements,
    updatedAt: now,
  }).onConflictDoUpdate({
    target: recipientPreferences.email,
    set: {
      digest: next.digest,
      announcements: next.announcements,
      updatedAt: now,
    },
  }).run();
  return next;
}

/** Opts a recipient in or out of a single message category, leaving the other category untouched. */
export function setCategory(db: Db, email: string, category: MessageCategory, enabled: boolean): Preferences {
  return upsertPreferences(db, email, { [category]: enabled });
}
