import { createServerEntry } from "@tanstack/react-start/server";
import handler from "@tanstack/react-start/server-entry";

import { locale } from "@/locale";

// the locale layer reads the cookie and the browser's languages, and redirects when needed
export default createServerEntry({
	fetch: locale.server.createServerEntry(async (request: Request) =>
		handler.fetch(request),
	),
});
