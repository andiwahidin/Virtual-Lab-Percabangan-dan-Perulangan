import {
  BriefcaseBusiness,
  FastForward,
  FileCode2,
  GitBranch,
  Home,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { generateCodeLines, getTopicById } from '../engine/topics';
import { generateExecutionTrace } from '../engine/tracer';
import {
  Language,
  SimulationCodeSnapshot,
  TopicId,
  TopicParams,
} from '../types/lab';
import { CodeViewer } from './CodeViewer';
import { FlowchartCanvas } from './FlowchartCanvas';
import { InterpreterSandbox } from './InterpreterSandbox';
import { TopicStrip } from './TopicStrip';

interface SimulatorViewProps {
  topicId: TopicId;
  onSelectTopic: (topicId: TopicId) => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  params: TopicParams;
  onChangeParams: (patch: Partial<TopicParams>) => void;
  onResetParams: () => void;
  simulatorMode: 'guided' | 'interpreter';
  onChangeSimulatorMode: (mode: 'guided' | 'interpreter') => void;
  injectedCustomCode?: string | null;
  onClearInjectedCode?: () => void;
  savedSnapshot?: SimulationCodeSnapshot;
  onSaveSimulationSnapshot: (snapshot: SimulationCodeSnapshot) => void;
  onGoToLkpd: () => void;
  onGoHome: () => void;
}

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'python', label: 'Python' },
];

export function SimulatorView({
  topicId,
  onSelectTopic,
  language,
  onSelectLanguage,
  params,
  onChangeParams,
  onResetParams,
  simulatorMode,
  onChangeSimulatorMode,
  injectedCustomCode,
  onClearInjectedCode,
  savedSnapshot,
  onSaveSimulationSnapshot,
  onGoToLkpd,
  onGoHome,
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

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [topicId, params, language]);

  useEffect(() => {
    if (simulatorMode !== 'guided') return;
    const finalOutput = steps[steps.length - 1]?.output ?? [];
    onSaveSimulationSnapshot({
      mode: 'guided',
      language,
      code: codeLines.join('\n'),
      output: finalOutput,
      updatedAt: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
  }, [simulatorMode, codeLines, steps, language, onSaveSimulationSnapshot]);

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
    <section className="space-y-6">
      {/* Unified Clean Page Header */}
      <div className="pb-5 border-b border-sky-400/25 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-sky-300 mb-1">
            Simulasi &amp; Lab Eksekusi · Informatika SMA Kelas X (Fase E)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {topic.title}
          </h1>
          <p className="text-sm text-sky-100/80 mt-1 max-w-2xl">
            {topic.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Menu Utama</span>
        </button>
      </div>

      {/* Horizontal 6-Topic Selector */}
      <TopicStrip activeTopic={topicId} onSelectTopic={onSelectTopic} />

      {/* Mode Switcher + Language Switcher Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Mode Simulasi"
          className="inline-flex items-center p-1 bg-[#051626] rounded-xl border border-sky-400/25 w-full sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={simulatorMode === 'guided'}
            onClick={() => onChangeSimulatorMode('guided')}
            className={`flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              simulatorMode === 'guided'
                ? 'bg-sky-400/20 text-yellow-300 border border-sky-400/40'
                : 'text-sky-200/80 hover:text-white'
            }`}
          >
            <GitBranch className="w-4 h-4" aria-hidden="true" />
            <span>Simulasi Kasus &amp; Flowchart</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={simulatorMode === 'interpreter'}
            onClick={() => onChangeSimulatorMode('interpreter')}
            className={`flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              simulatorMode === 'interpreter'
                ? 'bg-sky-400/20 text-yellow-300 border border-sky-400/40'
                : 'text-sky-200/80 hover:text-white'
            }`}
          >
            <FileCode2 className="w-4 h-4" aria-hidden="true" />
            <span>Interpreter Kode Bebas</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="Pilih Bahasa Pemrograman"
          className="inline-flex items-center p-1 bg-[#051626] rounded-xl border border-sky-400/25 w-full sm:w-auto"
        >
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => onSelectLanguage(lang.id)}
              className={`flex-1 sm:flex-initial min-h-[44px] px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                language === lang.id
                  ? 'bg-yellow-400 text-slate-950'
                  : 'text-sky-200/80 hover:text-white'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {simulatorMode === 'interpreter' ? (
        <div className="space-y-4">
          <div className="bg-[#071e34]/92 border border-sky-400/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-yellow-400">
                Mode Interpreter Kode Bebas ({language === 'cpp' ? 'C++' : language === 'c' ? 'C' : 'Python'})
              </div>
              <p className="text-xs sm:text-sm text-sky-100/85 leading-relaxed">
                Tulis atau modifikasi kode percabangan dan perulangan Anda sendiri, lalu jalankan langkah demi langkah untuk melihat sorotan baris aktif serta tabel perubahan nilai variabel secara real-time.
              </p>
            </div>
          </div>

          <InterpreterSandbox
            topicId={topicId}
            language={language}
            params={params}
            initialCustomCode={injectedCustomCode}
            onClearInitialCode={onClearInjectedCode}
            savedSnapshot={savedSnapshot}
            onCodeStateChange={onSaveSimulationSnapshot}
          />
        </div>
      ) : (
        <div className="space-y-5">
          {/* Prominent Simulation Case Card (Kartu Kasus Simulasi) */}
          <section className="bg-[#071e34]/95 border border-yellow-400/40 rounded-2xl p-5 sm:p-6 space-y-4 shadow-lg shadow-black/20">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-yellow-400 tracking-wide">
                  <BriefcaseBusiness className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Kasus yang Sedang Disimulasikan · {topic.categoryLabel} ({topic.shortTitle})</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {topic.caseScenario.title}
                </h2>
                <p className="text-sm text-sky-100/90 leading-relaxed max-w-3xl">
                  {topic.caseScenario.context}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2 border-t border-sky-400/20">
              <div className="bg-[#051626] border border-sky-400/20 rounded-xl p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-sky-300">
                  Variabel Masukan (Input)
                </div>
                <p className="text-xs text-sky-50 leading-relaxed">
                  {topic.caseScenario.inputsSummary}
                </p>
              </div>
              <div className="bg-[#051626] border border-sky-400/20 rounded-xl p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-yellow-300">
                  Aturan Logika Program
                </div>
                <p className="text-xs text-sky-50 leading-relaxed">
                  {topic.caseScenario.logicRule}
                </p>
              </div>
              <div className="bg-[#051626] border border-sky-400/20 rounded-xl p-3.5 space-y-1">
                <div className="text-[11px] font-bold text-emerald-300">
                  Tujuan Pengamatan
                </div>
                <p className="text-xs text-sky-50 leading-relaxed">
                  {topic.caseScenario.goal}
                </p>
              </div>
            </div>
          </section>

          {/* Interactive Parameters & Preset Deck */}
          <section className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Ubah Nilai Masukan &amp; Pilih Skenario Kasus
                </h3>
                <p className="text-xs text-sky-200/75 mt-0.5">
                  Geser pengatur nilai atau pilih tombol skenario cepat di bawah untuk melihat perubahan jalur eksekusi secara langsung.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetParams}
                className="min-h-[36px] text-xs font-medium text-sky-300 hover:text-yellow-300 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Kembalikan Nilai Default
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {topic.presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeParams(preset.params)}
                  title={preset.description}
                  className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-sky-100 bg-[#0c2d4d] hover:bg-sky-400/25 hover:text-yellow-300 border border-sky-400/30 hover:border-yellow-400/60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-3 border-t border-sky-400/15">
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
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-sky-100">
                        Kode Pilihan Menu (menu)
                      </span>
                      <span className="font-mono font-bold text-yellow-400 tabular-nums">
                        {params.pilihan}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {[1, 2, 3, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => onChangeParams({ pilihan: num })}
                          className={`min-h-[42px] py-2 text-xs font-mono font-bold rounded-lg border transition-colors cursor-pointer ${
                            params.pilihan === num
                              ? 'bg-yellow-400 text-slate-950 border-yellow-400'
                              : 'bg-[#0c2d4d] text-sky-100 border-sky-400/30 hover:bg-[#123d66]'
                          }`}
                        >
                          {num === 5 ? '5 (Lain)' : `Menu ${num}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-sky-100">
                        Perintah break; (C/C++)
                      </span>
                      <span className="font-semibold text-yellow-300">
                        {params.pakaiBreak ? 'Aktif' : 'Nonaktif (Fall-through)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeParams({ pakaiBreak: true })}
                        className={`flex-1 min-h-[42px] py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                          params.pakaiBreak
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                            : 'bg-[#0c2d4d] text-sky-100 border-sky-400/30 hover:bg-[#123d66]'
                        }`}
                      >
                        Pakai break
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeParams({ pakaiBreak: false })}
                        className={`flex-1 min-h-[42px] py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                          !params.pakaiBreak
                            ? 'bg-yellow-400 text-slate-950 border-yellow-400'
                            : 'bg-[#0c2d4d] text-sky-100 border-sky-400/30 hover:bg-[#123d66]'
                        }`}
                      >
                        Tanpa break
                      </button>
                    </div>
                    {language === 'python' && !params.pakaiBreak && (
                      <p className="text-[11px] text-sky-200/75">
                        Catatan: Python match-case otomatis berhenti tanpa fall-through; alihkan ke C/C++ untuk mengamati efek lupa break.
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
          <section className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (safeIdx >= steps.length - 1) setStepIdx(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      <span>Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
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
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" aria-hidden="true" />
                  <span>Mundur</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => Math.min(steps.length - 1, p + 1));
                  }}
                  disabled={safeIdx >= steps.length - 1}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Maju</span>
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(steps.length - 1);
                  }}
                  disabled={safeIdx >= steps.length - 1}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] disabled:opacity-40 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FastForward className="w-4 h-4" aria-hidden="true" />
                  <span>Akhir</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Ulang</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-sky-200/80">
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
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg font-mono transition-colors cursor-pointer ${
                      speedMs === opt.ms
                        ? 'bg-sky-400 text-slate-950 font-bold'
                        : 'bg-[#0c2d4d] text-sky-200 hover:bg-[#123d66]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200/80">
                <span className="font-medium text-white tabular-nums">
                  Langkah {safeIdx + 1} dari {steps.length}
                  {currentStep.iteration ? ` · Iterasi #${currentStep.iteration}` : ''}
                </span>
                <span className="font-semibold text-yellow-400">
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
                className="w-full accent-yellow-400 cursor-pointer"
              />
              <div className="bg-[#051626] border border-sky-400/20 rounded-xl px-4 py-3 text-sm text-sky-50 leading-relaxed">
                {currentStep.explanation}
              </div>
            </div>
          </section>

          {/* Main 2-Column Visual Stage: Code Viewer + SVG Flowchart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 flex flex-col">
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
              <p className="text-xs text-sky-200/80 mt-2.5 px-1">
                <strong className="text-yellow-300">
                  Catatan Sintaks ({language === 'cpp' ? 'C++' : language.toUpperCase()}):
                </strong>{' '}
                {topic.syntaxNotes[language]}
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <FlowchartCanvas
                topicId={topicId}
                params={params}
                currentStep={currentStep}
              />
            </div>
          </div>

          {/* Bottom Split: Variable Memory Table + Console Output */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-[#071e34]/90 border border-sky-400/25 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-sky-400/20 bg-[#08223a] flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white">
                  Memori Variabel (Real-Time)
                </h3>
                <span className="text-xs font-mono tabular-nums text-sky-300">
                  {currentStep.variables.length} variabel
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-sky-400/20 text-sky-300 bg-[#051626]/60">
                      <th className="py-2.5 px-4 font-semibold">Nama</th>
                      <th className="py-2.5 px-4 font-semibold">Tipe</th>
                      <th className="py-2.5 px-4 font-semibold">Nilai</th>
                      <th className="py-2.5 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-400/10 font-mono tabular-nums">
                    {currentStep.variables.map((v) => (
                      <tr
                        key={v.name}
                        className={v.changed ? 'bg-yellow-400/15' : ''}
                      >
                        <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">
                          {v.name}
                        </td>
                        <td className="py-2.5 px-4 text-sky-300/80 whitespace-nowrap">
                          {v.type[language]}
                        </td>
                        <td
                          className={`py-2.5 px-4 font-bold whitespace-nowrap ${
                            v.changed ? 'text-yellow-300' : 'text-white'
                          }`}
                        >
                          {v.value}
                        </td>
                        <td className="py-2.5 px-4 font-sans whitespace-nowrap">
                          {v.changed ? (
                            <span className="text-yellow-300 font-semibold">
                              ▲ Berubah
                            </span>
                          ) : (
                            <span className="text-sky-200/50">Tetap</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#030d18] text-slate-100 rounded-2xl overflow-hidden border border-sky-400/25 flex flex-col">
              <div className="px-4 py-3 border-b border-sky-400/20 bg-[#08223a] flex items-center justify-between text-xs text-sky-200">
                <div className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-yellow-400" aria-hidden="true" />
                  <span className="font-semibold text-white">Konsol Output Program</span>
                </div>
                <span className="font-mono tabular-nums text-sky-300">
                  {currentStep.output.length} baris
                </span>
              </div>
              <div className="p-4 font-mono text-xs leading-6 flex-1 min-h-[120px] space-y-1 overflow-x-auto">
                {currentStep.output.length === 0 ? (
                  <div className="text-sky-200/45 italic">
                    (Tekan Putar Otomatis atau Maju untuk melihat keluaran program)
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
          <section className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-sky-400/20 bg-[#08223a] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-white">
                  Tabel Trace Eksekusi (Pelacakan Otomatis)
                </h3>
                <p className="text-[11px] text-sky-200/70">
                  Terisi bertahap seiring simulasi berjalan agar siswa memahami pola perubahan variabel.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToLkpd}
                className="min-h-[36px] text-xs font-bold text-yellow-400 hover:text-yellow-300 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Lanjut Kerjakan LKPD {topic.shortTitle} →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sky-400/20 text-sky-300 bg-[#051626]/60">
                    <th className="py-2.5 px-4 font-semibold">Tahap</th>
                    <th className="py-2.5 px-4 font-semibold">Variabel</th>
                    <th className="py-2.5 px-4 font-semibold">Kondisi</th>
                    <th className="py-2.5 px-4 font-semibold">Keputusan</th>
                    <th className="py-2.5 px-4 font-semibold">Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-400/10">
                  {completedTraceRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-5 px-4 text-center text-sky-200/50">
                        Lanjutkan ke langkah evaluasi kondisi untuk melihat catatan tabel trace.
                      </td>
                    </tr>
                  ) : (
                    completedTraceRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.03]">
                        <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">
                          {row.stepLabel}
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-sky-100 whitespace-nowrap">
                          {Object.entries(row.variables)
                            .map(([k, v]) => `${k}=${v}`)
                            .join(', ')}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-sky-200 whitespace-nowrap">
                          {row.condition}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-yellow-300 whitespace-nowrap">
                          {row.result}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-emerald-300 whitespace-nowrap">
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
    </section>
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
    <label className="block space-y-2">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="font-medium text-sky-100">{label}</span>
        <span className="font-mono font-bold text-yellow-400 tabular-nums">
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
        className="w-full h-2 accent-yellow-400 cursor-pointer"
      />
      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-sky-300/60">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </label>
  );
}
