import {
  AlertCircle,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { runMiniInterpreter } from '../engine/miniInterpreter';
import { generateCodeLines } from '../engine/topics';
import { Language, TopicId, TopicParams } from '../types/lab';
import { CodeViewer } from './CodeViewer';

interface InterpreterSandboxProps {
  topicId: TopicId;
  language: Language;
  params: TopicParams;
  initialCustomCode?: string | null;
  onClearInitialCode?: () => void;
}

export function InterpreterSandbox({
  topicId,
  language,
  params,
  initialCustomCode,
  onClearInitialCode,
}: InterpreterSandboxProps) {
  const defaultSnippet = useMemo(
    () => generateCodeLines(topicId, language, params).join('\n'),
    [topicId, language, params]
  );

  const [code, setCode] = useState<string>(initialCustomCode || defaultSnippet);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(850);
  const [isEditing, setIsEditing] = useState(false);

  // Sync code when topic or language changes (unless custom code was injected)
  useEffect(() => {
    if (initialCustomCode) {
      setCode(initialCustomCode);
      setStepIdx(0);
      setIsPlaying(false);
      setIsEditing(false);
      onClearInitialCode?.();
    }
  }, [initialCustomCode, onClearInitialCode]);

  useEffect(() => {
    if (!initialCustomCode) {
      setCode(defaultSnippet);
      setStepIdx(0);
      setIsPlaying(false);
    }
  }, [topicId, language]);

  const result = useMemo(
    () => runMiniInterpreter(code, language),
    [code, language]
  );

  const steps = result.steps;
  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];
  const codeLines = useMemo(() => code.split('\n'), [code]);

  useEffect(() => {
    if (!isPlaying) return;
    if (!result.success || safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((p) => p + 1), speedMs);
    return () => clearTimeout(t);
  }, [isPlaying, safeIdx, steps.length, speedMs, result.success]);

  const handleLoadTemplate = () => {
    setCode(defaultSnippet);
    setStepIdx(0);
    setIsPlaying(false);
  };

  return (
    <div className="space-y-5">
      {/* Control strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!result.success || steps.length === 0) return;
              if (safeIdx >= steps.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            disabled={!result.success || steps.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Jeda</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Jalankan</span>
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
              setStepIdx(0);
            }}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ulang</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <span>Kecepatan:</span>
            {[
              { label: '0.5x', ms: 1400 },
              { label: '1x', ms: 850 },
              { label: '2x', ms: 400 },
            ].map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setSpeedMs(s.ms)}
                className={`px-2 py-1 rounded font-mono transition-colors cursor-pointer ${
                  speedMs === s.ms
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsEditing((e) => !e)}
            className={`px-3 py-1.5 font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              isEditing
                ? 'bg-sky-50 border-sky-300 text-sky-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isEditing ? 'Lihat Sorotan Baris' : 'Edit Kode Sumber'}
          </button>

          <button
            type="button"
            onClick={handleLoadTemplate}
            className="px-3 py-1.5 font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            Reset Contoh
          </button>
        </div>
      </div>

      {/* Error banner if syntax/runtime error */}
      {!result.success && result.error && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3 text-sm text-rose-900"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="font-semibold">
              Kesalahan Sintaks atau Eksekusi (Baris {result.error.line})
            </div>
            <p className="text-xs text-rose-800 mt-1">{result.error.message}</p>
          </div>
        </div>
      )}

      {result.truncated && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900">
          <strong>Batas Pengaman Tercapai:</strong> Eksekusi dihentikan otomatis pada 120 langkah untuk mencegah infinite loop. Periksa kondisi berhenti perulangan Anda.
        </div>
      )}

      {/* Two-zone Interpreter Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Editable / Highlighted Code */}
        <div className="xl:col-span-6 space-y-4">
          {isEditing ? (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  Editor Kode Bebas ({language === 'cpp' ? 'C++' : language === 'c' ? 'C' : 'Python'})
                </span>
                <span>Ubah kode lalu klik &ldquo;Lihat Sorotan Baris&rdquo;</span>
              </div>
              <textarea
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setStepIdx(0);
                  setIsPlaying(false);
                }}
                spellCheck={false}
                rows={15}
                aria-label="Editor kode interpreter"
                className="w-full p-4 font-mono text-[13px] leading-6 text-slate-900 bg-white focus:outline-none resize-y"
              />
            </div>
          ) : (
            <CodeViewer
              lines={codeLines}
              activeLine={currentStep?.lineNumber ?? 0}
              language={language}
              title="Interpreter Real-Time (Klik Edit untuk Ubah Kode)"
              conditionBadge={
                currentStep?.conditionExpr
                  ? {
                      expr: currentStep.conditionExpr,
                      result: currentStep.conditionResult,
                    }
                  : undefined
              }
            />
          )}

          {/* Step timeline scrubber */}
          {steps.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Linimasa Eksekusi Interpreter
                </span>
                <span className="font-mono tabular-nums text-slate-600">
                  Langkah {safeIdx + 1} / {steps.length}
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
                aria-label="Penggeser langkah eksekusi interpreter"
                className="w-full accent-sky-600 cursor-pointer"
              />
              {currentStep && (
                <p className="text-sm text-slate-700 leading-relaxed pt-1">
                  <span className="font-semibold text-sky-800">
                    {currentStep.action}:
                  </span>{' '}
                  {currentStep.explanation}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right: Real-Time Variable Table & Console */}
        <div className="xl:col-span-6 space-y-4">
          {/* Real-time Variable Change Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-800">
                Tabel Perubahan Nilai Variabel (Real-Time)
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {currentStep?.variables.length ?? 0} variabel aktif
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/40">
                    <th className="py-2.5 px-4 font-semibold">Variabel</th>
                    <th className="py-2.5 px-4 font-semibold">Tipe</th>
                    <th className="py-2.5 px-4 font-semibold">Nilai Sebelumnya</th>
                    <th className="py-2.5 px-4 font-semibold">Nilai Saat Ini</th>
                    <th className="py-2.5 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {!currentStep || currentStep.variables.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 px-4 text-center text-slate-400 font-sans">
                        Belum ada variabel di memori pada langkah ini.
                      </td>
                    </tr>
                  ) : (
                    currentStep.variables.map((v) => (
                      <tr
                        key={v.name}
                        className={
                          v.changed ? 'bg-amber-50/80 transition-colors' : 'bg-white'
                        }
                      >
                        <td className="py-2.5 px-4 font-semibold text-slate-900">
                          {v.name}
                        </td>
                        <td className="py-2.5 px-4 text-slate-500">{v.type}</td>
                        <td className="py-2.5 px-4 text-slate-400">
                          {v.previousValue ?? '—'}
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
                              ▲ Diperbarui
                            </span>
                          ) : (
                            <span className="text-slate-400">Tetap</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Console Output */}
          <div className="bg-slate-900 text-slate-100 rounded-xl overflow-hidden border border-slate-800">
            <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span className="font-medium text-slate-200">Keluaran Konsol (stdout)</span>
              </div>
              <span className="font-mono tabular-nums">
                {currentStep?.output.length ?? 0} baris
              </span>
            </div>
            <div className="p-4 font-mono text-xs leading-6 min-h-[110px] space-y-1">
              {!currentStep || currentStep.output.length === 0 ? (
                <div className="text-slate-500 italic">
                  (Belum ada output tercetak sampai langkah ini)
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

          {/* Execution Trace Log */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-800">
                Riwayat Jejak Eksekusi (Klik baris untuk melompat)
              </h3>
              <span className="text-xs text-slate-500">Real-time log</span>
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100">
              {steps.slice(0, safeIdx + 1).map((st, idx) => (
                <button
                  key={st.stepNumber}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(idx);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    idx === safeIdx ? 'bg-sky-50 text-sky-900 font-medium' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono tabular-nums text-slate-400 mr-2">
                      #{st.stepNumber}
                    </span>
                    <span className="font-mono text-sky-700 mr-2">L{st.lineNumber}</span>
                    {st.action}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 truncate max-w-[160px]">
                    {st.variables.map((v) => `${v.name}=${v.value}`).join(', ')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
