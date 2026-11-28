import "reflect-metadata";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { startTelemetry } from "./telemetry/instrumentation.js";

const envFile = fileURLToPath(new URL("../../../.env", import.meta.url));
if (existsSync(envFile)) {
	process.loadEnvFile(envFile);
}
startTelemetry();

// imported after telemetry starts, so the libraries it uses are patched
await import("./bootstrap.js");
