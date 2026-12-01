import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bug,
  CheckCircle2,
  Code2,
  Cpu,
  Eye,
  EyeOff,
  FlaskConical,
  Loader2,
  Lock,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SIMULATION_LABS } from '../data/simulationLabs';
import {
  getPyodideStatus,
  PyodideLoadStatus,
  subscribePyodideStatus,
} from '../engine/pyodideRunner';
import {
  compileAndExecuteStrict,
  runStrictUnitTests,
} from '../engine/strictCompiler';
import {
  Language,
  SimulationCodeSnapshot,
  SimulationStage,
  StrictCompileResult,
  TopicId,
  UnitTestOutcome,
} from '../types/lab';

interface CodingStudioProps {
  topicId: TopicId;
  language: Language;
  initialCustomCode?: string | null;
  onClearInitialCode?: () => void;
  onCodeStateChange?: (snapshot: SimulationCodeSnapshot) => void;
  onGoToLkpd: () => void;
}

const DRAFTS_STORAGE_KEY = 'lab_virtual_studio_drafts_v1';
const SOLVED_STORAGE_KEY = 'lab_virtual_studio_solved_v1';

function loadJsonMap<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, T>;
  } catch {
    return {};
  }
}

function saveJsonMap<T>(key: string, data: Record<string, T>) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

export function CodingStudio({
  topicId,
  language,
  initialCustomCode,
  onClearInitialCode,
  onCodeStateChange,
  onGoToLkpd,
}: CodingStudioProps) {
  const lab = SIMULATION_LABS[topicId];

  const [stage, setStage] = useState<SimulationStage>('fill-in');
  const [bugIndex, setBugIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    loadJsonMap<string>(DRAFTS_STORAGE_KEY)
  );
  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>(() =>
    loadJsonMap<boolean>(SOLVED_STORAGE_KEY)
  );

  const [showHint, setShowHint] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [pyStatus, setPyStatus] = useState<PyodideLoadStatus>(() =>
    getPyodideStatus()
  );

  const [compileResult, setCompileResult] =
    useState<StrictCompileResult | null>(null);
  const [testOutcomes, setTestOutcomes] = useState<UnitTestOutcome[] | null>(
    null
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showDebugger, setShowDebugger] = useState(true);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return subscribePyodideStatus(setPyStatus);
  }, []);

  const activeBug = lab.debugCases[Math.min(bugIndex, lab.debugCases.length - 1)];

  const missionKey = useMemo(() => {
    if (stage === 'debug') return `${topicId}:debug:${activeBug.id}`;
    return `${topicId}:${stage}`;
  }, [topicId, stage, activeBug.id]);

  const draftKey = `${missionKey}:${language}`;

  const defaultCode = useMemo(() => {
    if (stage === 'fill-in') return lab.fillIn.starterCode[language];
    if (stage === 'debug') return activeBug.buggyCode[language];
    return lab.independent.minimalCode[language];
  }, [lab, stage, activeBug, language]);

  const activeCode = drafts[draftKey] ?? defaultCode;

  const activeUnitTests = useMemo(() => {
    if (stage === 'fill-in') return lab.fillIn.unitTests;
    if (stage === 'debug') return activeBug.unitTests;
    return lab.independent.unitTests;
  }, [lab, stage, activeBug]);

  const activeHint = useMemo(() => {
    if (stage === 'fill-in') return lab.fillIn.hint[language];
    if (stage === 'debug') return activeBug.hint[language];
    return lab.independent.hint[language];
  }, [lab, stage, activeBug, language]);

  // Reset UI states cleanly when switching topic, stage, bug, or language
  useEffect(() => {
    setCompileResult(null);
    setTestOutcomes(null);
    setStepIdx(0);
    setIsPlaying(false);
    setShowHint(false);
  }, [topicId, stage, bugIndex, language]);

  // Keep bugIndex valid when topic changes
  useEffect(() => {
    setBugIndex(0);
  }, [topicId]);

  // Support injected custom code from LKPD ("Visualisasikan di Simulasi")
  useEffect(() => {
    if (initialCustomCode) {
      setStage('independent');
      const targetKey = `${topicId}:independent:${language}`;
      setDrafts((prev) => {
        const next = { ...prev, [targetKey]: initialCustomCode };
        saveJsonMap(DRAFTS_STORAGE_KEY, next);
        return next;
      });
      onClearInitialCode?.();
    }
  }, [initialCustomCode, topicId, language, onClearInitialCode]);

  const updateActiveCode = useCallback(
    (nextCode: string) => {
      setDrafts((prev) => {
        const next = { ...prev, [draftKey]: nextCode };
        saveJsonMap(DRAFTS_STORAGE_KEY, next);
        return next;
      });
      // Sync live draft to LKPD snapshot
      onCodeStateChange?.({
        mode: 'interpreter',
        language,
        code: nextCode,
        output: compileResult?.success ? compileResult.output : [],
        updatedAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    },
    [draftKey, language, onCodeStateChange, compileResult]
  );

  // Sync snapshot whenever a fresh compile succeeds
  useEffect(() => {
    if (!compileResult) return;
    onCodeStateChange?.({
      mode: 'interpreter',
      language,
      code: activeCode,
      output: compileResult.success ? compileResult.output : [],
      updatedAt: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
  }, [compileResult, activeCode, language, onCodeStateChange]);

  const handleCompileAndRun = useCallback(async () => {
    setIsCompiling(true);
    setIsPlaying(false);
    setStepIdx(0);
    try {
      const res = await compileAndExecuteStrict(activeCode, language, {
        requireMain: true,
        requireHeaders: true,
      });
      setCompileResult(res);
      setTestOutcomes(null);
      if (res.success && res.steps.length > 0) {
        setShowDebugger(true);
      }
    } finally {
      setIsCompiling(false);
    }
  }, [activeCode, language]);

  const handleRunTests = useCallback(async () => {
    setIsCompiling(true);
    setIsPlaying(false);
    setStepIdx(0);
    try {
      const { compileResult: compRes, outcomes } = await runStrictUnitTests(
        activeCode,
        language,
        activeUnitTests,
        {
          requireMain: true,
          requireHeaders: true,
        }
      );
      setCompileResult(compRes);
      setTestOutcomes(outcomes);
      const allPassed =
        compRes.success &&
        outcomes.length > 0 &&
        outcomes.every((o) => o.passed);
      if (allPassed) {
        setSolvedMap((prev) => {
          const next = { ...prev, [missionKey]: true };
          saveJsonMap(SOLVED_STORAGE_KEY, next);
          return next;
        });
      }
    } finally {
      setIsCompiling(false);
    }
  }, [activeCode, language, activeUnitTests, missionKey]);

  const handleResetStageCode = () => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[draftKey];
      saveJsonMap(DRAFTS_STORAGE_KEY, next);
      return next;
    });
    setCompileResult(null);
    setTestOutcomes(null);
    setStepIdx(0);
    setIsPlaying(false);
  };

  // Playback timer for Step Debugger
  const steps = compileResult?.success ? compileResult.steps : [];
  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, 780);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length]);

  const safeStepIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeStepIdx];

  // Map diagnostic severities by 1-based line number for editor gutter highlighting
  const lineDiagMap = useMemo(() => {
    const map = new Map<number, 'error' | 'warning'>();
    if (!compileResult) return map;
    for (const d of compileResult.diagnostics) {
      const existing = map.get(d.line);
      if (!existing || d.severity === 'error') {
        map.set(d.line, d.severity);
      }
    }
    return map;
  }, [compileResult]);

  const focusEditorLine = (lineNumber: number) => {
    const el = textareaRef.current;
    if (!el) return;
    const lines = activeCode.split('\n');
    let offset = 0;
    for (let i = 0; i < Math.min(lineNumber - 1, lines.length); i++) {
      offset += lines[i].length + 1;
    }
    el.focus();
    el.setSelectionRange(offset, offset + (lines[lineNumber - 1]?.length ?? 0));
    const targetScroll = Math.max(0, (lineNumber - 3) * 24);
    el.scrollTop = targetScroll;
    if (gutterRef.current) gutterRef.current.scrollTop = targetScroll;
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isCompiling) void handleCompileAndRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = activeCode.slice(0, start) + '    ' + activeCode.slice(end);
      updateActiveCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const handleEditorScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const editorLines = activeCode.split('\n');
  const fileName =
    language === 'c' ? 'main.c' : language === 'cpp' ? 'main.cpp' : 'main.py';

  const errorDiagnostics =
    compileResult?.diagnostics.filter((d) => d.severity === 'error') ?? [];
  const warningDiagnostics =
    compileResult?.diagnostics.filter((d) => d.severity === 'warning') ?? [];

  const solvedBugCount = lab.debugCases.filter(
    (b) => solvedMap[`${topicId}:debug:${b.id}`]
  ).length;
  const fillInSolved = Boolean(solvedMap[`${topicId}:fill-in`]);
  const independentSolved = Boolean(solvedMap[`${topicId}:independent`]);

  const passedTestsCount =
    testOutcomes?.filter((o) => o.passed).length ?? 0;
  const allTestsPassed =
    testOutcomes !== null &&
    testOutcomes.length > 0 &&
    passedTestsCount === testOutcomes.length &&
    Boolean(compileResult?.success);

  return (
    <div className="space-y-5">
      {/* 3-Stage Progression Navigation */}
      <div
        role="tablist"
        aria-label="Tahap Latihan Coding Mandiri"
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={stage === 'fill-in'}
          onClick={() => setStage('fill-in')}
          className={`min-h-[60px] text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
            stage === 'fill-in'
              ? 'bg-[#0a2b4a] border-yellow-400 shadow-md shadow-yellow-400/10'
              : 'bg-[#071e34]/85 border-sky-400/25 hover:border-sky-300/60'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                stage === 'fill-in'
                  ? 'bg-yellow-400 text-slate-950'
                  : 'bg-[#0c2d4d] text-sky-300'
              }`}
            >
              <PenLine className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-sky-300">
                Tahap 1 · Terbimbing
              </div>
              <div className="text-sm font-bold text-white truncate">
                Lengkapi Kode
              </div>
            </div>
          </div>
          {fillInSolved ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Tuntas</span>
            </span>
          ) : (
            <span className="text-[11px] font-mono text-sky-300/70 shrink-0">
              TODO
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={stage === 'debug'}
          onClick={() => setStage('debug')}
          className={`min-h-[60px] text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
            stage === 'debug'
              ? 'bg-[#0a2b4a] border-yellow-400 shadow-md shadow-yellow-400/10'
              : 'bg-[#071e34]/85 border-sky-400/25 hover:border-sky-300/60'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                stage === 'debug'
                  ? 'bg-yellow-400 text-slate-950'
                  : 'bg-[#0c2d4d] text-rose-300'
              }`}
            >
              <Bug className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-sky-300">
                Tahap 2 · Diagnosis Error
              </div>
              <div className="text-sm font-bold text-white truncate">
                Troubleshooting Bug
              </div>
            </div>
          </div>
          <span
            className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
              solvedBugCount === lab.debugCases.length
                ? 'text-emerald-300'
                : 'text-yellow-300'
            }`}
          >
            {solvedBugCount}/{lab.debugCases.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={stage === 'independent'}
          onClick={() => setStage('independent')}
          className={`min-h-[60px] text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
            stage === 'independent'
              ? 'bg-[#0a2b4a] border-yellow-400 shadow-md shadow-yellow-400/10'
              : 'bg-[#071e34]/85 border-sky-400/25 hover:border-sky-300/60'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                stage === 'independent'
                  ? 'bg-yellow-400 text-slate-950'
                  : 'bg-[#0c2d4d] text-emerald-300'
              }`}
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-sky-300">
                Tahap 3 · Dari Nol
              </div>
              <div className="text-sm font-bold text-white truncate">
                Coding Mandiri
              </div>
            </div>
          </div>
          {independentSolved ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Tuntas</span>
            </span>
          ) : (
            <span className="text-[11px] font-mono text-sky-300/70 shrink-0">
              0→1
            </span>
          )}
        </button>
      </div>

      {/* Stage 2 Sub-Selector: 3 Real Bug Missions */}
      {stage === 'debug' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {lab.debugCases.map((bug, idx) => {
            const isSolved = Boolean(solvedMap[`${topicId}:debug:${bug.id}`]);
            const isSelected = idx === bugIndex;
            return (
              <button
                key={bug.id}
                type="button"
                onClick={() => setBugIndex(idx)}
                className={`min-h-[48px] text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-sky-400/20 border-yellow-400/80 text-white'
                    : 'bg-[#051626] border-sky-400/25 text-sky-200 hover:border-sky-300/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <span
                      className={
                        bug.bugCategory === 'compile'
                          ? 'text-rose-300'
                          : 'text-amber-300'
                      }
                    >
                      {bug.bugCategory === 'compile'
                        ? '[Compile Error]'
                        : '[Logic Error]'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold truncate mt-0.5">
                    {bug.title}
                  </div>
                </div>
                {isSolved && (
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-400 shrink-0"
                    aria-label="Sudah diperbaiki"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Mission Brief Card */}
      <section className="bg-[#071e34]/95 border border-yellow-400/35 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-yellow-400">
              {stage === 'debug' ? (
                <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {stage === 'fill-in'
                  ? 'Misi Praktikum Tahap 1 · Lengkapi Struktur Kode'
                  : stage === 'debug'
                  ? `Misi Troubleshooting · ${
                      activeBug.bugCategory === 'compile'
                        ? 'Perbaiki Compile Error'
                        : 'Perbaiki Logic Error'
                    }`
                  : 'Misi Praktikum Tahap 3 · Coding Mandiri Dari Nol'}
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              {stage === 'fill-in'
                ? lab.fillIn.title
                : stage === 'debug'
                ? activeBug.title
                : lab.independent.title}
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-4xl">
              {stage === 'fill-in'
                ? lab.fillIn.scenario
                : stage === 'debug'
                ? activeBug.symptom
                : lab.independent.scenario}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 bg-[#0c2d4d] hover:bg-[#123d66] border border-sky-400/35 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showHint ? (
              <>
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tutup Petunjuk</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lihat Petunjuk</span>
              </>
            )}
          </button>
        </div>

        {(stage === 'fill-in' || stage === 'independent') && (
          <div className="bg-[#051626] border border-sky-400/20 rounded-xl p-3.5">
            <div className="text-[11px] font-bold text-sky-300 mb-1.5">
              {stage === 'fill-in'
                ? 'Langkah Pengerjaan:'
                : 'Spesifikasi Wajib & Variabel yang Diuji:'}
            </div>
            <ul className="space-y-1 text-xs text-sky-100/90">
              {(stage === 'fill-in'
                ? lab.fillIn.instructions
                : lab.independent.requirements
              ).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono font-bold text-yellow-400 shrink-0">
                    {idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showHint && (
          <div className="bg-amber-500/10 border border-amber-400/40 rounded-xl p-3.5 space-y-1.5">
            <div className="text-xs font-bold text-amber-300">
              Petunjuk ({language === 'cpp' ? 'C++' : language === 'c' ? 'C' : 'Python'}):
            </div>
            <pre className="font-mono text-xs text-amber-100 whitespace-pre-wrap overflow-x-auto leading-relaxed">
              {activeHint}
            </pre>
          </div>
        )}
      </section>

      {/* Main 2-Column Interactive Studio Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start w-full max-w-full">
        {/* LEFT COLUMN: Editable Strict Code Editor + Action Toolbar */}
        <div className="xl:col-span-6 min-w-0 space-y-3">
          <div className="bg-[#030d18] border border-sky-400/35 rounded-2xl overflow-hidden shadow-lg shadow-black/25">
            {/* Editor Header */}
            <div className="px-4 py-2.5 bg-[#08223a] border-b border-sky-400/25 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-yellow-400" aria-hidden="true" />
                <span className="font-mono font-bold text-white">{fileName}</span>
                <span className="text-[11px] text-sky-300/75 hidden sm:inline">
                  · Editor Aktif (Ctrl+Enter untuk Compile)
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetStageCode}
                className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-sky-200 hover:text-yellow-300 bg-[#051626] border border-sky-400/25 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Kode</span>
              </button>
            </div>

            {/* Line-Numbered Editor with Diagnostic Gutter */}
            <div className="relative flex font-mono text-xs sm:text-[13px] leading-6 h-[370px] sm:h-[420px]">
              <div
                ref={gutterRef}
                aria-hidden="true"
                className="w-14 bg-[#051626] border-r border-sky-400/20 py-3 px-1.5 text-right select-none overflow-hidden shrink-0"
              >
                {editorLines.map((_, idx) => {
                  const lineNo = idx + 1;
                  const sev = lineDiagMap.get(lineNo);
                  const isDebugActive =
                    compileResult?.success &&
                    currentStep?.lineNumber === lineNo;
                  return (
                    <div
                      key={lineNo}
                      className={`h-6 flex items-center justify-end gap-1 pr-1 rounded-sm ${
                        sev === 'error'
                          ? 'bg-rose-500/25 text-rose-300 font-bold'
                          : sev === 'warning'
                          ? 'bg-amber-500/20 text-amber-300 font-bold'
                          : isDebugActive
                          ? 'bg-yellow-400/25 text-yellow-300 font-bold'
                          : 'text-sky-300/50'
                      }`}
                    >
                      {sev === 'error' && (
                        <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
                      )}
                      {sev === 'warning' && (
                        <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                      )}
                      <span className="tabular-nums">{lineNo}</span>
                    </div>
                  );
                })}
              </div>

              <textarea
                ref={textareaRef}
                value={activeCode}
                onChange={(e) => updateActiveCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                aria-label={`Editor kode ${fileName}`}
                className="flex-1 w-full h-full bg-[#030d18] text-slate-100 p-3 font-mono text-xs sm:text-[13px] leading-6 resize-none focus:outline-none overflow-auto whitespace-pre"
              />
            </div>

            {/* Action Toolbar (>= 44px touch targets) */}
            <div className="p-3.5 bg-[#071e34] border-t border-sky-400/25 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5">
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={isCompiling}
                  onClick={() => void handleCompileAndRun()}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  {isCompiling ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>Compile &amp; Jalankan</span>
                </button>

                <button
                  type="button"
                  disabled={isCompiling}
                  onClick={() => void handleRunTests()}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  <FlaskConical className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Cek Uji Kasus ({activeUnitTests.length})</span>
                </button>
              </div>

              <div className="text-[11px] font-mono text-sky-300/80">
                {language === 'python'
                  ? pyStatus === 'ready'
                    ? 'Engine: Pyodide CPython WASM (Siap)'
                    : pyStatus === 'loading'
                    ? 'Engine: Memuat Pyodide WASM...'
                    : pyStatus === 'fallback'
                    ? 'Engine: Strict Python (Mode Offline)'
                    : 'Engine: Pyodide CPython WASM'
                  : language === 'cpp'
                  ? 'Engine: Strict C++17 Compiler'
                  : 'Engine: Strict C99 Compiler'}
              </div>
            </div>
          </div>

          {/* Info Bar: Sync with LKPD */}
          <div className="bg-[#051626]/90 border border-sky-400/20 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200/85">
            <span>
              Kode yang Anda tulis di sini otomatis tersimpan dan ikut tampil di laporan <strong>LKPD &amp; PDF</strong>.
            </span>
            <button
              type="button"
              onClick={onGoToLkpd}
              className="text-yellow-400 hover:text-yellow-300 font-bold underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Lihat di LKPD →
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Compiler Console, Diagnostics, Unit Tests & Step Debugger */}
        <div className="xl:col-span-6 min-w-0 space-y-4">
          {/* 1. COMPILER CONSOLE & TROUBLESHOOTING DIAGNOSTICS */}
          <section className="bg-[#030d18] border border-sky-400/35 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#08223a] border-b border-sky-400/25 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-yellow-400" aria-hidden="true" />
                <span className="font-bold text-white">
                  Konsol Compiler &amp; Diagnosis Error
                </span>
              </div>
              {compileResult && (
                <span className="font-mono text-[11px] text-sky-300 tabular-nums">
                  {compileResult.engineLabel} · {compileResult.durationMs} ms
                </span>
              )}
            </div>

            <div className="p-4 space-y-3">
              {/* First-time Pyodide loading banner */}
              {isCompiling && language === 'python' && pyStatus === 'loading' && (
                <div className="bg-sky-500/15 border border-sky-400/40 rounded-xl p-3.5 flex items-center gap-3 text-xs text-sky-100">
                  <Loader2
                    className="w-4 h-4 text-yellow-400 animate-spin shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-bold text-white">
                      Menyiapkan CPython WebAssembly (Pyodide)...
                    </div>
                    <p className="text-sky-200/80 mt-0.5">
                      Hanya diunduh saat pertama kali memakai Python dan otomatis disimpan di cache browser untuk eksekusi berikutnya.
                    </p>
                  </div>
                </div>
              )}

              {/* Idle State */}
              {!compileResult && !isCompiling && (
                <div className="text-xs text-sky-200/75 space-y-1.5 py-2">
                  <p className="font-semibold text-sky-100">
                    Siap memeriksa dan meng-compile kode Anda.
                  </p>
                  <p className="leading-relaxed">
                    Tekan <strong className="text-yellow-300">Compile &amp; Jalankan</strong> untuk mengecek kesalahan sintaks/kompilasi, atau tekan{' '}
                    <strong className="text-emerald-300">Cek Uji Kasus</strong> untuk menguji logika program dengan berbagai nilai masukan otomatis.
                  </p>
                </div>
              )}

              {/* COMPILE FAILED */}
              {compileResult && !compileResult.success && (
                <div className="space-y-3">
                  <div
                    role="alert"
                    className="bg-rose-500/15 border border-rose-400/50 rounded-xl px-4 py-3 flex items-start gap-3"
                  >
                    <XCircle
                      className="w-5 h-5 text-rose-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs sm:text-sm font-bold text-rose-200">
                        GAGAL COMPILE — {errorDiagnostics.length} Error Ditemukan (Exit Code 1)
                      </div>
                      <p className="text-xs text-rose-100/85">
                        Program tidak dapat dijalankan sebelum seluruh error kompilasi diperbaiki. Klik nomor baris di bawah untuk langsung menuju lokasi error di editor.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                    {errorDiagnostics.map((diag, idx) => (
                      <div
                        key={idx}
                        className="bg-[#0a1626] border border-rose-400/35 rounded-xl p-3 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => focusEditorLine(diag.line)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-bold text-rose-100 bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/40 rounded-md cursor-pointer"
                          >
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              Baris {diag.line}
                              {diag.column ? ` : Kolom ${diag.column}` : ''}
                            </span>
                          </button>
                          <span className="text-[11px] font-semibold text-rose-300">
                            Klik untuk sorot di editor
                          </span>
                        </div>

                        <div className="font-mono text-xs text-rose-200 break-words leading-relaxed">
                          {diag.message}
                        </div>

                        {diag.codeLine.trim() && (
                          <pre className="bg-[#030d18] border border-rose-400/20 rounded-lg px-3 py-1.5 font-mono text-[11px] text-slate-200 overflow-x-auto">
                            {`${diag.line} | ${diag.codeLine}`}
                          </pre>
                        )}

                        <div className="bg-amber-400/10 border border-amber-400/30 rounded-lg px-3 py-2 text-xs text-amber-100 leading-relaxed">
                          <strong className="text-amber-300">
                            Tips Troubleshooting:
                          </strong>{' '}
                          {diag.troubleshootingTip}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* COMPILE SUCCEEDED */}
              {compileResult && compileResult.success && (
                <div className="space-y-3">
                  <div className="bg-emerald-500/15 border border-emerald-400/45 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-200">
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>BERHASIL COMPILE (Exit Code 0)</span>
                    </div>
                    <span className="font-mono text-[11px] text-emerald-300 tabular-nums">
                      {compileResult.steps.length} langkah terekam
                    </span>
                  </div>

                  {/* Compiler Warnings (non-blocking educational feedback) */}
                  {warningDiagnostics.length > 0 && (
                    <div className="space-y-2">
                      {warningDiagnostics.map((warn, idx) => (
                        <div
                          key={idx}
                          className="bg-amber-500/10 border border-amber-400/40 rounded-xl p-3 space-y-1 text-xs"
                        >
                          <div className="flex items-center gap-1.5 font-bold text-amber-300">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Peringatan Compiler (Baris {warn.line})</span>
                          </div>
                          <div className="font-mono text-[11px] text-amber-100">
                            {warn.message}
                          </div>
                          <p className="text-amber-100/85 leading-relaxed">
                            {warn.troubleshootingTip}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Program Output (stdout) */}
                  <div className="bg-[#051626] border border-sky-400/25 rounded-xl overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-sky-400/20 bg-[#071e34] flex items-center justify-between text-[11px] text-sky-200">
                      <span className="font-semibold">Output Program (stdout)</span>
                      <span className="font-mono tabular-nums">
                        {compileResult.output.length} baris
                      </span>
                    </div>
                    <div className="p-3.5 font-mono text-xs leading-6 min-h-[58px] space-y-0.5 overflow-x-auto">
                      {compileResult.output.length === 0 ? (
                        <span className="text-sky-200/50 italic">
                          (Program selesai tanpa mencetak teks ke konsol)
                        </span>
                      ) : (
                        compileResult.output.map((line, i) => (
                          <div key={i} className="text-emerald-300">
                            {line}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 2. AUTOMATED UNIT TEST RESULTS */}
          {testOutcomes && (
            <section className="bg-[#071e34]/95 border border-sky-400/30 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 bg-[#08223a] border-b border-sky-400/25 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <FlaskConical
                    className="w-4 h-4 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Hasil Pengujian Kasus Otomatis</span>
                </div>
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    allTestsPassed ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {passedTestsCount} / {testOutcomes.length} Lulus
                </span>
              </div>

              <div className="p-4 space-y-2.5">
                {allTestsPassed && (
                  <div className="bg-emerald-500/15 border border-emerald-400/45 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-emerald-100 leading-relaxed">
                      <strong className="text-emerald-300 block mb-0.5">
                        Semua Uji Kasus Lulus!
                      </strong>
                      Kompilasi bersih dan logika program Anda bekerja akurat di seluruh skenario uji.
                    </div>
                    {stage === 'fill-in' && (
                      <button
                        type="button"
                        onClick={() => setStage('debug')}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg whitespace-nowrap cursor-pointer shrink-0"
                      >
                        <span>Lanjut Tahap 2</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                    {stage === 'debug' && bugIndex < lab.debugCases.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setBugIndex((i) => i + 1)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg whitespace-nowrap cursor-pointer shrink-0"
                      >
                        <span>Bug Berikutnya</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                    {stage === 'debug' && bugIndex === lab.debugCases.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setStage('independent')}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg whitespace-nowrap cursor-pointer shrink-0"
                      >
                        <span>Lanjut Tahap 3</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  {testOutcomes.map((tc) => (
                    <div
                      key={tc.testId}
                      className={`rounded-xl p-3 border text-xs space-y-1.5 ${
                        tc.passed
                          ? 'bg-emerald-500/10 border-emerald-400/35'
                          : 'bg-rose-500/10 border-rose-400/35'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 font-bold text-white">
                          {tc.passed ? (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <XCircle
                              className="w-4 h-4 text-rose-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>{tc.name}</span>
                        </div>
                        <span
                          className={`font-mono font-bold text-[11px] shrink-0 ${
                            tc.passed ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {tc.passed ? 'LULUS' : 'GAGAL'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-[11px] pt-1">
                        <div className="text-sky-200/85">
                          <span className="text-sky-400">Input:</span>{' '}
                          {tc.inputsSummary}
                        </div>
                        <div className="text-sky-200/85">
                          <span className="text-sky-400">Harapan:</span>{' '}
                          {tc.expectedSummary}
                        </div>
                        <div className="sm:col-span-2 text-slate-100">
                          <span className="text-sky-400">Hasil Anda:</span>{' '}
                          {tc.actualSummary}
                        </div>
                      </div>
                      {tc.errorMessage && (
                        <div className="text-[11px] font-mono text-rose-200 pt-0.5">
                          {tc.errorMessage}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 3. STEP-BY-STEP REAL-TIME DEBUGGER (LOCKED UNTIL COMPILE SUCCEEDS) */}
          <section className="bg-[#071e34]/95 border border-sky-400/30 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 bg-[#08223a] border-b border-sky-400/25 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                {compileResult?.success ? (
                  <Cpu className="w-4 h-4 text-yellow-400" aria-hidden="true" />
                ) : (
                  <Lock className="w-4 h-4 text-sky-400/70" aria-hidden="true" />
                )}
                <span>Debugger Langkah-demi-Langkah &amp; Memori Variabel</span>
              </div>
              {compileResult?.success && steps.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowDebugger((s) => !s)}
                  className="text-[11px] font-semibold text-sky-300 hover:text-yellow-300 cursor-pointer"
                >
                  {showDebugger ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              )}
            </div>

            {!compileResult?.success || steps.length === 0 ? (
              <div className="p-4 text-xs text-sky-200/70 flex items-start gap-3">
                <Lock className="w-4 h-4 text-sky-400/70 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                  {compileResult && !compileResult.success
                    ? 'Debugger dikunci karena kode masih memiliki Compile Error. Perbaiki seluruh error di atas lalu tekan Compile & Jalankan.'
                    : 'Tekan "Compile & Jalankan" untuk menelusuri eksekusi kode buatan Anda baris demi baris beserta perubahan nilai variabel secara real-time.'}
                </p>
              </div>
            ) : (
              showDebugger &&
              currentStep && (
                <div className="p-4 space-y-4">
                  {/* Playback Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (safeStepIdx >= steps.length - 1) setStepIdx(0);
                          setIsPlaying((p) => !p);
                        }}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg cursor-pointer"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Jeda</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Putar</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={safeStepIdx <= 0}
                        onClick={() => {
                          setIsPlaying(false);
                          setStepIdx((p) => Math.max(0, p - 1));
                        }}
                        className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] disabled:opacity-40 rounded-lg cursor-pointer"
                      >
                        <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mundur</span>
                      </button>

                      <button
                        type="button"
                        disabled={safeStepIdx >= steps.length - 1}
                        onClick={() => {
                          setIsPlaying(false);
                          setStepIdx((p) =>
                            Math.min(steps.length - 1, p + 1)
                          );
                        }}
                        className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] disabled:opacity-40 rounded-lg cursor-pointer"
                      >
                        <span>Maju</span>
                        <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setStepIdx(0);
                        }}
                        className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] rounded-lg cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Awal</span>
                      </button>
                    </div>

                    <span className="font-mono text-xs font-bold text-yellow-300 tabular-nums">
                      Langkah {safeStepIdx + 1} / {steps.length}
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, steps.length - 1)}
                    value={safeStepIdx}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setStepIdx(Number(e.target.value));
                    }}
                    aria-label="Linimasa langkah debugger"
                    className="w-full accent-yellow-400 cursor-pointer"
                  />

                  {/* Active Line Highlight Box */}
                  <div className="bg-[#051626] border border-yellow-400/35 rounded-xl p-3 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-bold text-yellow-300">
                        Baris {currentStep.lineNumber} · {currentStep.action}
                      </span>
                      {currentStep.conditionExpr && (
                        <span
                          className={`font-mono font-bold px-2 py-0.5 rounded ${
                            currentStep.conditionResult
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {currentStep.conditionExpr} →{' '}
                          {currentStep.conditionResult ? 'BENAR' : 'SALAH'}
                        </span>
                      )}
                    </div>
                    <pre className="bg-[#030d18] rounded-lg px-3 py-1.5 font-mono text-xs text-yellow-200 overflow-x-auto">
                      {`${currentStep.lineNumber} ▶ ${currentStep.codeLine}`}
                    </pre>
                    <p className="text-xs text-sky-100/90 leading-relaxed">
                      {currentStep.explanation}
                    </p>
                  </div>

                  {/* Live Variable Memory Watch Table */}
                  <div className="bg-[#051626] border border-sky-400/25 rounded-xl overflow-hidden">
                    <div className="px-3.5 py-2 bg-[#08223a] border-b border-sky-400/20 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-white">
                        Tabel Memori Variabel (Langkah #{safeStepIdx + 1})
                      </span>
                      <span className="font-mono text-sky-300 tabular-nums">
                        {currentStep.variables.length} variabel
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-sky-400/20 text-sky-300 bg-[#041220]">
                            <th className="py-2 px-3 font-semibold">Variabel</th>
                            <th className="py-2 px-3 font-semibold">Tipe</th>
                            <th className="py-2 px-3 font-semibold">Nilai</th>
                            <th className="py-2 px-3 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sky-400/10 font-mono tabular-nums">
                          {currentStep.variables.length === 0 ? (
                            <tr>
                              <td
                                colSpan={4}
                                className="py-3 px-3 text-center text-sky-200/50 font-sans"
                              >
                                Belum ada variabel yang terisi pada langkah ini.
                              </td>
                            </tr>
                          ) : (
                            currentStep.variables.map((v) => (
                              <tr
                                key={v.name}
                                className={v.changed ? 'bg-yellow-400/15' : ''}
                              >
                                <td className="py-2 px-3 font-bold text-white whitespace-nowrap">
                                  {v.name}
                                </td>
                                <td className="py-2 px-3 text-sky-300/80 whitespace-nowrap">
                                  {v.type}
                                </td>
                                <td
                                  className={`py-2 px-3 font-bold whitespace-nowrap ${
                                    v.changed
                                      ? 'text-yellow-300'
                                      : 'text-slate-100'
                                  }`}
                                >
                                  {v.previousValue !== undefined && v.changed
                                    ? `${v.previousValue} → ${v.value}`
                                    : v.value}
                                </td>
                                <td className="py-2 px-3 font-sans whitespace-nowrap">
                                  {v.changed ? (
                                    <span className="text-yellow-300 font-semibold">
                                      ▲ Berubah
                                    </span>
                                  ) : (
                                    <span className="text-sky-200/50">Tetap</span>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
