import { Controller } from "@nestjs/common";
import { Implement } from "@orpc/nest";
import { implement } from "@orpc/server";
import { contract } from "@repo/contract";
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth";

import { translatedSuccess } from "@/common/success/translated-success.js";

import { ProductImageService } from "./product-image.service.js";

@Controller()
export class ProductImageController {
	constructor(private readonly productImageService: ProductImageService) {}

	@Roles(["admin"])
	@Implement(contract.products.image.initiate)
	initiate(@Session() session: UserSession) {
		return implement(contract.products.image.initiate).handler(
			async ({ input }) =>
				translatedSuccess(
					await this.productImageService.initiate(session.user.id, input),
					"UPLOAD_INITIATED",
				),
		);
	}

	@Roles(["admin"])
	@Implement(contract.products.image.complete)
	complete(@Session() session: UserSession) {
		return implement(contract.products.image.complete).handler(
			async ({ input }) =>
				translatedSuccess(
					await this.productImageService.complete(
						session.user.id,
						input.id,
						input.uploadId,
					),
					"UPLOAD_COMPLETED",
				),
		);
	}
}
