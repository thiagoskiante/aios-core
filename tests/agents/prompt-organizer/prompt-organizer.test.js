/**
 * Prompt Organizer Agent — Test Suite
 * Story: ATD-1
 *
 * Tests validate the structural contract of the agent definition and task files:
 * - Agent YAML structure and required fields
 * - Command definitions (analyze, generate, report, iterate)
 * - Task file presence and required sections
 * - Non-inventive constraint documented
 * - Iteration context persistence documented
 */

const fs = require('fs').promises;
const path = require('path');
const yaml = require('js-yaml');

const AGENTS_PATH = path.join(__dirname, '../../../.aios-core/development/agents');
const TASKS_PATH = path.join(__dirname, '../../../.aios-core/development/tasks');

/**
 * Extracts the YAML block from an agent .md file
 */
async function loadAgentYaml(agentId) {
  const filePath = path.join(AGENTS_PATH, `${agentId}.md`);
  const content = await fs.readFile(filePath, 'utf8');
  const yamlMatch = content.match(/```yaml[\r\n]+([\s\S]*?)[\r\n]+```/);
  if (!yamlMatch) {
    throw new Error(`No YAML block found in ${agentId}.md`);
  }
  return yaml.load(yamlMatch[1]);
}

/**
 * Reads a task file and returns its full content
 */
async function loadTaskFile(taskName) {
  const filePath = path.join(TASKS_PATH, taskName);
  return fs.readFile(filePath, 'utf8');
}

describe('Prompt Organizer Agent — Structure (ATD-1)', () => {
  let agentYaml;

  beforeAll(async () => {
    agentYaml = await loadAgentYaml('prompt-organizer');
  });

  // AC 1 — Agent YAML loads and has required top-level fields
  test('agent YAML is valid and has required fields', () => {
    expect(agentYaml).toBeDefined();
    expect(agentYaml.agent).toBeDefined();
    expect(agentYaml.agent.id).toBe('prompt-organizer');
    expect(agentYaml.agent.name).toBeDefined();
    expect(agentYaml.agent.title).toBeDefined();
    expect(agentYaml.agent.icon).toBeDefined();
    expect(agentYaml.persona).toBeDefined();
    expect(agentYaml.commands).toBeDefined();
  });

  // AC 2 — Primary commands are present with correct visibility
  test('commands *analyze, *generate, *report, *iterate are defined', () => {
    const commandNames = agentYaml.commands.map((c) => c.name);
    expect(commandNames).toContain('analyze');
    expect(commandNames).toContain('generate');
    expect(commandNames).toContain('report');
    expect(commandNames).toContain('iterate');
    expect(commandNames).toContain('help');
    expect(commandNames).toContain('exit');
  });

  // AC 2 — Key commands have [key] visibility for quick access
  test('analyze, generate, iterate have key visibility', () => {
    const keyCommands = agentYaml.commands
      .filter((c) => Array.isArray(c.visibility) && c.visibility.includes('key'))
      .map((c) => c.name);

    expect(keyCommands).toContain('analyze');
    expect(keyCommands).toContain('generate');
    expect(keyCommands).toContain('iterate');
  });

  // AC 9 — Non-inventive constraint is in persona core_principles
  test('non-inventive principle is documented in persona', () => {
    const principles = agentYaml.persona.core_principles;
    expect(Array.isArray(principles)).toBe(true);
    const hasNonInventive = principles.some(
      (p) => p.toLowerCase().includes('non-inventive') || p.toLowerCase().includes('nunca cria')
    );
    expect(hasNonInventive).toBe(true);
  });

  // AC 10 — Iterate command has args definition
  test('*iterate command has args field defined', () => {
    const iterateCmd = agentYaml.commands.find((c) => c.name === 'iterate');
    expect(iterateCmd).toBeDefined();
    expect(iterateCmd.args).toBeDefined();
  });

  // Dependencies — task files are listed
  test('agent dependencies include all three task files', () => {
    const taskDeps = agentYaml.dependencies?.tasks ?? [];
    expect(taskDeps).toContain('analyze-prompt.md');
    expect(taskDeps).toContain('generate-structured-prompt.md');
    expect(taskDeps).toContain('generate-review-report.md');
  });
});

describe('Prompt Organizer Tasks — Structure (ATD-1)', () => {
  // T2 — analyze-prompt.md
  describe('analyze-prompt.md', () => {
    let content;

    beforeAll(async () => {
      content = await loadTaskFile('analyze-prompt.md');
    });

    // AC 2 — 14 block labels defined
    test('contains all 14 block labels to extract', () => {
      const requiredBlocks = [
        'PERSONA', 'OBJETIVO', 'FERRAMENTAS', 'ESTADOS',
        'FLUXO_DELIVERY', 'FLUXO_RETIRADA', 'FLUXO_RESERVA', 'FLUXO_EVENTO',
        'REGRAS_PRECO', 'REGRAS_FORMATACAO', 'DADOS_NEGOCIO',
        'EXCECOES', 'TEMPLATES_DISPARO', 'REGRAS_HARD'
      ];
      requiredBlocks.forEach((block) => {
        expect(content).toContain(block);
      });
    });

    // AC 3 — Conflict record format with 80-char location
    test('conflict record format specifies 80-character location', () => {
      expect(content).toContain('80');
      expect(content).toContain('CONFLICT');
    });

    // AC 5 — Gap detection for types without templates
    test('gap detection section is present', () => {
      expect(content).toContain('GAP');
      expect(content).toContain('Template found: NO');
    });

    test('stores prompt_raw and prompt_analysis in session memory', () => {
      expect(content).toContain('prompt_raw');
      expect(content).toContain('prompt_analysis');
    });
  });

  // T3 — generate-structured-prompt.md
  describe('generate-structured-prompt.md', () => {
    let content;

    beforeAll(async () => {
      content = await loadTaskFile('generate-structured-prompt.md');
    });

    // AC 7 — Mandatory section order defined
    test('defines mandatory 9-section output order', () => {
      expect(content).toContain('IDENTIDADE');
      expect(content).toContain('FERRAMENTAS DISPONÍVEIS');
      expect(content).toContain('TEMPLATES DE DISPARO');
    });

    // AC 6 — Structural variants are generated and marked
    test('variants are marked as REVISAR COM A EQUIPE', () => {
      expect(content).toContain('REVISAR COM A EQUIPE');
      expect(content).toContain('# VARIANTE GERADA');
    });

    // AC 9 — Non-inventive constraint documented in task
    test('task explicitly states no business logic is invented', () => {
      const hasConstraint =
        content.includes('No business values') ||
        content.includes('Variants are structural only') ||
        content.includes('no business logic');
      expect(hasConstraint).toBe(true);
    });

    // Conflict resolution requires user input
    test('conflict resolution requires user input (not autonomous)', () => {
      expect(content).toContain('CRITICAL');
      const hasUserResolution =
        content.includes('Always ask the user') ||
        content.includes('Wait for user selection');
      expect(hasUserResolution).toBe(true);
    });

    // AC 10 — prompt_structured stored in session
    test('stores prompt_structured in session memory', () => {
      expect(content).toContain('prompt_structured');
    });
  });

  // T4 — generate-review-report.md
  describe('generate-review-report.md', () => {
    let content;

    beforeAll(async () => {
      content = await loadTaskFile('generate-review-report.md');
    });

    // AC 8 — Report has all 4 required sections
    test('report has all 4 required sections', () => {
      expect(content).toContain('Conflitos');
      expect(content).toContain('Consolidadas');
      expect(content).toContain('Lacunas');
      expect(content).toContain('Variantes');
    });

    // AC 8 — Executive summary with GO recommendation
    test('report includes executive summary with GO/AGUARDAR recommendation', () => {
      expect(content).toContain('GO');
      expect(content).toContain('BLOCOS ENCONTRADOS');
    });

    test('report does not modify session state', () => {
      expect(content).toContain('No session state is modified');
    });
  });
});
