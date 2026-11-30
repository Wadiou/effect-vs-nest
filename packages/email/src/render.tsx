import type { EmailJob } from "@repo/shared/email";
import { render } from "react-email";

import { orderNumber } from "./format.js";
import { translate } from "./i18n.js";
import { OrderConfirmationEmail } from "./templates/order-confirmation-email.js";
import { WelcomeEmail } from "./templates/welcome-email.js";

// writes one email: its subject and its HTML
export async function renderEmail(job: EmailJob, webOrigin: string) {
	const t = translate(job.locale);
	if (job.type === "welcome") {
		return {
			subject: t("welcome.subject"),
			html: await render(
				<WelcomeEmail
					props={job.props}
					locale={job.locale}
					webOrigin={webOrigin}
				/>,
			),
		};
	}
	return {
		subject: t("orderConfirmation.subject", {
			number: orderNumber(job.props.orderId),
		}),
		html: await render(
			<OrderConfirmationEmail
				props={job.props}
				locale={job.locale}
				webOrigin={webOrigin}
			/>,
		),
	};
}
