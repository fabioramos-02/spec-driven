// Gera um tema do Power BI a partir dos tokens do DS gov (preset bi, ds = "tokens").
// Requer: npm i @design-system-ms/ds-sis
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

let tokens;
try {
  tokens = require("@design-system-ms/ds-sis/tokens");
} catch {
  console.log("Instale o DS primeiro: npm i @design-system-ms/ds-sis");
  process.exit(0);
}

function extrairCores(t) {
  // tokens.json segue o formato Style Dictionary — ajuste conforme a estrutura real.
  const cores = JSON.stringify(t).match(/#[0-9a-fA-F]{6}/g) || [];
  return [...new Set(cores)].slice(0, 8);
}

const tema = {
  name: "DS-MS",
  dataColors: extrairCores(tokens),
  background: "#FFFFFF",
};

writeFileSync("tema/tema-powerbi.json", JSON.stringify(tema, null, 2) + "\n");
console.log("✔ tema/tema-powerbi.json gerado a partir dos tokens do DS.");
