// DealHawk entrypoint: copies app/ and screenshots/ into the output
// directory and writes the dossier that buildDossier computes from them.
// The output directory is /output, or MAKEFUN_OUTPUT_DIR outside the grader.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

mkdirSync(outDir, { recursive: true });
for (const name of ["app", "screenshots"]) {
  const src = join(here, name);
  const dst = join(outDir, name);
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
}

// The caps below are the gate's own: 160 KiB of dossier text, at most 4
// screenshots of 256 KiB each, app/ at most 993 entries and 16 MiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log("wrote " + join(outDir, "dossier.json") + " (" + dossier.length + " bytes)");
