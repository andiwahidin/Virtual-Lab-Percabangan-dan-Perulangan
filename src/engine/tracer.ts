import {
  ExecutionStep,
  Language,
  TopicId,
  TopicParams,
  VariableSnapshot,
} from '../types/lab';

function cloneVars(vars: VariableSnapshot[]): VariableSnapshot[] {
  return vars.map((v) => ({ ...v, type: { ...v.type } }));
}

export function generateExecutionTrace(
  topicId: TopicId,
  params: TopicParams,
  activeLang: Language
): ExecutionStep[] {
  switch (topicId) {
    case 'if':
      return traceIf(params);
    case 'if-else':
      return traceIfElse(params);
    case 'switch-case':
      return traceSwitchCase(params, activeLang);
    case 'for':
      return traceFor(params);
    case 'while':
      return traceWhile(params);
    case 'do-while':
      return traceDoWhile(params);
  }
}

function traceIf(params: TopicParams): ExecutionStep[] {
  const { totalBelanja, batasDiskon } = params;
  const steps: ExecutionStep[] = [];
  const output: string[] = [];
  let potongan = 0;

  const pushStep = (step: Omit<ExecutionStep, 'stepNumber' | 'output'>) => {
    steps.push({
      ...step,
      stepNumber: steps.length + 1,
      output: [...output],
    });
  };

  pushStep({
    lineNumber: { c: 4, cpp: 4, python: 2 },
    nodeId: 'init',
    edgeId: 'start-init',
    phase: 'init',
    phaseLabel: 'Inisialisasi',
    variables: [
      {
        name: 'belanja',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(totalBelanja),
        changed: true,
      },
    ],
    explanation: `Variabel belanja diisi nilai awal ${totalBelanja.toLocaleString('id-ID')}.`,
  });

  pushStep({
    lineNumber: { c: 5, cpp: 5, python: 3 },
    nodeId: 'init',
    phase: 'init',
    phaseLabel: 'Inisialisasi',
    variables: [
      {
        name: 'belanja',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(totalBelanja),
        changed: false,
      },
      {
        name: 'potongan',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: '0',
        changed: true,
      },
    ],
    explanation: 'Variabel potongan disiapkan dengan nilai awal 0 (belum ada diskon).',
  });

  const condMet = totalBelanja >= batasDiskon;
  const condStr = `belanja >= ${batasDiskon} (${totalBelanja} >= ${batasDiskon})`;

  pushStep({
    lineNumber: { c: 6, cpp: 6, python: 4 },
    nodeId: 'cond',
    edgeId: 'init-cond',
    phase: 'condition',
    phaseLabel: 'Evaluasi Kondisi',
    conditionExpr: condStr,
    conditionResult: condMet,
    variables: [
      {
        name: 'belanja',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(totalBelanja),
        changed: false,
      },
      {
        name: 'potongan',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: '0',
        changed: false,
      },
    ],
    explanation: condMet
      ? `Kondisi ${totalBelanja} >= ${batasDiskon} bernilai BENAR (True). Program akan masuk ke blok if.`
      : `Kondisi ${totalBelanja} >= ${batasDiskon} bernilai SALAH (False). Blok if dilewati sepenuhnya.`,
    traceRow: {
      stepLabel: 'Cek if',
      variables: { belanja: String(totalBelanja), potongan: '0', bayar: '-' },
      condition: `${totalBelanja} >= ${batasDiskon}`,
      result: condMet ? 'BENAR (Masuk blok)' : 'SALAH (Lewati blok)',
      output: '-',
    },
  });

  if (condMet) {
    potongan = 15000;
    pushStep({
      lineNumber: { c: 7, cpp: 7, python: 5 },
      nodeId: 'body',
      edgeId: 'cond-true',
      phase: 'body',
      phaseLabel: 'Blok True',
      variables: [
        {
          name: 'belanja',
          type: { c: 'int', cpp: 'int', python: 'int' },
          value: String(totalBelanja),
          changed: false,
        },
        {
          name: 'potongan',
          type: { c: 'int', cpp: 'int', python: 'int' },
          value: '15000',
          changed: true,
        },
      ],
      explanation: 'Karena kondisi Benar, variabel potongan diperbarui dari 0 menjadi 15000.',
    });

    output.push('Selamat! Dapat diskon Rp15000');
    pushStep({
      lineNumber: { c: 8, cpp: 8, python: 6 },
      nodeId: 'body',
      phase: 'output',
      phaseLabel: 'Output Blok if',
      variables: [
        {
          name: 'belanja',
          type: { c: 'int', cpp: 'int', python: 'int' },
          value: String(totalBelanja),
          changed: false,
        },
        {
          name: 'potongan',
          type: { c: 'int', cpp: 'int', python: 'int' },
          value: '15000',
          changed: false,
        },
      ],
      explanation: 'Program mencetak pesan diskon ke konsol karena masih berada di dalam blok if.',
      traceRow: {
        stepLabel: 'Blok if',
        variables: { belanja: String(totalBelanja), potongan: '15000', bayar: '-' },
        condition: 'Dieksekusi',
        result: 'potongan = 15000',
        output: 'Selamat! Dapat diskon Rp15000',
      },
    });
  }

  const bayar = totalBelanja - potongan;
  pushStep({
    lineNumber: { c: 10, cpp: 10, python: 7 },
    nodeId: 'after',
    edgeId: condMet ? 'body-after' : 'cond-false',
    phase: 'body',
    phaseLabel: 'Lanjutan Program',
    variables: [
      {
        name: 'belanja',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(totalBelanja),
        changed: false,
      },
      {
        name: 'potongan',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(potongan),
        changed: false,
      },
      {
        name: 'bayar',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(bayar),
        changed: true,
      },
    ],
    explanation: `Baris di luar blok if selalu dijalankan. Menghitung bayar = ${totalBelanja} - ${potongan} = ${bayar}.`,
  });

  output.push(`Total bayar: Rp${bayar}`);
  pushStep({
    lineNumber: { c: 11, cpp: 11, python: 8 },
    nodeId: 'end',
    edgeId: 'after-end',
    phase: 'end',
    phaseLabel: 'Selesai',
    variables: [
      {
        name: 'belanja',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(totalBelanja),
        changed: false,
      },
      {
        name: 'potongan',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(potongan),
        changed: false,
      },
      {
        name: 'bayar',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(bayar),
        changed: false,
      },
    ],
    explanation: `Program mencetak total akhir Rp${bayar} lalu selesai dieksekusi.`,
    traceRow: {
      stepLabel: 'Akhir',
      variables: {
        belanja: String(totalBelanja),
        potongan: String(potongan),
        bayar: String(bayar),
      },
      condition: '-',
      result: 'Selesai',
      output: `Total bayar: Rp${bayar}`,
    },
  });

  return steps;
}

function traceIfElse(params: TopicParams): ExecutionStep[] {
  const { nilai } = params;
  const steps: ExecutionStep[] = [];
  const output: string[] = [];

  const pushStep = (step: Omit<ExecutionStep, 'stepNumber' | 'output'>) => {
    steps.push({
      ...step,
      stepNumber: steps.length + 1,
      output: [...output],
    });
  };

  pushStep({
    lineNumber: { c: 3, cpp: 4, python: 2 },
    nodeId: 'init',
    edgeId: 'start-init',
    phase: 'init',
    phaseLabel: 'Inisialisasi',
    variables: [
      {
        name: 'nilai',
        type: { c: 'int', cpp: 'int', python: 'int' },
        value: String(nilai),
        changed: true,
      },
      {
        name: 'predikat',
        type: { c: 'char', cpp: 'char', python: 'str' },
        value: '?',
        changed: false,
      },
    ],
    explanation: `Program menyimpan input nilai = ${nilai} ke dalam memori.`,
  });

  let predikat = 'D';
  let lastBranchNode = 'branchD';

  // Check 1: >= 85
  const isA = nilai >= 85;
  pushStep({
    lineNumber: { c: 5, cpp: 6, python: 3 },
    nodeId: 'cond1',
    edgeId: 'init-cond1',
    phase: 'condition',
    phaseLabel: 'Cek Cabang 1',
    conditionExpr: `nilai >= 85 (${nilai} >= 85)`,
    conditionResult: isA,
    variables: [
      { name: 'nilai', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(nilai), changed: false },
      { name: 'predikat', type: { c: 'char', cpp: 'char', python: 'str' }, value: '?', changed: false },
    ],
    explanation: isA
      ? `${nilai} >= 85 bernilai BENAR. Program memilih cabang pertama (A) dan melewati semua cabang lainnya.`
      : `${nilai} >= 85 bernilai SALAH. Program lanjut menguji cabang kedua (else if / elif).`,
    traceRow: {
      stepLabel: 'Cek 1',
      variables: { nilai: String(nilai), predikat: '?' },
      condition: `${nilai} >= 85`,
      result: isA ? 'BENAR -> A' : 'SALAH -> Lanjut',
      output: '-',
    },
  });

  if (isA) {
    predikat = 'A';
    lastBranchNode = 'branchA';
    pushStep({
      lineNumber: { c: 6, cpp: 7, python: 4 },
      nodeId: 'branchA',
      edgeId: 'cond1-true',
      phase: 'body',
      phaseLabel: 'Cabang A',
      variables: [
        { name: 'nilai', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(nilai), changed: false },
        { name: 'predikat', type: { c: 'char', cpp: 'char', python: 'str' }, value: "'A'", changed: true },
      ],
      explanation: "Variabel predikat diisi 'A'. Cabang >= 75, >= 60, dan else tidak pernah dicek.",
    });
  } else {
    // Check 2: >= 75
    const isB = nilai >= 75;
    pushStep({
      lineNumber: { c: 7, cpp: 8, python: 5 },
      nodeId: 'cond2',
      edgeId: 'cond1-false',
      phase: 'condition',
      phaseLabel: 'Cek Cabang 2',
      conditionExpr: `nilai >= 75 (${nilai} >= 75)`,
      conditionResult: isB,
      variables: [
        { name: 'nilai', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(nilai), changed: false },
        { name: 'predikat', type: { c: 'char', cpp: 'char', python: 'str' }, value: '?', changed: false },
      ],
      explanation: isB
        ? `${nilai} >= 75 bernilai BENAR. Program memilih cabang kedua (B) dan melewati sisanya.`
        : `${nilai} >= 75 bernilai SALAH. Program lanjut memeriksa cabang ketiga.`,
      traceRow: {
        stepLabel: 'Cek 2',
        variables: { nilai: String(nilai), predikat: '?' },
        condition: `${nilai} >= 75`,
        result: isB ? 'BENAR -> B' : 'SALAH -> Lanjut',
        output: '-',
      },
    });

    if (isB) {
      predikat = 'B';
      lastBranchNode = 'branchB';
      pushStep({
        lineNumber: { c: 8, cpp: 9, python: 6 },
        nodeId: 'branchB',
        edgeId: 'cond2-true',
        phase: 'body',
        phaseLabel: 'Cabang B',
        variables: [
          { name: 'nilai', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(nilai), changed: false },
          { name: 'predikat', type: { c: 'char', cpp: 'char', python: 'str' }, value: "'B'", changed: true },
        ],
        explanation: "Variabel predikat diisi 'B'. Cabang >= 60 dan else langsung dilewati.",
      });
    } else {
      // Check 3: >= 60
      const isC = nilai >= 60;
      pushStep({
        lineNumber: { c: 9, cpp: 10, python: 7 },
        nodeId: 'cond3',
        edgeId: 'cond2-false',
        phase: 'condition',
        phaseLabel: 'Cek Cabang 3',
        conditionExpr: `nilai >= 60 (${nilai} >= 60)`,
        conditionResult: isC,
        variables: [
          { name: 'nilai', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(nilai), changed: false },
          { name: 'predikat', type: { c: 'char', cpp: 'char', python: 'str' }, value: '?', changed: false },
        ],
        explanation: isC
          ? `${nilai} >= 60 bernilai BENAR. Program memilih cabang ketiga (C).`
          : `${nilai} >= 60 bernilai SALAH. Semua syarat gagal, program masuk ke blok else.`,
        traceRow: {
          stepLabel: 'Cek 3',
          variables: { nilai: String(nilai), predikat: '?' },
          condition: `${nilai} >= 60`,
          result: isC ? 'BENAR -> C' : 'SALAH -> Else',
          output: '-',
        },
      });

      if (isC) {
        predikat = 'C';
        lastBranchNode = 'branchC';
        pushStep({
          lineNumber: { c: 10, cpp: 11, python: 8 },
          nodeId: 'branchC',
          edgeId: 'cond3-true',
          phase: 'body',
          phaseLabel: 'Cabang C',
          variables: [
            { name: 'nilai', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(nilai), changed: false },
            { name: 'predikat', type: { c: 'char', cpp: 'char', python: 'str' }, value: "'C'", changed: true },
          ],
          explanation: "Variabel predikat diisi 'C'. Blok else dilewati.",
        });
      } else {
        predikat = 'D';
        lastBranchNode = 'branchD';
        pushStep({
          lineNumber: { c: 12, cpp: 13, python: 10 },
          nodeId: 'branchD',
          edgeId: 'cond3-false',
          phase: 'body',
          phaseLabel: 'Cabang Else (D)',
          variables: [
            { name: 'nilai', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(nilai), changed: false },
            { name: 'predikat', type: { c: 'char', cpp: 'char', python: 'str' }, value: "'D'", changed: true },
          ],
          explanation: "Semua syarat di atas Salah, maka blok else dieksekusi dan predikat diisi 'D'.",
        });
      }
    }
  }

  output.push(`Nilai ${nilai} -> Predikat: ${predikat}`);
  pushStep({
    lineNumber: { c: 14, cpp: 15, python: 11 },
    nodeId: 'end',
    edgeId: `${lastBranchNode}-end`,
    phase: 'end',
    phaseLabel: 'Output & Selesai',
    variables: [
      { name: 'nilai', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(nilai), changed: false },
      { name: 'predikat', type: { c: 'char', cpp: 'char', python: 'str' }, value: `'${predikat}'`, changed: false },
    ],
    explanation: `Alur kembali menyatu setelah struktur if-else dan mencetak hasil akhir: Predikat ${predikat}.`,
    traceRow: {
      stepLabel: 'Akhir',
      variables: { nilai: String(nilai), predikat: `'${predikat}'` },
      condition: '-',
      result: 'Selesai',
      output: `Nilai ${nilai} -> Predikat: ${predikat}`,
    },
  });

  return steps;
}

function traceSwitchCase(params: TopicParams, activeLang: Language): ExecutionStep[] {
  const { pilihan, pakaiBreak } = params;
  const effectiveBreak = activeLang === 'python' ? true : pakaiBreak;
  const steps: ExecutionStep[] = [];
  const output: string[] = [];

  const pushStep = (step: Omit<ExecutionStep, 'stepNumber' | 'output'>) => {
    steps.push({
      ...step,
      stepNumber: steps.length + 1,
      output: [...output],
    });
  };

  const baseVars = (changed = false): VariableSnapshot[] => [
    { name: 'menu', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(pilihan), changed },
  ];

  pushStep({
    lineNumber: { c: 3, cpp: 4, python: 2 },
    nodeId: 'init',
    edgeId: 'start-init',
    phase: 'init',
    phaseLabel: 'Inisialisasi',
    variables: baseVars(true),
    explanation: `Variabel menu diberi nilai pilihan = ${pilihan}.`,
  });

  const matchedCase = pilihan >= 1 && pilihan <= 3 ? `case ${pilihan}` : 'default';
  pushStep({
    lineNumber: { c: 4, cpp: 5, python: 3 },
    nodeId: 'switch',
    edgeId: 'init-switch',
    phase: 'condition',
    phaseLabel: 'Cocokkan Nilai',
    conditionExpr: `menu == ${pilihan} -> lompat ke ${matchedCase}`,
    conditionResult: pilihan >= 1 && pilihan <= 3,
    variables: baseVars(false),
    explanation:
      pilihan >= 1 && pilihan <= 3
        ? `Nilai menu (${pilihan}) cocok dengan label case ${pilihan}. Program langsung melompat ke blok tersebut.`
        : `Nilai menu (${pilihan}) tidak cocok dengan case 1, 2, atau 3. Program melompat ke blok ${activeLang === 'python' ? 'case _' : 'default'}.`,
    traceRow: {
      stepLabel: 'Switch',
      variables: { menu: String(pilihan) },
      condition: `Cocok: ${matchedCase}`,
      result: 'Lompat ke cabang',
      output: '-',
    },
  });

  const cases = [
    {
      num: 1,
      node: 'case1',
      edgeFromSwitch: 'switch-case1',
      fallEdge: 'case1-case2',
      endEdge: 'case1-end',
      printLine: { c: 6, cpp: 7, python: 5 },
      breakLine: { c: 7, cpp: 8, python: 5 },
      text: 'Pesanan: Nasi Goreng (Rp15000)',
    },
    {
      num: 2,
      node: 'case2',
      edgeFromSwitch: 'switch-case2',
      fallEdge: 'case2-case3',
      endEdge: 'case2-end',
      printLine: { c: 9, cpp: 10, python: 7 },
      breakLine: { c: 10, cpp: 11, python: 7 },
      text: 'Pesanan: Mie Ayam (Rp12000)',
    },
    {
      num: 3,
      node: 'case3',
      edgeFromSwitch: 'switch-case3',
      fallEdge: 'case3-default',
      endEdge: 'case3-end',
      printLine: { c: 12, cpp: 13, python: 9 },
      breakLine: { c: 13, cpp: 14, python: 9 },
      text: 'Pesanan: Es Teh (Rp5000)',
    },
  ];

  let startIdx = pilihan >= 1 && pilihan <= 3 ? pilihan - 1 : 3;
  let exitedViaBreak = false;
  let lastNode = 'default';

  for (let idx = startIdx; idx < 3; idx++) {
    const cItem = cases[idx];
    const isFallThrough = idx > startIdx;
    output.push(cItem.text);
    lastNode = cItem.node;

    pushStep({
      lineNumber: cItem.printLine,
      nodeId: cItem.node,
      edgeId: isFallThrough ? cases[idx - 1].fallEdge : cItem.edgeFromSwitch,
      phase: 'output',
      phaseLabel: isFallThrough ? `Fall-Through Case ${cItem.num}` : `Eksekusi Case ${cItem.num}`,
      variables: baseVars(false),
      explanation: isFallThrough
        ? `PERHATIAN (Fall-through): Karena tidak ada break di case sebelumnya, case ${cItem.num} ikut dieksekusi dan mencetak "${cItem.text}".`
        : `Blok case ${cItem.num} dieksekusi dan mencetak "${cItem.text}".`,
      traceRow: {
        stepLabel: `case ${cItem.num}`,
        variables: { menu: String(pilihan) },
        condition: isFallThrough ? 'Fall-through!' : 'Cocok',
        result: effectiveBreak ? 'Cetak & break' : 'Cetak & lanjut bawah',
        output: cItem.text,
      },
    });

    if (effectiveBreak) {
      if (activeLang !== 'python') {
        pushStep({
          lineNumber: cItem.breakLine,
          nodeId: cItem.node,
          edgeId: cItem.endEdge,
          phase: 'jump',
          phaseLabel: 'Break (Keluar)',
          variables: baseVars(false),
          explanation: `Perintah break; menghentikan switch sehingga case di bawahnya tidak ikut dijalankan.`,
        });
      }
      exitedViaBreak = true;
      break;
    }
  }

  if (!exitedViaBreak) {
    const isFallThroughDefault = startIdx < 3;
    const defText = 'Menu tidak tersedia';
    output.push(defText);
    lastNode = 'default';

    pushStep({
      lineNumber: { c: 15, cpp: 16, python: 11 },
      nodeId: 'default',
      edgeId: isFallThroughDefault ? 'case3-default' : 'switch-default',
      phase: 'output',
      phaseLabel: isFallThroughDefault ? 'Fall-Through Default' : 'Blok Default',
      variables: baseVars(false),
      explanation: isFallThroughDefault
        ? 'Fall-through berlanjut hingga blok default! Pesan "Menu tidak tersedia" ikut tercetak meski menu awalnya valid.'
        : 'Menjalankan blok default / case _ karena tidak ada case yang sesuai.',
      traceRow: {
        stepLabel: activeLang === 'python' ? 'case _' : 'default',
        variables: { menu: String(pilihan) },
        condition: isFallThroughDefault ? 'Fall-through!' : 'Cadangan',
        result: 'Cetak pesan default',
        output: defText,
      },
    });
  }

  output.push('Transaksi selesai.');
  pushStep({
    lineNumber: { c: 17, cpp: 18, python: 12 },
    nodeId: 'end',
    edgeId: `${lastNode}-end`,
    phase: 'end',
    phaseLabel: 'Selesai',
    variables: baseVars(false),
    explanation:
      activeLang === 'python' && !pakaiBreak
        ? 'Program selesai. Catatan: Python match-case otomatis berhenti setelah 1 case cocok sehingga tidak pernah mengalami fall-through seperti C/C++.'
        : 'Program keluar dari blok switch dan mengeksekusi baris penutup.',
  });

  return steps;
}

function traceFor(params: TopicParams): ExecutionStep[] {
  const { awal, batas, langkah } = params;
  const safeLangkah = Math.max(1, langkah);
  const steps: ExecutionStep[] = [];
  const output: string[] = [];
  let total = 0;

  const pushStep = (step: Omit<ExecutionStep, 'stepNumber' | 'output'>) => {
    steps.push({
      ...step,
      stepNumber: steps.length + 1,
      output: [...output],
    });
  };

  pushStep({
    lineNumber: { c: 3, cpp: 4, python: 2 },
    nodeId: 'init',
    edgeId: 'start-init',
    phase: 'init',
    phaseLabel: 'Inisialisasi Total',
    variables: [
      { name: 'total', type: { c: 'int', cpp: 'int', python: 'int' }, value: '0', changed: true },
    ],
    explanation: 'Variabel akumulator total diinisialisasi ke 0 sebelum perulangan dimulai.',
  });

  let i = awal;
  pushStep({
    lineNumber: { c: 4, cpp: 5, python: 3 },
    nodeId: 'init_i',
    edgeId: 'init-init_i',
    phase: 'init',
    phaseLabel: 'Inisialisasi Pencacah',
    variables: [
      { name: 'total', type: { c: 'int', cpp: 'int', python: 'int' }, value: '0', changed: false },
      { name: 'i', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(i), changed: true },
    ],
    explanation: `Inisialisasi loop hanya dijalankan 1 kali: pencacah i dimulai dari ${awal}.`,
  });

  let iter = 0;
  const MAX_ITERS = 15;

  while (iter < MAX_ITERS) {
    const cond = i <= batas;
    pushStep({
      lineNumber: { c: 4, cpp: 5, python: 3 },
      nodeId: 'cond',
      edgeId: iter === 0 ? 'init_i-cond' : 'update-cond',
      phase: 'condition',
      phaseLabel: 'Cek Kondisi Loop',
      conditionExpr: `i <= ${batas} (${i} <= ${batas})`,
      conditionResult: cond,
      iteration: iter + 1,
      variables: [
        { name: 'total', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(total), changed: false },
        { name: 'i', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(i), changed: false },
      ],
      explanation: cond
        ? `Cek kondisi: ${i} <= ${batas} bernilai BENAR. Masuk ke iterasi ke-${iter + 1}.`
        : `Cek kondisi: ${i} <= ${batas} bernilai SALAH. Perulangan for berhenti!`,
      traceRow: !cond
        ? {
            stepLabel: 'Berhenti',
            variables: { i: String(i), total: String(total) },
            condition: `${i} <= ${batas}`,
            result: 'SALAH (Keluar)',
            output: '-',
          }
        : undefined,
    });

    if (!cond) break;

    iter += 1;
    const prevTotal = total;
    total = total + i;

    pushStep({
      lineNumber: { c: 5, cpp: 6, python: 4 },
      nodeId: 'body',
      edgeId: 'cond-true',
      phase: 'body',
      phaseLabel: `Badan Loop #${iter}`,
      iteration: iter,
      variables: [
        { name: 'total', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(total), changed: true },
        { name: 'i', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(i), changed: false },
      ],
      explanation: `Menambahkan i (${i}) ke total (${prevTotal}): total baru = ${prevTotal} + ${i} = ${total}.`,
    });

    const outLine = `i=${i}, total=${total}`;
    output.push(outLine);
    pushStep({
      lineNumber: { c: 6, cpp: 7, python: 5 },
      nodeId: 'body',
      phase: 'output',
      phaseLabel: `Output Iterasi #${iter}`,
      iteration: iter,
      variables: [
        { name: 'total', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(total), changed: false },
        { name: 'i', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(i), changed: false },
      ],
      explanation: `Mencetak keadaan iterasi ke-${iter}: "${outLine}".`,
      traceRow: {
        stepLabel: `Iterasi ${iter}`,
        variables: { i: String(i), total: String(total) },
        condition: `${i} <= ${batas} (Benar)`,
        result: `total = ${total}`,
        output: outLine,
      },
    });

    const prevI = i;
    i = i + safeLangkah;
    pushStep({
      lineNumber: { c: 4, cpp: 5, python: 3 },
      nodeId: 'update',
      edgeId: 'body-update',
      phase: 'update',
      phaseLabel: 'Update Pencacah',
      iteration: iter,
      variables: [
        { name: 'total', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(total), changed: false },
        { name: 'i', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(i), changed: true },
      ],
      explanation: `Bagian update menaikkan nilai pencacah: i = ${prevI} + ${safeLangkah} = ${i}, lalu kembali mengecek kondisi.`,
    });
  }

  const finalLine = `Hasil akhir: ${total}`;
  output.push(finalLine);
  pushStep({
    lineNumber: { c: 8, cpp: 9, python: 6 },
    nodeId: 'end',
    edgeId: 'cond-false',
    phase: 'end',
    phaseLabel: 'Selesai',
    variables: [
      { name: 'total', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(total), changed: false },
      { name: 'i', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(i), changed: false },
    ],
    explanation: `Perulangan selesai setelah ${iter} iterasi. Program mencetak "${finalLine}".`,
  });

  return steps;
}

function traceWhile(params: TopicParams): ExecutionStep[] {
  const { isiAwal, kapasitas, debit } = params;
  const safeDebit = Math.max(5, debit);
  const steps: ExecutionStep[] = [];
  const output: string[] = [];
  let air = isiAwal;
  let putaran = 0;

  const pushStep = (step: Omit<ExecutionStep, 'stepNumber' | 'output'>) => {
    steps.push({
      ...step,
      stepNumber: steps.length + 1,
      output: [...output],
    });
  };

  pushStep({
    lineNumber: { c: 3, cpp: 4, python: 2 },
    nodeId: 'init',
    edgeId: 'start-init',
    phase: 'init',
    phaseLabel: 'Inisialisasi',
    variables: [
      { name: 'air', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(air), changed: true },
      { name: 'putaran', type: { c: 'int', cpp: 'int', python: 'int' }, value: '0', changed: true },
    ],
    explanation: `Volume air awal = ${air} L dan penghitung putaran = 0. Target kapasitas tangki: ${kapasitas} L.`,
  });

  const MAX_ITERS = 12;
  let guard = 0;

  while (guard < MAX_ITERS) {
    const cond = air < kapasitas;
    pushStep({
      lineNumber: { c: 5, cpp: 6, python: 4 },
      nodeId: 'cond',
      edgeId: guard === 0 ? 'init-cond' : 'body-cond',
      phase: 'condition',
      phaseLabel: 'Cek Kondisi (Pre-Test)',
      conditionExpr: `air < ${kapasitas} (${air} < ${kapasitas})`,
      conditionResult: cond,
      iteration: putaran + 1,
      variables: [
        { name: 'air', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(air), changed: false },
        { name: 'putaran', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(putaran), changed: false },
      ],
      explanation: cond
        ? `Cek di awal (pre-test): ${air} < ${kapasitas} bernilai BENAR. Keran terbuka dan masuk ke badan while.`
        : guard === 0
        ? `Cek di awal: ${air} < ${kapasitas} langsung bernilai SALAH! Badan while dilewati (0 iterasi).`
        : `Cek di awal: ${air} < ${kapasitas} kini bernilai SALAH. Tangki sudah mencapai target, loop berhenti.`,
      traceRow: !cond
        ? {
            stepLabel: 'Berhenti',
            variables: { air: String(air), putaran: String(putaran) },
            condition: `${air} < ${kapasitas}`,
            result: 'SALAH (Keluar)',
            output: '-',
          }
        : undefined,
    });

    if (!cond) break;

    guard += 1;
    const prevAir = air;
    air = air + safeDebit;
    pushStep({
      lineNumber: { c: 6, cpp: 7, python: 5 },
      nodeId: 'body',
      edgeId: 'cond-true',
      phase: 'body',
      phaseLabel: 'Tambah Air',
      iteration: putaran + 1,
      variables: [
        { name: 'air', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(air), changed: true },
        { name: 'putaran', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(putaran), changed: false },
      ],
      explanation: `Air bertambah ${safeDebit} L: ${prevAir} + ${safeDebit} = ${air} L. Baris ini penting mencegah infinite loop.`,
    });

    putaran += 1;
    const outLine = `Putaran ${putaran}: air = ${air} L`;
    output.push(outLine);
    pushStep({
      lineNumber: { c: 8, cpp: 9, python: 7 },
      nodeId: 'body',
      phase: 'output',
      phaseLabel: `Output Putaran #${putaran}`,
      iteration: putaran,
      variables: [
        { name: 'air', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(air), changed: false },
        { name: 'putaran', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(putaran), changed: true },
      ],
      explanation: `Putaran naik menjadi ${putaran} dan mencetak status air. Selanjutnya alur kembali ke atas untuk menguji kondisi while.`,
      traceRow: {
        stepLabel: `Putaran ${putaran}`,
        variables: { air: String(air), putaran: String(putaran) },
        condition: `${prevAir} < ${kapasitas} (Benar)`,
        result: `air = ${air} L`,
        output: outLine,
      },
    });
  }

  const endLine = `Selesai! Total air: ${air} L`;
  output.push(endLine);
  pushStep({
    lineNumber: { c: 10, cpp: 11, python: 8 },
    nodeId: 'end',
    edgeId: 'cond-false',
    phase: 'end',
    phaseLabel: 'Selesai',
    variables: [
      { name: 'air', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(air), changed: false },
      { name: 'putaran', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(putaran), changed: false },
    ],
    explanation: `Program selesai dengan total ${putaran} putaran dan volume akhir ${air} L.`,
  });

  return steps;
}

function traceDoWhile(params: TopicParams): ExecutionStep[] {
  const { energiAwal, targetEnergi, tambahEnergi } = params;
  const safeTambah = Math.max(5, tambahEnergi);
  const steps: ExecutionStep[] = [];
  const output: string[] = [];
  let energi = energiAwal;
  let sesi = 0;

  const pushStep = (step: Omit<ExecutionStep, 'stepNumber' | 'output'>) => {
    steps.push({
      ...step,
      stepNumber: steps.length + 1,
      output: [...output],
    });
  };

  pushStep({
    lineNumber: { c: 3, cpp: 4, python: 2 },
    nodeId: 'init',
    edgeId: 'start-init',
    phase: 'init',
    phaseLabel: 'Inisialisasi',
    variables: [
      { name: 'energi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(energi), changed: true },
      { name: 'sesi', type: { c: 'int', cpp: 'int', python: 'int' }, value: '0', changed: true },
    ],
    explanation: `Energi awal = ${energi}% dengan target minimal ${targetEnergi}%. Perhatikan: do-while langsung masuk ke badan loop tanpa mengecek syarat di awal!`,
  });

  const MAX_ITERS = 12;
  let guard = 0;

  while (guard < MAX_ITERS) {
    guard += 1;
    const prevEnergi = energi;
    energi = energi + safeTambah;
    sesi += 1;

    pushStep({
      lineNumber: { c: 6, cpp: 7, python: 5 },
      nodeId: 'body',
      edgeId: guard === 1 ? 'init-body' : 'cond-true',
      phase: 'body',
      phaseLabel: `Eksekusi Sesi #${sesi}`,
      iteration: sesi,
      variables: [
        { name: 'energi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(energi), changed: true },
        { name: 'sesi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(sesi), changed: true },
      ],
      explanation:
        guard === 1 && prevEnergi >= targetEnergi
          ? `Meski energi awal (${prevEnergi}%) sudah >= target (${targetEnergi}%), do-while TETAP menjalankan sesi 1 terlebih dahulu -> energi menjadi ${energi}%.`
          : `Menjalankan badan do-while sesi ke-${sesi}: energi bertambah dari ${prevEnergi}% menjadi ${energi}%.`,
    });

    const outLine = `Sesi ${sesi}: energi = ${energi}%`;
    output.push(outLine);
    pushStep({
      lineNumber: { c: 8, cpp: 9, python: 7 },
      nodeId: 'body',
      phase: 'output',
      phaseLabel: `Output Sesi #${sesi}`,
      iteration: sesi,
      variables: [
        { name: 'energi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(energi), changed: false },
        { name: 'sesi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(sesi), changed: false },
      ],
      explanation: `Mencetak "${outLine}", lalu turun ke pemeriksaan kondisi di bagian akhir (post-test).`,
    });

    const cond = energi < targetEnergi;
    pushStep({
      lineNumber: { c: 9, cpp: 10, python: 8 },
      nodeId: 'cond',
      edgeId: 'body-cond',
      phase: 'condition',
      phaseLabel: 'Cek Kondisi (Post-Test)',
      conditionExpr: `energi < ${targetEnergi} (${energi} < ${targetEnergi})`,
      conditionResult: cond,
      iteration: sesi,
      variables: cloneVars([
        { name: 'energi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(energi), changed: false },
        { name: 'sesi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(sesi), changed: false },
      ]),
      explanation: cond
        ? `Cek di akhir: ${energi} < ${targetEnergi} masih BENAR. Kembali ke atas untuk menjalankan sesi berikutnya.`
        : `Cek di akhir: ${energi} < ${targetEnergi} bernilai SALAH. Perulangan do-while selesai!`,
      traceRow: {
        stepLabel: `Sesi ${sesi}`,
        variables: { energi: String(energi), sesi: String(sesi) },
        condition: `${energi} < ${targetEnergi}`,
        result: cond ? 'BENAR (Ulangi)' : 'SALAH (Keluar)',
        output: outLine,
      },
    });

    if (!cond) break;
  }

  const endLine = `Siap! Energi akhir: ${energi}% (${sesi} sesi)`;
  output.push(endLine);
  pushStep({
    lineNumber: { c: 10, cpp: 11, python: 10 },
    nodeId: 'end',
    edgeId: 'cond-false',
    phase: 'end',
    phaseLabel: 'Selesai',
    variables: [
      { name: 'energi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(energi), changed: false },
      { name: 'sesi', type: { c: 'int', cpp: 'int', python: 'int' }, value: String(sesi), changed: false },
    ],
    explanation: `Program selesai dengan total ${sesi} sesi (terjamin minimal 1 sesi) dan energi akhir ${energi}%.`,
  });

  return steps;
}
