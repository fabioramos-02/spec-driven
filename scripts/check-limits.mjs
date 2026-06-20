#!/usr/bin/env node
// Falha se algum arquivo de código/skill passar de MAX_LINES linhas.
// Mantém a regra de SRP + arquivos enxutos da esteira.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname, basename } from "node:path";

const MAX_LINES = 250;
const ROOT = process.cwd();
const IGNORE_DIRS = new Set(["node_modules", "dist", ".git"]);
const CHECK_EXT = new Set([".ts", ".js", ".mjs", ".cjs", ".css"]);
const CHECK_NAMES = new Set(["SKILL.md", "CLAUDE.md"]);

/** @param {string} dir @returns {string[]} */
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (!IGNORE_DIRS.has(entry)) out.push(...walk(full));
    } else if (CHECK_EXT.has(extname(entry)) || CHECK_NAMES.has(basename(entry))) {
      out.push(full);
    }
  }
  return out;
}

const offenders = [];
for (const file of walk(ROOT)) {
  const lines = readFileSync(file, "utf8").split("\n").length;
  if (lines > MAX_LINES) offenders.push({ file: file.replace(ROOT, "."), lines });
}

if (offenders.length > 0) {
  console.error(`✖ ${offenders.length} arquivo(s) acima de ${MAX_LINES} linhas:`);
  for (const o of offenders) console.error(`  ${o.lines}  ${o.file}`);
  process.exit(1);
}
console.log(`✔ Todos os arquivos dentro do limite de ${MAX_LINES} linhas.`);
