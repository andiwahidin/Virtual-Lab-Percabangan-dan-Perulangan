import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Code2,
  GitBranch,
  Home,
  Play,
  Repeat,
  Scale,
} from 'lucide-react';
import { useState } from 'react';
import { TOPICS } from '../engine/topics';
import { Language, TopicConfig, TopicId, TopicParams } from '../types/lab';

interface MaterialViewProps {
  onLaunchSimulator: (
    topicId: TopicId,
    params?: Partial<TopicParams>,
    lang?: Language
  ) => void;
  onOpenLkpd: (topicId: TopicId) => void;
  onGoHome: () => void;
}

type TheorySection = 'pengantar' | 'percabangan' | 'perulangan' | 'perbandingan';
type LangFilter = 'all' | Language;

const SECTION_TABS: {
  id: TheorySection;
  label: string;
  shortLabel: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: 'pengantar',
    label: '1. Pengantar & Operator',
    shortLabel: 'Pengantar & Operator',
    icon: BookOpen,
  },
  {
    id: 'percabangan',
    label: '2. Percabangan (if, if-else, switch)',
    shortLabel: 'Percabangan',
    icon: GitBranch,
  },
  {
    id: 'perulangan',
    label: '3. Perulangan (for, while, do-while)',
    shortLabel: 'Perulangan',
    icon: Repeat,
  },
  {
    id: 'perbandingan',
    label: '4. Perbandingan & Kesalahan Umum',
    shortLabel: 'Perbandingan',
    icon: Scale,
  },
];

const COMPARISON_OPERATORS = [
  { op: '==', meaning: 'Sama dengan', example: 'nilai == 100', result: 'True jika nilai tepat 100' },
  { op: '!=', meaning: 'Tidak sama dengan', example: 'menu != 0', result: 'True jika menu bukan 0' },
  { op: '>', meaning: 'Lebih besar dari', example: 'umur > 17', result: 'True jika umur 18 ke atas' },
  { op: '<', meaning: 'Lebih kecil dari', example: 'air < 80', result: 'True jika air di bawah 80' },
  { op: '>=', meaning: 'Lebih besar atau sama dengan', example: 'belanja >= 100000', result: 'True jika 100000 atau lebih' },
  { op: '<=', meaning: 'Lebih kecil atau sama dengan', example: 'i <= 5', result: 'True sampai i tepat 5' },
];

const LOGICAL_OPERATORS = [
  {
    name: 'DAN (AND)',
    cCpp: '&&',
    python: 'and',
    rule: 'Benar hanya jika KEDUA syarat bernilai Benar.',
    example: 'nilai >= 75 && hadir >= 80',
  },
  {
    name: 'ATAU (OR)',
    cCpp: '||',
    python: 'or',
    rule: 'Benar jika MINIMAL SATU syarat bernilai Benar.',
    example: 'kartu == 1 || kupon == 1',
  },
  {
    name: 'BUKAN (NOT)',
    cCpp: '!',
    python: 'not',
    rule: 'Membalik nilai logika: Benar menjadi Salah, Salah menjadi Benar.',
    example: '!(energi < 80)  /  not (energi < 80)',
  },
];

const LANG_META: { id: Language; label: string; badge: string }[] = [
  { id: 'c', label: 'Bahasa C', badge: 'C' },
  { id: 'cpp', label: 'Bahasa C++', badge: 'C++' },
  { id: 'python', label: 'Bahasa Python', badge: 'Python' },
];

export function MaterialView({
  onLaunchSimulator,
  onOpenLkpd,
  onGoHome,
}: MaterialViewProps) {
  const [activeSection, setActiveSection] = useState<TheorySection>('percabangan');
  const [langFilter, setLangFilter] = useState<LangFilter>('all');

  const branchingTopics = TOPICS.filter((t) => t.category === 'percabangan');
  const loopingTopics = TOPICS.filter((t) => t.category === 'perulangan');

  const visibleLanguages: Language[] =
    langFilter === 'all' ? ['c', 'cpp', 'python'] : [langFilter];

  return (
    <section className="space-y-6">
      {/* Unified Clean Page Header */}
      <div className="pb-5 border-b border-sky-400/25 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-sky-300 mb-1">
            Materi Pembelajaran · Informatika SMA Kelas X (Fase E)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Teori &amp; Struktur Penulisan
          </h1>
          <p className="text-sm text-sky-100/80 mt-1 max-w-2xl">
            Pelajari konsep dasar, tabel operator, serta format penulisan baku percabangan dan perulangan pada bahasa C, C++, dan Python.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Menu Utama</span>
        </button>
      </div>

      {/* Responsive Horizontal Section Tabs */}
      <div
        role="tablist"
        aria-label="Bagian Materi Pembelajaran"
        className="bg-[#051626]/85 border border-sky-400/25 rounded-2xl p-2 overflow-x-auto"
      >
        <div className="flex items-center gap-2 min-w-max">
          {SECTION_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSection(tab.id)}
                className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-yellow-400 text-slate-950 font-bold shadow-sm shadow-yellow-400/20'
                    : 'text-sky-100 hover:bg-[#0c2d4d] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: PENGANTAR & OPERATOR */}
      {activeSection === 'pengantar' && (
        <div className="space-y-6">
          {/* 3 Pola Alur Program */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-sky-300">
                01 · Alur Sekuensial
              </div>
              <h2 className="font-display text-lg font-bold text-white">
                Berurutan dari Atas ke Bawah
              </h2>
              <p className="text-sm text-sky-100/85 leading-relaxed">
                Secara bawaan, komputer menjalankan perintah baris demi baris secara berurutan tanpa melompati atau mengulang satu baris pun.
              </p>
            </div>

            <div className="bg-[#071e34]/92 border border-yellow-400/35 rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-yellow-400">
                02 · Percabangan (Selection)
              </div>
              <h2 className="font-display text-lg font-bold text-white">
                Memilih Jalur Berdasarkan Syarat
              </h2>
              <p className="text-sm text-sky-100/85 leading-relaxed">
                Program mengevaluasi kondisi bernilai <strong>Benar (True)</strong> atau <strong>Salah (False)</strong> untuk menentukan blok perintah mana yang dijalankan (<code className="text-yellow-300">if</code>, <code className="text-yellow-300">if-else</code>, <code className="text-yellow-300">switch-case</code>).
              </p>
            </div>

            <div className="bg-[#071e34]/92 border border-sky-400/35 rounded-2xl p-5 space-y-2.5">
              <div className="text-xs font-mono font-bold text-sky-300">
                03 · Perulangan (Iteration)
              </div>
              <h2 className="font-display text-lg font-bold text-white">
                Mengulang Blok Selama Syarat Terpenuhi
              </h2>
              <p className="text-sm text-sky-100/85 leading-relaxed">
                Program mengeksekusi blok perintah yang sama berulang kali secara otomatis hingga syarat berhenti tercapai (<code className="text-sky-300">for</code>, <code className="text-sky-300">while</code>, <code className="text-sky-300">do-while</code>).
              </p>
            </div>
          </div>

          {/* Operator Perbandingan */}
          <div className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-sky-400/20 bg-[#08223a]">
              <h2 className="font-display text-lg font-bold text-yellow-400">
                Operator Perbandingan (Relasional) — C, C++, dan Python
              </h2>
              <p className="text-xs sm:text-sm text-sky-100/80 mt-0.5">
                Keenam operator berikut penulisannya identik di C, C++, maupun Python dan selalu menghasilkan nilai boolean (Benar/Salah).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#051626]/70 border-b border-sky-400/20 text-sky-300">
                    <th className="py-3 px-4 font-semibold">Operator</th>
                    <th className="py-3 px-4 font-semibold">Arti</th>
                    <th className="py-3 px-4 font-semibold">Contoh Ekspresi</th>
                    <th className="py-3 px-4 font-semibold">Keterangan Hasil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-400/15">
                  {COMPARISON_OPERATORS.map((item) => (
                    <tr key={item.op} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-4 font-mono font-bold text-yellow-300 whitespace-nowrap">
                        {item.op}
                      </td>
                      <td className="py-3 px-4 text-white font-medium whitespace-nowrap">
                        {item.meaning}
                      </td>
                      <td className="py-3 px-4 font-mono text-sky-200 whitespace-nowrap">
                        {item.example}
                      </td>
                      <td className="py-3 px-4 text-sky-100/80">{item.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Operator Logika */}
          <div className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-sky-400/20 bg-[#08223a]">
              <h2 className="font-display text-lg font-bold text-yellow-400">
                Operator Logika — Perbedaan C/C++ dan Python
              </h2>
              <p className="text-xs sm:text-sm text-sky-100/80 mt-0.5">
                Digunakan untuk menggabungkan atau membalikkan beberapa kondisi dalam percabangan maupun perulangan.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#051626]/70 border-b border-sky-400/20 text-sky-300">
                    <th className="py-3 px-4 font-semibold">Operasi</th>
                    <th className="py-3 px-4 font-semibold">Simbol C / C++</th>
                    <th className="py-3 px-4 font-semibold">Kata Kunci Python</th>
                    <th className="py-3 px-4 font-semibold">Aturan Kebenaran</th>
                    <th className="py-3 px-4 font-semibold">Contoh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-400/15">
                  {LOGICAL_OPERATORS.map((op) => (
                    <tr key={op.name} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-4 font-semibold text-white whitespace-nowrap">
                        {op.name}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-yellow-300 whitespace-nowrap">
                        {op.cCpp}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-300 whitespace-nowrap">
                        {op.python}
                      </td>
                      <td className="py-3 px-4 text-sky-100/85">{op.rule}</td>
                      <td className="py-3 px-4 font-mono text-xs text-sky-200 whitespace-nowrap">
                        {op.example}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setActiveSection('percabangan')}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors cursor-pointer"
            >
              <span>Lanjut ke Struktur Penulisan Percabangan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* SECTION 2 & 3: PERCABANGAN / PERULANGAN FULL SYNTAX & STRUCTURE */}
      {(activeSection === 'percabangan' || activeSection === 'perulangan') && (
        <div className="space-y-6">
          {/* Language Filter Bar */}
          <div className="bg-[#071e34]/90 border border-sky-400/25 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-sky-100">
              <Code2 className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
              <span>
                Tampilan bahasa untuk struktur penulisan &amp; contoh kode:
              </span>
            </div>
            <div
              role="group"
              aria-label="Filter bahasa pemrograman"
              className="inline-flex items-center p-1 bg-[#051626] rounded-xl border border-sky-400/25 overflow-x-auto"
            >
              {(
                [
                  { id: 'all', label: 'Semua (C, C++, Python)' },
                  { id: 'c', label: 'C' },
                  { id: 'cpp', label: 'C++' },
                  { id: 'python', label: 'Python' },
                ] as { id: LangFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLangFilter(opt.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    langFilter === opt.id
                      ? 'bg-yellow-400 text-slate-950'
                      : 'text-sky-200 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* All 3 Structures in This Category */}
          <div className="space-y-7">
            {(activeSection === 'percabangan' ? branchingTopics : loopingTopics).map(
              (topic, index) => (
                <TopicTheoryCard
                  key={topic.id}
                  index={index + 1}
                  topic={topic}
                  visibleLanguages={visibleLanguages}
                  onLaunchSimulator={onLaunchSimulator}
                  onOpenLkpd={onOpenLkpd}
                />
              )
            )}
          </div>
        </div>
      )}

      {/* SECTION 4: PERBANDINGAN & KESALAHAN UMUM */}
      {activeSection === 'perbandingan' && (
        <div className="space-y-6">
          {/* Matrix 1: C vs C++ vs Python Syntax Rules */}
          <div className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-sky-400/20 bg-[#08223a]">
              <h2 className="font-display text-lg font-bold text-yellow-400">
                Perbandingan Aturan Penulisan: C vs C++ vs Python
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#051626]/70 border-b border-sky-400/20 text-sky-300">
                    <th className="py-3 px-4 font-semibold">Aspek Penulisan</th>
                    <th className="py-3 px-4 font-semibold">C</th>
                    <th className="py-3 px-4 font-semibold">C++</th>
                    <th className="py-3 px-4 font-semibold">Python</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-400/15">
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Penanda Blok Kode</td>
                    <td className="py-3 px-4 font-mono text-sky-100">Kurung kurawal {'{ ... }'}</td>
                    <td className="py-3 px-4 font-mono text-sky-100">Kurung kurawal {'{ ... }'}</td>
                    <td className="py-3 px-4 font-mono text-emerald-300">Titik dua (:) + Indentasi 4 spasi</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Cabang Kondisi Lanjutan</td>
                    <td className="py-3 px-4 font-mono text-yellow-300">else if (syarat)</td>
                    <td className="py-3 px-4 font-mono text-yellow-300">else if (syarat)</td>
                    <td className="py-3 px-4 font-mono text-emerald-300">elif syarat:</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Percabangan Pilihan Tetap</td>
                    <td className="py-3 px-4 font-mono text-sky-100">switch ... case + break;</td>
                    <td className="py-3 px-4 font-mono text-sky-100">switch ... case + break;</td>
                    <td className="py-3 px-4 font-mono text-emerald-300">match ... case (tanpa break)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Perulangan Terhitung</td>
                    <td className="py-3 px-4 font-mono text-sky-100">for (i=1; i&lt;=5; i++)</td>
                    <td className="py-3 px-4 font-mono text-sky-100">for (int i=1; i&lt;=5; i++)</td>
                    <td className="py-3 px-4 font-mono text-emerald-300">for i in range(1, 6):</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Perulangan Post-Test</td>
                    <td className="py-3 px-4 font-mono text-sky-100">do {'{ ... }'} while (syarat);</td>
                    <td className="py-3 px-4 font-mono text-sky-100">do {'{ ... }'} while (syarat);</td>
                    <td className="py-3 px-4 font-mono text-emerald-300">while True: ... if not syarat: break</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Cetak Output Layar</td>
                    <td className="py-3 px-4 font-mono text-sky-100">printf("%d\n", x);</td>
                    <td className="py-3 px-4 font-mono text-sky-100">cout &lt;&lt; x &lt;&lt; endl;</td>
                    <td className="py-3 px-4 font-mono text-emerald-300">print(x)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Matrix 2: while vs do-while & for */}
          <div className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-sky-400/20 bg-[#08223a]">
              <h2 className="font-display text-lg font-bold text-yellow-400">
                Kapan Menggunakan for, while, atau do-while?
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#051626]/70 border-b border-sky-400/20 text-sky-300">
                    <th className="py-3 px-4 font-semibold">Struktur</th>
                    <th className="py-3 px-4 font-semibold">Waktu Cek Kondisi</th>
                    <th className="py-3 px-4 font-semibold">Minimal Eksekusi</th>
                    <th className="py-3 px-4 font-semibold">Cocok Untuk Kasus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-400/15">
                  <tr>
                    <td className="py-3 px-4 font-mono font-bold text-yellow-300">for</td>
                    <td className="py-3 px-4 text-sky-100">Di awal (Pre-Test)</td>
                    <td className="py-3 px-4 font-mono text-white">0 kali</td>
                    <td className="py-3 px-4 text-sky-100/85">Jumlah iterasi diketahui pasti (deret angka 1..N, cetak tabel, memproses array).</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono font-bold text-sky-300">while</td>
                    <td className="py-3 px-4 text-sky-100">Di awal (Pre-Test)</td>
                    <td className="py-3 px-4 font-mono text-white">0 kali</td>
                    <td className="py-3 px-4 text-sky-100/85">Berhenti berdasarkan kondisi dinamis (isi tangki air sampai penuh, baca data sampai selesai).</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-300">do-while</td>
                    <td className="py-3 px-4 text-sky-100">Di akhir (Post-Test)</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-300">Minimal 1 kali</td>
                    <td className="py-3 px-4 text-sky-100/85">Aksi wajib tampil minimal sekali sebelum bertanya ulang (menu aplikasi, input PIN/password).</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* All Misconceptions Across All 6 Topics */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-white">
                Kesalahan Umum (Miskonsepsi) yang Sering Dialami Siswa
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {TOPICS.flatMap((topic) =>
                topic.misconceptions.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#071e34]/92 border border-sky-400/25 rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-yellow-400">
                          Topik: {topic.shortTitle}
                        </span>
                        <span className="text-sky-300">{topic.categoryLabel}</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-sky-100/85 leading-relaxed">
                        {item.explanation}
                      </p>

                      <div className="grid grid-cols-1 gap-2.5 pt-1">
                        <div className="bg-rose-500/10 border border-rose-400/35 rounded-xl p-3">
                          <div className="text-[11px] font-bold text-rose-300 mb-1">
                            ✕ Salah
                          </div>
                          <pre className="font-mono text-xs text-rose-100 overflow-x-auto whitespace-pre-wrap">
                            {item.wrongCode}
                          </pre>
                        </div>
                        <div className="bg-emerald-500/10 border border-emerald-400/35 rounded-xl p-3">
                          <div className="text-[11px] font-bold text-emerald-300 mb-1">
                            ✓ Benar
                          </div>
                          <pre className="font-mono text-xs text-emerald-100 overflow-x-auto whitespace-pre-wrap">
                            {item.rightCode}
                          </pre>
                        </div>
                      </div>
                    </div>

                    {item.simParams && (
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchSimulator(topic.id, item.simParams, item.simLang)
                        }
                        className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Buktikan di Simulasi {topic.shortTitle}</span>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

interface TopicTheoryCardProps {
  index: number;
  topic: TopicConfig;
  visibleLanguages: Language[];
  onLaunchSimulator: (
    topicId: TopicId,
    params?: Partial<TopicParams>,
    lang?: Language
  ) => void;
  onOpenLkpd: (topicId: TopicId) => void;
}

function TopicTheoryCard({
  index,
  topic,
  visibleLanguages,
  onLaunchSimulator,
  onOpenLkpd,
}: TopicTheoryCardProps) {
  const gridColsClass =
    visibleLanguages.length === 1
      ? 'grid-cols-1'
      : 'grid-cols-1 lg:grid-cols-3';

  return (
    <article className="bg-[#071e34]/92 border border-sky-400/30 rounded-2xl overflow-hidden shadow-lg shadow-black/20">
      {/* Topic Card Header */}
      <div className="px-5 sm:px-6 py-4 bg-[#08223a] border-b border-sky-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono font-bold text-yellow-400">
            0{index} · {topic.categoryLabel} · {topic.shortTitle}
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
            {topic.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onLaunchSimulator(topic.id)}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-950 bg-yellow-400 hover:bg-yellow-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Simulasikan</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenLkpd(topic.id)}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-sky-100 bg-[#0c2d4d] hover:bg-[#123d66] border border-sky-400/35 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>LKPD {topic.shortTitle}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* Concept & Analogy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 min-w-0 space-y-2">
            <h3 className="text-xs font-bold tracking-wide text-sky-300">
              Pengertian &amp; Cara Kerja
            </h3>
            <p className="text-sm text-sky-50 leading-relaxed">
              {topic.conceptSummary}
            </p>
          </div>
          <div className="lg:col-span-5 min-w-0 bg-[#051626] border border-sky-400/20 rounded-xl p-4 space-y-1.5">
            <div className="text-xs font-bold text-yellow-400">
              Analogi Sehari-hari
            </div>
            <p className="text-xs sm:text-sm text-sky-100/85 leading-relaxed">
              {topic.analogy}
            </p>
          </div>
        </div>

        {/* Format Umum / Struktur Penulisan Baku */}
        <div className="space-y-3">
          <div>
            <h3 className="font-display text-base font-bold text-yellow-400">
              Struktur Penulisan Baku (Format Umum)
            </h3>
            <p className="text-xs text-sky-200/75 mt-0.5">
              Perhatikan perbedaan tanda kurung, titik koma, kata kunci, dan indentasi antar bahasa.
            </p>
          </div>

          <div className={`grid ${gridColsClass} gap-4`}>
            {LANG_META.filter((m) => visibleLanguages.includes(m.id)).map((meta) => (
              <div
                key={meta.id}
                className="bg-[#041322] border border-sky-400/25 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="px-3.5 py-2 bg-[#08223a] border-b border-sky-400/20 flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{meta.label}</span>
                  <span className="font-mono text-yellow-400 font-semibold">
                    Format Baku
                  </span>
                </div>
                <pre className="p-3.5 font-mono text-xs leading-6 text-sky-50 overflow-x-auto flex-1">
                  {topic.syntaxTemplates[meta.id]}
                </pre>
                <div className="px-3.5 py-2.5 bg-[#051626] border-t border-sky-400/15 text-[11px] text-sky-200/80 leading-relaxed">
                  {topic.syntaxNotes[meta.id]}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bedah Anatomi Sintaks */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold tracking-wide text-sky-300">
            Bedah Bagian Struktur Sintaks
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {topic.syntaxAnatomy.map((item) => (
              <div
                key={item.part}
                className="bg-[#051626] border border-sky-400/20 rounded-xl p-3.5 space-y-1"
              >
                <div className="font-mono text-xs font-bold text-yellow-300">
                  {item.part}
                </div>
                <p className="text-xs text-sky-100/85 leading-relaxed">
                  {item.role}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Contoh Kode Lengkap & Output */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold tracking-wide text-sky-300">
              Contoh Penerapan Kode — {topic.workedExample.caption}
            </h3>
            <span className="font-mono text-xs text-emerald-300 font-semibold">
              Output: {topic.workedExample.output}
            </span>
          </div>

          <div className={`grid ${gridColsClass} gap-4`}>
            {LANG_META.filter((m) => visibleLanguages.includes(m.id)).map((meta) => (
              <div
                key={meta.id}
                className="bg-[#030e1a] border border-sky-400/20 rounded-xl overflow-hidden"
              >
                <div className="px-3.5 py-1.5 bg-[#08223a]/80 border-b border-sky-400/15 text-[11px] font-semibold text-sky-200">
                  Contoh {meta.badge}
                </div>
                <pre className="p-3.5 font-mono text-xs leading-5 text-slate-100 overflow-x-auto">
                  {topic.workedExample.code[meta.id]}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* Poin Kunci */}
        <div className="pt-2 border-t border-sky-400/15">
          <div className="text-xs font-bold text-yellow-400 mb-2">
            Hal Penting yang Wajib Diingat:
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs text-sky-100/85">
            {topic.keyPoints.map((pt, i) => (
              <li
                key={i}
                className="bg-[#051626]/70 border border-sky-400/15 rounded-lg p-3 leading-relaxed"
              >
                <span className="font-mono font-bold text-sky-300 mr-1.5">
                  {i + 1}.
                </span>
                {pt}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
