import {
  Calendar,
  CheckCircle2,
  Code2,
  Download,
  FileDown,
  Home,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { LKPD_DATA } from '../data/lkpdData';
import { generateCodeLines, TOPICS } from '../engine/topics';
import { generateExecutionTrace } from '../engine/tracer';
import {
  AllLkpdProgress,
  Language,
  StudentIdentity,
  TopicId,
  TopicParams,
  TopicProgress,
} from '../types/lab';
import { exportAllLkpdPdf, exportTopicLkpdPdf } from '../utils/pdfExporter';
import { computeTopicCompletion, normalizeAnswer } from '../utils/progress';
import { LkpdCodingChallenge } from './LkpdCodingChallenge';
import { TopicStrip } from './TopicStrip';

interface LkpdViewProps {
  topicId: TopicId;
  onSelectTopic: (topicId: TopicId) => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  params: TopicParams;
  identity: StudentIdentity;
  onUpdateIdentity: (patch: Partial<StudentIdentity>) => void;
  allProgress: AllLkpdProgress;
  progress: TopicProgress;
  onUpdateProgress: (updater: (prev: TopicProgress) => TopicProgress) => void;
  onResetTopicProgress: () => void;
  onLaunchSimulator: (params?: Partial<TopicParams>, lang?: Language) => void;
  onOpenSimulationCode: (mode: 'guided' | 'interpreter', lang: Language) => void;
  onVisualizeCustomCode: (code: string, lang: Language) => void;
  onGoHome: () => void;
}

export function LkpdView({
  topicId,
  onSelectTopic,
  language,
  onSelectLanguage,
  params,
  identity,
  onUpdateIdentity,
  allProgress,
  progress,
  onUpdateProgress,
  onResetTopicProgress,
  onLaunchSimulator,
  onOpenSimulationCode,
  onVisualizeCustomCode,
  onGoHome,
}: LkpdViewProps) {
  const data = LKPD_DATA[topicId];
  const stats = computeTopicCompletion(topicId, progress);
  const [pdfNotice, setPdfNotice] = useState<{
    type: 'success' | 'info';
    text: string;
  } | null>(null);

  const fallbackSimulation = useMemo(() => {
    const lines = generateCodeLines(topicId, language, params);
    const trace = generateExecutionTrace(topicId, params, language);
    return {
      mode: 'guided' as const,
      language,
      code: lines.join('\n'),
      output: trace[trace.length - 1]?.output ?? [],
      updatedAt: '',
    };
  }, [topicId, language, params]);

  const activeSimulation = progress.simulationSnapshot ?? fallbackSimulation;
  const simCodeLines = activeSimulation.code.split('\n');

  const overallTotals = TOPICS.reduce(
    (acc, t) => {
      const s = computeTopicCompletion(t.id, allProgress[t.id]);
      acc.done += s.completedItems;
      acc.total += s.totalItems;
      return acc;
    },
    { done: 0, total: 0 }
  );
  const overallPercent =
    overallTotals.total > 0
      ? Math.round((overallTotals.done / overallTotals.total) * 100)
      : 0;

  const handleDownloadTopicPdf = () => {
    const fileName = exportTopicLkpdPdf(
      topicId,
      identity,
      progress,
      language,
      params
    );
    const missingName = !identity.nama.trim();
    setPdfNotice({
      type: missingName ? 'info' : 'success',
      text: missingName
        ? `File ${fileName} berhasil diunduh. Lengkapi Nama Lengkap & Kelas pada Identitas Peserta Didik agar tercantum di kop PDF.`
        : `File PDF topik ini berhasil dibuat dan diunduh: ${fileName}`,
    });
  };

  const handleDownloadAllPdf = () => {
    const fileName = exportAllLkpdPdf(identity, allProgress, language, params);
    const missingName = !identity.nama.trim();
    setPdfNotice({
      type: missingName ? 'info' : 'success',
      text: missingName
        ? `File ${fileName} (rekap 6 topik) berhasil diunduh. Lengkapi Nama Lengkap & Kelas agar tercantum di kop laporan.`
        : `File PDF lengkap 6 topik berhasil dibuat dan diunduh: ${fileName}`,
    });
  };

  return (
    <section className="space-y-6">
      {/* Unified Clean Page Header */}
      <div className="pb-5 border-b border-sky-400/25 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300 mb-1">
            <span className="font-mono font-bold text-yellow-400">
              {data.code}
            </span>
            <span aria-hidden="true">·</span>
            <span>Informatika SMA Kelas X (Fase E)</span>
            <span aria-hidden="true">·</span>
            <span>Estimasi {data.duration}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            LKPD Interaktif: {data.title}
          </h1>
          <p className="text-sm text-sky-100/80 mt-1">
            Seluruh jawaban tersimpan otomatis di peramban. Setelah selesai, unduh laporan PDF langsung untuk dikumpulkan kepada guru.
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

      {/* Horizontal 6-Topic Selector with Contextual LKPD Completion */}
      <TopicStrip
        activeTopic={topicId}
        onSelectTopic={onSelectTopic}
        progress={allProgress}
        showProgress
      />

      {/* Contextual Progress + Direct jsPDF Download Toolbar */}
      <div className="bg-[#071e34]/95 border border-yellow-400/35 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-sky-300">
              Progres Pengerjaan &amp; Unduh Laporan PDF (jsPDF)
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-white">
              <span>
                Topik aktif ({data.code}):{' '}
                <strong className="font-mono text-yellow-400 tabular-nums">
                  {stats.percent}%
                </strong>{' '}
                <span className="text-sky-200/75 font-mono text-xs tabular-nums">
                  ({stats.completedItems}/{stats.totalItems} butir)
                </span>
              </span>
              <span aria-hidden="true" className="text-sky-400/40">
                |
              </span>
              <span>
                Total 6 Topik:{' '}
                <strong className="font-mono text-emerald-300 tabular-nums">
                  {overallPercent}%
                </strong>{' '}
                <span className="text-sky-200/75 font-mono text-xs tabular-nums">
                  ({overallTotals.done}/{overallTotals.total})
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadTopicPdf}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>Unduh PDF Topik Ini</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadAllPdf}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Unduh PDF Semua Topik</span>
            </button>

            <button
              type="button"
              onClick={onResetTopicProgress}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-sky-200 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Topik</span>
            </button>
          </div>
        </div>

        {pdfNotice && (
          <div
            role="status"
            className={`px-4 py-2.5 rounded-xl text-xs flex items-center justify-between gap-3 border ${
              pdfNotice.type === 'success'
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                : 'bg-yellow-400/15 border-yellow-400/40 text-yellow-100'
            }`}
          >
            <span>{pdfNotice.text}</span>
            <button
              type="button"
              onClick={() => setPdfNotice(null)}
              className="text-xs font-bold underline cursor-pointer shrink-0"
            >
              Tutup
            </button>
          </div>
        )}
      </div>

      {/* Student Identity & Learning Objectives */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 min-w-0 bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-yellow-400">
            Identitas Peserta Didik
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-sky-200">
                Nama Lengkap
              </span>
              <input
                type="text"
                value={identity.nama}
                onChange={(e) => onUpdateIdentity({ nama: e.target.value })}
                placeholder="Contoh: Nadya Pratama"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#051626] text-white placeholder:text-sky-300/40 border border-sky-400/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-sky-200">Kelas</span>
              <input
                type="text"
                value={identity.kelas}
                onChange={(e) => onUpdateIdentity({ kelas: e.target.value })}
                placeholder="Contoh: X-1 / X-2"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#051626] text-white placeholder:text-sky-300/40 border border-sky-400/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-sky-200">
                No. Absen / NIS
              </span>
              <input
                type="text"
                value={identity.absen}
                onChange={(e) => onUpdateIdentity({ absen: e.target.value })}
                placeholder="Contoh: 14"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#051626] text-white placeholder:text-sky-300/40 border border-sky-400/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </label>
            <div className="block space-y-1.5">
              <span className="text-xs font-medium text-sky-200">
                Tanggal Pengerjaan (Otomatis)
              </span>
              <div className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#041322] text-yellow-300 font-semibold border border-sky-400/25 rounded-xl flex items-center gap-2 select-none">
                <Calendar className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                <span>{identity.tanggal}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0 bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-yellow-400">
            Tujuan Pembelajaran
          </h2>
          <ul className="space-y-2.5 text-xs sm:text-sm text-sky-100/85 leading-relaxed">
            {data.learningObjectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-sky-300 font-bold shrink-0">
                  0{idx + 1}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Code Worked On in Simulasi (Automatically Synced) */}
      <section className="bg-[#071e34]/92 border border-sky-400/30 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#08223a] border-b border-sky-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300">
              <Code2 className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-yellow-400">
                {activeSimulation.mode === 'interpreter'
                  ? 'Mode Interpreter Kode Bebas'
                  : 'Mode Simulasi Kasus & Flowchart'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-white">
                Bahasa{' '}
                {activeSimulation.language === 'cpp'
                  ? 'C++'
                  : activeSimulation.language === 'c'
                  ? 'C'
                  : 'Python'}
              </span>
              {activeSimulation.updatedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Terakhir diperbarui {activeSimulation.updatedAt}
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              Kode Hasil Praktikum dari Simulasi
            </h2>
            <p className="text-xs text-sky-100/75">
              Kode yang Anda jalankan atau ubah di menu Simulasi otomatis ditampilkan di sini dan disertakan dalam laporan PDF.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenSimulationCode(
                activeSimulation.mode,
                activeSimulation.language
              )
            }
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ubah Kode di Simulasi</span>
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-8 min-w-0 bg-[#041322] border border-sky-400/25 rounded-xl overflow-hidden flex flex-col">
            <div className="px-3.5 py-2 bg-[#051626] border-b border-sky-400/15 text-[11px] font-semibold text-sky-200 flex items-center justify-between">
              <span>Kode Sumber Simulasi</span>
              <span className="font-mono tabular-nums text-sky-300/75">
                {simCodeLines.length} baris
              </span>
            </div>
            <div className="overflow-x-auto py-3 font-mono text-xs leading-6">
              {simCodeLines.map((line, idx) => (
                <div key={idx} className="px-3 flex items-start gap-3">
                  <span className="w-6 shrink-0 text-right select-none text-sky-300/40 tabular-nums">
                    {idx + 1}
                  </span>
                  <pre className="whitespace-pre text-slate-100 flex-1 min-w-0">
                    {line === '' ? ' ' : line}
                  </pre>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 min-w-0 bg-[#030d18] border border-sky-400/25 rounded-xl overflow-hidden flex flex-col">
            <div className="px-3.5 py-2 bg-[#051626] border-b border-sky-400/15 text-[11px] font-semibold text-sky-200 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-yellow-400" aria-hidden="true" />
              <span>Output Eksekusi Simulasi</span>
            </div>
            <div className="p-3.5 font-mono text-xs leading-6 flex-1 min-h-[100px] space-y-1 overflow-x-auto">
              {activeSimulation.output.length === 0 ? (
                <div className="text-sky-200/45 italic">
                  (Tidak ada output tercetak)
                </div>
              ) : (
                activeSimulation.output.map((outLine, i) => (
                  <div key={i} className="text-emerald-300">
                    {outLine}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Activity 1: Guided Experiments */}
      <section className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <div className="text-xs text-sky-300 font-medium">
            Aktivitas 01 · Observasi Simulator ({stats.experimentsCorrect}/{stats.experimentsTotal} tepat)
          </div>
          <h2 className="font-display text-lg font-bold text-white mt-0.5">
            Eksperimen Terbimbing
          </h2>
        </div>

        <div className="divide-y divide-sky-400/15">
          {data.experiments.map((exp, idx) => {
            const val = progress.experimentAnswers[exp.id] ?? '';
            const checked = Boolean(progress.experimentChecked[exp.id]);
            const isCorrect =
              normalizeAnswer(val) === normalizeAnswer(exp.expectedAnswer);

            return (
              <div
                key={exp.id}
                className={`${idx > 0 ? 'pt-6' : ''} ${
                  idx < data.experiments.length - 1 ? 'pb-6' : ''
                } space-y-3`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {exp.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-sky-100/80 mt-1 max-w-2xl leading-relaxed">
                      {exp.instruction}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchSimulator(exp.simParams, exp.simLang)}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-yellow-300 bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/35 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka Skenario di Simulator</span>
                  </button>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-xs font-semibold text-sky-200">
                    {exp.question}
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    {exp.inputType === 'select' && exp.options ? (
                      <select
                        value={val}
                        onChange={(e) =>
                          onUpdateProgress((prev) => ({
                            ...prev,
                            experimentAnswers: {
                              ...prev.experimentAnswers,
                              [exp.id]: e.target.value,
                            },
                            experimentChecked: {
                              ...prev.experimentChecked,
                              [exp.id]: false,
                            },
                          }))
                        }
                        className="flex-1 max-w-md min-h-[44px] px-3.5 py-2 text-sm bg-[#051626] text-white border border-sky-400/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      >
                        <option value="">— Pilih hasil pengamatan —</option>
                        {exp.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        inputMode={exp.inputType === 'number' ? 'numeric' : 'text'}
                        value={val}
                        onChange={(e) =>
                          onUpdateProgress((prev) => ({
                            ...prev,
                            experimentAnswers: {
                              ...prev.experimentAnswers,
                              [exp.id]: e.target.value,
                            },
                            experimentChecked: {
                              ...prev.experimentChecked,
                              [exp.id]: false,
                            },
                          }))
                        }
                        placeholder="Ketik hasil observasi..."
                        className="w-full sm:w-64 min-h-[44px] px-3.5 py-2 text-sm font-mono bg-[#051626] text-white placeholder:text-sky-300/40 border border-sky-400/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProgress((prev) => ({
                          ...prev,
                          experimentChecked: {
                            ...prev.experimentChecked,
                            [exp.id]: true,
                          },
                        }))
                      }
                      className="min-h-[44px] px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Periksa Observasi
                    </button>
                  </div>

                  {checked && (
                    <div
                      className={`mt-2 px-3.5 py-2.5 rounded-xl text-xs flex items-start gap-2 border ${
                        isCorrect
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                          : 'bg-rose-500/15 border-rose-400/40 text-rose-100'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div>
                        <span className="font-bold">
                          {isCorrect ? 'Tepat!' : 'Belum Tepat.'}
                        </span>{' '}
                        {exp.hint}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Activity 2: Interactive Dry-Run Trace Table */}
      <section className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs text-sky-300 font-medium">
              Aktivitas 02 · Pelacakan Manual ({stats.traceCorrect}/{stats.traceTotal} sel tepat)
            </div>
            <h2 className="font-display text-lg font-bold text-white mt-0.5">
              Tabel Trace Variabel (Dry-Run)
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/80 mt-1">
              {data.traceTable.instruction}
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-[#051626] rounded-xl border border-sky-400/25">
            {(['c', 'cpp', 'python'] as Language[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onSelectLanguage(l)}
                className={`min-h-[38px] px-3 py-1 text-xs font-bold rounded-lg cursor-pointer ${
                  language === l
                    ? 'bg-yellow-400 text-slate-950'
                    : 'text-sky-200 hover:text-white'
                }`}
              >
                {l === 'cpp' ? 'C++' : l === 'c' ? 'C' : 'Python'}
              </button>
            ))}
          </div>
        </div>

        <pre className="p-4 bg-[#051626] border border-sky-400/25 rounded-xl font-mono text-xs leading-6 text-sky-50 overflow-x-auto">
          {data.traceTable.codeSnippet[language]}
        </pre>

        <div className="overflow-x-auto border border-sky-400/25 rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#08223a] border-b border-sky-400/20 text-sky-300">
                {data.traceTable.columns.map((col) => (
                  <th key={col} className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-400/15 bg-[#051626]/70">
              {data.traceTable.rows.map((row) => (
                <tr key={row.id}>
                  {data.traceTable.columns.map((col) => {
                    const isExpected = col in row.expectedCells;
                    if (!isExpected) {
                      return (
                        <td
                          key={col}
                          className="py-2.5 px-3.5 font-mono text-sky-100 whitespace-nowrap"
                        >
                          {row.givenCells[col] ?? '-'}
                        </td>
                      );
                    }
                    const cellKey = `${row.id}__${col}`;
                    const userVal = progress.traceCells[cellKey] ?? '';
                    const isRight =
                      normalizeAnswer(userVal) ===
                      normalizeAnswer(row.expectedCells[col]);

                    return (
                      <td key={col} className="py-2 px-3">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={userVal}
                            onChange={(e) =>
                              onUpdateProgress((prev) => ({
                                ...prev,
                                traceCells: {
                                  ...prev.traceCells,
                                  [cellKey]: e.target.value,
                                },
                                traceChecked: false,
                              }))
                            }
                            placeholder="Isi..."
                            aria-label={`${row.label} - ${col}`}
                            className={`w-28 min-h-[38px] px-2.5 py-1.5 font-mono text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-yellow-400 ${
                              progress.traceChecked
                                ? isRight
                                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                                  : 'bg-rose-500/20 border-rose-400 text-rose-100'
                                : 'bg-[#071e34] border-sky-400/35 text-white placeholder:text-sky-300/40'
                            }`}
                          />
                          {progress.traceChecked && (
                            <span
                              className={`text-[11px] font-bold whitespace-nowrap ${
                                isRight ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {isRight ? '✓' : `(${row.expectedCells[col]})`}
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              onUpdateProgress((prev) => ({ ...prev, traceChecked: true }))
            }
            className="min-h-[44px] px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors cursor-pointer"
          >
            Periksa Tabel Trace
          </button>
          {progress.traceChecked && (
            <span
              className={`text-xs font-bold ${
                stats.traceCorrect === stats.traceTotal
                  ? 'text-emerald-400'
                  : 'text-yellow-400'
              }`}
            >
              Skor Tabel Trace: {stats.traceCorrect}/{stats.traceTotal} sel tepat
            </span>
          )}
        </div>
      </section>

      {/* Activity 3: Interactive Coding Challenge with Automated Unit Tests */}
      <section className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <div className="text-xs text-sky-300 font-medium">
            Aktivitas 03 · Praktik Menulis Kode &amp; Uji Unit Otomatis ({stats.codingPassed}/{stats.codingTotal} uji lulus)
          </div>
          <h2 className="font-display text-lg font-bold text-white mt-0.5">
            Tantangan Pemrograman Interaktif
          </h2>
        </div>

        <LkpdCodingChallenge
          challenge={data.codingChallenge}
          language={language}
          onSelectLanguage={onSelectLanguage}
          savedCode={progress.codingCode[language]}
          onChangeCode={(lang, newCode) =>
            onUpdateProgress((prev) => ({
              ...prev,
              codingCode: { ...prev.codingCode, [lang]: newCode },
            }))
          }
          onSaveTestScore={(passed, total) =>
            onUpdateProgress((prev) => ({
              ...prev,
              codingPassedCount: passed,
              codingTotalTests: total,
              codingChecked: true,
            }))
          }
          onVisualizeInInterpreter={onVisualizeCustomCode}
        />
      </section>

      {/* Activity 4: Concept & Syntax Quiz */}
      <section className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <div className="text-xs text-sky-300 font-medium">
            Aktivitas 04 · Evaluasi Pemahaman ({stats.quizCorrect}/{stats.quizTotal} benar)
          </div>
          <h2 className="font-display text-lg font-bold text-white mt-0.5">
            Uji Pemahaman Konsep &amp; Analisis Kode
          </h2>
        </div>

        <div className="divide-y divide-sky-400/15">
          {data.quiz.map((q, idx) => {
            const ans = progress.quizAnswers[q.id] ?? '';
            const validList = (q.acceptableAnswers ?? [q.correctAnswer]).map(
              normalizeAnswer
            );
            const isCorrect = validList.includes(normalizeAnswer(ans));

            return (
              <div
                key={q.id}
                className={`${idx > 0 ? 'pt-5' : ''} ${
                  idx < data.quiz.length - 1 ? 'pb-5' : ''
                } space-y-3`}
              >
                <p className="text-sm font-medium text-white">
                  <span className="font-mono text-yellow-400 font-bold mr-2">
                    {idx + 1}.
                  </span>
                  {q.prompt}
                </p>

                {q.codeSnippet && (
                  <pre className="p-3.5 bg-[#051626] border border-sky-400/25 rounded-xl font-mono text-xs leading-5 text-sky-50 overflow-x-auto">
                    {q.codeSnippet[language]}
                  </pre>
                )}

                {q.type === 'mcq' && q.options ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt) => {
                      const selected = ans === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            onUpdateProgress((prev) => ({
                              ...prev,
                              quizAnswers: { ...prev.quizAnswers, [q.id]: opt },
                              quizChecked: false,
                            }))
                          }
                          className={`min-h-[44px] text-left px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-sky-400/20 border-yellow-400 text-yellow-200 font-semibold'
                              : 'bg-[#051626] border-sky-400/25 text-sky-100 hover:bg-[#0c2d4d]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={ans}
                    onChange={(e) =>
                      onUpdateProgress((prev) => ({
                        ...prev,
                        quizAnswers: {
                          ...prev.quizAnswers,
                          [q.id]: e.target.value,
                        },
                        quizChecked: false,
                      }))
                    }
                    placeholder="Ketik jawaban singkat..."
                    className="w-full sm:w-64 min-h-[44px] px-3.5 py-2 font-mono text-sm bg-[#051626] text-white placeholder:text-sky-300/40 border border-sky-400/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                )}

                {progress.quizChecked && (
                  <div
                    className={`px-3.5 py-2.5 rounded-xl text-xs border ${
                      isCorrect
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                        : 'bg-rose-500/15 border-rose-400/40 text-rose-100'
                    }`}
                  >
                    <span className="font-bold">
                      {isCorrect
                        ? '✓ Benar!'
                        : `✕ Kurang Tepat (Kunci: ${q.correctAnswer}).`}
                    </span>{' '}
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() =>
              onUpdateProgress((prev) => ({ ...prev, quizChecked: true }))
            }
            className="min-h-[44px] px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors cursor-pointer"
          >
            Periksa Semua Soal Kuis
          </button>
          {progress.quizChecked && (
            <span className="text-xs font-bold text-yellow-400 font-mono tabular-nums">
              Nilai Kuis: {stats.quizCorrect}/{stats.quizTotal}
            </span>
          )}
        </div>
      </section>

      {/* Activity 5: Self Reflection */}
      <section className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <div className="text-xs text-sky-300 font-medium">
            Aktivitas 05 · Refleksi Mandiri ({stats.reflectionsFilled}/{stats.reflectionsTotal} terisi)
          </div>
          <h2 className="font-display text-lg font-bold text-white mt-0.5">
            Kesimpulan Pembelajaran
          </h2>
        </div>

        <div className="space-y-4">
          {data.reflectionPrompts.map((rp) => (
            <label key={rp.id} className="block space-y-1.5">
              <span className="text-xs sm:text-sm font-semibold text-sky-100">
                {rp.question}
              </span>
              <textarea
                rows={3}
                value={progress.reflections[rp.id] ?? ''}
                onChange={(e) =>
                  onUpdateProgress((prev) => ({
                    ...prev,
                    reflections: {
                      ...prev.reflections,
                      [rp.id]: e.target.value,
                    },
                  }))
                }
                placeholder={rp.placeholder}
                className="w-full p-3.5 text-sm bg-[#051626] text-white placeholder:text-sky-300/40 border border-sky-400/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-y"
              />
            </label>
          ))}
        </div>

        {/* Bottom Direct PDF Export Bar */}
        <div className="pt-4 border-t border-sky-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-sky-200/80">
            Siap mengumpulkan tugas? Unduh laporan LKPD dalam format PDF resmi sekarang.
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadTopicPdf}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>Unduh PDF Topik Ini</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadAllPdf}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Unduh PDF Semua Topik</span>
            </button>
          </div>
        </div>
      </section>
    </section>
  );
}
