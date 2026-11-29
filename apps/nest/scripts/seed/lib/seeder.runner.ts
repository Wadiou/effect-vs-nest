import type { SeedContext } from "../types.js";
import type { Seeder } from "./seeder.base.js";

export class SeederRunner {
	private readonly seeders: Seeder[] = [];

	register(seeder: Seeder) {
		this.seeders.push(seeder);
	}

	/** Empties the database, then runs the seeders in the order they were registered. */
	async run(context: SeedContext) {
		await context.resetDatabase();
		console.info("[seed] database emptied");

		const stats: Record<string, number> = {};
		for (const seeder of this.seeders) {
			console.info(`[seed] running seeder: ${seeder.name}`);
			// oxlint-disable-next-line eslint/no-await-in-loop -- seeders run in order
			Object.assign(stats, await seeder.run(context));
		}
		console.info("[seed] done:", stats);
	}
}
