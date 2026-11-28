import {
	type ArgumentsHost,
	Catch,
	type ExceptionFilter,
	ForbiddenException,
	UnauthorizedException,
} from "@nestjs/common";
import type { FastifyReply } from "fastify";

import { Forbidden, Unauthorized } from "@/common/errors/errors.js";
import { ORPC_STATUS_MAP } from "@/common/utils/orpc-status-map.js";

/** The auth guard runs before oRPC, so its refusals are wrapped here. */
@Catch(UnauthorizedException, ForbiddenException)
export class AuthErrorFilter implements ExceptionFilter {
	catch(
		exception: UnauthorizedException | ForbiddenException,
		host: ArgumentsHost,
	) {
		const error =
			exception instanceof UnauthorizedException
				? new Unauthorized()
				: new Forbidden();
		void host
			.switchToHttp()
			.getResponse<FastifyReply>()
			.status(ORPC_STATUS_MAP[String(error.code)] ?? 500)
			.send({ ...error.toJSON(), defined: true });
	}
}
