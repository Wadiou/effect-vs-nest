import { createNavigation } from "@wadiou/tanstack-i18n/react-router";

import { config } from "@/locale-config";
import type { FileRouteTypes } from "@/routeTree.gen";

// links that keep the language in the URL
export const { LocalizedLink, useLocalizedNavigate, localizedRedirect } =
	createNavigation<FileRouteTypes["to"]>(config);
