# Task: Generate Prompt Review Report

**Task ID:** generate-review-report
**Version:** 1.0
**Agent:** @prompt-organizer (Orion)
**Purpose:** Produce a structured review report from `prompt_analysis`, summarizing conflicts found, rules consolidated, gaps detected, and variants generated.

---

## Pre-Conditions

- `prompt_analysis` must exist in session memory (run `*analyze` first).

---

## Execution Steps

### Step 1 — Load Analysis Data

1. Load `prompt_analysis` from session memory.
2. If not found: `"Nenhuma análise disponível. Use *analyze primeiro."` and HALT.

---

### Step 2 — Build Report Sections

#### Section A — Conflitos Detectados

- If `prompt_analysis.conflicts` is empty: display `✅ Nenhum conflito encontrado.`
- Otherwise, for each conflict:
  ```
  ⚠️ Conflito #N
  Seção: <block label>
  Regra A: "<first 80 chars>"
  Regra B: "<first 80 chars>"
  Impacto: <brief description>
  ```

#### Section B — Regras Consolidadas

- Display total count of redundant rules removed.
- If zero: `✅ Nenhuma repetição encontrada.`
- Otherwise: `🔁 X regras redundantes removidas — versão mais completa mantida em cada caso.`

#### Section C — Lacunas de Template

- If `prompt_analysis.gaps` is empty: `✅ Todos os tipos possuem template de disparo.`
- Otherwise, for each gap:
  ```
  ❌ Lacuna #N
  Tipo: <dispatch type>
  Mencionado em: <block label>
  Template encontrado: NÃO
  ```

#### Section D — Variantes Estruturais Geradas

- If no variants were generated yet: `ℹ️ Variantes serão geradas em *generate.`
- After `*generate` runs, list each variant:
  ```
  🔧 Variante gerada: <type name>
  Base: <original template used as reference>
  Campos adaptados: <list of changed fields>
  Status: REVISAR COM A EQUIPE
  ```

#### Section E — Resumo Executivo

```
BLOCOS ENCONTRADOS:   X / 14
CONFLITOS:            X
REDUNDÂNCIAS:         X removidas
LACUNAS:              X
VARIANTES GERADAS:    X

RECOMENDAÇÃO: [GO para *generate / AGUARDAR resolução de conflitos]
```

---

### Step 3 — Output

Display the full report in the chat.
After display: `"Use *generate para obter o prompt estruturado ou *iterate {ajuste} para refinamentos."`

---

## Post-Conditions

- Report displayed to user.
- No session state is modified by this task.

---

## Metadata

```yaml
story: ATD-1
version: 1.0.0
dependencies:
  - analyze-prompt.md
tags:
  - report
  - review
  - customer-service
created_at: 2026-02-20
```
