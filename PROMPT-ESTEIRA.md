# Prompt-alvo — Construir `@fabioramos_02/create-esteira-gov`

> Gerado via `/prompt` (Arquiteto de Prompts) em 2026-06-20. V3 (pendências resolvidas + presets generalizados).
> Cole este prompt num Claude Code apontado para este repo para construir o pacote.
> Inspiração simplificada de github.com/igoruehara/spec-driven (14 skills → 4 agentes + 1 orquestrador).

---

# Construir pacote npm `@fabioramos_02/create-esteira-gov` — template spec-driven multi-agente para Claude Code

## 1. Papel da IA
Você é **Arquiteto de Plataforma + Engenheiro de DX (Developer Experience)** sênior.
Domínio: Claude Code (skills, subagentes), scaffolding npm, governo digital MS.

## 2. Objetivo
Criar um pacote npm público que, via `npx @fabioramos_02/create-esteira-gov <nome> --preset <preset>`,
faz scaffold de um projeto novo já equipado com uma **esteira spec-driven de 4 agentes Claude**
(Especificar → Planejar → Implementar → Validar). O **core da esteira é agnóstico de linguagem e
escopo**; a variabilidade (stack, tipo de projeto) vive em **presets** plugáveis.

## 3. Contexto

**Dados fornecidos (resolvidos):**
- Repo destino: `C:\Users\Fabio\Documents\SETDIG\2026\projetos\spec-driven` (existe, vazio)
- Nome do pacote: `@fabioramos_02/create-esteira-gov` — **público**.
- Design System gov: `@design-system-ms/ds-sis@^0.1.0`. Pontos de entrada:
  - `@design-system-ms/ds-sis/css` → CSS pronto (`dist/css/ds-sis.css`)
  - `@design-system-ms/ds-sis` → JS / Web Components (`dist/js/ds-sis.js`)
  - `@design-system-ms/ds-sis/tokens` → **tokens JSON** Style Dictionary (`dist/json/tokens.json`)
  - Estado do DS: 10/41 componentes implementados — usar tokens como base sempre; web components quando existirem.
- Inspiração (simplificar, NÃO copiar): github.com/igoruehara/spec-driven (14 skills).

**Suposições explícitas:**
- Esteira roda dentro do Claude Code (skills em `.claude/skills/`), não é runtime próprio.
- "Pacote npm" = CLI de scaffold (`create-*`), não biblioteca de runtime.
- CLI em Node ≥ 18, ESM, TypeScript.
- Cada arquivo do template e do CLI: **≤ 250 linhas**, 1 responsabilidade.

**Stack do CLI:**
- Node + TypeScript, sem framework pesado (`node:fs`, `node:path`; opcional `prompts` p/ wizard de preset).

## 4. Regras e padrões
- **SRP**: 1 arquivo = 1 responsabilidade. **Máx 250 linhas/arquivo** (CLI e template) — com verificação automática.
- Clean Code, Conventional Commits, GitHub Flow.
- Esteira **didática**: cada SKILL.md explica em ≤ 1 tela o que faz, o que lê e o que produz.
- **Economia de token**: skills curtas, sem redundância; orquestrador só encadeia, não duplica conteúdo.
- Design System: consumir tokens/CSS/web components do DS gov; **nunca** hardcode de cores/espaçamentos.
- Acessibilidade WCAG AA nos presets de interface (gov / Lei 13.460).

## 4.5 Estratégia (modo planejamento)
Ordem de execução com dependências:
1. **Contratos da esteira** (artefatos entre agentes) — bloqueia tudo.
2. **Contrato de preset** (`preset.json`) — bloqueia presets e agentes implementar/validar.
3. **Scaffold do CLI** (`bin/`, parser de args, copiador de template + preset).
4. **Template base** (core agnóstico: CLAUDE.md, specs/, skills/).
5. **4 SKILL.md + orquestrador** (dependem dos passos 1 e 2).
6. **Presets** `app`, `bi`, `dados`, `prototipo`, `blank` (dependem do passo 2 e 4).
7. **Verificação** (script 250 linhas + lint) e **README didático**.
Decisão irreversível: estrutura do `preset.json` (definir bem no passo 2; mudar depois quebra presets).

### Contratos da esteira (fonte da verdade — passo 1)
Cada agente lê e escreve arquivos versionados em `specs/NNNN-<slug>/`:

| # | Agente (skill)   | Lê                | Produz             | Definição de pronto                                |
|---|------------------|-------------------|--------------------|----------------------------------------------------|
| 1 | `/especificar`   | demanda (texto)   | `spec.md`          | objetivo, escopo, critérios de aceite (AC) testáveis |
| 2 | `/planejar`      | `spec.md`+preset  | `plano.md`         | árvore de arquivos, contratos, camadas, cada arquivo ≤250 linhas |
| 3 | `/implementar`   | `plano.md`+preset | código no projeto  | compila, segue DS, 1 resp/arquivo, roda `preset.comandos.check` |
| 4 | `/validar`       | `spec.md`+código  | `validacao.md`     | AC checados, `lint`+`test`+limite linhas ok        |
|   | `/esteira` (orq) | demanda           | encadeia 1→4       | handoff explícito entre etapas via arquivos        |

### Contrato de preset (fonte da verdade — passo 2)
`presets/<nome>/preset.json`:
```json
{
  "nome": "app",
  "descricao": "App web gov acessível",
  "linguagem": "typescript",
  "stack": ["next", "react"],
  "ds": "css+wc",
  "comandos": { "check": "npm run build", "lint": "npm run lint", "test": "npm test" }
}
```
- `ds`: como consome o Design System — `css+wc` (interface) | `tokens` (BI/dados/charts) | `none`.
- `/planejar`, `/implementar`, `/validar` leem `preset.json` e adaptam stack + comandos.
- **Adicionar linguagem/escopo novo = nova pasta `presets/<nome>/` + `preset.json`. Zero mudança nos agentes.**

### Presets iniciais
| Preset      | Escopo                   | Linguagem | DS        | Rigor validação        |
|-------------|--------------------------|-----------|-----------|------------------------|
| `app`       | App web gov acessível    | TS        | css+wc    | WCAG AA + test + lint  |
| `bi`        | Dashboard / Power BI     | —/DAX     | tokens    | modelagem + tema tokens|
| `dados`     | ETL + análise            | Python    | tokens    | lint + reprodutibilidade |
| `prototipo` | Protótipo rápido         | TS/HTML   | css       | só lint (sem teste)    |
| `blank`     | Só esteira (escolhe stack)| —        | none      | mínimo                 |

## 5. Plano de execução
1. Definir templates `spec.md`, `plano.md`, `validacao.md` em `template/specs/_templates/`.
2. Definir schema do `preset.json` + 1 preset de exemplo completo.
3. CLI `bin/index.ts`: parse `<nome>` + `--preset`; copiar `template/` (core) + `presets/<preset>/template/` → destino; substituir placeholders (`{{nome}}`); se sem `--preset`, wizard.
4. `template/CLAUDE.md`: convenções (SRP, 250 linhas, DS gov, Conventional Commits, fluxo da esteira, como ler `preset.json`).
5. Escrever 4 skills + `/esteira` em `template/.claude/skills/<nome>/SKILL.md` — frontmatter `name:` **minúsculo-com-hífen = nome da pasta** (evita erro "Unknown command").
6. Hookup DS: helper que, conforme `preset.ds`, gera import de `@design-system-ms/ds-sis/css` (interface) ou carrega `@design-system-ms/ds-sis/tokens` (BI/dados → tema/paleta de gráfico).
7. Criar os 5 presets (só o que difere entre eles).
8. `scripts/check-limits.mjs`: falha se algum arquivo > 250 linhas; entra no `npm run check` e no CI.
9. `README.md` didático: diagrama Mermaid da esteira + passo a passo + como criar preset novo.
10. `package.json` com `bin`, `files`, `publishConfig.access=public`, instruções de publicação.

### Modo execução
- Priorize artefatos utilizáveis sobre explicação.
- Gere código completo, sem placeholder genérico.
- Output pronto para `npm publish --access public`.

## 6. Critérios de qualidade (definição de pronto)
- [ ] `npx @fabioramos_02/create-esteira-gov teste --preset app` gera projeto que abre no Claude Code com 5 skills resolvendo (`/especificar`, `/planejar`, `/implementar`, `/validar`, `/esteira`).
- [ ] Todo `SKILL.md` tem `name:` minúsculo-com-hífen = nome da pasta.
- [ ] `npm run check` falha se algum arquivo > 250 linhas.
- [ ] Nenhuma cor/espaçamento hardcoded — tudo via `@design-system-ms/ds-sis`.
- [ ] Cada agente lê/produz exatamente o artefato do contrato (passo 1) e respeita `preset.json` (passo 2).
- [ ] Os 5 presets geram projeto válido; adicionar um 6º preset não exige tocar nos agentes.
- [ ] README tem diagrama Mermaid + exemplo de ponta a ponta + guia "criar preset".

## 7. Ferramentas
- `node:fs`/`node:path` (copiador), opcional `prompts` (wizard de preset).
- Mermaid (diagrama no README).
- CI: GitHub Actions rodando `npm run check` + lint.

## 8. Formato de saída
1. Árvore de arquivos final do pacote (CLI + template core + presets) em codeblock.
2. Código completo de cada arquivo, um codeblock por arquivo, com caminho como título.
3. Conteúdo das 5 skills (4 agentes + orquestrador) e do schema `preset.json`.
4. `README.md` com diagrama Mermaid + guia de criação de preset.
5. Comandos finais de publicação (`npm publish --access public`).

## Glossário (modo aprendizado)
- **Spec-driven (SDD):** a especificação é a fonte da verdade; código deriva dela. Reduz retrabalho e alucinação do agente.
- **Esteira:** pipeline de etapas encadeadas com handoff via arquivos — cada agente só começa quando o anterior entregou seu artefato.
- **Preset:** pacote de configuração (stack + comandos + modo DS) que torna a esteira agnóstica de linguagem/escopo. Core não muda; só se adiciona preset.
- **Style Dictionary / tokens JSON:** tokens de design em JSON neutro — consumível por web, Power BI, Python, etc. (por isso serve multi-escopo).
- **Scaffold (`create-*`):** CLI que gera a estrutura inicial de um projeto a partir de um template.
