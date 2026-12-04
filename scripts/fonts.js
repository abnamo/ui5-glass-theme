// Writes fonts/: Lato (SIL Open Font License 1.1) from @fontsource/lato, the files unchanged, with
// the licence next to them. Regular, italic and bold, Latin and Latin Extended; browsers fetch only
// the files a page needs (unicode-range). "Lato-Bold" is the same bold files under a family name of
// its own, the one --glass-font-bold names (Horizon sets bold text in a separate family).
// Run with `npm run fonts` after updating @fontsource/lato; the output is committed.
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const source = dirname(require.resolve("@fontsource/lato/package.json"));
const out = join(import.meta.dirname, "..", "fonts");
const { version } = JSON.parse(await readFile(join(source, "package.json"), "utf8"));

const files = new Set();
let css = "";
for (const sheet of ["400.css", "400-italic.css", "700.css"]) {
	css += (await readFile(join(source, sheet), "utf8"))
		.replace(/url\(\.\/files\/([^)]+)\)/g, (all, file) => (files.add(file), `url(./${file})`));
}
const bold = [...css.matchAll(/@font-face\s*{[^}]*font-weight:\s*700;[^}]*}/g)].map((m) => m[0]
	.replace("font-family: 'Lato';", "font-family: 'Lato-Bold';")
	.replace("font-weight: 700;", "font-weight: 100 900;"));

await rm(out, { recursive: true, force: true });
await mkdir(out);
for (const file of files) await copyFile(join(source, "files", file), join(out, file));
await copyFile(join(source, "LICENSE"), join(out, "OFL.txt"));
await writeFile(join(out, "fonts.css"),
	`/* Lato by Łukasz Dziedzic, SIL Open Font License 1.1 (OFL.txt); files from @fontsource/lato ${version}, unchanged. */\n${css}\n${bold.join("\n")}\n`);
console.log(`fonts/: ${files.size} files from @fontsource/lato ${version}`);
