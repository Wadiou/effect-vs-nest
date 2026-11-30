import { Layer } from "effect";

import { Translator } from "@/http/i18n/translator.js";
import { BetterAuth } from "@/modules/auth/auth.js";
import { EmailsService } from "@/modules/email/sending/emails.service.js";
import { OrdersService } from "@/modules/orders/management/orders.service.js";
import { ProductImageService } from "@/modules/products/image/product-image.service.js";
import { ProductsService } from "@/modules/products/management/products.service.js";
import { AppConfig } from "@/platform/config/app-config.js";
import { Db } from "@/platform/db/db.js";
import { Mailer } from "@/platform/mailer/mailer.js";
import { RateLimit } from "@/platform/rate-limit/rate-limit.js";
import { Telemetry } from "@/platform/telemetry/telemetry.js";

// what every feature stands on
const Infrastructure = Layer.mergeAll(
	AppConfig.layer,
	Db.layer,
	Translator.layer,
	Telemetry,
	RateLimit,
	Mailer.layer.pipe(Layer.provide(AppConfig.layer)),
);

// one service per feature. A new feature is merged here
const Features = Layer.mergeAll(
	BetterAuth.layer,
	EmailsService.layer,
	ProductsService.layer,
	ProductImageService.layer,
	OrdersService.layer,
);

// every service of the app, built once at startup
export const ServicesLayer = Features.pipe(Layer.provideMerge(Infrastructure));

export type Services = Layer.Success<typeof ServicesLayer>;
