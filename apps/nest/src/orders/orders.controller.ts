import { Controller } from "@nestjs/common";
import { Implement } from "@orpc/nest";
import { implement } from "@orpc/server";
import { contract } from "@repo/contract";
import { Session } from "@thallesp/nestjs-better-auth";
import type { UserSession } from "@thallesp/nestjs-better-auth";

import { translatedSuccess } from "@/common/success/translated-success.js";

import { OrdersService } from "./orders.service.js";

@Controller()
export class OrdersController {
	constructor(private readonly ordersService: OrdersService) {}

	@Implement(contract.orders.create)
	create(@Session() session: UserSession) {
		return implement(contract.orders.create).handler(async ({ input }) =>
			translatedSuccess(
				await this.ordersService.create(session.user.id, input.items),
				"ORDER_PLACED",
			),
		);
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
