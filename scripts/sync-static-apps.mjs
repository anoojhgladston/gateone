/**
 * Publishes the self-contained legacy applications and the shared design
 * foundations into /public so Next can serve them as real routes.
 *
 * Single source of truth stays where it is editable:
 *   src/shared/design-tokens/tokens.css  ->  public/shared/tokens.css
 *   legacy-html/Web.html                 ->  public/web/index.html
 *
 * Runs automatically before `npm run dev` and `npm run build`, so the served
 * copies can never drift from the sources.
 */
import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const JOBS = [
  ["src/shared/design-tokens/tokens.css", "public/shared/tokens.css"],
  ["legacy-html/Web.html", "public/web/index.html"],
];

for (const [from, to] of JOBS) {
  const dest = resolve(root, to);
  await mkdir(dirname(dest), { recursive: true });
  await copyFile(resolve(root, from), dest);
  console.log(`  sync  ${from}  ->  ${to}`);
}
