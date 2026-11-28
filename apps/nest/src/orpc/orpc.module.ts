import { Module } from "@nestjs/common";
import type { ExecutionContext } from "@nestjs/common";
import { SmartCoercionHandlerPlugin } from "@orpc/json-schema";
import { ORPCModule } from "@orpc/nest";
import { onError } from "@orpc/server";
import { ZodToJsonSchemaConverter } from "@orpc/zod";
import type { FastifyRequest } from "fastify";

import { ORPC_STATUS_MAP } from "@/common/utils/orpc-status-map.js";

import { handleORPCError } from "./orpc.interceptor.js";

declare module "@orpc/server" {
	interface DefaultInitialContext {
		request: FastifyRequest;
	}
}

@Module({
	imports: [
		ORPCModule.forRoot({
			context: (ctx: ExecutionContext) => ({
				request: ctx.switchToHttp().getRequest<FastifyRequest>(),
			}),
			errorStatusMap: ORPC_STATUS_MAP,
			plugins: [
				new SmartCoercionHandlerPlugin({
					converters: [new ZodToJsonSchemaConverter()],
				}),
			],
			interceptors: [onError((error) => handleORPCError(error))],
		}),
	],
})
export class OrpcModule {}
