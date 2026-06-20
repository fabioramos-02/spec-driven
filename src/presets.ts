import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

export type DsMode = "css+wc" | "css" | "tokens" | "none";

export interface Preset {
  nome: string;
  descricao: string;
  linguagem: string;
  stack: string[];
  ds: DsMode;
  comandos: { check: string; lint: string; test: string };
  /** Caminho absoluto da pasta do preset (preenchido ao carregar). */
  dir: string;
}

export function presetsDir(pkgRoot: string): string {
  return join(pkgRoot, "presets");
}

/** Lista nomes de presets válidos (pastas com preset.json). */
export function listPresets(pkgRoot: string): string[] {
  const dir = presetsDir(pkgRoot);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => existsSync(join(dir, n, "preset.json")))
    .sort();
}

/** Carrega e valida um preset pelo nome. */
export function loadPreset(pkgRoot: string, nome: string): Preset {
  const dir = join(presetsDir(pkgRoot), nome);
  const file = join(dir, "preset.json");
  if (!existsSync(file)) {
    const disp = listPresets(pkgRoot).join(", ") || "(nenhum)";
    throw new Error(`Preset "${nome}" não encontrado. Disponíveis: ${disp}`);
  }
  const data = JSON.parse(readFileSync(file, "utf8")) as Omit<Preset, "dir">;
  if (!data.nome || !data.comandos) {
    throw new Error(`preset.json inválido em ${file}: faltam campos obrigatórios.`);
  }
  return { ...data, dir };
}

/** Pasta template/ do preset, se existir. */
export function presetTemplateDir(preset: Preset): string | null {
  const t = join(preset.dir, "template");
  return existsSync(t) && statSync(t).isDirectory() ? t : null;
}
