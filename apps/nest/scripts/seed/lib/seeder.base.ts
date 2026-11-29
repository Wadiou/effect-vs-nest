import type { SeedContext } from "../types.js";

export abstract class Seeder {
	abstract readonly name: string;

	/** Fills its part of the database, and answers how much it created. */
	abstract run(context: SeedContext): Promise<Record<string, number>>;
}
