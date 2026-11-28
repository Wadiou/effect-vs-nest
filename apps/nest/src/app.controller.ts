import { Controller, Get } from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";

@Controller()
@AllowAnonymous()
export class AppController {
	@Get("health")
	getHealth(): { status: string } {
		return { status: "ok" };
	}
}
