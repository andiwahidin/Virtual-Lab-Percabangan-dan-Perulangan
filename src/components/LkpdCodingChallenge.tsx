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

  // Clear previous test run visual when switching topic or language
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
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-900">{challenge.title}</h3>
          <div className="inline-flex items-center p-0.5 bg-white rounded-lg border border-slate-200">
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
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  language === l.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {challenge.problemStatement}
        </p>

        <div className="pt-1">
          <div className="text-xs font-semibold text-slate-600 mb-1.5">
            Ketentuan Logika &amp; Pengujian:
          </div>
          <ul className="space-y-1 text-xs text-slate-600">
            {challenge.requirements.map((req, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-sky-700 font-semibold">
                  {idx + 1}.
                </span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Student Code Input Area with Line Numbers */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-800">
            Area Input Kode Siswa ({language === 'cpp' ? 'C++' : language === 'c' ? 'C' : 'Python'})
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              {showHint ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sembunyikan Contoh Solusi</span>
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
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Kode</span>
            </button>
          </div>
        </div>

        <div className="flex bg-white">
          <div
            aria-hidden="true"
            className="py-3.5 px-3 bg-slate-50 border-r border-slate-100 text-right font-mono text-xs leading-6 text-slate-400 select-none tabular-nums"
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
            className="flex-1 p-3.5 font-mono text-[13px] leading-6 text-slate-900 focus:outline-none resize-y"
          />
        </div>

        {showHint && (
          <div className="px-4 py-3 border-t border-slate-200 bg-amber-50/60">
            <div className="text-xs font-semibold text-amber-900 mb-1.5">
              Referensi Pola Solusi ({language.toUpperCase()}):
            </div>
            <pre className="font-mono text-xs text-slate-800 whitespace-pre-wrap bg-white border border-amber-200/80 rounded-lg p-3">
              {challenge.solutionHint[language]}
            </pre>
          </div>
        )}

        {/* Action Toolbar */}
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRunUnitTests}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1"
            >
              <FlaskConical className="w-4 h-4" aria-hidden="true" />
              <span>Cek Jawaban (Jalankan {totalCount} Uji Unit)</span>
            </button>

            <button
              type="button"
              onClick={() => onVisualizeInInterpreter(code, language)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Visualisasikan Kode di Interpreter</span>
            </button>
          </div>

          {outcomes && (
            <div
              className={`text-xs font-semibold ${
                allPassed ? 'text-emerald-700' : 'text-rose-700'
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
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">
              Hasil Pengujian Unit Otomatis
            </span>
            <span className="font-mono tabular-nums text-slate-600">
              Skor Uji: {passedCount}/{totalCount}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {outcomes.map((o) => (
              <div
                key={o.testId}
                className={`p-4 text-xs space-y-1.5 ${
                  o.passed ? 'bg-emerald-50/35' : 'bg-rose-50/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    {o.passed ? (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="w-4 h-4 text-rose-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{o.name}</span>
                  </div>
                  <span
                    className={`font-semibold ${
                      o.passed ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {o.passed ? 'LULUS' : 'GAGAL'}
                  </span>
                </div>
                <p className="text-slate-600">{o.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                  <div className="text-slate-600">
                    <span className="font-sans font-semibold text-slate-500">
                      Input:{' '}
                    </span>
                    {o.inputsSummary}
                  </div>
                  <div className="text-slate-700">
                    <span className="font-sans font-semibold text-slate-500">
                      Ekspektasi:{' '}
                    </span>
                    {o.expectedSummary}
                  </div>
                  <div
                    className={
                      o.passed ? 'text-emerald-800' : 'text-rose-800 font-medium'
                    }
                  >
                    <span className="font-sans font-semibold text-slate-500">
                      Hasil Aktual:{' '}
                    </span>
                    {o.actualSummary}
                  </div>
                </div>
                {o.errorMessage && (
                  <div className="text-rose-700 font-medium pt-1">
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
