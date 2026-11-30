import {
  CheckCircle2,
  Play,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { LKPD_DATA } from '../data/lkpdData';
import {
  Language,
  StudentIdentity,
  TopicId,
  TopicParams,
  TopicProgress,
} from '../types/lab';
import { computeTopicCompletion, normalizeAnswer } from '../utils/progress';
import { LkpdCodingChallenge } from './LkpdCodingChallenge';

interface LkpdViewProps {
  topicId: TopicId;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  identity: StudentIdentity;
  onUpdateIdentity: (patch: Partial<StudentIdentity>) => void;
  progress: TopicProgress;
  onUpdateProgress: (updater: (prev: TopicProgress) => TopicProgress) => void;
  onResetTopicProgress: () => void;
  onLaunchSimulator: (params?: Partial<TopicParams>, lang?: Language) => void;
  onVisualizeCustomCode: (code: string, lang: Language) => void;
  onOpenReport: () => void;
}

export function LkpdView({
  topicId,
  language,
  onSelectLanguage,
  identity,
  onUpdateIdentity,
  progress,
  onUpdateProgress,
  onResetTopicProgress,
  onLaunchSimulator,
  onVisualizeCustomCode,
  onOpenReport,
}: LkpdViewProps) {
  const data = LKPD_DATA[topicId];
  const stats = computeTopicCompletion(topicId, progress);

  return (
    <div className="space-y-8">
      {/* LKPD Header */}
      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
            <span className="font-mono font-semibold text-sky-700">
              {data.code}
            </span>
            <span aria-hidden="true">·</span>
            <span>Estimasi {data.duration}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700 font-medium">
              Ketuntasan {stats.percent}% ({stats.completedItems}/{stats.totalItems})
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            LKPD: {data.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Seluruh jawaban tersimpan otomatis di peramban dan siap dicetak menjadi laporan pengumpulan.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetTopicProgress}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset LKPD Ini</span>
          </button>
          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lihat Laporan</span>
          </button>
        </div>
      </div>

      {/* Student Identity & Learning Objectives */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Identitas Peserta Didik
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600">
                Nama Lengkap
              </span>
              <input
                type="text"
                value={identity.nama}
                onChange={(e) => onUpdateIdentity({ nama: e.target.value })}
                placeholder="Contoh: Nadya Pratama"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600">Kelas</span>
              <input
                type="text"
                value={identity.kelas}
                onChange={(e) => onUpdateIdentity({ kelas: e.target.value })}
                placeholder="Contoh: X-RPL 1 / XI-IPA 2"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600">
                No. Absen / NIS
              </span>
              <input
                type="text"
                value={identity.absen}
                onChange={(e) => onUpdateIdentity({ absen: e.target.value })}
                placeholder="Contoh: 14"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600">
                Tanggal Pengerjaan
              </span>
              <input
                type="date"
                value={identity.tanggal}
                onChange={(e) => onUpdateIdentity({ tanggal: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            Tujuan Pembelajaran
          </h2>
          <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
            {data.learningObjectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-sky-700 font-semibold">
                  0{idx + 1}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Activity 1: Guided Experiments linked to Simulator */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <div className="text-xs text-slate-500 font-medium">
            Aktivitas 01 · Observasi Simulator ({stats.experimentsCorrect}/{stats.experimentsTotal} tepat)
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
            Eksperimen Terbimbing
          </h2>
        </div>

        <div className="divide-y divide-slate-200">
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
                    <h3 className="text-sm font-semibold text-slate-900">
                      {exp.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                      {exp.instruction}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchSimulator(exp.simParams, exp.simLang)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka Skenario di Simulator</span>
                  </button>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-xs font-semibold text-slate-800">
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
                        className="flex-1 max-w-md px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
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
                        type={exp.inputType === 'number' ? 'text' : 'text'}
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
                        className="w-full sm:w-56 px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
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
                      className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Periksa Observasi
                    </button>
                  </div>

                  {checked && (
                    <div
                      className={`mt-2 px-3.5 py-2.5 rounded-lg text-xs flex items-start gap-2 border ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div>
                        <span className="font-semibold">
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
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500 font-medium">
              Aktivitas 02 · Pelacakan Manual ({stats.traceCorrect}/{stats.traceTotal} sel tepat)
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
              Tabel Trace Variabel (Dry-Run)
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {data.traceTable.instruction}
            </p>
          </div>
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
            {(['c', 'cpp', 'python'] as Language[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onSelectLanguage(l)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  language === l
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {l === 'cpp' ? 'C++' : l === 'c' ? 'C' : 'Python'}
              </button>
            ))}
          </div>
        </div>

        <pre className="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs leading-6 text-slate-800 overflow-x-auto">
          {data.traceTable.codeSnippet[language]}
        </pre>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                {data.traceTable.columns.map((col) => (
                  <th key={col} className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.traceTable.rows.map((row) => (
                <tr key={row.id}>
                  {data.traceTable.columns.map((col) => {
                    const isExpected = col in row.expectedCells;
                    if (!isExpected) {
                      return (
                        <td
                          key={col}
                          className="py-2.5 px-3.5 font-mono text-slate-700 bg-slate-50/40"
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
                            className={`w-28 px-2.5 py-1.5 font-mono text-xs rounded-md border focus:outline-none focus:ring-2 focus:ring-sky-600 ${
                              progress.traceChecked
                                ? isRight
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                                  : 'bg-rose-50 border-rose-400 text-rose-900'
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}
                          />
                          {progress.traceChecked && (
                            <span
                              className={`text-[11px] font-semibold whitespace-nowrap ${
                                isRight ? 'text-emerald-700' : 'text-rose-700'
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

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              onUpdateProgress((prev) => ({ ...prev, traceChecked: true }))
            }
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Periksa Tabel Trace
          </button>
          {progress.traceChecked && (
            <span
              className={`text-xs font-semibold ${
                stats.traceCorrect === stats.traceTotal
                  ? 'text-emerald-700'
                  : 'text-amber-700'
              }`}
            >
              Skor Tabel Trace: {stats.traceCorrect}/{stats.traceTotal} sel tepat
            </span>
          )}
        </div>
      </section>

      {/* Activity 3: Interactive Coding Challenge with Automated Unit Tests */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <div className="text-xs text-slate-500 font-medium">
            Aktivitas 03 · Praktik Menulis Kode &amp; Uji Unit Otomatis ({stats.codingPassed}/{stats.codingTotal} uji lulus)
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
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
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <div className="text-xs text-slate-500 font-medium">
            Aktivitas 04 · Evaluasi Pemahaman ({stats.quizCorrect}/{stats.quizTotal} benar)
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
            Uji Pemahaman Konsep &amp; Analisis Kode
          </h2>
        </div>

        <div className="divide-y divide-slate-200">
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
                <p className="text-sm font-medium text-slate-900">
                  <span className="font-mono text-sky-700 font-semibold mr-2">
                    {idx + 1}.
                  </span>
                  {q.prompt}
                </p>

                {q.codeSnippet && (
                  <pre className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs leading-5 text-slate-800 overflow-x-auto">
                    {q.codeSnippet[language]}
                  </pre>
                )}

                {q.type === 'mcq' && q.options ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                          className={`text-left px-3.5 py-2.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-sky-50 border-sky-500 text-sky-950 font-semibold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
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
                    className="w-full sm:w-64 px-3 py-2 font-mono text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                )}

                {progress.quizChecked && (
                  <div
                    className={`px-3.5 py-2.5 rounded-lg text-xs border ${
                      isCorrect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <span className="font-semibold">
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

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() =>
              onUpdateProgress((prev) => ({ ...prev, quizChecked: true }))
            }
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Periksa Semua Soal Kuis
          </button>
          {progress.quizChecked && (
            <span className="text-xs font-semibold text-slate-700 font-mono tabular-nums">
              Nilai Kuis: {stats.quizCorrect}/{stats.quizTotal}
            </span>
          )}
        </div>
      </section>

      {/* Activity 5: Self Reflection */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <div className="text-xs text-slate-500 font-medium">
            Aktivitas 05 · Refleksi Mandiri ({stats.reflectionsFilled}/{stats.reflectionsTotal} terisi)
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900 mt-0.5">
            Kesimpulan Pembelajaran
          </h2>
        </div>

        <div className="space-y-4">
          {data.reflectionPrompts.map((rp) => (
            <label key={rp.id} className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-800">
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
                className="w-full p-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 resize-y"
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
