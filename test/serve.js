// A static server for the repository (the demo and the test page): node test/serve.js [port]
// /resources/ is one UI5 resources root, as a host serves it: the compiled themes (resources/, npm run
// build:themes) and OpenUI5 (@abnamo/openui5) under it. No CDN, no theme root. /node_modules/<package>/: the
// installed packages (UI5 Web Components for test/webcomponents.html), wherever npm put them.
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(import.meta.dirname, "..");
const openui5 = join(dirname(fileURLToPath(import.meta.resolve("@abnamo/openui5/package.json"))), "resources");
const port = Number(process.argv[2] || process.env.PORT || 4300);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".xml": "application/xml",
	".properties": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff",
	".ttf": "font/ttf", ".txt": "text/plain" };

// a package's file from the nearest node_modules up from the repository (npm hoists in a workspace)
function installed(file) {
	for (let dir = root; ; dir = dirname(dir)) {
		const candidate = join(dir, "node_modules", file);
		if (existsSync(candidate) || dirname(dir) === dir) return candidate;
	}
}

createServer(async (req, res) => {
	let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
	if (path.endsWith("/")) path += "index.html";
	// the theme first, then OpenUI5: the same /resources/ for both
	const files = path.startsWith("/resources/") ? [join(root, path), join(openui5, path.slice("/resources/".length))]
		: path.startsWith("/node_modules/") ? [installed(path.slice("/node_modules/".length))] : [join(root, path)];
	for (const file of files) {
		try {
			const body = await readFile(file);
			res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
			res.end(body);
			return;
		} catch { /* the next one */ }
	}
	res.writeHead(404).end("not found");
}).listen(port, () => console.log(`http://localhost:${port}/demo/`));
