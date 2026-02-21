# Task: Generate Structured Customer Service Prompt

**Task ID:** generate-structured-prompt
**Version:** 1.0
**Agent:** @prompt-organizer (Orion)
**Purpose:** Using the `prompt_analysis` from `analyze-prompt`, produce a clean, conflict-free, ordered version of the customer service prompt and generate structural variants for missing dispatch templates.

---

## Pre-Conditions

- `prompt_raw` and `prompt_analysis` must exist in session memory (run `*analyze` first).
- User has not requested a brand-new analysis (use `*analyze` for that).

---

## Execution Steps

### Step 1 — Load Session Data

1. Load `prompt_raw` and `prompt_analysis` from session memory.
2. If not found: respond with `"Nenhum prompt analisado nesta sessão. Use *analyze primeiro."` and HALT.

---

### Step 2 — Resolve Conflicts

For each CONFLICT in `prompt_analysis.conflicts`:
1. Present both conflicting rules to the user:
   ```
   ⚠️ Conflito #N detectado:
   Regra A: "<Rule A text>"
   Regra B: "<Rule B text>"
   Qual delas manter? (1) Regra A  (2) Regra B  (3) Reescrever
   ```
2. Wait for user selection before proceeding to next conflict.
3. Record resolved version in `resolved_rules`.

**CRITICAL:** Do NOT resolve conflicts autonomously. Always ask the user.

---

### Step 3 — Remove Redundancies

1. For each redundancy group in `prompt_analysis`:
   - Keep the most complete version (already identified in analyze-prompt step 4).
   - Remove all REDUNDANT duplicates from the working copy of the prompt.
2. Record total rules removed.

---

### Step 4 — Generate Structural Variants for Gaps

For each GAP in `prompt_analysis.gaps`:
1. Identify which existing template is most similar (e.g., PEDIDO_CONFIRMADO for delivery → model for retirada variant).
2. Create a structural variant: same field structure, adapted labels/fields where the type requires it.
   - Example: delivery template has `ENTREGA / Bairro / Taxa` → retirada variant replaces with `RETIRADA / Horário previsto`.
3. Insert the variant as a new subsection under `TEMPLATES_DISPARO`.
4. Add a comment header: `# VARIANTE GERADA — REVISAR COM A EQUIPE`.

**CRITICAL:** Variants are structural only. No business values, prices, or logic are invented.

---

### Step 5 — Assemble Structured Prompt

Assemble the final prompt using the **mandatory section order**:

```
1. IDENTIDADE / PERSONA
2. OBJETIVO
3. FERRAMENTAS DISPONÍVEIS
4. ESTADOS E FLUXO GERAL
5. REGRAS POR TIPO DE ATENDIMENTO
   5.1 DELIVERY
   5.2 RETIRADA
   5.3 RESERVA
   5.4 EVENTO (se presente)
6. REGRAS DE PREÇO E CÁLCULO
7. REGRAS DE FORMATAÇÃO E COMPORTAMENTO
8. DADOS DO NEGÓCIO
9. TEMPLATES DE DISPARO
```

Rules:
- Use the resolved versions (conflicts resolved in Step 2).
- Use the consolidated versions (redundancies removed in Step 3).
- Include generated variants at the end of section 9 with the comment header.
- Preserve original wording for all non-conflicted, non-redundant rules.
- Do NOT add, remove, or modify any business logic.

---

### Step 6 — Output

1. Display the review report first (same output as `*report`).
2. Then output the full structured prompt as a fenced code block:
   ```
   ---PROMPT ESTRUTURADO---
   [full structured prompt here]
   ---FIM DO PROMPT---
   ```
3. After output:
   - Store the structured prompt as `prompt_structured` in session memory.
   - Inform: `"Prompt estruturado gerado. Use *iterate {ajuste} para refinamentos pontuais."`

---

## Post-Conditions

- `prompt_structured` stored in session memory.
- All conflicts resolved with user input.
- All redundancies removed.
- All gaps addressed with structural variants (marked as needing review).

---

## Error Handling

| Error | Action |
|---|---|
| No `prompt_analysis` in session | `"Use *analyze primeiro para analisar o prompt."` |
| User cancels conflict resolution | Pause generation, keep current state. Resume when user responds. |
| No blocks were identified during analysis | `"O prompt original não tem estrutura suficiente para gerar uma versão organizada."` |

---

## Metadata

```yaml
story: ATD-1
version: 1.0.0
dependencies:
  - analyze-prompt.md
tags:
  - prompt-generation
  - structuring
  - customer-service
created_at: 2026-02-20
```
