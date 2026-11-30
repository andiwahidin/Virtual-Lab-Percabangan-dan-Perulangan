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
import {
  Language,
  SimulationCodeSnapshot,
  TopicId,
  TopicParams,
} from '../types/lab';
import { CodeViewer } from './CodeViewer';

interface InterpreterSandboxProps {
  topicId: TopicId;
  language: Language;
  params: TopicParams;
  initialCustomCode?: string | null;
  onClearInitialCode?: () => void;
  savedSnapshot?: SimulationCodeSnapshot;
  onCodeStateChange?: (snapshot: SimulationCodeSnapshot) => void;
}

export function InterpreterSandbox({
  topicId,
  language,
  params,
  initialCustomCode,
  onClearInitialCode,
  savedSnapshot,
  onCodeStateChange,
}: InterpreterSandboxProps) {
  const defaultSnippet = useMemo(
    () => generateCodeLines(topicId, language, params).join('\n'),
    [topicId, language, params]
  );

  const [code, setCode] = useState<string>(() => {
    if (initialCustomCode) return initialCustomCode;
    if (
      savedSnapshot &&
      savedSnapshot.mode === 'interpreter' &&
      savedSnapshot.language === language
    ) {
      return savedSnapshot.code;
    }
    return defaultSnippet;
  });
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(850);
  const [isEditing, setIsEditing] = useState(false);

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
      if (
        savedSnapshot &&
        savedSnapshot.mode === 'interpreter' &&
        savedSnapshot.language === language
      ) {
        setCode(savedSnapshot.code);
      } else {
        setCode(defaultSnippet);
      }
      setStepIdx(0);
      setIsPlaying(false);
    }
  }, [topicId, language]);

  const result = useMemo(
    () => runMiniInterpreter(code, language),
    [code, language]
  );

  useEffect(() => {
    onCodeStateChange?.({
      mode: 'interpreter',
      language,
      code,
      output: result.output,
      updatedAt: new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
  }, [code, language, result.output, onCodeStateChange]);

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
      <div className="bg-[#071e34]/90 border border-sky-400/25 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!result.success || steps.length === 0) return;
              if (safeIdx >= steps.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            disabled={!result.success || steps.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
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
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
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
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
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
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-sky-100 bg-[#0c2d4d] border border-sky-400/30 hover:bg-[#123d66] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ulang</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-sky-200/80">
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
                    ? 'bg-sky-400 text-slate-950 font-bold'
                    : 'bg-[#0c2d4d] text-sky-200 hover:bg-[#123d66]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsEditing((e) => !e)}
            className={`px-3 py-1.5 font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              isEditing
                ? 'bg-sky-400/20 border-sky-300 text-yellow-300'
                : 'bg-[#0c2d4d] border-sky-400/30 text-sky-100 hover:bg-[#123d66]'
            }`}
          >
            {isEditing ? 'Lihat Sorotan Baris' : 'Edit Kode Sumber'}
          </button>

          <button
            type="button"
            onClick={handleLoadTemplate}
            className="px-2 py-1.5 font-medium text-sky-300 hover:text-yellow-300 underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            Reset Contoh
          </button>
        </div>
      </div>

      {/* Error banner */}
      {!result.success && result.error && (
        <div
          role="alert"
          className="bg-rose-500/15 border border-rose-400/40 rounded-xl p-4 flex items-start gap-3 text-sm text-rose-100"
        >
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="font-semibold text-rose-200">
              Kesalahan Sintaks atau Eksekusi (Baris {result.error.line})
            </div>
            <p className="text-xs text-rose-200/85 mt-1">{result.error.message}</p>
          </div>
        </div>
      )}

      {result.truncated && (
        <div className="bg-yellow-400/15 border border-yellow-400/40 rounded-xl px-4 py-3 text-xs text-yellow-100">
          <strong>Batas Pengaman Tercapai:</strong> Eksekusi dihentikan otomatis pada 120 langkah untuk mencegah infinite loop. Periksa kondisi berhenti perulangan Anda.
        </div>
      )}

      {/* Two-zone Interpreter Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-6 space-y-4">
          {isEditing ? (
            <div className="bg-[#051626] border border-sky-400/30 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-sky-400/20 bg-[#08223a] flex items-center justify-between text-xs text-sky-200">
                <span className="font-semibold text-white">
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
                className="w-full p-4 font-mono text-[13px] leading-6 text-slate-100 bg-[#051626] focus:outline-none resize-y"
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

          {steps.length > 0 && (
            <div className="bg-[#071e34]/90 border border-sky-400/25 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">
                  Linimasa Eksekusi Interpreter
                </span>
                <span className="font-mono tabular-nums text-yellow-400 font-semibold">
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
                className="w-full accent-yellow-400 cursor-pointer"
              />
              {currentStep && (
                <p className="text-sm text-sky-100 leading-relaxed pt-1">
                  <span className="font-semibold text-yellow-400">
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
          <div className="bg-[#071e34]/90 border border-sky-400/25 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-sky-400/20 bg-[#08223a] flex items-center justify-between">
              <h3 className="text-xs font-semibold text-white">
                Tabel Perubahan Nilai Variabel (Real-Time)
              </h3>
              <span className="text-xs font-mono tabular-nums text-sky-300">
                {currentStep?.variables.length ?? 0} variabel aktif
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sky-400/20 text-sky-300 bg-[#051626]/60">
                    <th className="py-2.5 px-4 font-semibold">Variabel</th>
                    <th className="py-2.5 px-4 font-semibold">Tipe</th>
                    <th className="py-2.5 px-4 font-semibold">Sebelumnya</th>
                    <th className="py-2.5 px-4 font-semibold">Saat Ini</th>
                    <th className="py-2.5 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-400/10 font-mono tabular-nums">
                  {!currentStep || currentStep.variables.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 px-4 text-center text-sky-200/50 font-sans">
                        Belum ada variabel di memori pada langkah ini.
                      </td>
                    </tr>
                  ) : (
                    currentStep.variables.map((v) => (
                      <tr
                        key={v.name}
                        className={
                          v.changed ? 'bg-yellow-400/15 transition-colors' : ''
                        }
                      >
                        <td className="py-2.5 px-4 font-semibold text-white">
                          {v.name}
                        </td>
                        <td className="py-2.5 px-4 text-sky-300/80">{v.type}</td>
                        <td className="py-2.5 px-4 text-sky-200/50">
                          {v.previousValue ?? '—'}
                        </td>
                        <td
                          className={`py-2.5 px-4 font-bold ${
                            v.changed ? 'text-yellow-300' : 'text-white'
                          }`}
                        >
                          {v.value}
                        </td>
                        <td className="py-2.5 px-4 font-sans">
                          {v.changed ? (
                            <span className="text-yellow-300 font-semibold">
                              ▲ Diperbarui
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

          <div className="bg-[#030d18] text-slate-100 rounded-xl overflow-hidden border border-sky-400/25">
            <div className="px-4 py-2.5 border-b border-sky-400/20 bg-[#08223a] flex items-center justify-between text-xs text-sky-200">
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-yellow-400" aria-hidden="true" />
                <span className="font-semibold text-white">Keluaran Konsol (stdout)</span>
              </div>
              <span className="font-mono tabular-nums text-sky-300">
                {currentStep?.output.length ?? 0} baris
              </span>
            </div>
            <div className="p-4 font-mono text-xs leading-6 min-h-[110px] space-y-1">
              {!currentStep || currentStep.output.length === 0 ? (
                <div className="text-sky-200/45 italic">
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

          <div className="bg-[#071e34]/90 border border-sky-400/25 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-sky-400/20 bg-[#08223a] flex items-center justify-between">
              <h3 className="text-xs font-semibold text-white">
                Riwayat Jejak Eksekusi (Klik baris untuk melompat)
              </h3>
              <span className="text-xs text-sky-300">Real-time</span>
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-sky-400/10">
              {steps.slice(0, safeIdx + 1).map((st, idx) => (
                <button
                  key={st.stepNumber}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(idx);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    idx === safeIdx
                      ? 'bg-sky-400/20 text-yellow-300 font-semibold'
                      : 'hover:bg-white/5 text-sky-100/80'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono tabular-nums text-sky-300/60 mr-2">
                      #{st.stepNumber}
                    </span>
                    <span className="font-mono text-sky-300 mr-2">L{st.lineNumber}</span>
                    {st.action}
                  </span>
                  <span className="font-mono text-[11px] text-sky-200/70 truncate max-w-[160px]">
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
