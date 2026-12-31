import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Counts visits in a small page of its own, shown in a hidden frame. The counter
 * reports its page's address and the elements a visitor touched, so it gets an
 * empty page, and the page with the readings keeps `connect-src 'none'`.
 */
function visitPage(token: string): Plugin {
  if (!/^[0-9a-f]{32}$/.test(token))
    throw new Error("VITE_ANALYTICS_TOKEN must be 32 hexadecimal characters");
  const policy =
    "default-src 'none'; script-src https://static.cloudflareinsights.com/beacon.min.js; " +
    "connect-src https://cloudflareinsights.com/cdn-cgi/rum; base-uri 'none'; form-action 'none'";
  return {
    name: "visit-page",
    apply: "build",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "visit.html",
        source: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="${policy}" />
    <meta name="robots" content="noindex" />
    <title>Visit counter</title>
  </head>
  <body>
    <script
      type="module"
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon='{"token": "${token}", "spa": false}'
    ></script>
  </body>
</html>
`,
      });
    },
  };
}

// A relative base works at any address, including a project page on GitHub Pages.
export default defineConfig(({ mode }) => {
  const token = loadEnv(mode, ".").VITE_ANALYTICS_TOKEN;
  return {
    base: "./",
    plugins: [react(), token && visitPage(token)],
    build: { assetsInlineLimit: 0 },
  };
});
