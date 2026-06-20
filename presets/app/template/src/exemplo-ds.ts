// Exemplo de consumo do Design System gov (preset app, ds = "css+wc").
// 1) CSS base do DS:
import "@design-system-ms/ds-sis/css";
// 2) Web components do DS (use as tags no HTML, ex.: <ds-button>):
import "@design-system-ms/ds-sis";

// Regra: nunca hardcode cor/espaçamento — use classes/tokens do DS.
export const dica =
  "Veja o README de @design-system-ms/ds-sis para a lista de componentes disponíveis.";
