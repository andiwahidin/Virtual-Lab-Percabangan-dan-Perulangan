import { ArrowRight, Home } from 'lucide-react';
import { ActiveTab } from '../types/lab';

interface ProsedurViewProps {
  onNavigate: (tab: ActiveTab) => void;
}

const STEPS = [
  {
    num: 1,
    title: 'Pelajari Konsep, Operator & Struktur Penulisan 3 Bahasa',
    body: 'Buka menu Teori / Materi untuk memahami tabel operator perbandingan & logika serta format penulisan baku percabangan dan perulangan pada bahasa C, C++, dan Python (kurung kurawal vs indentasi, else if vs elif, serta switch-case vs match-case).',
  },
  {
    num: 2,
    title: 'Pahami Kasus Simulasi Percabangan (if & if-else)',
    body: 'Masuk ke menu Simulasi / Lab. Baca Kartu Kasus Simulasi pada topik if (Diskon Belanja Kasir), lalu geser parameter belanja di atas dan di bawah batas diskon untuk mengamati jalur YA/TIDAK pada diagram alir. Lanjutkan ke if-else (Predikat Nilai Ujian) untuk menguji nilai predikat A, B, C, dan D.',
  },
  {
    num: 3,
    title: 'Buktikan Efek Fall-Through pada switch-case',
    body: 'Pilih topik switch-case (Menu Kantin Digital) pada bahasa C atau C++. Nonaktifkan perintah break (mode Tanpa break), jalankan langkah demi langkah, dan amati bagaimana eksekusi jatuh ke case di bawahnya. Bandingkan dengan match-case di Python.',
  },
  {
    num: 4,
    title: 'Telusuri Siklus Perulangan Terhitung (for)',
    body: 'Pilih topik for (Akumulasi Deret Bilangan), atur nilai awal, batas akhir, dan langkah (step). Klik Putar Otomatis atau Maju untuk mengamati siklus Inisialisasi → Cek Kondisi → Badan Loop → Update Pencacah, sambil memantau Memori Variabel dan Tabel Trace.',
  },
  {
    num: 5,
    title: 'Bandingkan Pre-Test (while) dan Post-Test (do-while)',
    body: 'Uji skenario saat kondisi awal sudah bernilai Salah pada topik while (Tangki Air — 0 iterasi) dan do-while (Pengisian Energi — tetap berjalan minimal 1 sesi). Amati perbedaan posisi belah ketupat kondisi pada diagram alir keduanya.',
  },
  {
    num: 6,
    title: 'Uji Kode Buatan Sendiri di Interpreter Kode Bebas',
    body: 'Aktifkan tab Interpreter Kode Bebas di menu Simulasi / Lab. Tulis atau modifikasi kode C, C++, atau Python Anda sendiri, lalu jalankan langkah demi langkah untuk melihat sorotan baris aktif dan tabel perubahan nilai variabel secara real-time.',
  },
  {
    num: 7,
    title: 'Selesaikan 6 LKPD Interaktif & Unduh Laporan PDF',
    body: 'Buka menu LKPD untuk setiap topik. Lengkapi Identitas Peserta Didik, selesaikan Eksperimen Terbimbing, Tabel Trace, Tantangan Pemrograman dengan tombol Cek Jawaban (uji unit otomatis), Kuis, dan Refleksi. Klik Unduh PDF Topik Ini atau Unduh PDF Semua Topik untuk menyimpan file PDF otomatis.',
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
