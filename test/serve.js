// A static server for the repository (the demo and the test page): node test/serve.js [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "..");
const port = Number(process.argv[2] || process.env.PORT || 4300);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain" };

createServer(async (req, res) => {
	let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
	if (path.endsWith("/")) path += "index.html";
	try {
		const body = await readFile(join(root, path));
		res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
		res.end(body);
	} catch {
		res.writeHead(404).end("not found");
	}
}).listen(port, () => console.log(`http://localhost:${port}/demo/`));
