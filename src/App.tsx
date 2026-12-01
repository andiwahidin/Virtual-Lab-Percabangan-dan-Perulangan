/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { BackgroundCanvas } from './components/BackgroundCanvas';
import { HomeMenuView } from './components/HomeMenuView';
import { LkpdView } from './components/LkpdView';
import { LoadingOverlay } from './components/LoadingOverlay';
import { MaterialView } from './components/MaterialView';
import { PengembangView } from './components/PengembangView';
import { ProsedurView } from './components/ProsedurView';
import { SimulatorView } from './components/SimulatorView';
import { SplashScreen } from './components/SplashScreen';
import { DEFAULT_PARAMS } from './engine/topics';
import {
  ActiveTab,
  AllLkpdProgress,
  Language,
  SimulationCodeSnapshot,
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

type EntryStage = 'splash' | 'loading' | 'lab';

export default function App() {
  const [stage, setStage] = useState<EntryStage>('splash');
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [activeTopic, setActiveTopic] = useState<TopicId>('if');
  const [language, setLanguage] = useState<Language>('cpp');
  const [params, setParams] = useState<TopicParams>({ ...DEFAULT_PARAMS });
  const [simulatorMode, setSimulatorMode] = useState<'guided' | 'interpreter'>('interpreter');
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

  const navigateTo = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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

  const handleLaunchSimulatorFromTheory = useCallback(
    (topicId: TopicId, patch?: Partial<TopicParams>, lang?: Language) => {
      setActiveTopic(topicId);
      if (patch) setParams((prev) => ({ ...prev, ...patch }));
      if (lang) setLanguage(lang);
      setSimulatorMode('guided');
      navigateTo('simulator');
    },
    [navigateTo]
  );

  const handleLaunchSimulatorFromLkpd = useCallback(
    (patch?: Partial<TopicParams>, lang?: Language) => {
      if (patch) setParams((prev) => ({ ...prev, ...patch }));
      if (lang) setLanguage(lang);
      setSimulatorMode('guided');
      navigateTo('simulator');
    },
    [navigateTo]
  );

  const handleOpenLkpdFromTheory = useCallback(
    (topicId: TopicId) => {
      setActiveTopic(topicId);
      navigateTo('lkpd');
    },
    [navigateTo]
  );

  const handleVisualizeCustomCode = useCallback(
    (code: string, lang: Language) => {
      setLanguage(lang);
      setInjectedCustomCode(code);
      setSimulatorMode('interpreter');
      navigateTo('simulator');
    },
    [navigateTo]
  );

  const handleClearInjectedCode = useCallback(() => {
    setInjectedCustomCode(null);
  }, []);

  const handleSaveSimulationSnapshot = useCallback(
    (snapshot: SimulationCodeSnapshot) => {
      setProgress((prev) => {
        const current = prev[activeTopic].simulationSnapshot;
        if (
          current &&
          current.mode === snapshot.mode &&
          current.language === snapshot.language &&
          current.code === snapshot.code &&
          current.output.join('\n') === snapshot.output.join('\n')
        ) {
          return prev;
        }
        return {
          ...prev,
          [activeTopic]: {
            ...prev[activeTopic],
            simulationSnapshot: snapshot,
          },
        };
      });
    },
    [activeTopic]
  );

  const handleOpenSimulationCode = useCallback(
    (mode: 'guided' | 'interpreter', lang: Language) => {
      setLanguage(lang);
      setSimulatorMode(mode);
      navigateTo('simulator');
    },
    [navigateTo]
  );

  const handleFinishLoading = useCallback(() => {
    setStage('lab');
    setActiveTab('home');
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col text-slate-50 overflow-x-clip max-w-full">
      <BackgroundCanvas />

      {stage === 'splash' && (
        <SplashScreen onStart={() => setStage('loading')} />
      )}

      {stage === 'loading' && (
        <LoadingOverlay onComplete={handleFinishLoading} />
      )}

      {stage === 'lab' && (
        <div className="relative z-10 min-h-screen flex flex-col w-full max-w-full overflow-x-clip">
          {/* No TopBar — Pure Menu Utama navigation with unified per-page header */}
          <main className="flex-1 max-w-[1360px] w-full min-w-0 mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8">
            {activeTab === 'home' && <HomeMenuView onNavigate={navigateTo} />}

            {activeTab === 'materi' && (
              <MaterialView
                onLaunchSimulator={handleLaunchSimulatorFromTheory}
                onOpenLkpd={handleOpenLkpdFromTheory}
                onGoHome={() => navigateTo('home')}
              />
            )}

            {activeTab === 'simulator' && (
              <SimulatorView
                topicId={activeTopic}
                onSelectTopic={setActiveTopic}
                language={language}
                onSelectLanguage={setLanguage}
                params={params}
                onChangeParams={handleChangeParams}
                onResetParams={handleResetParams}
                simulatorMode={simulatorMode}
                onChangeSimulatorMode={setSimulatorMode}
                injectedCustomCode={injectedCustomCode}
                onClearInjectedCode={handleClearInjectedCode}
                onSaveSimulationSnapshot={handleSaveSimulationSnapshot}
                onGoToLkpd={() => navigateTo('lkpd')}
                onGoHome={() => navigateTo('home')}
              />
            )}

            {activeTab === 'prosedur' && (
              <ProsedurView onNavigate={navigateTo} />
            )}

            {activeTab === 'lkpd' && (
              <LkpdView
                topicId={activeTopic}
                onSelectTopic={setActiveTopic}
                language={language}
                onSelectLanguage={setLanguage}
                params={params}
                identity={identity}
                onUpdateIdentity={(patch) =>
                  setIdentity((prev) => ({ ...prev, ...patch }))
                }
                allProgress={progress}
                progress={progress[activeTopic]}
                onUpdateProgress={handleUpdateTopicProgress}
                onResetTopicProgress={handleResetTopicProgress}
                onLaunchSimulator={handleLaunchSimulatorFromLkpd}
                onOpenSimulationCode={handleOpenSimulationCode}
                onVisualizeCustomCode={handleVisualizeCustomCode}
                onGoHome={() => navigateTo('home')}
              />
            )}

            {activeTab === 'pengembang' && (
              <PengembangView onNavigate={navigateTo} />
            )}
          </main>

          <footer className="border-t border-sky-400/20 bg-[#041829]/85 mt-10">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-sky-200/75 text-center sm:text-left">
              <span>
                Lab Virtual Percabangan dan Perulangan · Informatika SMA Kelas X (Fase E) · Andi Wahidin Burhanuddin (UPT SMA Negeri 12 Wajo)
              </span>
              <button
                type="button"
                onClick={() => setStage('splash')}
                className="text-sky-300 hover:text-yellow-300 underline underline-offset-4 cursor-pointer shrink-0"
              >
                Kembali ke Layar Pembuka
              </button>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
}
