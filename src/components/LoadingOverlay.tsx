import { useEffect, useState } from 'react';

interface LoadingOverlayProps {
  onComplete: () => void;
}

const LOADING_MODULES = [
  { label: 'if', stepText: 'Memuat materi & struktur penulisan percabangan if...' },
  { label: 'if-else', stepText: 'Menyiapkan diagram alir percabangan bertingkat...' },
  { label: 'switch', stepText: 'Mengonfigurasi simulasi switch-case & match-case...' },
  { label: 'for', stepText: 'Memuat interpreter real-time C, C++, dan Python...' },
  { label: 'while', stepText: 'Menyiapkan tabel memori variabel & konsol output...' },
  { label: 'do-while', stepText: 'Memuat 6 LKPD interaktif & generator unduh PDF...' },
];

export function LoadingOverlay({ onComplete }: LoadingOverlayProps) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let start: number | null = null;
    const duration = 1450;
    let rafId = 0;
    let doneTimer: ReturnType<typeof setTimeout> | null = null;

    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = Math.max(0, now - start);
      const next = Math.max(0, Math.min(100, Math.round((elapsed / duration) * 100)));
      setPercent(next);
      if (next < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        doneTimer = setTimeout(onComplete, 200);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer !== null) clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const activeIdx = Math.max(
    0,
    Math.min(
      LOADING_MODULES.length - 1,
      Math.floor((percent / 100) * LOADING_MODULES.length)
    )
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#020b14]/95 backdrop-blur-md"
    >
      <div className="w-full max-w-md bg-[#071e34] border border-sky-400/35 rounded-2xl p-7 text-center shadow-2xl space-y-5">
        <div className="text-xs font-semibold tracking-wider text-sky-300">
          Informatika SMA Kelas X · Fase E
        </div>

        <h2 className="font-display text-2xl font-bold text-white">
          Menyiapkan Lab Virtual...
        </h2>

        <p className="text-xs sm:text-sm text-sky-100/80 min-h-[2.5rem]">
          {LOADING_MODULES[activeIdx].stepText}
        </p>

        {/* 6 Animated Control-Flow Module Bars */}
        <div className="grid grid-cols-6 gap-2 pt-1">
          {LOADING_MODULES.map((mod, idx) => {
            const lit = percent >= ((idx + 1) / LOADING_MODULES.length) * 92;
            return (
              <div key={mod.label} className="space-y-1.5">
                <div
                  className={`h-2.5 rounded-full transition-colors duration-200 ${
                    lit
                      ? idx < 3
                        ? 'bg-yellow-400 shadow-sm shadow-yellow-400/50'
                        : 'bg-sky-400 shadow-sm shadow-sky-400/50'
                      : 'bg-slate-800'
                  }`}
                />
                <div
                  className={`font-mono text-[10px] truncate ${
                    lit ? 'text-white font-semibold' : 'text-slate-500'
                  }`}
                >
                  {mod.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Progress Bar */}
        <div className="space-y-2 pt-1">
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-sky-400/20">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-yellow-400 transition-[width] duration-75"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="font-mono text-sm font-bold text-yellow-400 tabular-nums">
            {percent}%
          </div>
        </div>
      </div>
    </div>
  );
}
