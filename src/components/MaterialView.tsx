import { ArrowRight, CheckCircle2, Play, XCircle } from 'lucide-react';
import { generateCodeLines, getTopicById } from '../engine/topics';
import { Language, TopicId, TopicParams } from '../types/lab';

interface MaterialViewProps {
  topicId: TopicId;
  params: TopicParams;
  onLaunchSimulator: (
    params?: Partial<TopicParams>,
    lang?: Language
  ) => void;
  onOpenLkpd: () => void;
}

export function MaterialView({
  topicId,
  params,
  onLaunchSimulator,
  onOpenLkpd,
}: MaterialViewProps) {
  const topic = getTopicById(topicId);

  const cLines = generateCodeLines(topicId, 'c', params);
  const cppLines = generateCodeLines(topicId, 'cpp', params);
  const pyLines = generateCodeLines(topicId, 'python', params);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span>Modul Pembelajaran</span>
            <span aria-hidden="true">·</span>
            <span>{topic.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>C / C++ / Python</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {topic.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
            {topic.conceptSummary}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onLaunchSimulator()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Buka Simulator</span>
          </button>
          <button
            type="button"
            onClick={onOpenLkpd}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Kerjakan LKPD</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Analogy & Key Takeaways */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            01. Analogi Dunia Nyata
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {topic.analogy}
          </p>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900">
            02. Prinsip Utama yang Wajib Dipahami
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {topic.keyPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-sky-700 mt-0.5 tabular-nums">
                  0{i + 1}.
                </span>
                <span className="leading-relaxed">{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Side-by-side 3-Language Syntax Comparison */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            03. Perbandingan Sintaks: C vs C++ vs Python
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Bandingkan bagaimana logika yang sama ditulis di ketiga bahasa pemrograman.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[
            { id: 'c' as Language, title: 'Bahasa C', lines: cLines },
            { id: 'cpp' as Language, title: 'Bahasa C++', lines: cppLines },
            { id: 'python' as Language, title: 'Bahasa Python', lines: pyLines },
          ].map((col) => (
            <div
              key={col.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  {col.title}
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchSimulator(undefined, col.id)}
                  className="text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer whitespace-nowrap"
                >
                  Simulasikan →
                </button>
              </div>
              <pre className="p-4 font-mono text-xs leading-5 text-slate-800 overflow-x-auto flex-1">
                {col.lines.join('\n')}
              </pre>
              <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-600 leading-relaxed">
                {topic.syntaxNotes[col.id]}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Common Student Misconceptions */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            04. Kesalahan Umum yang Sering Terjadi
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Pelajari jebakan sintaks dan logika agar terhindar dari bug saat mengerjakan LKPD.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {topic.misconceptions.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>

                <div className="space-y-2.5">
                  <div className="bg-rose-50/70 border border-rose-200 rounded-lg p-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800 mb-1.5">
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Contoh Keliru</span>
                    </div>
                    <pre className="font-mono text-xs text-rose-950 overflow-x-auto whitespace-pre-wrap">
                      {item.wrongCode}
                    </pre>
                  </div>

                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Penulisan Tepat</span>
                    </div>
                    <pre className="font-mono text-xs text-emerald-950 overflow-x-auto whitespace-pre-wrap">
                      {item.rightCode}
                    </pre>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.explanation}
                </p>
              </div>

              {item.simParams && (
                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchSimulator(item.simParams, item.simLang)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Uji Kasus Ini di Simulator</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
