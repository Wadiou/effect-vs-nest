// Empties the dev database and fills it with demo data. Run: pnpm db:seed:nest
import "reflect-metadata";
import { bootstrap } from "./bootstrap.js";
import { SeedGuard } from "./lib/guards.js";
import { ProductSeeder } from "./lib/product.seeder.js";
import { SeederRunner } from "./lib/seeder.runner.js";
import { UserSeeder } from "./lib/user.seeder.js";

new SeedGuard().assertAllowed();

const context = await bootstrap();

try {
	const runner = new SeederRunner();
	runner.register(new UserSeeder());
	runner.register(new ProductSeeder());
	await runner.run(context);
} finally {
	await context.close();
}
