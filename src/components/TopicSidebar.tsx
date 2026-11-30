import { CheckCircle2, Circle } from 'lucide-react';
import { TOPICS } from '../engine/topics';
import { AllLkpdProgress, TopicId } from '../types/lab';
import { computeTopicCompletion } from '../utils/progress';

interface TopicSidebarProps {
  activeTopic: TopicId;
  onSelectTopic: (topicId: TopicId) => void;
  progress: AllLkpdProgress;
}

export function TopicSidebar({
  activeTopic,
  onSelectTopic,
  progress,
}: TopicSidebarProps) {
  const branchingTopics = TOPICS.filter((t) => t.category === 'percabangan');
  const loopingTopics = TOPICS.filter((t) => t.category === 'perulangan');

  const renderGroup = (title: string, items: typeof TOPICS) => (
    <div>
      <h2 className="px-3 mb-2 text-xs font-semibold text-slate-500 tracking-tight">
        {title}
      </h2>
      <div className="space-y-1">
        {items.map((topic) => {
          const isActive = topic.id === activeTopic;
          const stats = computeTopicCompletion(topic.id, progress[topic.id]);
          const isDone = stats.percent === 100;

          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectTopic(topic.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                isActive
                  ? 'bg-sky-50 text-sky-900 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100 font-medium'
              }`}
            >
              <div className="min-w-0">
                <div className="text-sm truncate">{topic.shortTitle}</div>
                <div className="text-xs text-slate-500 font-normal truncate">
                  {topic.id === 'if' && 'Kondisi Tunggal'}
                  {topic.id === 'if-else' && 'Ganda & Bertingkat'}
                  {topic.id === 'switch-case' && 'Pilihan Majemuk'}
                  {topic.id === 'for' && 'Terhitung / Range'}
                  {topic.id === 'while' && 'Pre-Test Loop'}
                  {topic.id === 'do-while' && 'Post-Test Loop'}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {stats.percent}%
                </span>
                {isDone ? (
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-600 shrink-0"
                    aria-label="LKPD selesai"
                  />
                ) : (
                  <Circle
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-sky-600' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className="no-print w-full lg:w-64 shrink-0">
      {/* Mobile horizontal topic strip */}
      <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-3 mb-2 border-b border-slate-200">
        {TOPICS.map((topic) => {
          const isActive = topic.id === activeTopic;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectTopic(topic.id)}
              className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-sky-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {topic.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Desktop clean rail */}
      <div className="hidden lg:block sticky top-24 bg-white border border-slate-200 rounded-xl p-4 space-y-6">
        {renderGroup('01. Percabangan', branchingTopics)}
        <div className="border-t border-slate-100 pt-5">
          {renderGroup('02. Perulangan', loopingTopics)}
        </div>
      </div>
    </aside>
  );
}
