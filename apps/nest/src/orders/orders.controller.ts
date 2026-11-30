import { Controller } from "@nestjs/common";
import { Implement } from "@orpc/nest";
import { implement } from "@orpc/server";
import { contract } from "@repo/contract";
import { DEFAULT_LOCALE } from "@repo/shared/i18n";
import { Session } from "@thallesp/nestjs-better-auth";
import type { UserSession } from "@thallesp/nestjs-better-auth";

import type { Auth } from "@/auth/auth.factory.js";
import { translatedSuccess } from "@/common/success/translated-success.js";
import { EmailsService } from "@/email/sending/emails.service.js";

import { OrdersService } from "./orders.service.js";

@Controller()
export class OrdersController {
	constructor(
		private readonly ordersService: OrdersService,
		private readonly emails: EmailsService,
	) {}

	@Implement(contract.orders.create)
	create(@Session() session: UserSession<Auth>) {
		return implement(contract.orders.create).handler(async ({ input }) => {
			const order = await this.ordersService.create(
				session.user.id,
				input.items,
			);
			// only after the order is saved
			await this.emails.send({
				type: "orderConfirmation",
				to: session.user.email,
				locale: session.user.locale ?? DEFAULT_LOCALE,
				props: {
					name: session.user.name,
					orderId: order.id,
					items: order.items,
					totalCents: order.totalCents,
				},
			});
			return translatedSuccess(order, "ORDER_PLACED");
		});
	}

	@Implement(contract.orders.list)
	list(@Session() session: UserSession) {
		return implement(contract.orders.list).handler(async ({ input }) =>
			translatedSuccess(await this.ordersService.list(session.user.id, input)),
		);
	}

	@Implement(contract.orders.get)
	get(@Session() session: UserSession) {
		return implement(contract.orders.get).handler(async ({ input }) =>
			translatedSuccess(
				await this.ordersService.get(session.user.id, input.id),
			),
		);
	}

	@Implement(contract.orders.cancel)
	cancel(@Session() session: UserSession) {
		return implement(contract.orders.cancel).handler(async ({ input }) =>
			translatedSuccess(
				await this.ordersService.cancel(session.user.id, input.id),
				"ORDER_CANCELLED",
			),
		);
	}
}
