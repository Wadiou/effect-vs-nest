import { user } from "@repo/db";
import { SEED_PASSWORD, SEED_USERS } from "@repo/fixtures";
import { eq } from "drizzle-orm";

import type { SeedContext } from "../types.js";
import { Seeder } from "./seeder.base.js";

export class UserSeeder extends Seeder {
	readonly name = "users";

	/** Signed up through Better Auth, so the password works. The role is set after. */
	async run({ auth, db }: SeedContext) {
		for (const { name, email, role } of SEED_USERS) {
			// oxlint-disable-next-line eslint/no-await-in-loop -- accounts are created in order
			await auth.api.signUpEmail({
				body: { name, email, password: SEED_PASSWORD },
			});
			// oxlint-disable-next-line eslint/no-await-in-loop -- accounts are created in order
			await db.update(user).set({ role }).where(eq(user.email, email));
			console.info(`[seed] ${role}: ${email} / ${SEED_PASSWORD}`);
		}
		return { users: SEED_USERS.length };
	}
}
