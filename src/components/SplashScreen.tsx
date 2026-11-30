import { ArrowRight } from 'lucide-react';
import splashArtwork from '../assets/images/splash_programming_lab_1796071387997.jpg';

interface SplashScreenProps {
  onStart: () => void;
}

export function SplashScreen({ onStart }: SplashScreenProps) {
  return (
    <div className="relative z-20 min-h-screen flex items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-5xl bg-[#071e34]/92 border border-sky-400/35 rounded-3xl shadow-2xl shadow-black/50 overflow-hidden backdrop-blur-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Custom Educational Artwork Panel */}
          <div className="lg:col-span-6 relative bg-[#041829] overflow-hidden min-h-[220px] sm:min-h-[290px] lg:min-h-[460px] flex items-center justify-center">
            <img
              src={splashArtwork}
              alt="Ilustrasi Lab Virtual Pemrograman Percabangan dan Perulangan"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#071e34] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#071e34]/95 pointer-events-none"
            />
          </div>

          {/* Editorial Intro & Primary CTA */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-6 text-center lg:text-left">
            <div className="space-y-3">
              <div className="text-xs sm:text-sm font-semibold tracking-wide text-yellow-400">
                Informatika SMA Kelas X (Fase E) · C · C++ · Python
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.12]">
                Lab Virtual Percabangan dan Perulangan
              </h1>

              <p className="text-sm sm:text-[15px] text-sky-100/85 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Pelajari struktur penulisan, amati alur eksekusi kode serta diagram alir secara real-time, uji logika dengan interpreter interaktif, dan selesaikan LKPD siap unduh PDF.
              </p>
            </div>

            {/* Clean Unboxed Scope Strip */}
            <div className="pt-3 border-t border-sky-400/20 grid grid-cols-2 gap-4 text-left">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-sky-300">
                  Materi Percabangan
                </div>
                <div className="font-mono text-xs sm:text-sm text-white">
                  if · if-else · switch-case
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-semibold text-sky-300">
                  Materi Perulangan
                </div>
                <div className="font-mono text-xs sm:text-sm text-white">
                  for · while · do-while
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center lg:items-start gap-3">
              <button
                type="button"
                onClick={onStart}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] rounded-xl shadow-lg shadow-yellow-400/20 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071e34]"
              >
                <span>Mulai Lab Virtual</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="pt-1 text-xs text-sky-200/70">
              Andi Wahidin Burhanuddin · UPT SMA Negeri 12 Wajo, Sulawesi Selatan
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
