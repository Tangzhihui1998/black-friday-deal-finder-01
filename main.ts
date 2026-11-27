// Friday Finds — Black Friday deal finder entry (Node 22, standard library
// only). The site itself is plain static files under app/: an index page,
// one stylesheet, a deals data module and a small render/filter module, with
// no build step and no network request. This program is the hand-in step:
// it gathers app/ and screenshots/ from beside this file into the output
// directory and writes the dossier the judge reads, using the vendored
// make.fun library. Leave vendor/makefun-frontend.ts untouched: the scorer
// rebuilds the dossier with its own copy and compares the two byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Empty the output directory's contents without removing the directory
// itself: in the grader /output is a mounted volume, and removing the
// mount point fails (rmdir EBUSY) — that failed the round-1 grade run
// (run_completes, exit 1). Clearing contents keeps the same guarantee
// (no stale file rides along) on a mount point and on a plain directory.
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}
for (const name of readdirSync(outputDir)) {
  rmSync(join(outputDir, name), { recursive: true, force: true });
}

// Deterministic copy: list every file under a directory, paths relative
// to it, in a fixed sorted order, and copy in that order. Directory
// traversal order is filesystem-dependent, so an unsorted recursive copy
// can lay the same files down in a different order on another machine or
// another run; the grader runs this program twice and requires both runs
// to write the same bytes.
function listFilesSorted(dir, base = dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...listFilesSorted(full, base));
    } else {
      out.push(relative(base, full));
    }
  }
  return out.sort();
}

function copyTreeSorted(srcDir, destDir) {
  const files = listFilesSorted(srcDir);
  for (const rel of files) {
    const parts = rel.split(sep);
    mkdirSync(join(destDir, ...parts.slice(0, -1)), { recursive: true });
    copyFileSync(join(srcDir, rel), join(destDir, rel));
  }
  return files;
}

// Copy in sorted order, then verify the copy is complete before the
// dossier is built from it: a missing or truncated file would otherwise
// be baked into dossier.json and fail the gate's dossier_matches check.
function copyAndVerify(srcDir, destDir) {
  const files = copyTreeSorted(srcDir, destDir);
  for (const rel of files) {
    const src = join(srcDir, rel);
    const dest = join(destDir, rel);
    if (!existsSync(dest)) {
      throw new Error(`copy incomplete: missing ${dest}`);
    }
    if (!readFileSync(src).equals(readFileSync(dest))) {
      throw new Error(`copy incomplete: content mismatch ${dest}`);
    }
  }
  return files;
}

copyAndVerify(join(repoRoot, "app"), join(outputDir, "app"));

const shotsDir = join(repoRoot, "screenshots");
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  copyAndVerify(shotsDir, join(outputDir, "screenshots"));
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the rest refuse an entry the scorer would refuse — more than
// 4 screenshots or one over 256 KiB, more than 993 files and directories
// in app/ or 16 MiB of app files. app/ counts beside /output's own
// 1000-entry cap, its screenshots/ and dossier.json.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
