import { BunRuntime } from "@effect/platform-bun";
import { Cause, Exit, Layer, Runtime } from "effect";

// builds the layer and keeps it up. SIGTERM or Ctrl+C closes what the layers opened
export const run = <E>(layer: Layer.Layer<never, E>) => {
	BunRuntime.runMain(Layer.launch(layer), {
		// a requested stop exits with 0, not Effect's default 130
		teardown: (exit, onExit) => {
			if (Exit.isFailure(exit) && Cause.hasInterruptsOnly(exit.cause)) {
				onExit(0);
				return;
			}
			Runtime.defaultTeardown(exit, onExit);
		},
	});
};
