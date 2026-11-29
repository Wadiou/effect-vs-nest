import { user } from "@repo/db";
import { SEED_PASSWORD, SEED_USERS } from "@repo/fixtures";
import { eq } from "drizzle-orm";
import { Context, Effect, Layer } from "effect";

import { BetterAuth } from "@/modules/auth/auth.js";
import { Db } from "@/platform/db/db.js";

export class UsersSeedService extends Context.Service<UsersSeedService>()(
	"app/UsersSeedService",
	{
		make: Effect.gen(function* make() {
			const db = yield* Db;
			const auth = yield* BetterAuth;

			return {
				// signed up through Better Auth, so the password works. The role is set after
				seed: Effect.fn("UsersSeedService.seed")(function* seed() {
					for (const { name, email, role } of SEED_USERS) {
						yield* Effect.promise(async () =>
							auth.api.signUpEmail({
								body: { name, email, password: SEED_PASSWORD },
							}),
						);
						yield* db.update(user).set({ role }).where(eq(user.email, email));
						yield* Effect.logInfo(`${role}: ${email} / ${SEED_PASSWORD}`);
					}
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(
		UsersSeedService,
		UsersSeedService.make,
	).pipe(Layer.provide(BetterAuth.layer));
}
