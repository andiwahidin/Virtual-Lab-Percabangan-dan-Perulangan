import { Home } from 'lucide-react';
import { useState } from 'react';
import developerPhoto from '../assets/images/pengembang_andi.png';
import { ActiveTab } from '../types/lab';

interface PengembangViewProps {
  onNavigate: (tab: ActiveTab) => void;
}

export function PengembangView({ onNavigate }: PengembangViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section className="max-w-5xl mx-auto space-y-8">
      {/* Unified Clean Page Header */}
      <div className="pb-5 border-b border-sky-400/25 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-sky-300 mb-1">
            Profil &amp; Informasi Media Pembelajaran
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Pengembang Lab Virtual
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Menu Utama</span>
        </button>
      </div>

      {/* Developer Banner Card with Exact Profile Photo */}
      <div className="bg-[#071e34]/95 border border-sky-400/35 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center md:items-start gap-7">
        <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-br from-yellow-400 via-sky-400 to-cyan-500 shrink-0 shadow-lg shadow-sky-950/60">
          <div className="w-full h-full rounded-full overflow-hidden bg-[#0c4a6e] flex items-center justify-center">
            {!imgFailed ? (
              <img
                src={developerPhoto}
                alt="Foto Profil Andi Wahidin Burhanuddin"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
                <rect width="120" height="120" fill="#0c4a6e" />
                <circle cx="60" cy="44" r="22" fill="#fde68a" />
                <path d="M38 40 C38 24 82 24 82 40 C76 32 44 32 38 40 Z" fill="#0f172a" />
                <path d="M22 120 C22 86 40 76 60 76 C80 76 98 86 98 120 Z" fill="#0f172a" />
                <polygon points="52,76 68,76 60,108" fill="#ffffff" />
                <polygon points="57,80 63,80 62,106 58,106" fill="#facc15" />
              </svg>
            )}
          </div>
        </div>

        <div className="flex-1 w-full text-center md:text-left space-y-4">
          <div>
            <div className="text-xs font-semibold text-yellow-400 tracking-wide">
              Pengembang Lab Virtual Informatika
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Andi Wahidin Burhanuddin
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full max-w-lg mx-auto md:mx-0 text-left text-sm border-collapse">
              <tbody className="divide-y divide-sky-400/15">
                <tr>
                  <td className="py-2.5 pr-6 text-sky-300 font-medium whitespace-nowrap">
                    Mata Pelajaran
                  </td>
                  <td className="py-2.5 text-white font-semibold">Informatika</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-6 text-sky-300 font-medium whitespace-nowrap">
                    Kelas / Fase
                  </td>
                  <td className="py-2.5 text-white font-semibold">
                    X / Fase E (Kurikulum Merdeka)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-6 text-sky-300 font-medium whitespace-nowrap">
                    Asal Sekolah
                  </td>
                  <td className="py-2.5 text-white font-semibold">
                    UPT SMA Negeri 12 Wajo
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-6 text-sky-300 font-medium whitespace-nowrap">
                    Provinsi
                  </td>
                  <td className="py-2.5 text-white font-semibold">
                    Sulawesi Selatan
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Tentang Lab Virtual — 3 Cards */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-white">
          Tentang Lab Virtual Percabangan dan Perulangan
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-yellow-400">
              01. Teknologi
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-sky-100/85 leading-relaxed list-disc pl-4">
              <li>
                Mesin interpreter ringan berbasis TypeScript/JavaScript yang
                menjalankan kode C, C++, dan Python langsung di peramban.
              </li>
              <li>
                Visualisasi Diagram Alir SVG interaktif dengan animasi jalur
                keputusan YA/TIDAK secara real-time.
              </li>
              <li>
                Penyimpanan progres LKPD otomatis menggunakan{' '}
                <code className="text-sky-300">localStorage</code> serta ekspor
                laporan PDF otomatis berbasis <code className="text-sky-300">jsPDF</code>.
              </li>
            </ul>
          </div>

          <div className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-yellow-400">
              02. Fitur Utama Lab
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-sky-100/85 leading-relaxed list-disc pl-4">
              <li>
                Mencakup 6 topik inti: <code className="text-yellow-300">if</code>,{' '}
                <code className="text-yellow-300">if-else</code>,{' '}
                <code className="text-yellow-300">switch-case</code>,{' '}
                <code className="text-yellow-300">for</code>,{' '}
                <code className="text-yellow-300">while</code>, dan{' '}
                <code className="text-yellow-300">do-while</code>.
              </li>
              <li>
                Materi struktur penulisan lengkap 3 bahasa, Simulasi Kasus Nyata
                (Diagram Alir), dan Mode Interpreter Kode Bebas.
              </li>
              <li>
                6 LKPD Interaktif dengan Eksperimen Terbimbing, Tabel Trace,
                Tantangan Coding (<strong>Cek Jawaban</strong> uji unit otomatis),
                Kuis, Refleksi, dan Unduh PDF.
              </li>
            </ul>
          </div>

          <div className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-yellow-400">
              03. Capaian Pembelajaran
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-sky-100/85 leading-relaxed list-disc pl-4">
              <li>
                Memahami elemen <strong>Algoritma dan Pemrograman (AP)</strong>{' '}
                Informatika SMA Kelas X (Fase E).
              </li>
              <li>
                Mampu melacak alur eksekusi percabangan dan perulangan serta
                menganalisis perubahan nilai variabel pada setiap iterasi.
              </li>
              <li>
                Terampil menuliskan solusi logika pemrograman prosedural dalam
                C, C++, atau Python dan memverifikasinya melalui uji kasus.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
