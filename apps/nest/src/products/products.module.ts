import { Module } from "@nestjs/common";

import { StorageModule } from "@/storage/storage.module.js";

import { ProductImageController } from "./image/product-image.controller.js";
import { ProductImageService } from "./image/product-image.service.js";
import { ProductsController } from "./products.controller.js";
import { ProductsService } from "./products.service.js";

@Module({
	imports: [StorageModule],
	controllers: [ProductsController, ProductImageController],
	providers: [ProductsService, ProductImageService],
	exports: [ProductsService],
})
export class ProductsModule {}
