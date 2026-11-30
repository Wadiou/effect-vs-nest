import {
	type ArgumentsHost,
	Catch,
	type ExceptionFilter,
	ForbiddenException,
	UnauthorizedException,
} from "@nestjs/common";
import { ThrottlerException } from "@nestjs/throttler";
import type { FastifyReply } from "fastify";

import {
	Forbidden,
	TooManyRequests,
	Unauthorized,
} from "@/common/errors/errors.js";
import { ORPC_STATUS_MAP } from "@/common/utils/orpc-status-map.js";

/** The guards run before oRPC, so their refusals are wrapped here. */
@Catch(UnauthorizedException, ForbiddenException, ThrottlerException)
export class GuardErrorFilter implements ExceptionFilter {
	catch(
		exception: UnauthorizedException | ForbiddenException | ThrottlerException,
		host: ArgumentsHost,
	) {
		const error = this.toClientError(exception);
		void host
			.switchToHttp()
			.getResponse<FastifyReply>()
			.status(ORPC_STATUS_MAP[String(error.code)] ?? 500)
			// the contract declares the auth refusals; the limit can hit any route
			.send({
				...error.toJSON(),
				defined: !(exception instanceof ThrottlerException),
			});
	}

	private toClientError(exception: unknown) {
		if (exception instanceof ThrottlerException) {
			return new TooManyRequests();
		}
		return exception instanceof UnauthorizedException
			? new Unauthorized()
			: new Forbidden();
	}
}
