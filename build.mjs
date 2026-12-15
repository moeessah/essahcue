// Copies the static site to dist/ and makes social-preview URLs absolute.
// Site URL comes from SITE_URL, else Vercel's production/preview URL, else left relative.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const raw =
  process.env.SITE_URL ||
  (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  process.env.VERCEL_URL ||
  "";
const site = raw ? (raw.startsWith("http") ? raw : `https://${raw}`).replace(/\/$/, "") : "";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
for (const f of ["index.html", "robots.txt", "css", "js", "images", "images2"]) cpSync(f, `dist/${f}`, { recursive: true });

if (site) {
  let html = readFileSync("dist/index.html", "utf8");
  html = html.replace(/(property="og:image" content|name="twitter:image" content)="(images\/[^"]+)"/g, `$1="${site}/$2"`);
  html = html.replace("</title>", `</title>\n<link rel="canonical" href="${site}/">`);
  writeFileSync("dist/index.html", html);
}
console.log(`Built dist/ (site URL: ${site || "not set, og:image left relative"})`);
