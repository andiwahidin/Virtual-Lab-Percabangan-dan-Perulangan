import { Download, Printer } from 'lucide-react';
import { LKPD_DATA } from '../data/lkpdData';
import { TOPICS } from '../engine/topics';
import { AllLkpdProgress, StudentIdentity, TopicId } from '../types/lab';
import { computeTopicCompletion } from '../utils/progress';

interface ReportViewProps {
  identity: StudentIdentity;
  progress: AllLkpdProgress;
  onJumpToLkpd: (topicId: TopicId) => void;
}

export function ReportView({
  identity,
  progress,
  onJumpToLkpd,
}: ReportViewProps) {
  const rows = TOPICS.map((t) => ({
    topic: t,
    lkpd: LKPD_DATA[t.id],
    stats: computeTopicCompletion(t.id, progress[t.id]),
    prog: progress[t.id],
  }));

  const totalCompleted = rows.reduce((acc, r) => acc + r.stats.completedItems, 0);
  const totalPossible = rows.reduce((acc, r) => acc + r.stats.totalItems, 0);
  const overallPercent =
    totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  const handleDownloadHtml = () => {
    const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Laporan LKPD AlurKode Lab - ${identity.nama || 'Siswa'}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 880px; margin: 32px auto; padding: 0 20px; color: #0f172a; line-height: 1.5; }
  h1 { margin-bottom: 4px; font-size: 22px; }
  .meta { color: #475569; font-size: 13px; margin-bottom: 24px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0 28px; font-size: 13px; }
  th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
  th { background: #f8fafc; }
  .section { margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  pre { background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px; border-radius: 6px; font-size: 12px; overflow-x: auto; }
</style>
</head>
<body>
  <h1>Laporan Hasil LKPD — AlurKode Lab</h1>
  <div class="meta">
    Nama: <strong>${identity.nama || '(Belum diisi)'}</strong> &middot;
    Kelas: <strong>${identity.kelas || '-'}</strong> &middot;
    No. Absen: <strong>${identity.absen || '-'}</strong> &middot;
    Tanggal: <strong>${identity.tanggal}</strong> &middot;
    Ketuntasan Total: <strong>${overallPercent}% (${totalCompleted}/${totalPossible})</strong>
  </div>
  <table>
    <thead>
      <tr>
        <th>Kode</th><th>Topik</th><th>Eksperimen</th><th>Tabel Trace</th><th>Uji Unit Coding</th><th>Kuis</th><th>Refleksi</th><th>Ketuntasan</th>
      </tr>
    </thead>
    <tbody>
      ${rows
        .map(
          (r) => `<tr>
        <td>${r.lkpd.code}</td>
        <td>${r.topic.title}</td>
        <td>${r.stats.experimentsCorrect}/${r.stats.experimentsTotal}</td>
        <td>${r.stats.traceCorrect}/${r.stats.traceTotal}</td>
        <td>${r.stats.codingPassed}/${r.stats.codingTotal}</td>
        <td>${r.stats.quizCorrect}/${r.stats.quizTotal}</td>
        <td>${r.stats.reflectionsFilled}/${r.stats.reflectionsTotal}</td>
        <td><strong>${r.stats.percent}%</strong></td>
      </tr>`
        )
        .join('')}
    </tbody>
  </table>
  <h2>Ringkasan Refleksi &amp; Jawaban Kode Siswa</h2>
  ${rows
    .map((r) => {
      const refHtml = r.lkpd.reflectionPrompts
        .map(
          (rp) =>
            `<p><strong>${rp.question}</strong><br/>${
              (r.prog.reflections[rp.id] || '(Belum diisi)').replace(/</g, '&lt;')
            }</p>`
        )
        .join('');
      const savedCodes = Object.entries(r.prog.codingCode)
        .filter(([, v]) => Boolean(v))
        .map(
          ([lang, code]) =>
            `<div><em>Kode (${lang.toUpperCase()}):</em><pre>${String(code).replace(/</g, '&lt;')}</pre></div>`
        )
        .join('');
      return `<div class="section"><h3>${r.lkpd.code} — ${r.topic.title}</h3>${refHtml}${savedCodes}</div>`;
    })
    .join('')}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LKPD_AlurKode_${(identity.nama || 'Siswa').replace(/\s+/g, '_')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 mb-1">
            Rekapitulasi Penilaian &amp; Portofolio LKPD
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Laporan Progres Pembelajaran
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Cetak langsung ke PDF atau unduh berkas HTML untuk dikumpulkan kepada guru.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh Laporan (.html)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* Identity & Overall Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-4 gap-5">
        <div>
          <div className="text-xs text-slate-500">Nama Peserta Didik</div>
          <div className="text-sm font-semibold text-slate-900 mt-1">
            {identity.nama || '(Belum diisi di LKPD)'}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Kelas &amp; Absen</div>
          <div className="text-sm font-semibold text-slate-900 mt-1">
            {identity.kelas || '—'} {identity.absen ? `· No. ${identity.absen}` : ''}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Tanggal</div>
          <div className="text-sm font-mono font-semibold text-slate-900 mt-1 tabular-nums">
            {identity.tanggal}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Ketuntasan Keseluruhan</div>
          <div className="text-2xl font-display font-bold text-sky-700 mt-0.5 tabular-nums">
            {overallPercent}%
            <span className="text-xs font-mono font-normal text-slate-500 ml-2">
              ({totalCompleted}/{totalPossible})
            </span>
          </div>
        </div>
      </section>

      {/* Per-Topic Mastery Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/70">
          <h2 className="text-xs font-semibold text-slate-800">
            Rekap Nilai per Topik (6 LKPD)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/30">
                <th className="py-2.5 px-4 font-semibold">Kode</th>
                <th className="py-2.5 px-4 font-semibold">Topik</th>
                <th className="py-2.5 px-4 font-semibold">Eksperimen</th>
                <th className="py-2.5 px-4 font-semibold">Tabel Trace</th>
                <th className="py-2.5 px-4 font-semibold">Uji Unit Coding</th>
                <th className="py-2.5 px-4 font-semibold">Kuis</th>
                <th className="py-2.5 px-4 font-semibold">Refleksi</th>
                <th className="py-2.5 px-4 font-semibold">Skor</th>
                <th className="no-print py-2.5 px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {rows.map((r) => (
                <tr key={r.topic.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-4 font-mono font-semibold text-sky-700">
                    {r.lkpd.code}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {r.topic.title}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">
                    {r.stats.experimentsCorrect}/{r.stats.experimentsTotal}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">
                    {r.stats.traceCorrect}/{r.stats.traceTotal}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">
                    {r.stats.codingPassed}/{r.stats.codingTotal}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">
                    {r.stats.quizCorrect}/{r.stats.quizTotal}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700">
                    {r.stats.reflectionsFilled}/{r.stats.reflectionsTotal}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                    {r.stats.percent}%
                  </td>
                  <td className="no-print py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onJumpToLkpd(r.topic.id)}
                      className="text-sky-700 hover:text-sky-900 font-semibold cursor-pointer"
                    >
                      Buka →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Printable Reflection & Code Portfolio */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Ringkasan Refleksi &amp; Kode Siswa
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map((r) => (
            <div
              key={r.topic.id}
              className="print-break-avoid bg-white border border-slate-200 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900">
                  {r.lkpd.code} · {r.topic.shortTitle}
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {r.stats.percent}%
                </span>
              </div>
              {r.lkpd.reflectionPrompts.map((rp) => (
                <div key={rp.id} className="space-y-1">
                  <div className="text-xs font-medium text-slate-600">
                    {rp.question}
                  </div>
                  <p className="text-xs text-slate-900 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {r.prog.reflections[rp.id]?.trim() ||
                      '(Belum diisi oleh peserta didik)'}
                  </p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
