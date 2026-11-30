import { EMAIL_PREVIEW_WEB_ORIGIN, EMAIL_SAMPLE_PROPS } from "@repo/fixtures";

import { WelcomeEmail } from "../../welcome-email.js";

export default function WelcomeEmailPreviewFr() {
	return (
		<WelcomeEmail
			locale="fr"
			props={EMAIL_SAMPLE_PROPS.welcome}
			webOrigin={EMAIL_PREVIEW_WEB_ORIGIN}
		/>
	);
}
