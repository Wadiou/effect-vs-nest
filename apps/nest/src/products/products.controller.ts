import { Controller } from "@nestjs/common";
import { Implement } from "@orpc/nest";
import { implement } from "@orpc/server";
import { contract } from "@repo/contract";
import { AllowAnonymous, Roles } from "@thallesp/nestjs-better-auth";

import { translatedSuccess } from "@/common/success/translated-success.js";

import { ProductsService } from "./products.service.js";

@Controller()
export class ProductsController {
	constructor(private readonly productsService: ProductsService) {}

	@AllowAnonymous()
	@Implement(contract.products.list)
	list() {
		return implement(contract.products.list).handler(async ({ input }) =>
			translatedSuccess(await this.productsService.list(input)),
		);
	}

	@AllowAnonymous()
	@Implement(contract.products.get)
	get() {
		return implement(contract.products.get).handler(async ({ input }) =>
			translatedSuccess(await this.productsService.get(input.id)),
		);
	}

	@Roles(["admin"])
	@Implement(contract.products.create)
	create() {
		return implement(contract.products.create).handler(async ({ input }) =>
			translatedSuccess(
				await this.productsService.create(input),
				"PRODUCT_CREATED",
			),
		);
	}

	@Roles(["admin"])
	@Implement(contract.products.update)
	update() {
		return implement(contract.products.update).handler(async ({ input }) =>
			translatedSuccess(
				await this.productsService.update(input),
				"PRODUCT_UPDATED",
			),
		);
	}
}
