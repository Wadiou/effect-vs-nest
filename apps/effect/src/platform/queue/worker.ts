import { type Job, Worker, type WorkerOptions } from "bullmq";
import { Cause, Effect, Layer } from "effect";

import { queueConnection } from "./queue.js";

// runs the jobs of a queue while the app is up. A failed job is retried as its `attempts` say
export const worker = <Data, Needs>({
	name,
	handler,
	...options
}: Omit<WorkerOptions, "connection"> & {
	// the queue to read from
	readonly name: string;
	// what runs for each job
	readonly handler: (job: Job<Data>) => Effect.Effect<void, unknown, Needs>;
}) =>
	// a layer that provides nothing: building it starts the worker
	Layer.effectDiscard(
		Effect.gen(function* start() {
			const connection = yield* queueConnection;
			// BullMQ calls a plain async function, so this runs an effect with the app's services
			const run = Effect.runPromiseWith(yield* Effect.context<Needs>());

			yield* Effect.acquireRelease(
				Effect.sync(() => {
					const bullWorker = new Worker<Data>(
						name,
						async (job) =>
							run(
								handler(job).pipe(
									// logs a failure, and still hands it to BullMQ to retry
									Effect.tapCause((cause) =>
										Effect.logError("Job failed", cause),
									),
									// one job is one trace. "consumer": it handles a message from a queue
									Effect.withSpan(`${name} ${job.name}`, {
										kind: "consumer",
										attributes: {
											"messaging.destination.name": name,
											"messaging.message.id": job.id,
										},
									}),
									// BullMQ keeps only `message` as the reason, so it gets the whole description
									Effect.catchCause((cause) =>
										Effect.die(new Error(Cause.pretty(cause))),
									),
								),
							),
						{ ...options, connection },
					);
					bullWorker.on("error", (error) => {
						void run(Effect.logError(`Worker ${name} error`, error));
					});
					return bullWorker;
				}),
				// on shutdown: takes no new job and waits for the running ones
				(bullWorker) => Effect.promise(async () => bullWorker.close()),
			);
		}),
	);
