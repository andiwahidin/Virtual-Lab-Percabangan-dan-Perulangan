import { ArrowRight, Home } from 'lucide-react';
import { ActiveTab } from '../types/lab';

interface ProsedurViewProps {
  onNavigate: (tab: ActiveTab) => void;
}

const STEPS = [
  {
    num: 1,
    title: 'Pelajari Konsep, Operator & Struktur Penulisan 3 Bahasa',
    body: 'Buka menu Teori / Materi untuk memahami operator perbandingan & logika serta aturan baku penulisan percabangan dan perulangan pada bahasa C, C++, dan Python (kurung kurawal & titik koma vs titik dua & indentasi, else if vs elif, serta switch-case vs match-case).',
  },
  {
    num: 2,
    title: 'Amati Alur Logika di Tab Referensi Diagram Alir (Opsional)',
    body: 'Masuk ke menu Simulasi / Lab lalu pilih 1 dari 6 topik. Bila perlu melihat ilustrasi visual sebelum menulis kode, buka tab pendukung Referensi Diagram Alir untuk mengamati alur keputusan YA/TIDAK dan siklus iterasi secara interaktif.',
  },
  {
    num: 3,
    title: 'Tahap 1 — Lengkapi Kode (Terbimbing) & Compile Ketat',
    body: 'Pada tab utama Studio Coding & Troubleshooting, selesaikan kerangka kode bertanda TODO. Tekan Compile & Jalankan (menggunakan Pyodide CPython WASM asli untuk Python dan Strict Compiler untuk C/C++) lalu klik Cek Uji Kasus hingga 100% lulus.',
  },
  {
    num: 4,
    title: 'Tahap 2 — Troubleshooting Bug (Compile Error & Logic Error)',
    body: 'Latih kemandirian debugging melalui 3 misi bug nyata pada setiap topik: baca pesan error kompilasi asli beserta nomor baris & Tips Troubleshooting (lupa ";", kurung tidak tutup, variabel belum dideklarasi, salah indentasi) serta perbaiki bug logika (fall-through, off-by-one, infinite loop).',
  },
  {
    num: 5,
    title: 'Tahap 3 — Coding Mandiri Dari Nol',
    body: 'Buka Tahap 3 dengan editor kosong/minimal, lalu bangun program percabangan atau perulangan dari awal sesuai spesifikasi kasus. Verifikasi program buatan Anda dengan tombol Cek Uji Kasus hingga tuntas.',
  },
  {
    num: 6,
    title: 'Telusuri Eksekusi Kode Sendiri dengan Step Debugger',
    body: 'Begitu kode lolos kompilasi tanpa error, gunakan panel Debugger Langkah-demi-Langkah untuk memantau baris aktif dari kode buatan Anda sendiri dan perubahan nilai setiap variabel di Tabel Memori secara real-time.',
  },
  {
    num: 7,
    title: 'Selesaikan 6 LKPD Interaktif & Unduh Laporan PDF',
    body: 'Buka menu LKPD untuk setiap topik. Kode hasil praktikum Anda di Studio Simulasi otomatis tampil di LKPD. Lengkapi Identitas, Eksperimen, Tabel Trace, Tantangan Pemrograman, Kuis, dan Refleksi, lalu klik Unduh PDF Topik Ini atau Unduh PDF Semua Topik.',
  },
];

export function ProsedurView({ onNavigate }: ProsedurViewProps) {
  return (
    <section className="max-w-4xl mx-auto space-y-6">
      <div className="pb-5 border-b border-sky-400/25 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-sky-300 mb-1">
            Panduan Praktikum · Informatika SMA Kelas X (Fase E)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Prosedur Percobaan Lab Virtual
          </h1>
          <p className="text-sm text-sky-100/80 mt-1">
            Ikuti tujuh langkah terstruktur berikut agar seluruh kompetensi percabangan dan perulangan tercapai optimal.
          </p>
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

      <div className="space-y-3.5">
        {STEPS.map((step) => (
          <div
            key={step.num}
            className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl p-5 flex items-start gap-4"
          >
            <div className="w-9 h-9 rounded-full bg-yellow-400 text-slate-950 font-display font-bold text-base flex items-center justify-center shrink-0 tabular-nums">
              {step.num}
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-white">
                {step.title}
              </h2>
              <p className="text-sm text-sky-100/85 leading-relaxed">
                {step.body}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <span className="text-xs text-sky-200/70">
          Lab Virtual Percabangan dan Perulangan · Informatika SMA Kelas X (Fase E)
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors cursor-pointer"
          >
            <span>Mulai Simulasi Sekarang</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('lkpd')}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-sky-100 bg-[#0c2d4d] hover:bg-[#123d66] border border-sky-400/35 rounded-xl transition-colors cursor-pointer"
          >
            <span>Buka LKPD</span>
          </button>
        </div>
      </div>
    </section>
  );
}
