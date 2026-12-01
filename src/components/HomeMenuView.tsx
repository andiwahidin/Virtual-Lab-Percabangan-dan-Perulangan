import { ActiveTab } from '../types/lab';

interface HomeMenuViewProps {
  onNavigate: (tab: ActiveTab) => void;
}

export function HomeMenuView({ onNavigate }: HomeMenuViewProps) {
  return (
    <section className="max-w-5xl mx-auto min-h-[calc(100vh-140px)] flex flex-col justify-center py-6 sm:py-10 space-y-10 text-center">
      {/* Clean Hero Header — No TopBar, No LKPD Progress Panel */}
      <div className="space-y-4">
        <div className="text-xs sm:text-sm font-semibold text-yellow-400 tracking-wide">
          Lab Virtual Informatika · SMA Kelas X (Fase E) · C · C++ · Python
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight max-w-4xl mx-auto">
          Lab Virtual Percabangan dan Perulangan
        </h1>
        <p className="text-sm sm:text-base text-sky-100/80 max-w-2xl mx-auto leading-relaxed">
          Pilih menu praktikum di bawah ini untuk mempelajari materi &amp; struktur penulisan{' '}
          <code className="text-yellow-300">if</code>,{' '}
          <code className="text-yellow-300">if-else</code>,{' '}
          <code className="text-yellow-300">switch-case</code>,{' '}
          <code className="text-yellow-300">for</code>,{' '}
          <code className="text-yellow-300">while</code>, dan{' '}
          <code className="text-yellow-300">do-while</code>, menjalankan simulasi kasus nyata secara real-time, serta mengerjakan LKPD interaktif.
        </p>
      </div>

      {/* 5 Iconic Menu Cards matching the referenced Virtual Lab */}
      <div className="space-y-4">
        <div className="text-xs font-semibold tracking-widest text-sky-300/80">
          Menu Utama Praktikum
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {/* 1. Teori / Materi */}
          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="group min-h-[164px] bg-[#071e34]/92 hover:bg-[#0c2d4d] border border-sky-400/30 hover:border-yellow-400/80 rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center gap-3.5 transition-all duration-150 hover:-translate-y-1 shadow-lg shadow-black/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            <svg viewBox="0 0 64 64" fill="none" className="w-14 h-14 shrink-0" aria-hidden="true">
              <rect x="14" y="8" width="36" height="48" rx="4" fill="#38bdf8" stroke="#020b14" strokeWidth="3" />
              <path d="M18 48 H48 V54 H18 C15.8 54 14 52.2 14 50 C14 48.9 15.8 48 18 48 Z" fill="#f8fafc" stroke="#020b14" strokeWidth="2.5" />
              <line x1="22" y1="18" x2="42" y2="18" stroke="#020b14" strokeWidth="3" strokeLinecap="round" />
              <line x1="22" y1="26" x2="36" y2="26" stroke="#020b14" strokeWidth="3" strokeLinecap="round" />
              <line x1="22" y1="34" x2="40" y2="34" stroke="#020b14" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <div className="space-y-1">
              <div className="font-display text-base font-bold text-white group-hover:text-yellow-300 transition-colors">
                Teori / Materi
              </div>
              <div className="text-xs text-sky-200/75 leading-snug">
                Konsep &amp; Struktur Sintaks C/C++/Python
              </div>
            </div>
          </button>

          {/* 2. Simulasi / Lab */}
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="group min-h-[164px] bg-[#071e34]/92 hover:bg-[#0c2d4d] border border-sky-400/30 hover:border-yellow-400/80 rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center gap-3.5 transition-all duration-150 hover:-translate-y-1 shadow-lg shadow-black/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            <svg viewBox="0 0 64 64" fill="none" className="w-14 h-14 shrink-0" aria-hidden="true">
              <rect x="8" y="10" width="48" height="34" rx="5" fill="#0f2942" stroke="#38bdf8" strokeWidth="3" />
              <polygon points="32,16 44,27 32,38 20,27" fill="#facc15" stroke="#020b14" strokeWidth="2.5" />
              <line x1="14" y1="27" x2="20" y2="27" stroke="#38bdf8" strokeWidth="2.5" />
              <line x1="44" y1="27" x2="50" y2="27" stroke="#4ade80" strokeWidth="2.5" />
              <rect x="24" y="48" width="16" height="5" rx="2" fill="#38bdf8" />
              <line x1="32" y1="44" x2="32" y2="48" stroke="#38bdf8" strokeWidth="3" />
            </svg>
            <div className="space-y-1">
              <div className="font-display text-base font-bold text-white group-hover:text-yellow-300 transition-colors">
                Simulasi / Lab
              </div>
              <div className="text-xs text-sky-200/75 leading-snug">
                Compiler Ketat, Troubleshooting &amp; Flowchart
              </div>
            </div>
          </button>

          {/* 3. Prosedur */}
          <button
            type="button"
            onClick={() => onNavigate('prosedur')}
            className="group min-h-[164px] bg-[#071e34]/92 hover:bg-[#0c2d4d] border border-sky-400/30 hover:border-yellow-400/80 rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center gap-3.5 transition-all duration-150 hover:-translate-y-1 shadow-lg shadow-black/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            <svg viewBox="0 0 64 64" fill="none" className="w-14 h-14 shrink-0" aria-hidden="true">
              <rect x="14" y="12" width="36" height="44" rx="5" fill="#d97706" stroke="#020b14" strokeWidth="3" />
              <rect x="18" y="16" width="28" height="36" rx="2" fill="#fef3c7" />
              <rect x="24" y="8" width="16" height="8" rx="3" fill="#94a3b8" stroke="#020b14" strokeWidth="2.5" />
              <line x1="22" y1="26" x2="42" y2="26" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="22" y1="34" x2="42" y2="34" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="22" y1="42" x2="36" y2="42" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <div className="space-y-1">
              <div className="font-display text-base font-bold text-white group-hover:text-yellow-300 transition-colors">
                Prosedur
              </div>
              <div className="text-xs text-sky-200/75 leading-snug">
                Panduan Langkah Praktikum
              </div>
            </div>
          </button>

          {/* 4. LKPD */}
          <button
            type="button"
            onClick={() => onNavigate('lkpd')}
            className="group min-h-[164px] bg-[#071e34]/92 hover:bg-[#0c2d4d] border border-sky-400/30 hover:border-yellow-400/80 rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center gap-3.5 transition-all duration-150 hover:-translate-y-1 shadow-lg shadow-black/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            <svg viewBox="0 0 64 64" fill="none" className="w-14 h-14 shrink-0" aria-hidden="true">
              <rect x="12" y="10" width="34" height="44" rx="3" fill="#ffffff" stroke="#020b14" strokeWidth="3" />
              <line x1="18" y1="20" x2="40" y2="20" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="18" y1="28" x2="40" y2="28" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="18" y1="36" x2="34" y2="36" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M36 42 L50 28 L56 34 L42 48 L34 50 Z" fill="#facc15" stroke="#020b14" strokeWidth="2.5" />
            </svg>
            <div className="space-y-1">
              <div className="font-display text-base font-bold text-white group-hover:text-yellow-300 transition-colors">
                LKPD
              </div>
              <div className="text-xs text-sky-200/75 leading-snug">
                6 Topik, Cek Jawaban &amp; Unduh PDF
              </div>
            </div>
          </button>

          {/* 5. Pengembang */}
          <button
            type="button"
            onClick={() => onNavigate('pengembang')}
            className="col-span-2 sm:col-span-2 lg:col-span-1 group min-h-[164px] bg-[#071e34]/92 hover:bg-[#0c2d4d] border border-sky-400/30 hover:border-yellow-400/80 rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center gap-3.5 transition-all duration-150 hover:-translate-y-1 shadow-lg shadow-black/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            <svg viewBox="0 0 64 64" fill="none" className="w-14 h-14 shrink-0" aria-hidden="true">
              <circle cx="32" cy="22" r="11" fill="#bae6fd" stroke="#020b14" strokeWidth="3" />
              <path d="M14 52 C14 41 22 36 32 36 C42 36 50 41 50 52 Z" fill="#38bdf8" stroke="#020b14" strokeWidth="3" />
            </svg>
            <div className="space-y-1">
              <div className="font-display text-base font-bold text-white group-hover:text-yellow-300 transition-colors">
                Pengembang
              </div>
              <div className="text-xs text-sky-200/75 leading-snug">
                Profil &amp; Tentang Lab Virtual
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
