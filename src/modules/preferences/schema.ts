import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const recipientPreferences = sqliteTable('recipient_preferences', {
  email: text('email').primaryKey(),
  digest: integer('digest', { mode: 'boolean' }).notNull().default(true),
  announcements: integer('announcements', { mode: 'boolean' }).notNull().default(true),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});
