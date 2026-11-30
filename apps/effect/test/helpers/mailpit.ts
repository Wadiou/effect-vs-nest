import { setTimeout } from "node:timers/promises";

import { z } from "zod";

const found = z.object({
	messages: z.array(z.object({ ID: z.string(), Subject: z.string() })),
});

const message = z.object({ HTML: z.string() });

/** Waits for the email sent to an address, as the test Mailpit received it. */
export async function waitForEmail(to: string, subject: string) {
	const api = `${process.env.MAILPIT_URL}/api/v1`;
	for (let attempt = 0; attempt < 100; attempt += 1) {
		// oxlint-disable-next-line no-await-in-loop -- polls until the job has run
		const response = await fetch(`${api}/search?query=to:"${to}"`);
		// oxlint-disable-next-line no-await-in-loop -- polls until the job has run
		const { messages } = found.parse(await response.json());
		const match = messages.find((sent) => sent.Subject.startsWith(subject));
		if (match) {
			// oxlint-disable-next-line no-await-in-loop -- the last round of the loop
			const body = await fetch(`${api}/message/${match.ID}`);
			// oxlint-disable-next-line no-await-in-loop -- the last round of the loop
			const { HTML } = message.parse(await body.json());
			return { subject: match.Subject, html: HTML };
		}
		// oxlint-disable-next-line no-await-in-loop -- polls until the job has run
		await setTimeout(100);
	}
	throw new Error(`No "${subject}" email arrived for ${to}`);
}
