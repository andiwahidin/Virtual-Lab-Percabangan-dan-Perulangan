/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { LkpdView } from './components/LkpdView';
import { MaterialView } from './components/MaterialView';
import { ReportView } from './components/ReportView';
import { SimulatorView } from './components/SimulatorView';
import { TopBar } from './components/TopBar';
import { TopicSidebar } from './components/TopicSidebar';
import { DEFAULT_PARAMS } from './engine/topics';
import {
  ActiveTab,
  AllLkpdProgress,
  Language,
  StudentIdentity,
  TopicId,
  TopicParams,
  TopicProgress,
} from './types/lab';
import {
  createEmptyTopicProgress,
  loadStoredProgress,
  loadStudentIdentity,
  saveStoredProgress,
  saveStudentIdentity,
} from './utils/progress';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulator');
  const [activeTopic, setActiveTopic] = useState<TopicId>('if');
  const [language, setLanguage] = useState<Language>('cpp');
  const [params, setParams] = useState<TopicParams>({ ...DEFAULT_PARAMS });
  const [simulatorMode, setSimulatorMode] = useState<'guided' | 'interpreter'>('guided');
  const [injectedCustomCode, setInjectedCustomCode] = useState<string | null>(null);

  const [identity, setIdentity] = useState<StudentIdentity>(() =>
    loadStudentIdentity()
  );
  const [progress, setProgress] = useState<AllLkpdProgress>(() =>
    loadStoredProgress()
  );

  useEffect(() => {
    saveStudentIdentity(identity);
  }, [identity]);

  useEffect(() => {
    saveStoredProgress(progress);
  }, [progress]);

  const handleChangeParams = useCallback((patch: Partial<TopicParams>) => {
    setParams((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetParams = useCallback(() => {
    setParams({ ...DEFAULT_PARAMS });
  }, []);

  const handleUpdateTopicProgress = useCallback(
    (updater: (prev: TopicProgress) => TopicProgress) => {
      setProgress((prev) => ({
        ...prev,
        [activeTopic]: updater(prev[activeTopic]),
      }));
    },
    [activeTopic]
  );

  const handleResetTopicProgress = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      [activeTopic]: createEmptyTopicProgress(),
    }));
  }, [activeTopic]);

  const handleLaunchSimulator = useCallback(
    (patch?: Partial<TopicParams>, lang?: Language) => {
      if (patch) setParams((prev) => ({ ...prev, ...patch }));
      if (lang) setLanguage(lang);
      setSimulatorMode('guided');
      setActiveTab('simulator');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleVisualizeCustomCode = useCallback(
    (code: string, lang: Language) => {
      setLanguage(lang);
      setInjectedCustomCode(code);
      setSimulatorMode('interpreter');
      setActiveTab('simulator');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleClearInjectedCode = useCallback(() => {
    setInjectedCustomCode(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenPrintReport={() => {
          setActiveTab('laporan');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'laporan' ? (
          <ReportView
            identity={identity}
            progress={progress}
            onJumpToLkpd={(topicId) => {
              setActiveTopic(topicId);
              setActiveTab('lkpd');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
            <TopicSidebar
              activeTopic={activeTopic}
              onSelectTopic={setActiveTopic}
              progress={progress}
            />

            <div className="flex-1 min-w-0 w-full">
              {activeTab === 'simulator' && (
                <SimulatorView
                  topicId={activeTopic}
                  language={language}
                  onSelectLanguage={setLanguage}
                  params={params}
                  onChangeParams={handleChangeParams}
                  onResetParams={handleResetParams}
                  simulatorMode={simulatorMode}
                  onChangeSimulatorMode={setSimulatorMode}
                  injectedCustomCode={injectedCustomCode}
                  onClearInjectedCode={handleClearInjectedCode}
                  onGoToLkpd={() => {
                    setActiveTab('lkpd');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}

              {activeTab === 'materi' && (
                <MaterialView
                  topicId={activeTopic}
                  params={params}
                  onLaunchSimulator={handleLaunchSimulator}
                  onOpenLkpd={() => {
                    setActiveTab('lkpd');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}

              {activeTab === 'lkpd' && (
                <LkpdView
                  topicId={activeTopic}
                  language={language}
                  onSelectLanguage={setLanguage}
                  identity={identity}
                  onUpdateIdentity={(patch) =>
                    setIdentity((prev) => ({ ...prev, ...patch }))
                  }
                  progress={progress[activeTopic]}
                  onUpdateProgress={handleUpdateTopicProgress}
                  onResetTopicProgress={handleResetTopicProgress}
                  onLaunchSimulator={handleLaunchSimulator}
                  onVisualizeCustomCode={handleVisualizeCustomCode}
                  onOpenReport={() => {
                    setActiveTab('laporan');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            AlurKode Lab · Media Pembelajaran Interaktif Percabangan &amp; Perulangan (C / C++ / Python)
          </span>
          <span>
            Progres LKPD tersimpan otomatis di peramban ini.
          </span>
        </div>
      </footer>
    </div>
  );
}
