import { Effect } from "effect";

import { Db } from "./db.js";

// gives a service its `transaction`. A failing transaction is unexpected, so it is a defect
export const makeTransaction = Effect.gen(function* makeTransaction() {
	const db = yield* Db;

	return <A, E, R>(effect: Effect.Effect<A, E, R>) =>
		db
			// every query made inside joins the transaction by itself
			.transaction(() => effect)
			// `catchTag` + `die`: turns that one failure into a bug, so no caller handles it
			.pipe(Effect.catchTag("SqlError", Effect.die));
});
