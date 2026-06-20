import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";

const TEXT_EXT = new Set([
  ".md", ".ts", ".tsx", ".js", ".mjs", ".cjs", ".json",
  ".css", ".html", ".txt", ".yml", ".yaml", ".py",
]);

// npm remove arquivos ".gitignore" de pacotes publicados; guardamos como
// "gitignore" no template e renomeamos na cópia.
const RENAME: Record<string, string> = { gitignore: ".gitignore" };
const TEXT_NAMES = new Set(["gitignore"]);

function isText(name: string): boolean {
  if (name.startsWith(".") || TEXT_NAMES.has(name)) return true;
  const dot = name.lastIndexOf(".");
  const ext = dot >= 0 ? name.slice(dot) : "";
  return TEXT_EXT.has(ext);
}

export type Vars = Record<string, string>;

/** Substitui ocorrências de {{chave}} pelos valores em vars. */
function applyVars(content: string, vars: Vars): string {
  return content.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
}

/**
 * Copia srcDir -> destDir recursivamente.
 * Arquivos de texto recebem substituição de placeholders; binários são copiados crus.
 */
export function copyTree(srcDir: string, destDir: string, vars: Vars): void {
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir)) {
    const from = join(srcDir, entry);
    const to = join(destDir, RENAME[entry] ?? entry);
    if (statSync(from).isDirectory()) {
      copyTree(from, to, vars);
    } else if (isText(entry)) {
      writeFileSync(to, applyVars(readFileSync(from, "utf8"), vars));
    } else {
      writeFileSync(to, readFileSync(from));
    }
  }
}
