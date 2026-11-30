import { jsPDF } from 'jspdf';
import { LKPD_DATA } from '../data/lkpdData';
import { DEFAULT_PARAMS, generateCodeLines, TOPICS } from '../engine/topics';
import { generateExecutionTrace } from '../engine/tracer';
import {
  AllLkpdProgress,
  Language,
  StudentIdentity,
  TopicId,
  TopicParams,
  TopicProgress,
} from '../types/lab';
import {
  computeTopicCompletion,
  getAutoFormattedDate,
  normalizeAnswer,
} from './progress';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 15;
const CONTENT_W = PAGE_W - MARGIN * 2;

function sanitizeFileSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'siswa';
}

function cleanPdfText(text: string): string {
  return text
    .replace(/→/g, '->')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/≠/g, '!=')
    .replace(/–|—/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

class PdfWriter {
  doc: jsPDF;
  y: number;

  constructor() {
    this.doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    this.y = MARGIN;
  }

  ensureSpace(neededHeight: number): void {
    if (this.y + neededHeight > PAGE_H - 18) {
      this.doc.addPage();
      this.y = MARGIN;
    }
  }

  drawBanner(title: string, subtitle: string): void {
    this.doc.setFillColor(7, 38, 61); // #07263d ocean navy
    this.doc.rect(0, 0, PAGE_W, 28, 'F');
    this.doc.setFillColor(250, 204, 21); // #facc15 gold accent
    this.doc.rect(0, 28, PAGE_W, 1.5, 'F');

    this.doc.setTextColor(250, 204, 21);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(8.5);
    this.doc.text(
      'LAB VIRTUAL PERCABANGAN DAN PERULANGAN - INFORMATIKA SMA KELAS X (FASE E)',
      MARGIN,
      9
    );

    this.doc.setTextColor(255, 255, 255);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(14);
    this.doc.text(cleanPdfText(title), MARGIN, 17.5);

    this.doc.setTextColor(186, 230, 253);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(9);
    this.doc.text(cleanPdfText(subtitle), MARGIN, 23.5);

    this.y = 35;
  }

  drawIdentityBox(identity: StudentIdentity, summaryRight: string): void {
    this.ensureSpace(26);
    this.doc.setFillColor(241, 245, 249);
    this.doc.setDrawColor(148, 163, 184);
    this.doc.roundedRect(MARGIN, this.y, CONTENT_W, 22, 2, 2, 'FD');

    this.doc.setTextColor(15, 23, 42);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(9);
    this.doc.text('Identitas Peserta Didik', MARGIN + 4, this.y + 6);

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(8.5);
    const nama = identity.nama.trim() || '(Belum diisi)';
    const kelas = identity.kelas.trim() || '(Belum diisi)';
    const absen = identity.absen.trim() || '-';
    const tanggal = getAutoFormattedDate();

    this.doc.text(cleanPdfText(`Nama   : ${nama}`), MARGIN + 4, this.y + 12);
    this.doc.text(cleanPdfText(`Kelas  : ${kelas}   |   No. Absen/NIS : ${absen}`), MARGIN + 4, this.y + 17.5);

    this.doc.text(cleanPdfText(`Tanggal : ${tanggal}`), MARGIN + CONTENT_W - 4, this.y + 12, {
      align: 'right',
    });
    this.doc.setFont('helvetica', 'bold');
    this.doc.setTextColor(7, 38, 61);
    this.doc.text(cleanPdfText(summaryRight), MARGIN + CONTENT_W - 4, this.y + 17.5, {
      align: 'right',
    });

    this.y += 27;
  }

  drawSectionTitle(text: string): void {
    this.ensureSpace(12);
    this.doc.setFillColor(224, 242, 254);
    this.doc.rect(MARGIN, this.y, CONTENT_W, 7, 'F');
    this.doc.setTextColor(7, 38, 61);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(9.5);
    this.doc.text(cleanPdfText(text), MARGIN + 3, this.y + 4.8);
    this.y += 10;
  }

  drawSubHeading(text: string): void {
    this.ensureSpace(8);
    this.doc.setTextColor(15, 23, 42);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(9);
    this.doc.text(cleanPdfText(text), MARGIN, this.y);
    this.y += 4.5;
  }

  drawParagraph(text: string, indent = 0, fontSize = 8.5, color: [number, number, number] = [30, 41, 59]): void {
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(fontSize);
    this.doc.setTextColor(color[0], color[1], color[2]);
    const lines = this.doc.splitTextToSize(cleanPdfText(text), CONTENT_W - indent) as string[];
    const lineH = fontSize * 0.48;
    for (const line of lines) {
      this.ensureSpace(lineH + 1);
      this.doc.text(line, MARGIN + indent, this.y);
      this.y += lineH;
    }
    this.y += 1.5;
  }

  drawCodeBlock(code: string): void {
    const rawLines = cleanPdfText(code).split('\n');
    const wrapped: string[] = [];
    this.doc.setFont('courier', 'normal');
    this.doc.setFontSize(7.8);
    for (const rl of rawLines) {
      const split = this.doc.splitTextToSize(rl || ' ', CONTENT_W - 8) as string[];
      wrapped.push(...split);
    }
    const lineH = 3.8;
    const blockH = Math.max(8, wrapped.length * lineH + 5);

    if (this.y + blockH > PAGE_H - 18) {
      this.doc.addPage();
      this.y = MARGIN;
    }

    this.doc.setFillColor(248, 250, 252);
    this.doc.setDrawColor(203, 213, 225);
    this.doc.roundedRect(MARGIN, this.y, CONTENT_W, blockH, 1.5, 1.5, 'FD');

    this.doc.setTextColor(15, 23, 42);
    let cy = this.y + 4.5;
    for (const line of wrapped) {
      this.doc.text(line, MARGIN + 3.5, cy);
      cy += lineH;
    }
    this.y += blockH + 3.5;
  }

  drawSimpleTable(headers: string[], rows: string[][], colWidths: number[]): void {
    const rowH = 6.2;
    this.ensureSpace(rowH * 2 + 2);

    // Header row
    this.doc.setFillColor(7, 38, 61);
    this.doc.rect(MARGIN, this.y, CONTENT_W, rowH, 'F');
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(8);

    let cx = MARGIN;
    headers.forEach((h, i) => {
      this.doc.text(cleanPdfText(h), cx + 2, this.y + 4.2);
      cx += colWidths[i];
    });
    this.y += rowH;

    // Body rows
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(7.8);

    rows.forEach((row, rIdx) => {
      const cellLines = row.map((cell, cIdx) =>
        this.doc.splitTextToSize(cleanPdfText(cell || '-'), Math.max(10, colWidths[cIdx] - 3.5)) as string[]
      );
      const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
      const dynH = Math.max(rowH, maxLines * 3.8 + 2.5);

      if (this.y + dynH > PAGE_H - 18) {
        this.doc.addPage();
        this.y = MARGIN;
      }

      if (rIdx % 2 === 1) {
        this.doc.setFillColor(248, 250, 252);
        this.doc.rect(MARGIN, this.y, CONTENT_W, dynH, 'F');
      }
      this.doc.setDrawColor(203, 213, 225);
      this.doc.rect(MARGIN, this.y, CONTENT_W, dynH, 'S');

      this.doc.setTextColor(15, 23, 42);
      let rx = MARGIN;
      cellLines.forEach((lines, cIdx) => {
        lines.forEach((ln, lIdx) => {
          this.doc.text(ln, rx + 2, this.y + 4.1 + lIdx * 3.8);
        });
        rx += colWidths[cIdx];
      });
      this.y += dynH;
    });

    this.y += 4;
  }

  appendTopicBody(
    topicId: TopicId,
    prog: TopicProgress,
    language: Language,
    params: TopicParams
  ): void {
    const data = LKPD_DATA[topicId];
    const stats = computeTopicCompletion(topicId, prog);

    this.drawSectionTitle(
      `${data.code}: ${data.title}  (Ketuntasan: ${stats.percent}% | ${stats.completedItems}/${stats.totalItems} butir)`
    );

    // 0. Kode Hasil Praktikum di Simulasi
    const simSnap = prog.simulationSnapshot;
    const simLang = simSnap?.language ?? language;
    const simModeLabel =
      simSnap?.mode === 'interpreter'
        ? 'Interpreter Kode Bebas'
        : 'Simulasi Kasus & Flowchart';
    const simCode =
      simSnap?.code ?? generateCodeLines(topicId, simLang, params).join('\n');
    const simOut =
      simSnap?.output ??
      (generateExecutionTrace(topicId, params, simLang).slice(-1)[0]?.output ?? []);

    this.drawSubHeading(
      `Kode Praktikum dari Simulasi (${simModeLabel} - ${simLang.toUpperCase()})`
    );
    this.drawCodeBlock(simCode);
    if (simOut.length > 0) {
      this.drawParagraph(`Output Simulasi: ${simOut.join(' | ')}`, 2, 8, [30, 64, 175]);
    }

    // 1. Eksperimen Terbimbing
    this.drawSubHeading(
      `1. Eksperimen Terbimbing (${stats.experimentsCorrect}/${stats.experimentsTotal} tepat)`
    );
    const expRows = data.experiments.map((exp, idx) => {
      const userAns = (prog.experimentAnswers[exp.id] ?? '').trim();
      const ok = normalizeAnswer(userAns) === normalizeAnswer(exp.expectedAnswer);
      return [
        String(idx + 1),
        exp.title,
        userAns || '(Belum diisi)',
        userAns ? (ok ? 'Tepat' : 'Perlu dicek') : 'Kosong',
      ];
    });
    this.drawSimpleTable(
      ['No', 'Eksperimen', 'Jawaban Siswa', 'Status'],
      expRows,
      [10, 82, 62, 26]
    );

    // 2. Tabel Trace
    this.drawSubHeading(
      `2. Tabel Trace Variabel (${stats.traceCorrect}/${stats.traceTotal} sel tepat)`
    );
    const traceCols = data.traceTable.columns;
    const colW = CONTENT_W / traceCols.length;
    const traceWidths = traceCols.map(() => colW);
    const traceRows = data.traceTable.rows.map((row) =>
      traceCols.map((col) => {
        if (col in row.expectedCells) {
          const val = (prog.traceCells[`${row.id}__${col}`] ?? '').trim();
          if (!val) return '-';
          const ok = normalizeAnswer(val) === normalizeAnswer(row.expectedCells[col]);
          return `${val} (${ok ? 'Benar' : 'Salah'})`;
        }
        return row.givenCells[col] ?? '-';
      })
    );
    this.drawSimpleTable(traceCols, traceRows, traceWidths);

    // 3. Tantangan Pemrograman (Cek Jawaban)
    const activeLangCode =
      prog.codingCode[language] ??
      prog.codingCode.cpp ??
      prog.codingCode.python ??
      prog.codingCode.c ??
      '';
    this.drawSubHeading(
      `3. Tantangan Pemrograman: ${data.codingChallenge.title} (Uji Unit Lulus: ${stats.codingPassed}/${stats.codingTotal})`
    );
    if (activeLangCode.trim()) {
      this.drawCodeBlock(activeLangCode);
    } else {
      this.drawParagraph('Belum ada kode jawaban yang disimpan siswa pada topik ini.', 2, 8.2, [100, 116, 139]);
    }

    // 4. Kuis Pemahaman
    this.drawSubHeading(
      `4. Evaluasi Kuis (${stats.quizCorrect}/${stats.quizTotal} benar)`
    );
    const quizRows = data.quiz.map((q, idx) => {
      const ans = (prog.quizAnswers[q.id] ?? '').trim();
      const validList = (q.acceptableAnswers ?? [q.correctAnswer]).map(normalizeAnswer);
      const ok = ans !== '' && validList.includes(normalizeAnswer(ans));
      return [
        String(idx + 1),
        q.prompt,
        ans || '(Belum dijawab)',
        ans ? (ok ? 'Benar' : 'Belum tepat') : 'Kosong',
      ];
    });
    this.drawSimpleTable(
      ['No', 'Pertanyaan', 'Jawaban Siswa', 'Status'],
      quizRows,
      [10, 88, 56, 26]
    );

    // 5. Refleksi Mandiri
    this.drawSubHeading(
      `5. Refleksi Pembelajaran (${stats.reflectionsFilled}/${stats.reflectionsTotal} terisi)`
    );
    data.reflectionPrompts.forEach((rp, idx) => {
      const ans = (prog.reflections[rp.id] ?? '').trim() || '(Belum diisi)';
      this.drawParagraph(`${idx + 1}. ${rp.question}`, 0, 8.2, [15, 23, 42]);
      this.drawParagraph(`Jawaban: ${ans}`, 4, 8.2, [51, 65, 85]);
    });
  }

  addPageFooters(): void {
    const totalPages = this.doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      this.doc.setPage(i);
      this.doc.setDrawColor(203, 213, 225);
      this.doc.line(MARGIN, PAGE_H - 13, PAGE_W - MARGIN, PAGE_H - 13);
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(7.5);
      this.doc.setTextColor(100, 116, 139);
      this.doc.text(
        'Lab Virtual Percabangan dan Perulangan · UPT SMA Negeri 12 Wajo, Sulawesi Selatan',
        MARGIN,
        PAGE_H - 8.5
      );
      this.doc.text(`Halaman ${i} / ${totalPages}`, PAGE_W - MARGIN, PAGE_H - 8.5, {
        align: 'right',
      });
    }
  }
}

export function exportTopicLkpdPdf(
  topicId: TopicId,
  identity: StudentIdentity,
  progress: TopicProgress,
  language: Language,
  params: TopicParams = DEFAULT_PARAMS
): string {
  const writer = new PdfWriter();
  const data = LKPD_DATA[topicId];
  const stats = computeTopicCompletion(topicId, progress);

  writer.drawBanner(
    `Laporan ${data.code} - ${data.title}`,
    `Mata Pelajaran Informatika Kelas X · Bahasa Aktif: ${language.toUpperCase()}`
  );
  writer.drawIdentityBox(
    identity,
    `Ketuntasan Topik: ${stats.percent}% (${stats.completedItems}/${stats.totalItems})`
  );
  writer.appendTopicBody(topicId, progress, language, params);
  writer.addPageFooters();

  const fileName = `${data.code}_${sanitizeFileSlug(identity.nama)}.pdf`;
  writer.doc.save(fileName);
  return fileName;
}

export function exportAllLkpdPdf(
  identity: StudentIdentity,
  allProgress: AllLkpdProgress,
  language: Language,
  params: TopicParams = DEFAULT_PARAMS
): string {
  const writer = new PdfWriter();

  let grandDone = 0;
  let grandTotal = 0;
  const recapRows = TOPICS.map((topic) => {
    const st = computeTopicCompletion(topic.id, allProgress[topic.id]);
    grandDone += st.completedItems;
    grandTotal += st.totalItems;
    return [
      LKPD_DATA[topic.id].code,
      topic.title,
      `${st.experimentsCorrect}/${st.experimentsTotal}`,
      `${st.traceCorrect}/${st.traceTotal}`,
      `${st.codingPassed}/${st.codingTotal}`,
      `${st.quizCorrect}/${st.quizTotal}`,
      `${st.percent}%`,
    ];
  });
  const grandPercent =
    grandTotal > 0 ? Math.round((grandDone / grandTotal) * 100) : 0;

  writer.drawBanner(
    'Laporan Lengkap LKPD (6 Topik)',
    'Percabangan (if, if-else, switch-case) dan Perulangan (for, while, do-while)'
  );
  writer.drawIdentityBox(
    identity,
    `Ketuntasan Total: ${grandPercent}% (${grandDone}/${grandTotal})`
  );

  writer.drawSectionTitle('Rekapitulasi Skor Seluruh Topik LKPD');
  writer.drawSimpleTable(
    ['Kode', 'Topik Pembelajaran', 'Eksp.', 'Trace', 'Coding', 'Kuis', 'Total'],
    recapRows,
    [22, 74, 16, 16, 18, 16, 18]
  );

  TOPICS.forEach((topic) => {
    writer.doc.addPage();
    writer.y = MARGIN;
    writer.appendTopicBody(topic.id, allProgress[topic.id], language, params);
  });

  writer.addPageFooters();

  const fileName = `Laporan_Semua_LKPD_${sanitizeFileSlug(identity.nama)}.pdf`;
  writer.doc.save(fileName);
  return fileName;
}
