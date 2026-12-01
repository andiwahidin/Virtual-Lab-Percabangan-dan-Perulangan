import { TOPICS } from '../engine/topics';
import { AllLkpdProgress, TopicId } from '../types/lab';
import { computeTopicCompletion } from '../utils/progress';

interface TopicStripProps {
  activeTopic: TopicId;
  onSelectTopic: (topicId: TopicId) => void;
  progress?: AllLkpdProgress;
  showProgress?: boolean;
}

export function TopicStrip({
  activeTopic,
  onSelectTopic,
  progress,
  showProgress = false,
}: TopicStripProps) {
  const branching = TOPICS.filter((t) => t.category === 'percabangan');
  const looping = TOPICS.filter((t) => t.category === 'perulangan');

  const renderGroup = (
    groupLabel: string,
    items: typeof TOPICS,
    accentClass: string
  ) => (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
      <span className={`text-[11px] font-semibold tracking-wide ${accentClass} shrink-0`}>
        {groupLabel}
      </span>
      <div className="flex items-center gap-1.5">
        {items.map((topic) => {
          const isActive = activeTopic === topic.id;
          const pct =
            showProgress && progress
              ? computeTopicCompletion(topic.id, progress[topic.id]).percent
              : null;

          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectTopic(topic.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer border flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${
                isActive
                  ? 'bg-yellow-400 text-slate-950 border-yellow-300 shadow-sm shadow-yellow-400/25 font-bold'
                  : 'bg-[#071e34]/90 text-sky-100 border-sky-400/25 hover:bg-[#0c2d4d] hover:border-sky-300/50'
              }`}
            >
              <span className="font-mono">{topic.shortTitle}</span>
              {pct !== null && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isActive
                      ? 'text-slate-900/80'
                      : pct === 100
                      ? 'text-emerald-300'
                      : 'text-sky-300/80'
                  }`}
                >
                  {pct}%
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <nav
      aria-label="Pilih topik percabangan dan perulangan"
      className="w-full max-w-full bg-[#051626]/85 border border-sky-400/25 rounded-2xl p-3 overflow-x-auto"
    >
      <div className="flex items-start sm:items-center gap-4 sm:gap-6 min-w-max">
        {renderGroup('Percabangan:', branching, 'text-yellow-400')}
        <div className="hidden sm:block w-px h-7 bg-sky-400/20 shrink-0" aria-hidden="true" />
        {renderGroup('Perulangan:', looping, 'text-sky-300')}
      </div>
    </nav>
  );
}
