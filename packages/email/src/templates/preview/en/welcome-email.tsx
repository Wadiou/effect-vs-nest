import { EMAIL_PREVIEW_WEB_ORIGIN, EMAIL_SAMPLE_PROPS } from "@repo/fixtures";

import { WelcomeEmail } from "../../welcome-email.js";

export default function WelcomeEmailPreviewEn() {
	return (
		<WelcomeEmail
			locale="en"
			props={EMAIL_SAMPLE_PROPS.welcome}
			webOrigin={EMAIL_PREVIEW_WEB_ORIGIN}
		/>
	);
}
