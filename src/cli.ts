import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { listPresets, loadPreset, presetTemplateDir, type Preset } from "./presets.js";
import { copyTree } from "./copy.js";
import { pickPreset } from "./wizard.js";

// dist/src/cli.js -> raiz do pacote (onde vivem template/ e presets/)
const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

interface Args {
  nome?: string;
  preset?: string;
  help: boolean;
}

function parseArgs(argv: string[]): Args {
  const a: Args = { help: false };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === "--help" || t === "-h") a.help = true;
    else if (t === "--preset" || t === "-p") a.preset = argv[++i];
    else if (!t.startsWith("-") && !a.nome) a.nome = t;
  }
  return a;
}

function usage(): void {
  console.log(`
create-esteira-gov — scaffold de esteira spec-driven (gov MS)

Uso:
  npx @fabioramos_02/create-esteira-gov <nome> [--preset <preset>]

Presets: ${listPresets(pkgRoot).join(", ") || "(nenhum)"}
`);
}

export async function run(argv: string[]): Promise<void> {
  const args = parseArgs(argv);
  if (args.help || !args.nome) {
    usage();
    if (!args.nome) process.exitCode = 1;
    return;
  }

  const dest = resolve(process.cwd(), args.nome);
  if (existsSync(dest) && readdirSync(dest).length > 0) {
    throw new Error(`Diretório "${args.nome}" já existe e não está vazio.`);
  }

  const preset = args.preset ?? (await pickPreset(listPresets(pkgRoot)));
  const cfg = loadPreset(pkgRoot, preset);
  const vars = { nome: args.nome, preset: cfg.nome };

  mkdirSync(dest, { recursive: true });
  copyTree(join(pkgRoot, "template"), dest, vars); // core agnóstico
  const pt = presetTemplateDir(cfg);
  if (pt) copyTree(pt, dest, vars); // overlay do preset

  writeManifest(dest, cfg);
  printNext(args.nome, cfg);
}

/** Grava .esteira/preset.json no projeto p/ os agentes lerem stack/comandos. */
function writeManifest(dest: string, cfg: Preset): void {
  const { dir: _omit, ...manifest } = cfg;
  mkdirSync(join(dest, ".esteira"), { recursive: true });
  writeFileSync(join(dest, ".esteira", "preset.json"), JSON.stringify(manifest, null, 2) + "\n");
}

function printNext(nome: string, cfg: Preset): void {
  console.log(`
✔ Projeto "${nome}" criado (preset: ${cfg.nome} — ${cfg.descricao}).

Próximos passos:
  cd ${nome}
  # abra no Claude Code e rode a esteira completa:  /esteira
  # ou etapa a etapa:  /especificar -> /planejar -> /implementar -> /validar
`);
}
