import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	// the backends only accept calls from this port
	server: { port: 4000, strictPort: true },
	resolve: { tsconfigPaths: true },
	plugins: [tanstackStart(), react(), tailwindcss()],
	// the UI package ships source, so the server build compiles it too
	ssr: { noExternal: ["@repo/ui"] },
});
