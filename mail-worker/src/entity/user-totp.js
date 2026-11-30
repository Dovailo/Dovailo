import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const userTotp = sqliteTable('user_totp', {
	userId: integer('user_id').primaryKey(),
	secret: text('secret').notNull(),
	enabled: integer('enabled').default(0).notNull(),
	lastUsedStep: integer('last_used_step').default(0).notNull(),
	createTime: text('create_time')
		.notNull()
		.default(sql`CURRENT_TIMESTAMP`),
	enableTime: text('enable_time'),
});

export default userTotp;
