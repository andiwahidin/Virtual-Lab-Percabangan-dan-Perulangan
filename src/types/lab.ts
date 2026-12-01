export type Language = 'c' | 'cpp' | 'python';

export type TopicId =
  | 'if'
  | 'if-else'
  | 'switch-case'
  | 'for'
  | 'while'
  | 'do-while';

export type TopicCategory = 'percabangan' | 'perulangan';

export type ActiveTab =
  | 'home'
  | 'materi'
  | 'simulator'
  | 'prosedur'
  | 'lkpd'
  | 'pengembang';

export type ExecutionPhase =
  | 'init'
  | 'condition'
  | 'body'
  | 'update'
  | 'output'
  | 'jump'
  | 'end';

export interface VariableSnapshot {
  name: string;
  type: Record<Language, string>;
  value: string;
  changed: boolean;
}

export interface TraceRow {
  stepLabel: string;
  variables: Record<string, string>;
  condition: string;
  result: string;
  output: string;
}

export interface ExecutionStep {
  stepNumber: number;
  lineNumber: Record<Language, number>;
  nodeId: string;
  edgeId?: string;
  phase: ExecutionPhase;
  phaseLabel: string;
  conditionExpr?: string;
  conditionResult?: boolean | null;
  variables: VariableSnapshot[];
  output: string[];
  iteration?: number;
  explanation: string;
  traceRow?: TraceRow;
}

// --- Real-Time Mini Interpreter Types (C / C++ / Python) ---

export type RuntimeValue = number | string | boolean;

export interface InterpreterVariableState {
  name: string;
  type: string;
  value: string;
  previousValue?: string;
  changed: boolean;
}

export interface InterpreterStep {
  stepNumber: number;
  lineNumber: number; // 1-indexed source line
  codeLine: string;
  action: string;
  conditionExpr?: string;
  conditionResult?: boolean;
  variables: InterpreterVariableState[];
  output: string[];
  explanation: string;
}

export interface InterpreterResult {
  success: boolean;
  error?: {
    line: number;
    message: string;
  };
  steps: InterpreterStep[];
  finalVariables: Record<string, RuntimeValue>;
  output: string[];
  truncated?: boolean;
}

// --- Strict Compiler & Troubleshooting Diagnostics ---

export type CompileSeverity = 'error' | 'warning';

export type CompilerEngineId =
  | 'pyodide-wasm'
  | 'strict-c'
  | 'strict-cpp'
  | 'strict-python-local';

export interface CompileDiagnostic {
  severity: CompileSeverity;
  line: number;
  column?: number;
  codeLine: string;
  message: string;
  troubleshootingTip: string;
}

export interface StrictCompileResult {
  success: boolean;
  engine: CompilerEngineId;
  engineLabel: string;
  diagnostics: CompileDiagnostic[];
  steps: InterpreterStep[];
  finalVariables: Record<string, RuntimeValue>;
  output: string[];
  truncated?: boolean;
  durationMs: number;
}

export type SimulationStage = 'fill-in' | 'debug' | 'independent';

export interface StudioFillInSpec {
  title: string;
  scenario: string;
  instructions: string[];
  hint: Record<Language, string>;
  starterCode: Record<Language, string>;
  unitTests: CodingUnitTestCase[];
}

export interface DebugCaseSpec {
  id: string;
  title: string;
  bugCategory: 'compile' | 'logic';
  symptom: string;
  hint: Record<Language, string>;
  buggyCode: Record<Language, string>;
  unitTests: CodingUnitTestCase[];
}

export interface StudioIndependentSpec {
  title: string;
  scenario: string;
  requirements: string[];
  hint: Record<Language, string>;
  minimalCode: Record<Language, string>;
  unitTests: CodingUnitTestCase[];
}

export interface TopicStudioSpec {
  topicId: TopicId;
  fillIn: StudioFillInSpec;
  debugCases: DebugCaseSpec[];
  independent: StudioIndependentSpec;
}

// --- Automated Unit Testing Types for Interactive LKPD ---

export interface CodingUnitTestCase {
  id: string;
  name: string;
  description: string;
  /** Variable overrides injected into the student's code before execution */
  inputOverrides: Record<string, RuntimeValue>;
  /** Expected final variable values (optional) */
  expectedVariables?: Record<string, RuntimeValue>;
  /** Expected lines or substrings in console output (optional) */
  expectedOutputContains?: string[];
  /** Exact expected console output lines (optional) */
  expectedOutputExact?: string[];
}

export interface UnitTestOutcome {
  testId: string;
  name: string;
  description: string;
  passed: boolean;
  inputsSummary: string;
  expectedSummary: string;
  actualSummary: string;
  errorMessage?: string;
}

export interface LkpdCodingChallenge {
  id: string;
  title: string;
  problemStatement: string;
  requirements: string[];
  starterCode: Record<Language, string>;
  solutionHint: Record<Language, string>;
  unitTests: CodingUnitTestCase[];
}

export interface TopicParams {
  // if
  totalBelanja: number;
  batasDiskon: number;
  // if-else
  nilai: number;
  // switch-case
  pilihan: number;
  pakaiBreak: boolean;
  // for
  awal: number;
  batas: number;
  langkah: number;
  // while
  isiAwal: number;
  kapasitas: number;
  debit: number;
  // do-while
  energiAwal: number;
  targetEnergi: number;
  tambahEnergi: number;
}

export interface ParamPreset {
  id: string;
  label: string;
  description: string;
  params: Partial<TopicParams>;
}

export interface MisconceptionItem {
  id: string;
  title: string;
  wrongCode: string;
  rightCode: string;
  explanation: string;
  simParams?: Partial<TopicParams>;
  simLang?: Language;
}

export interface CaseScenarioSpec {
  title: string;
  context: string;
  inputsSummary: string;
  logicRule: string;
  goal: string;
}

export interface SyntaxAnatomyItem {
  part: string;
  role: string;
}

export interface WorkedExampleSpec {
  caption: string;
  code: Record<Language, string>;
  output: string;
}

export interface TopicConfig {
  id: TopicId;
  category: TopicCategory;
  categoryLabel: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  caseTitle: string;
  caseScenario: CaseScenarioSpec;
  conceptSummary: string;
  analogy: string;
  syntaxTemplates: Record<Language, string>;
  syntaxAnatomy: SyntaxAnatomyItem[];
  workedExample: WorkedExampleSpec;
  syntaxNotes: Record<Language, string>;
  keyPoints: string[];
  presets: ParamPreset[];
  misconceptions: MisconceptionItem[];
  traceColumns: string[];
}

export interface GuidedExperiment {
  id: string;
  title: string;
  instruction: string;
  simParams: Partial<TopicParams>;
  simLang?: Language;
  question: string;
  inputType: 'text' | 'number' | 'select';
  options?: string[];
  expectedAnswer: string;
  hint: string;
}

export interface TraceTableSpec {
  instruction: string;
  codeSnippet: Record<Language, string>;
  columns: string[];
  rows: {
    id: string;
    label: string;
    givenCells: Record<string, string>;
    expectedCells: Record<string, string>;
  }[];
}

export interface LkpdQuizQuestion {
  id: string;
  type: 'mcq' | 'fill';
  prompt: string;
  codeSnippet?: Record<Language, string>;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  explanation: string;
}

export interface LkpdTopicData {
  topicId: TopicId;
  code: string;
  title: string;
  duration: string;
  learningObjectives: string[];
  experiments: GuidedExperiment[];
  traceTable: TraceTableSpec;
  codingChallenge: LkpdCodingChallenge;
  quiz: LkpdQuizQuestion[];
  reflectionPrompts: {
    id: string;
    question: string;
    placeholder: string;
  }[];
}

export interface StudentIdentity {
  nama: string;
  kelas: string;
  absen: string;
  tanggal: string;
}

export interface SimulationCodeSnapshot {
  mode: 'guided' | 'interpreter';
  language: Language;
  code: string;
  output: string[];
  updatedAt: string;
}

export interface TopicProgress {
  experimentAnswers: Record<string, string>;
  experimentChecked: Record<string, boolean>;
  traceCells: Record<string, string>; // key: `${rowId}__${col}`
  traceChecked: boolean;
  codingCode: Partial<Record<Language, string>>;
  codingPassedCount: number;
  codingTotalTests: number;
  codingChecked: boolean;
  quizAnswers: Record<string, string>;
  quizChecked: boolean;
  reflections: Record<string, string>;
  simulationSnapshot?: SimulationCodeSnapshot;
}

export type AllLkpdProgress = Record<TopicId, TopicProgress>;
