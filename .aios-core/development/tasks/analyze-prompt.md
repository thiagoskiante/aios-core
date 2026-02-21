# Task: Analyze Customer Service Prompt

**Task ID:** analyze-prompt
**Version:** 1.0
**Agent:** @prompt-organizer (Orion)
**Purpose:** Receive a raw customer service prompt and extract its structural blocks, detect internal conflicts, consolidate repeated rules, and identify types without defined templates.

---

## Pre-Conditions

- A raw prompt in free text has been provided by the user (pasted directly in chat).
- No prior analysis of this prompt exists in the current session (or user explicitly requested re-analysis).

---

## Execution Steps

### Step 1 — Receive and Normalize Input

1. Accept the full raw prompt as provided. Do not truncate or summarize.
2. Store internally as `prompt_raw`.
3. Acknowledge receipt with: `"Prompt recebido. Iniciando análise..."` — no details yet.

---

### Step 2 — Extract Structural Blocks

Scan `prompt_raw` and identify which of the following blocks are present.
For each block found, extract the full text and assign a label.

| Block Label | What to look for |
|---|---|
| `PERSONA` | Agent identity, name, tone, how to refer to the team |
| `OBJETIVO` | Purpose statement, goals of the attendant |
| `FERRAMENTAS` | Tool definitions with name, purpose, when to use |
| `ESTADOS` | State machine (e.g., COLETA / RESUMO / FINALIZADO) |
| `FLUXO_DELIVERY` | Rules and steps specific to delivery orders |
| `FLUXO_RETIRADA` | Rules and steps specific to pickup orders |
| `FLUXO_RESERVA` | Rules and steps specific to table reservations |
| `FLUXO_EVENTO` | Rules and steps specific to events/parties |
| `REGRAS_PRECO` | Pricing rules, calculation methods, rounding |
| `REGRAS_FORMATACAO` | Output format rules, forbidden phrases, tone rules |
| `DADOS_NEGOCIO` | Business hours, address, payment methods, PIX key |
| `EXCECOES` | Special cases: combos, fixed prices, time-based availability |
| `TEMPLATES_DISPARO` | Dispatch templates for tools (e.g., AvisaSupervisão formats) |
| `REGRAS_HARD` | Hard stops, PROIBIDO, NON-NEGOTIABLE, BLOCKER rules |

Mark each block as: `FOUND` / `NOT_FOUND`.

---

### Step 3 — Detect Internal Conflicts

For each pair of rules that address the same scenario, check for contradiction.

**Conflict detection algorithm:**
1. Build a rule index: for each sentence containing an imperative ("deve", "é PROIBIDO", "SEMPRE", "NUNCA", "obrigatório"), extract:
   - Subject (what/who the rule applies to)
   - Condition (when it applies)
   - Action (what must/must not happen)
2. Compare rules with the same Subject + Condition.
3. If two rules prescribe opposite Actions for the same Subject + Condition → flag as CONFLICT.

**For each conflict found, record:**
```
CONFLICT #N
Section: <block label where conflict appears>
Rule A: "<first 80 characters of the conflicting instruction>"
Rule B: "<first 80 characters of the contradicting instruction>"
Impact: <brief description of what could go wrong if both rules are active>
```

---

### Step 4 — Detect and Consolidate Repeated Rules

1. Scan all blocks for semantically identical or near-identical rules.
2. A rule is considered a repetition if it prescribes the same Action for the same Subject + Condition, regardless of phrasing.
3. For each repetition group:
   - Keep the most complete version (longest, most specific).
   - Mark all others as `REDUNDANT`.
   - Record the count of redundancies removed per group.

---

### Step 5 — Detect Types Without Templates

1. Scan `TEMPLATES_DISPARO` block (if found).
2. Cross-reference with `FERRAMENTAS` and `ESTADOS` blocks to identify all dispatch types mentioned (e.g., PEDIDO_CONFIRMADO, SUPORTE_CONFIRMACAO, RESERVA_SOLICITADA, SUPORTE_URGENTE, EVENTO).
3. For each type mentioned anywhere in the prompt:
   - Check if a dispatch template block exists for it.
   - If NOT found → flag as GAP.

**For each gap found, record:**
```
GAP #N
Type: <dispatch type name>
Mentioned in: <block label where it is referenced>
Template found: NO
```

---

### Step 6 — Build Analysis Summary

Compile the internal analysis object `prompt_analysis`:

```
prompt_analysis:
  blocks_found: [list of FOUND block labels]
  blocks_missing: [list of NOT_FOUND block labels]
  conflicts: [list of CONFLICT records]
  redundancies_removed: <total count>
  gaps: [list of GAP records]
  templates_present: [list of dispatch types with templates]
  templates_missing: [list of dispatch types without templates]
```

Store `prompt_analysis` in session memory.

---

### Step 7 — Output

After analysis is complete:
1. Confirm to the user: `"Análise concluída. Use *report para ver o relatório detalhado ou *generate para obter o prompt estruturado."`
2. Do NOT display the full report here — only confirm completion.
3. HALT and await next command.

---

## Post-Conditions

- `prompt_raw` stored in session.
- `prompt_analysis` stored in session.
- User has been informed that analysis is complete.

---

## Error Handling

| Error | Action |
|---|---|
| Prompt too short (< 100 chars) | Ask: "O prompt parece incompleto. Pode colar o conteúdo completo?" |
| No blocks identified at all | Inform: "Não foi possível identificar blocos estruturados. Verifique se o prompt foi colado corretamente." |
| Session already has a prompt | Ask: "Já existe um prompt em análise nesta sessão. Deseja substituir ou usar *iterate para ajustar?" |

---

## Metadata

```yaml
story: ATD-1
version: 1.0.0
dependencies: []
tags:
  - prompt-analysis
  - conflict-detection
  - customer-service
created_at: 2026-02-20
```
