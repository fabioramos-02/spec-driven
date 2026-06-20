"""Exemplo: usar a paleta do DS gov em gráficos (preset dados, ds = "tokens")."""
import json
import re
from pathlib import Path


def carregar_paleta() -> list[str]:
    """Lê as cores dos tokens do DS. Instale com: npm i @design-system-ms/ds-sis"""
    p = Path("node_modules/@design-system-ms/ds-sis/dist/json/tokens.json")
    if not p.exists():
        return ["#244061"]  # fallback até instalar o DS
    dados = json.loads(p.read_text(encoding="utf-8"))
    cores = re.findall(r"#[0-9a-fA-F]{6}", json.dumps(dados))
    return list(dict.fromkeys(cores))[:8]


if __name__ == "__main__":
    print("Paleta DS:", carregar_paleta())
