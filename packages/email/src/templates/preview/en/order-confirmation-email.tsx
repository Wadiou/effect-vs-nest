import { EMAIL_PREVIEW_WEB_ORIGIN, EMAIL_SAMPLE_PROPS } from "@repo/fixtures";

import { OrderConfirmationEmail } from "../../order-confirmation-email.js";

export default function OrderConfirmationEmailPreviewEn() {
	return (
		<OrderConfirmationEmail
			locale="en"
			props={EMAIL_SAMPLE_PROPS.orderConfirmation}
			webOrigin={EMAIL_PREVIEW_WEB_ORIGIN}
		/>
	);
}
