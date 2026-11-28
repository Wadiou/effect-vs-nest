import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

import type { Options, ReqId } from "pino-http";
import pinoPretty from "pino-pretty";

import type { AppConfig } from "./load-config.js";

export function isProductionLogging(config: AppConfig): boolean {
	return config.app.nodeEnv === "production" || config.app.forceJsonLogs;
}

export function createPinoHttpOptions({
	isProduction,
}: {
	isProduction: boolean;
}): Options {
	type LoggableRequest = IncomingMessage & { id?: ReqId };

	// pino-http writes one line per request, at a level that fits the status
	const options: Options = {
		genReqId: (req: LoggableRequest) => {
			const header = req.headers["x-request-id"];
			const id = Array.isArray(header) ? header[0] : header;
			return id !== undefined && id !== "" ? id : randomUUID();
		},
		customProps: () => ({ service: "nest" }),
		customLogLevel: (_req, res: ServerResponse, error) => {
			if (error || res.statusCode >= 500) {
				return "error";
			}
			return res.statusCode >= 400 ? "warn" : "info";
		},
		customSuccessMessage: () => "request",
		customErrorMessage: () => "request",
		serializers: {
			// no headers, and no query since it can hold a token
			req: (req: { id: ReqId; method: string; url: string }) => ({
				id: req.id,
				method: req.method,
				path: req.url.split("?")[0],
			}),
			res: (res: { statusCode: number }) => ({ status: res.statusCode }),
		},
		redact: {
			paths: [
				"*.password",
				"*.currentPassword",
				"*.newPassword",
				"*.token",
				"*.accessToken",
				"*.refreshToken",
				"*.secret",
				"*.apiKey",
			],
			censor: "[REDACTED]",
		},
	};

	if (isProduction) {
		return { ...options, level: "info" };
	}
	return {
		...options,
		level: "debug",
		stream: pinoPretty({
			colorize: true,
			translateTime: "HH:MM:ss.l",
			ignore: "pid,hostname,context,service",
		}),
	};
}
