import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

/** Pergunta interativamente qual preset usar quando nenhum foi passado. */
export async function pickPreset(presets: string[]): Promise<string> {
  if (presets.length === 0) throw new Error("Nenhum preset disponível no pacote.");
  if (presets.length === 1) return presets[0];

  const rl = createInterface({ input: stdin, output: stdout });
  try {
    stdout.write("\nPresets disponíveis:\n");
    presets.forEach((p, i) => stdout.write(`  ${i + 1}) ${p}\n`));
    const ans = (await rl.question("Escolha (número ou nome): ")).trim();
    const byIndex = presets[Number(ans) - 1];
    if (byIndex) return byIndex;
    if (presets.includes(ans)) return ans;
    throw new Error(`Opção inválida: "${ans}".`);
  } finally {
    rl.close();
  }
}
