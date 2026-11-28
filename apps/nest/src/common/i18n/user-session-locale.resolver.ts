import type { IncomingHttpHeaders } from "node:http";

import { type ExecutionContext, Injectable } from "@nestjs/common";
import { AuthService } from "@thallesp/nestjs-better-auth";
import { fromNodeHeaders } from "better-auth/node";
import type { I18nResolver } from "nestjs-i18n";

import type { Auth } from "@/auth/auth.factory.js";

/** The language saved on the signed-in user. */
@Injectable()
export class UserSessionLocaleResolver implements I18nResolver {
	constructor(private readonly auth: AuthService<Auth>) {}

	async resolve(context: ExecutionContext): Promise<string | undefined> {
		const { headers } = context
			.switchToHttp()
			.getRequest<{ headers: IncomingHttpHeaders }>();
		if (headers.cookie === undefined) {
			return undefined;
		}
		// this runs before the auth guard, so the session is read here
		const result = await this.auth.api.getSession({
			headers: fromNodeHeaders(headers),
		});
		return result?.user.locale ?? undefined;
	}
}
