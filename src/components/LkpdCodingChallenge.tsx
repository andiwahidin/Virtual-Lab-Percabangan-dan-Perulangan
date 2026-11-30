import {
  CheckCircle2,
  Eye,
  EyeOff,
  FlaskConical,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { runCodingUnitTests } from '../engine/miniInterpreter';
import {
  Language,
  LkpdCodingChallenge as ChallengeSpec,
  UnitTestOutcome,
} from '../types/lab';

interface LkpdCodingChallengeProps {
  challenge: ChallengeSpec;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  savedCode?: string;
  onChangeCode: (lang: Language, code: string) => void;
  onSaveTestScore: (passed: number, total: number) => void;
  onVisualizeInInterpreter: (code: string, lang: Language) => void;
}

export function LkpdCodingChallenge({
  challenge,
  language,
  onSelectLanguage,
  savedCode,
  onChangeCode,
  onSaveTestScore,
  onVisualizeInInterpreter,
}: LkpdCodingChallengeProps) {
  const code = savedCode ?? challenge.starterCode[language];
  const [outcomes, setOutcomes] = useState<UnitTestOutcome[] | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setOutcomes(null);
    setShowHint(false);
  }, [challenge.id, language]);

  const handleRunUnitTests = () => {
    const results = runCodingUnitTests(code, language, challenge.unitTests);
    setOutcomes(results);
    const passed = results.filter((r) => r.passed).length;
    onSaveTestScore(passed, results.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '    ' + code.slice(end);
      onChangeCode(language, next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const lineCount = code.split('\n').length;
  const passedCount = outcomes?.filter((o) => o.passed).length ?? 0;
  const totalCount = challenge.unitTests.length;
  const allPassed = outcomes !== null && passedCount === totalCount;

  return (
    <div className="space-y-5">
      {/* Problem Statement Text Area */}
      <div className="bg-[#051626] border border-sky-400/25 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-yellow-400">{challenge.title}</h3>
          <div className="inline-flex items-center p-0.5 bg-[#071e34] rounded-lg border border-sky-400/25">
            {(
              [
                { id: 'c', label: 'C' },
                { id: 'cpp', label: 'C++' },
                { id: 'python', label: 'Python' },
              ] as { id: Language; label: string }[]
            ).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onSelectLanguage(l.id)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                  language === l.id
                    ? 'bg-yellow-400 text-slate-950'
                    : 'text-sky-200 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-sm text-sky-50 leading-relaxed">
          {challenge.problemStatement}
        </p>

        <div className="pt-1">
          <div className="text-xs font-semibold text-sky-300 mb-1.5">
            Ketentuan Logika &amp; Pengujian:
          </div>
          <ul className="space-y-1 text-xs text-sky-100/80">
            {challenge.requirements.map((req, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-yellow-400 font-semibold">
                  {idx + 1}.
                </span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Student Code Input Area with Line Numbers */}
      <div className="bg-[#051626] border border-sky-400/30 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 border-b border-sky-400/20 bg-[#08223a] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-white">
            Area Input Kode Siswa ({language === 'cpp' ? 'C++' : language === 'c' ? 'C' : 'Python'})
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 text-sky-200 hover:text-yellow-300 font-medium cursor-pointer"
            >
              {showHint ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sembunyikan Bantuan</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lihat Bantuan</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeCode(language, challenge.starterCode[language]);
                setOutcomes(null);
              }}
              className="inline-flex items-center gap-1 text-sky-200 hover:text-yellow-300 font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Kode</span>
            </button>
          </div>
        </div>

        <div className="flex bg-[#030f1c]">
          <div
            aria-hidden="true"
            className="py-3.5 px-3 bg-[#051626] border-r border-sky-400/15 text-right font-mono text-xs leading-6 text-sky-300/45 select-none tabular-nums"
          >
            {Array.from({ length: Math.max(8, lineCount) }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={code}
            onChange={(e) => onChangeCode(language, e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            rows={Math.max(8, lineCount + 1)}
            aria-label="Area input kode jawaban siswa"
            className="flex-1 p-3.5 font-mono text-[13px] leading-6 text-slate-100 bg-transparent focus:outline-none resize-y"
          />
        </div>

        {showHint && (
          <div className="px-4 py-3 border-t border-yellow-400/25 bg-yellow-400/10">
            <div className="text-xs font-semibold text-yellow-300 mb-1.5">
              Referensi Pola Solusi ({language.toUpperCase()}):
            </div>
            <pre className="font-mono text-xs text-sky-50 whitespace-pre-wrap bg-[#051626] border border-yellow-400/25 rounded-lg p-3">
              {challenge.solutionHint[language]}
            </pre>
          </div>
        )}

        {/* Action Toolbar */}
        <div className="px-4 py-3 border-t border-sky-400/20 bg-[#08223a] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRunUnitTests}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
            >
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
              <span>Cek Jawaban (Jalankan {totalCount} Uji Unit)</span>
            </button>

            <button
              type="button"
              onClick={() => onVisualizeInInterpreter(code, language)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 bg-[#0c2d4d] border border-sky-400/35 hover:bg-[#123d66] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Visualisasikan di Interpreter</span>
            </button>
          </div>

          {outcomes && (
            <div
              className={`text-xs font-bold ${
                allPassed ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {allPassed
                ? `✓ Semua Uji Unit Lulus (${passedCount}/${totalCount})`
                : `✕ Lulus ${passedCount} dari ${totalCount} Uji Unit`}
            </div>
          )}
        </div>
      </div>

      {/* Automated Unit Test Results Table */}
      {outcomes && (
        <div className="bg-[#051626] border border-sky-400/25 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-sky-400/20 bg-[#08223a] flex items-center justify-between text-xs">
            <span className="font-semibold text-white">
              Hasil Pengujian Unit Otomatis
            </span>
            <span className="font-mono tabular-nums text-yellow-400 font-semibold">
              Skor Uji: {passedCount}/{totalCount}
            </span>
          </div>
          <div className="divide-y divide-sky-400/15">
            {outcomes.map((o) => (
              <div
                key={o.testId}
                className={`p-4 text-xs space-y-1.5 ${
                  o.passed ? 'bg-emerald-500/10' : 'bg-rose-500/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-white">
                    {o.passed ? (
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
                    <span>{o.name}</span>
                  </div>
                  <span
                    className={`font-bold ${
                      o.passed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {o.passed ? 'LULUS' : 'GAGAL'}
                  </span>
                </div>
                <p className="text-sky-100/80">{o.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                  <div className="text-sky-200">
                    <span className="font-sans font-semibold text-sky-300/70">
                      Input:{' '}
                    </span>
                    {o.inputsSummary}
                  </div>
                  <div className="text-sky-100">
                    <span className="font-sans font-semibold text-sky-300/70">
                      Ekspektasi:{' '}
                    </span>
                    {o.expectedSummary}
                  </div>
                  <div
                    className={
                      o.passed ? 'text-emerald-300' : 'text-rose-300 font-semibold'
                    }
                  >
                    <span className="font-sans font-semibold text-sky-300/70">
                      Hasil Aktual:{' '}
                    </span>
                    {o.actualSummary}
                  </div>
                </div>
                {o.errorMessage && (
                  <div className="text-rose-300 font-medium pt-1">
                    Diagnostik: {o.errorMessage}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
