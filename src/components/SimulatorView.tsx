import {
  FastForward,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
  FileCode2,
  GitBranch,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { generateCodeLines, getTopicById } from '../engine/topics';
import { generateExecutionTrace } from '../engine/tracer';
import { Language, TopicId, TopicParams } from '../types/lab';
import { CodeViewer } from './CodeViewer';
import { FlowchartCanvas } from './FlowchartCanvas';
import { InterpreterSandbox } from './InterpreterSandbox';

interface SimulatorViewProps {
  topicId: TopicId;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  params: TopicParams;
  onChangeParams: (patch: Partial<TopicParams>) => void;
  onResetParams: () => void;
  simulatorMode: 'guided' | 'interpreter';
  onChangeSimulatorMode: (mode: 'guided' | 'interpreter') => void;
  injectedCustomCode?: string | null;
  onClearInjectedCode?: () => void;
  onGoToLkpd: () => void;
}

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'python', label: 'Python' },
];

export function SimulatorView({
  topicId,
  language,
  onSelectLanguage,
  params,
  onChangeParams,
  onResetParams,
  simulatorMode,
  onChangeSimulatorMode,
  injectedCustomCode,
  onClearInjectedCode,
  onGoToLkpd,
}: SimulatorViewProps) {
  const topic = getTopicById(topicId);

  const codeLines = useMemo(
    () => generateCodeLines(topicId, language, params),
    [topicId, language, params]
  );

  const steps = useMemo(
    () => generateExecutionTrace(topicId, params, language),
    [topicId, params, language]
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(900);

  // Reset playback to step 0 when topic or parameters change
  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [topicId, params, language]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length, speedMs]);

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];

  const completedTraceRows = useMemo(
    () =>
      steps
        .slice(0, safeIdx + 1)
        .filter((s) => s.traceRow !== undefined)
        .map((s) => s.traceRow!),
    [steps, safeIdx]
  );

  return (
    <div className="space-y-6">
      {/* Header & Mode / Language Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>{topic.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{topic.caseTitle}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {topic.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {topic.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Mode Simulator"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70"
          >
            <button
              type="button"
              role="tab"
              aria-selected={simulatorMode === 'guided'}
              onClick={() => onChangeSimulatorMode('guided')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                simulatorMode === 'guided'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Diagram Alir</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={simulatorMode === 'interpreter'}
              onClick={() => onChangeSimulatorMode('interpreter')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                simulatorMode === 'interpreter'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Interpreter Bebas</span>
            </button>
          </div>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Pilih Bahasa Pemrograman"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70"
          >
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onSelectLanguage(lang.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  language === lang.id
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mode 2: Custom Mini-Interpreter Workbench */}
      {simulatorMode === 'interpreter' ? (
        <InterpreterSandbox
          topicId={topicId}
          language={language}
          params={params}
          initialCustomCode={injectedCustomCode}
          onClearInitialCode={onClearInjectedCode}
        />
      ) : (
        /* Mode 1: Guided Visual Execution & Flowchart Sandbox */
        <div className="space-y-5">
          {/* Interactive Parameters & Preset Deck */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Parameter Eksperimen &amp; Skenario Uji
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Geser nilai atau pilih skenario preset untuk melihat perubahan alur eksekusi secara langsung.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetParams}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Kembalikan Nilai Default
              </button>
            </div>

            {/* Preset buttons */}
            <div className="flex flex-wrap gap-2">
              {topic.presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeParams(preset.params)}
                  title={preset.description}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-sky-50 hover:text-sky-800 border border-slate-200 hover:border-sky-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Topic-specific labeled sliders & controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2 border-t border-slate-100">
              {topicId === 'if' && (
                <>
                  <SliderControl
                    label="Total Belanja (belanja)"
                    value={params.totalBelanja}
                    unit="Rp"
                    min={30000}
                    max={200000}
                    step={10000}
                    onChange={(v) => onChangeParams({ totalBelanja: v })}
                  />
                  <SliderControl
                    label="Batas Minimal Diskon"
                    value={params.batasDiskon}
                    unit="Rp"
                    min={50000}
                    max={150000}
                    step={10000}
                    onChange={(v) => onChangeParams({ batasDiskon: v })}
                  />
                </>
              )}

              {topicId === 'if-else' && (
                <SliderControl
                  label="Nilai Ujian Siswa (nilai)"
                  value={params.nilai}
                  unit="poin"
                  min={0}
                  max={100}
                  step={1}
                  onChange={(v) => onChangeParams({ nilai: v })}
                />
              )}

              {topicId === 'switch-case' && (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        Kode Pilihan Menu (menu)
                      </span>
                      <span className="font-mono font-semibold text-sky-700 tabular-nums">
                        {params.pilihan}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => onChangeParams({ pilihan: num })}
                          className={`flex-1 py-1.5 text-xs font-mono font-semibold rounded-md border transition-colors cursor-pointer ${
                            params.pilihan === num
                              ? 'bg-sky-600 text-white border-sky-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {num === 5 ? '5 (Lain)' : `Menu ${num}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        Gunakan Perintah break; (C/C++)
                      </span>
                      <span className="font-semibold text-slate-800">
                        {params.pakaiBreak ? 'Aktif' : 'Nonaktif (Fall-through)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeParams({ pakaiBreak: true })}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          params.pakaiBreak
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Pakai break
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeParams({ pakaiBreak: false })}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          !params.pakaiBreak
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Tanpa break
                      </button>
                    </div>
                    {language === 'python' && !params.pakaiBreak && (
                      <p className="text-[11px] text-slate-500">
                        Catatan: Python match-case tidak mengenal fall-through; coba alihkan ke C/C++ untuk melihat efek lupa break.
                      </p>
                    )}
                  </div>
                </>
              )}

              {topicId === 'for' && (
                <>
                  <SliderControl
                    label="Nilai Awal (i)"
                    value={params.awal}
                    unit=""
                    min={1}
                    max={6}
                    step={1}
                    onChange={(v) => onChangeParams({ awal: v })}
                  />
                  <SliderControl
                    label="Batas Akhir (batas)"
                    value={params.batas}
                    unit=""
                    min={1}
                    max={8}
                    step={1}
                    onChange={(v) => onChangeParams({ batas: v })}
                  />
                  <SliderControl
                    label="Langkah Tambah (step)"
                    value={params.langkah}
                    unit=""
                    min={1}
                    max={3}
                    step={1}
                    onChange={(v) => onChangeParams({ langkah: v })}
                  />
                </>
              )}

              {topicId === 'while' && (
                <>
                  <SliderControl
                    label="Volume Awal (air)"
                    value={params.isiAwal}
                    unit="L"
                    min={0}
                    max={100}
                    step={10}
                    onChange={(v) => onChangeParams({ isiAwal: v })}
                  />
                  <SliderControl
                    label="Target Kapasitas"
                    value={params.kapasitas}
                    unit="L"
                    min={40}
                    max={100}
                    step={10}
                    onChange={(v) => onChangeParams({ kapasitas: v })}
                  />
                  <SliderControl
                    label="Debit per Putaran"
                    value={params.debit}
                    unit="L"
                    min={10}
                    max={40}
                    step={5}
                    onChange={(v) => onChangeParams({ debit: v })}
                  />
                </>
              )}

              {topicId === 'do-while' && (
                <>
                  <SliderControl
                    label="Energi Awal (energi)"
                    value={params.energiAwal}
                    unit="%"
                    min={10}
                    max={100}
                    step={10}
                    onChange={(v) => onChangeParams({ energiAwal: v })}
                  />
                  <SliderControl
                    label="Target Minimal"
                    value={params.targetEnergi}
                    unit="%"
                    min={40}
                    max={100}
                    step={10}
                    onChange={(v) => onChangeParams({ targetEnergi: v })}
                  />
                  <SliderControl
                    label="Tambahan per Sesi"
                    value={params.tambahEnergi}
                    unit="%"
                    min={10}
                    max={30}
                    step={5}
                    onChange={(v) => onChangeParams({ tambahEnergi: v })}
                  />
                </>
              )}
            </div>
          </section>

          {/* Playback Controls + Current Step Explanation */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (safeIdx >= steps.length - 1) setStepIdx(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Putar Otomatis</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => Math.max(0, p - 1));
                  }}
                  disabled={safeIdx <= 0}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mundur</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => Math.min(steps.length - 1, p + 1));
                  }}
                  disabled={safeIdx >= steps.length - 1}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Maju</span>
                  <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(steps.length - 1);
                  }}
                  disabled={safeIdx >= steps.length - 1}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Akhir</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ulang</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>Kecepatan:</span>
                {[
                  { label: '0.5x', ms: 1500 },
                  { label: '1x', ms: 900 },
                  { label: '2x', ms: 420 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSpeedMs(opt.ms)}
                    className={`px-2 py-1 rounded font-mono transition-colors cursor-pointer ${
                      speedMs === opt.ms
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrubber & live pedagogical explanation */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  Langkah {safeIdx + 1} dari {steps.length}
                  {currentStep.iteration ? ` · Iterasi #${currentStep.iteration}` : ''}
                </span>
                <span className="font-medium text-sky-700">
                  {currentStep.phaseLabel}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, steps.length - 1)}
                value={safeIdx}
                onChange={(e) => {
                  setIsPlaying(false);
                  setStepIdx(Number(e.target.value));
                }}
                aria-label="Linimasa langkah eksekusi"
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3 text-sm text-slate-800 leading-relaxed">
                {currentStep.explanation}
              </div>
            </div>
          </section>

          {/* Main 2-Column Visual Stage: Code Viewer + SVG Flowchart */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <div className="xl:col-span-6 flex flex-col">
              <CodeViewer
                lines={codeLines}
                activeLine={currentStep.lineNumber[language]}
                language={language}
                conditionBadge={
                  currentStep.conditionExpr
                    ? {
                        expr: currentStep.conditionExpr,
                        result: currentStep.conditionResult,
                      }
                    : undefined
                }
              />
              <p className="text-xs text-slate-500 mt-2.5 px-1">
                <strong className="text-slate-700">Catatan Sintaks ({language.toUpperCase()}):</strong>{' '}
                {topic.syntaxNotes[language]}
              </p>
            </div>

            <div className="xl:col-span-6 flex flex-col">
              <FlowchartCanvas
                topicId={topicId}
                params={params}
                currentStep={currentStep}
              />
            </div>
          </div>

          {/* Bottom Split: Variable Memory Table + Console Output + Dry-Run Trace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Memory Inspector */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-800">
                  Memori Variabel (Real-Time)
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {currentStep.variables.length} variabel
                </span>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/30">
                    <th className="py-2 px-4 font-semibold">Nama</th>
                    <th className="py-2 px-4 font-semibold">Tipe</th>
                    <th className="py-2 px-4 font-semibold">Nilai</th>
                    <th className="py-2 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {currentStep.variables.map((v) => (
                    <tr
                      key={v.name}
                      className={v.changed ? 'bg-amber-50/80' : 'bg-white'}
                    >
                      <td className="py-2.5 px-4 font-semibold text-slate-900">
                        {v.name}
                      </td>
                      <td className="py-2.5 px-4 text-slate-500">
                        {v.type[language]}
                      </td>
                      <td
                        className={`py-2.5 px-4 font-semibold ${
                          v.changed ? 'text-amber-800' : 'text-slate-900'
                        }`}
                      >
                        {v.value}
                      </td>
                      <td className="py-2.5 px-4 font-sans">
                        {v.changed ? (
                          <span className="text-amber-800 font-semibold">
                            ▲ Berubah
                          </span>
                        ) : (
                          <span className="text-slate-400">Tetap</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Live Console */}
            <div className="lg:col-span-7 bg-slate-900 text-slate-100 rounded-xl overflow-hidden border border-slate-800 flex flex-col">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                  <span className="font-medium text-slate-200">Konsol Output Program</span>
                </div>
                <span className="font-mono tabular-nums">
                  {currentStep.output.length} baris
                </span>
              </div>
              <div className="p-4 font-mono text-xs leading-6 flex-1 min-h-[120px] space-y-1">
                {currentStep.output.length === 0 ? (
                  <div className="text-slate-500 italic">
                    (Tekan Putar atau Maju untuk melihat keluaran program)
                  </div>
                ) : (
                  currentStep.output.map((line, i) => (
                    <div key={i} className="text-emerald-300">
                      {line}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Live Dry-Run Trace Table */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-slate-800">
                  Tabel Trace Eksekusi (Pelacakan Otomatis)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Terisi bertahap seiring simulasi berjalan agar siswa memahami pola perubahan variabel.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToLkpd}
                className="text-xs font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Lanjut Kerjakan LKPD {topic.shortTitle} →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/40">
                    <th className="py-2.5 px-4 font-semibold">Tahap</th>
                    <th className="py-2.5 px-4 font-semibold">Variabel</th>
                    <th className="py-2.5 px-4 font-semibold">Kondisi</th>
                    <th className="py-2.5 px-4 font-semibold">Keputusan</th>
                    <th className="py-2.5 px-4 font-semibold">Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completedTraceRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-5 px-4 text-center text-slate-400">
                        Lanjutkan ke langkah evaluasi kondisi untuk melihat catatan tabel trace.
                      </td>
                    </tr>
                  ) : (
                    completedTraceRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                          {row.stepLabel}
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700">
                          {Object.entries(row.variables)
                            .map(([k, v]) => `${k}=${v}`)
                            .join(', ')}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-700">
                          {row.condition}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-800">
                          {row.result}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-emerald-700">
                          {row.output}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

interface SliderControlProps {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

function SliderControl({
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
}: SliderControlProps) {
  const formatted =
    unit === 'Rp'
      ? `Rp${value.toLocaleString('id-ID')}`
      : unit
      ? `${value} ${unit}`
      : String(value);

  return (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono font-semibold text-sky-700 tabular-nums">
          {formatted}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-sky-600 cursor-pointer"
      />
      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </label>
  );
}
