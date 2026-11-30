import { LkpdTopicData, TopicId } from '../types/lab';

export const LKPD_DATA: Record<TopicId, LkpdTopicData> = {
  if: {
    topicId: 'if',
    code: 'LKPD-01',
    title: 'Percabangan Tunggal (if)',
    duration: '25 Menit',
    learningObjectives: [
      'Menjelaskan alur eksekusi struktur percabangan tunggal if saat kondisi bernilai Benar maupun Salah.',
      'Menelusuri perubahan nilai variabel dan output pada kasus batas (operator >= vs >).',
      'Menuliskan kode percabangan if dengan benar pada bahasa C, C++, dan Python serta lulus pengujian unit otomatis.',
    ],
    experiments: [
      {
        id: 'if-exp-1',
        title: 'Eksperimen 1: Kondisi Memenuhi Batas Minimal',
        instruction:
          'Klik tombol uji di simulator untuk mengatur belanja = 100000 dan batasDiskon = 100000. Jalankan langkah demi langkah, lalu amati nilai akhir variabel bayar.',
        simParams: { totalBelanja: 100000, batasDiskon: 100000 },
        question: 'Berapa nilai akhir variabel bayar yang dicetak oleh program (tulis angka saja)?',
        inputType: 'number',
        expectedAnswer: '85000',
        hint: 'Karena syarat memakai >= (lebih besar atau sama dengan), 100000 >= 100000 bernilai Benar sehingga potongan 15000 diberikan.',
      },
      {
        id: 'if-exp-2',
        title: 'Eksperimen 2: Kondisi Tidak Terpenuhi',
        instruction:
          'Atur belanja = 70000 dan batasDiskon = 100000 di simulator. Amati jalur panah pada diagram alir saat pengecekan kondisi.',
        simParams: { totalBelanja: 70000, batasDiskon: 100000 },
        question: 'Apakah baris perintah di dalam blok if (potongan = 15000) ikut dieksekusi?',
        inputType: 'select',
        options: ['Ya, tetap dieksekusi', 'Tidak, dilewati langsung ke baris perhitungan bayar'],
        expectedAnswer: 'Tidak, dilewati langsung ke baris perhitungan bayar',
        hint: 'Saat 70000 >= 100000 bernilai Salah, panah TIDAK melompati seluruh badan if dan langsung menghitung bayar = 70000 - 0.',
      },
    ],
    traceTable: {
      instruction:
        'Lacak eksekusi potongan program berikut secara manual, lalu isi kolom yang masih kosong pada tabel trace di bawah ini.',
      codeSnippet: {
        c: `int suhu = 38;\nint kipas = 0;\nif (suhu >= 35) {\n    kipas = 1;\n}\nprintf("%d", kipas);`,
        cpp: `int suhu = 38;\nint kipas = 0;\nif (suhu >= 35) {\n    kipas = 1;\n}\ncout << kipas;`,
        python: `suhu = 38\nkipas = 0\nif suhu >= 35:\n    kipas = 1\nprint(kipas)`,
      },
      columns: ['Langkah', 'suhu', 'kipas', 'Hasil Kondisi (suhu >= 35)'],
      rows: [
        {
          id: 'r1',
          label: '1. Inisialisasi',
          givenCells: { Langkah: '1. Inisialisasi', suhu: '38', 'Hasil Kondisi (suhu >= 35)': '-' },
          expectedCells: { kipas: '0' },
        },
        {
          id: 'r2',
          label: '2. Cek if',
          givenCells: { Langkah: '2. Cek if', suhu: '38', kipas: '0' },
          expectedCells: { 'Hasil Kondisi (suhu >= 35)': 'Benar' },
        },
        {
          id: 'r3',
          label: '3. Akhir Program',
          givenCells: { Langkah: '3. Akhir Program', suhu: '38', 'Hasil Kondisi (suhu >= 35)': 'Selesai' },
          expectedCells: { kipas: '1' },
        },
      ],
    },
    codingChallenge: {
      id: 'if-code-1',
      title: 'Tantangan Praktik: Program Gratis Ongkos Kirim',
      problemStatement:
        'Buatlah logika percabangan if untuk menentukan biaya ongkir. Biaya awal ongkir adalah 20000. Jika nilai variabel belanja lebih besar atau sama dengan 100000, ubah nilai ongkir menjadi 0.',
      requirements: [
        'Pertahankan nama variabel belanja dan ongkir.',
        'Gunakan percabangan tunggal if (belanja >= 100000).',
        'Jangan mengubah baris deklarasi awal belanja karena sistem penguji otomatis akan menyuntikkan berbagai nilai uji.',
      ],
      starterCode: {
        c: `int belanja = 120000;\nint ongkir = 20000;\n// Tulis percabangan if di bawah ini\n\nprintf("Ongkir: %d\\n", ongkir);`,
        cpp: `int belanja = 120000;\nint ongkir = 20000;\n// Tulis percabangan if di bawah ini\n\ncout << "Ongkir: " << ongkir << endl;`,
        python: `belanja = 120000\nongkir = 20000\n# Tulis percabangan if di bawah ini\n\nprint(f"Ongkir: {ongkir}")`,
      },
      solutionHint: {
        c: `int belanja = 120000;\nint ongkir = 20000;\nif (belanja >= 100000) {\n    ongkir = 0;\n}\nprintf("Ongkir: %d\\n", ongkir);`,
        cpp: `int belanja = 120000;\nint ongkir = 20000;\nif (belanja >= 100000) {\n    ongkir = 0;\n}\ncout << "Ongkir: " << ongkir << endl;`,
        python: `belanja = 120000\nongkir = 20000\nif belanja >= 100000:\n    ongkir = 0\nprint(f"Ongkir: {ongkir}")`,
      },
      unitTests: [
        {
          id: 'if-ut-1',
          name: 'Uji 1: Belanja di atas syarat',
          description: 'Belanja Rp150.000 harus memperoleh gratis ongkir (0).',
          inputOverrides: { belanja: 150000 },
          expectedVariables: { ongkir: 0 },
        },
        {
          id: 'if-ut-2',
          name: 'Uji 2: Kasus batas tepat Rp100.000',
          description: 'Belanja tepat Rp100.000 harus tetap mendapat gratis ongkir (menguji operator >=).',
          inputOverrides: { belanja: 100000 },
          expectedVariables: { ongkir: 0 },
        },
        {
          id: 'if-ut-3',
          name: 'Uji 3: Belanja di bawah syarat',
          description: 'Belanja Rp75.000 tidak memenuhi syarat sehingga ongkir tetap 20000.',
          inputOverrides: { belanja: 75000 },
          expectedVariables: { ongkir: 20000 },
        },
      ],
    },
    quiz: [
      {
        id: 'if-q1',
        type: 'mcq',
        prompt: 'Perhatikan potongan kode berikut. Output apa yang akan muncul di layar?',
        codeSnippet: {
          c: `int x = 10;\nif (x > 10) {\n    printf("A");\n}\nprintf("B");`,
          cpp: `int x = 10;\nif (x > 10) {\n    cout << "A";\n}\ncout << "B";`,
          python: `x = 10\nif x > 10:\n    print("A", end="")\nprint("B")`,
        },
        options: ['AB', 'A', 'B', 'Tidak mencetak apa pun'],
        correctAnswer: 'B',
        explanation:
          'Kondisi x > 10 untuk x = 10 bernilai Salah (10 tidak lebih besar dari 10), sehingga "A" dilewati. Baris cetak "B" berada di luar blok if sehingga tetap dieksekusi.',
      },
      {
        id: 'if-q2',
        type: 'mcq',
        prompt: 'Di Python, elemen apa yang menentukan baris mana saja yang termasuk ke dalam blok if?',
        options: [
          'Kurung kurawal { dan }',
          'Titik koma (;) di akhir baris',
          'Tanda titik dua (:) dan indentasi spasi yang konsisten',
          'Kata kunci begin dan end',
        ],
        correctAnswer: 'Tanda titik dua (:) dan indentasi spasi yang konsisten',
        explanation:
          'Berbeda dengan C/C++ yang memakai kurung kurawal {}, Python memakai titik dua (:) di akhir header if dan indentasi (umumnya 4 spasi) untuk menandai isi blok.',
      },
      {
        id: 'if-q3',
        type: 'fill',
        prompt:
          'Lengkapi operator perbandingan yang tepat agar kondisi bernilai Benar ketika nilai variabel "umur" TEPAT SAMA DENGAN 17 (tulis simbol operatornya saja):',
        codeSnippet: {
          c: `if (umur ___ 17) { printf("Punya KTP"); }`,
          cpp: `if (umur ___ 17) { cout << "Punya KTP"; }`,
          python: `if umur ___ 17:\n    print("Punya KTP")`,
        },
        correctAnswer: '==',
        acceptableAnswers: ['=='],
        explanation:
          'Operator perbandingan kesamaan di C, C++, dan Python adalah == (sama dengan ganda), bukan = tunggal yang berfungsi mengisi nilai variabel.',
      },
    ],
    reflectionPrompts: [
      {
        id: 'if-ref-1',
        question: 'Jelaskan dengan bahasamu sendiri perbedaan antara kondisi yang bernilai Benar dan Salah pada struktur if.',
        placeholder: 'Tuliskan pemahamanmu tentang alur eksekusi if...',
      },
      {
        id: 'if-ref-2',
        question: 'Apa perbedaan utama penulisan blok if di C/C++ dibandingkan dengan Python?',
        placeholder: 'Sebutkan perbedaan tanda baca atau aturan blok kode...',
      },
    ],
  },

  'if-else': {
    topicId: 'if-else',
    code: 'LKPD-02',
    title: 'Percabangan Ganda & Bertingkat (if-else)',
    duration: '30 Menit',
    learningObjectives: [
      'Membedakan cara kerja percabangan if-else if-else (C/C++) dan if-elif-else (Python).',
      'Menganalisis alasan mengapa urutan syarat sangat menentukan ketepatan hasil pada percabangan bertingkat.',
      'Menerapkan percabangan bertingkat untuk mengklasifikasikan data numerik ke dalam beberapa kategori.',
    ],
    experiments: [
      {
        id: 'ie-exp-1',
        title: 'Eksperimen 1: Menelusuri Cabang Kedua (Nilai 82)',
        instruction:
          'Buka simulator dengan nilai = 82. Perhatikan berapa kali kondisi dicek dari atas ke bawah sebelum variabel predikat terisi.',
        simParams: { nilai: 82 },
        question: 'Berapa kali pengecekan kondisi if/else if dilakukan hingga predikat B ditemukan?',
        inputType: 'number',
        expectedAnswer: '2',
        hint: 'Cek 1 (82 >= 85) -> Salah. Cek 2 (82 >= 75) -> Benar! Cabang >= 60 tidak pernah dicek.',
      },
      {
        id: 'ie-exp-2',
        title: 'Eksperimen 2: Jalur Cadangan (else)',
        instruction:
          'Ubah nilai menjadi 45 di simulator dan jalankan sampai selesai. Amati apakah blok else memiliki syarat kondisi sendiri.',
        simParams: { nilai: 45 },
        question: 'Predikat huruf apa yang tercetak ketika nilai = 45?',
        inputType: 'select',
        options: ['A', 'B', 'C', 'D'],
        expectedAnswer: 'D',
        hint: 'Karena 45 gagal pada >= 85, >= 75, dan >= 60, program otomatis masuk ke blok else (predikat D).',
      },
    ],
    traceTable: {
      instruction:
        'Tentukan hasil evaluasi setiap cabang untuk nilai = 70 pada kode penentuan predikat (A: >=85, B: >=75, C: >=60, D: else).',
      codeSnippet: {
        c: `int nilai = 70;\nif (nilai >= 85) predikat = 'A';\nelse if (nilai >= 75) predikat = 'B';\nelse if (nilai >= 60) predikat = 'C';\nelse predikat = 'D';`,
        cpp: `int nilai = 70;\nif (nilai >= 85) predikat = 'A';\nelse if (nilai >= 75) predikat = 'B';\nelse if (nilai >= 60) predikat = 'C';\nelse predikat = 'D';`,
        python: `nilai = 70\nif nilai >= 85:\n    predikat = "A"\nelif nilai >= 75:\n    predikat = "B"\nelif nilai >= 60:\n    predikat = "C"\nelse:\n    predikat = "D"`,
      },
      columns: ['Cabang', 'Syarat', 'Status (Benar/Salah)', 'predikat'],
      rows: [
        {
          id: 'r1',
          label: 'Cabang 1',
          givenCells: { Cabang: 'if', Syarat: '70 >= 85', predikat: '?' },
          expectedCells: { 'Status (Benar/Salah)': 'Salah' },
        },
        {
          id: 'r2',
          label: 'Cabang 2',
          givenCells: { Cabang: 'else if / elif', Syarat: '70 >= 75', predikat: '?' },
          expectedCells: { 'Status (Benar/Salah)': 'Salah' },
        },
        {
          id: 'r3',
          label: 'Cabang 3',
          givenCells: { Cabang: 'else if / elif', Syarat: '70 >= 60' },
          expectedCells: { 'Status (Benar/Salah)': 'Benar', predikat: 'C' },
        },
      ],
    },
    codingChallenge: {
      id: 'ie-code-1',
      title: 'Tantangan Praktik: Klasifikasi Kategori Suhu Ruangan',
      problemStatement:
        'Lengkapi program agar mengisi variabel status berdasarkan nilai suhu: jika suhu >= 35 isi "Panas", jika suhu >= 25 isi "Hangat", dan selain itu isi "Sejuk".',
      requirements: [
        'Gunakan struktur if - else if - else (C/C++) atau if - elif - else (Python).',
        'Simpan kategori hasil pada variabel status ("Panas", "Hangat", atau "Sejuk").',
        'Pastikan urutan syarat dimulai dari batas tertinggi (>= 35 lalu >= 25).',
      ],
      starterCode: {
        c: `int suhu = 30;\nconst char* status = "";\n// Tulis percabangan if - else if - else di bawah ini\n\nprintf("Status: %s\\n", status);`,
        cpp: `int suhu = 30;\nstring status = "";\n// Tulis percabangan if - else if - else di bawah ini\n\ncout << "Status: " << status << endl;`,
        python: `suhu = 30\nstatus = ""\n# Tulis percabangan if - elif - else di bawah ini\n\nprint(f"Status: {status}")`,
      },
      solutionHint: {
        c: `int suhu = 30;\nconst char* status = "";\nif (suhu >= 35) {\n    status = "Panas";\n} else if (suhu >= 25) {\n    status = "Hangat";\n} else {\n    status = "Sejuk";\n}\nprintf("Status: %s\\n", status);`,
        cpp: `int suhu = 30;\nstring status = "";\nif (suhu >= 35) {\n    status = "Panas";\n} else if (suhu >= 25) {\n    status = "Hangat";\n} else {\n    status = "Sejuk";\n}\ncout << "Status: " << status << endl;`,
        python: `suhu = 30\nstatus = ""\nif suhu >= 35:\n    status = "Panas"\nelif suhu >= 25:\n    status = "Hangat"\nelse:\n    status = "Sejuk"\nprint(f"Status: {status}")`,
      },
      unitTests: [
        {
          id: 'ie-ut-1',
          name: 'Uji 1: Suhu Panas (38 C)',
          description: 'suhu = 38 harus menghasilkan status = "Panas".',
          inputOverrides: { suhu: 38 },
          expectedVariables: { status: 'Panas' },
        },
        {
          id: 'ie-ut-2',
          name: 'Uji 2: Suhu Hangat (30 C)',
          description: 'suhu = 30 harus menghasilkan status = "Hangat".',
          inputOverrides: { suhu: 30 },
          expectedVariables: { status: 'Hangat' },
        },
        {
          id: 'ie-ut-3',
          name: 'Uji 3: Batas Bawah Hangat (25 C)',
          description: 'suhu = 25 tepat pada batas >= 25 harus menghasilkan "Hangat".',
          inputOverrides: { suhu: 25 },
          expectedVariables: { status: 'Hangat' },
        },
        {
          id: 'ie-ut-4',
          name: 'Uji 4: Suhu Sejuk (18 C)',
          description: 'suhu = 18 masuk cabang else menghasilkan "Sejuk".',
          inputOverrides: { suhu: 18 },
          expectedVariables: { status: 'Sejuk' },
        },
      ],
    },
    quiz: [
      {
        id: 'ie-q1',
        type: 'mcq',
        prompt: 'Jika kita menulis kondisi secara terbalik (nilai >= 60 diletakkan paling atas), apa yang terjadi saat nilai = 95?',
        codeSnippet: {
          c: `if (nilai >= 60) predikat = 'C';\nelse if (nilai >= 85) predikat = 'A';`,
          cpp: `if (nilai >= 60) predikat = 'C';\nelse if (nilai >= 85) predikat = 'A';`,
          python: `if nilai >= 60:\n    predikat = "C"\nelif nilai >= 85:\n    predikat = "A"`,
        },
        options: [
          'Predikat tetap A karena 95 >= 85',
          'Predikat menjadi C karena cabang pertama langsung Benar dan cabang kedua dilewati',
          'Program error saat dikompilasi',
          'Kedua cabang dijalankan sehingga predikat menjadi CA',
        ],
        correctAnswer: 'Predikat menjadi C karena cabang pertama langsung Benar dan cabang kedua dilewati',
        explanation:
          'Dalam rantai if-else if/elif, pengujian berhenti pada kondisi PERTAMA yang bernilai Benar. Karena 95 >= 60 sudah Benar, cabang >= 85 tidak pernah diperiksa.',
      },
      {
        id: 'ie-q2',
        type: 'fill',
        prompt: 'Di Python, kata kunci apa yang digunakan sebagai pengganti "else if" pada C/C++?',
        correctAnswer: 'elif',
        acceptableAnswers: ['elif'],
        explanation: 'Python menggunakan kata kunci "elif" (singkatan dari else if) untuk percabangan bertingkat.',
      },
      {
        id: 'ie-q3',
        type: 'mcq',
        prompt: 'Dalam satu rangkaian if - else if - else yang berisi 4 cabang, maksimal berapa cabang yang dapat dieksekusi dalam sekali jalan?',
        options: ['Tepat 1 cabang', 'Maksimal 2 cabang', 'Semua cabang yang bernilai benar', 'Tidak bisa dipastikan'],
        correctAnswer: 'Tepat 1 cabang',
        explanation:
          'Rangkaian if-else if-else bersifat saling eksklusif (mutually exclusive): tepat satu cabang yang akan dijalankan.',
      },
    ],
    reflectionPrompts: [
      {
        id: 'ie-ref-1',
        question: 'Mengapa memisahkan beberapa perintah if secara mandiri berbeda hasilnya dengan menggabungkannya memakai else if / elif?',
        placeholder: 'Jelaskan perbedaan alur eksekusinya...',
      },
    ],
  },

  'switch-case': {
    topicId: 'switch-case',
    code: 'LKPD-03',
    title: 'Percabangan Majemuk (switch-case / match)',
    duration: '30 Menit',
    learningObjectives: [
      'Memahami mekanisme pencocokan nilai diskrit pada switch-case (C/C++) dan match-case (Python).',
      'Membuktikan secara langsung peran kata kunci break dan efek fall-through di C/C++.',
      'Mengimplementasikan pemetaan kode pilihan ke nilai teks secara akurat tanpa bug fall-through.',
    ],
    experiments: [
      {
        id: 'sw-exp-1',
        title: 'Eksperimen 1: Membuktikan Efek Fall-Through di C/C++',
        instruction:
          'Buka simulator dalam bahasa C dengan pilihan = 1 dan matikan opsi break (pakaiBreak = false). Jalankan hingga akhir dan hitung berapa baris pesan pesanan/menu yang tercetak sebelum "Transaksi selesai.".',
        simParams: { pilihan: 1, pakaiBreak: false },
        simLang: 'c',
        question: 'Berapa baris pesan menu (termasuk default) yang tercetak akibat lupa break saat pilihan = 1?',
        inputType: 'number',
        expectedAnswer: '4',
        hint: 'Tanpa break, case 1 jatuh ke case 2, lalu case 3, lalu default -> total 4 baris menu tercetak!',
      },
      {
        id: 'sw-exp-2',
        title: 'Eksperimen 2: Bandingkan dengan match-case di Python',
        instruction:
          'Dengan pilihan = 1, alihkan bahasa di simulator ke Python. Amati apakah Python mengalami fall-through meski tidak menulis kata kunci break.',
        simParams: { pilihan: 1, pakaiBreak: false },
        simLang: 'python',
        question: 'Pada Python match-case dengan menu = 1, berapa baris pesan menu yang tercetak?',
        inputType: 'number',
        expectedAnswer: '1',
        hint: 'Python match-case otomatis berhenti setelah satu case cocok, jadi hanya "Pesanan: Nasi Goreng" yang dicetak.',
      },
    ],
    traceTable: {
      instruction:
        'Amati kode C berikut yang SENGAJA tidak menuliskan break pada case 2, tetapi memiliki break pada case 3. Lacak hasil untuk kode = 2.',
      codeSnippet: {
        c: `int kode = 2;\nswitch (kode) {\n  case 1: printf("A"); break;\n  case 2: printf("B");\n  case 3: printf("C"); break;\n  default: printf("D");\n}`,
        cpp: `int kode = 2;\nswitch (kode) {\n  case 1: cout << "A"; break;\n  case 2: cout << "B";\n  case 3: cout << "C"; break;\n  default: cout << "D";\n}`,
        python: `# Catatan: Kode di bawah ini menguji perilaku C/C++ (fall-through)\n# Di C/C++ tanpa break di case 2:\n# case 2 mencetak "B", lalu jatuh ke case 3 mencetak "C", lalu break!`,
      },
      columns: ['Langkah', 'Label Case', 'Tindakan', 'Output Tercetak'],
      rows: [
        {
          id: 'r1',
          label: 'Langkah 1',
          givenCells: { Langkah: '1', 'Label Case': 'case 2', Tindakan: 'Cocok (tanpa break)' },
          expectedCells: { 'Output Tercetak': 'B' },
        },
        {
          id: 'r2',
          label: 'Langkah 2',
          givenCells: { Langkah: '2', Tindakan: 'Fall-through lalu break' },
          expectedCells: { 'Label Case': 'case 3', 'Output Tercetak': 'C' },
        },
      ],
    },
    codingChallenge: {
      id: 'sw-code-1',
      title: 'Tantangan Praktik: Konversi Kode Angka ke Nama Hari',
      problemStatement:
        'Gunakan switch-case (C/C++) atau match-case (Python) untuk mengisi variabel hari berdasarkan variabel kode: 1 = "Senin", 2 = "Selasa", 3 = "Rabu", dan nilai lainnya = "Lainnya".',
      requirements: [
        'Di C/C++, pastikan setiap case diakhiri break; agar hasil tidak tertimpa akibat fall-through.',
        'Tangani angka selain 1, 2, 3 menggunakan default (C/C++) atau case _: (Python).',
        'Simpan nama hari hasil ke dalam variabel hari.',
      ],
      starterCode: {
        c: `int kode = 2;\nconst char* hari = "";\nswitch (kode) {\n    case 1:\n        hari = "Senin";\n        break;\n    // Lengkapi case 2, case 3, dan default di bawah ini\n}\nprintf("Hari: %s\\n", hari);`,
        cpp: `int kode = 2;\nstring hari = "";\nswitch (kode) {\n    case 1:\n        hari = "Senin";\n        break;\n    // Lengkapi case 2, case 3, dan default di bawah ini\n}\ncout << "Hari: " << hari << endl;`,
        python: `kode = 2\nhari = ""\nmatch kode:\n    case 1:\n        hari = "Senin"\n    # Lengkapi case 2, case 3, dan case _ di bawah ini\nprint(f"Hari: {hari}")`,
      },
      solutionHint: {
        c: `int kode = 2;\nconst char* hari = "";\nswitch (kode) {\n    case 1:\n        hari = "Senin";\n        break;\n    case 2:\n        hari = "Selasa";\n        break;\n    case 3:\n        hari = "Rabu";\n        break;\n    default:\n        hari = "Lainnya";\n}\nprintf("Hari: %s\\n", hari);`,
        cpp: `int kode = 2;\nstring hari = "";\nswitch (kode) {\n    case 1:\n        hari = "Senin";\n        break;\n    case 2:\n        hari = "Selasa";\n        break;\n    case 3:\n        hari = "Rabu";\n        break;\n    default:\n        hari = "Lainnya";\n}\ncout << "Hari: " << hari << endl;`,
        python: `kode = 2\nhari = ""\nmatch kode:\n    case 1:\n        hari = "Senin"\n    case 2:\n        hari = "Selasa"\n    case 3:\n        hari = "Rabu"\n    case _:\n        hari = "Lainnya"\nprint(f"Hari: {hari}")`,
      },
      unitTests: [
        {
          id: 'sw-ut-1',
          name: 'Uji 1: Kode 1 -> Senin (Anti Fall-through)',
          description: 'Memastikan case 1 menghasilkan "Senin" dan tidak jatuh ke case 2.',
          inputOverrides: { kode: 1 },
          expectedVariables: { hari: 'Senin' },
        },
        {
          id: 'sw-ut-2',
          name: 'Uji 2: Kode 2 -> Selasa',
          description: 'kode = 2 harus mengisi variabel hari dengan "Selasa".',
          inputOverrides: { kode: 2 },
          expectedVariables: { hari: 'Selasa' },
        },
        {
          id: 'sw-ut-3',
          name: 'Uji 3: Kode 3 -> Rabu',
          description: 'kode = 3 harus mengisi variabel hari dengan "Rabu".',
          inputOverrides: { kode: 3 },
          expectedVariables: { hari: 'Rabu' },
        },
        {
          id: 'sw-ut-4',
          name: 'Uji 4: Kode 9 -> Lainnya (Default)',
          description: 'Kode di luar 1..3 harus masuk ke cabang default / case _.',
          inputOverrides: { kode: 9 },
          expectedVariables: { hari: 'Lainnya' },
        },
      ],
    },
    quiz: [
      {
        id: 'sw-q1',
        type: 'fill',
        prompt:
          'Kata kunci apa di C/C++ yang wajib diletakkan di akhir setiap blok case untuk mencegah eksekusi mengalir ke case berikutnya?',
        correctAnswer: 'break',
        acceptableAnswers: ['break', 'break;'],
        explanation: 'Perintah break; menghentikan struktur switch dan memindahkan eksekusi keluar dari blok switch.',
      },
      {
        id: 'sw-q2',
        type: 'mcq',
        prompt: 'Di Python 3.10+, bagaimana penulisan blok cadangan (pengganti default pada C/C++) dalam match-case?',
        options: ['default:', 'case _:', 'else:', 'otherwise:'],
        correctAnswer: 'case _:',
        explanation: 'Python menggunakan pola wildcard "case _:" untuk menangkap semua nilai yang tidak cocok dengan case sebelumnya.',
      },
      {
        id: 'sw-q3',
        type: 'mcq',
        prompt: 'Kapan struktur switch-case LEBIH TEPAT dipakai dibandingkan if-else?',
        options: [
          'Saat mengecek rentang nilai seperti nilai >= 75 && nilai <= 90',
          'Saat membandingkan satu variabel dengan banyak pilihan nilai konstanta tetap (misal kode menu 1, 2, 3, 4)',
          'Saat kondisi melibatkan dua variabel berbeda sekaligus (a > b)',
          'Saat ingin mengulang perintah berkali-kali',
        ],
        correctAnswer: 'Saat membandingkan satu variabel dengan banyak pilihan nilai konstanta tetap (misal kode menu 1, 2, 3, 4)',
        explanation:
          'switch-case dirancang khusus untuk pencocokan nilai diskrit/konstanta tunggal agar kode lebih terstruktur dan mudah dibaca.',
      },
    ],
    reflectionPrompts: [
      {
        id: 'sw-ref-1',
        question: 'Jelaskan apa yang dimaksud dengan fall-through di C/C++ dan mengapa hal tersebut tidak terjadi pada match-case di Python.',
        placeholder: 'Tuliskan kesimpulanmu dari eksperimen...',
      },
    ],
  },

  for: {
    topicId: 'for',
    code: 'LKPD-04',
    title: 'Perulangan Terhitung (for)',
    duration: '30 Menit',
    learningObjectives: [
      'Mengidentifikasi 3 komponen utama perulangan for: inisialisasi, kondisi, dan pembaruan (update).',
      'Melacak perubahan variabel pencacah (i) dan variabel akumulator (total) pada setiap iterasi.',
      'Menulis perulangan for untuk mengakumulasi deret bilangan tanpa kesalahan off-by-one.',
    ],
    experiments: [
      {
        id: 'for-exp-1',
        title: 'Eksperimen 1: Deret Bilangan Ganjil (Langkah +2)',
        instruction:
          'Jalankan simulator dengan awal = 1, batas = 7, langkah = 2. Hitung berapa total akhir (1 + 3 + 5 + 7) yang dihasilkan.',
        simParams: { awal: 1, batas: 7, langkah: 2 },
        question: 'Berapa nilai "Hasil akhir" yang dicetak program untuk deret ganjil 1 sampai 7?',
        inputType: 'number',
        expectedAnswer: '16',
        hint: 'Iterasi menghasilkan i = 1, 3, 5, 7. Jumlahnya: 1 + 3 + 5 + 7 = 16.',
      },
      {
        id: 'for-exp-2',
        title: 'Eksperimen 2: Kondisi Awal Sudah Salah',
        instruction:
          'Uji kasus awal = 6, batas = 4, langkah = 1 di simulator. Amati berapa kali badan loop dijalankan.',
        simParams: { awal: 6, batas: 4, langkah: 1 },
        question: 'Berapa kali badan perulangan dijalankan saat awal = 6 dan batas = 4?',
        inputType: 'number',
        expectedAnswer: '0',
        hint: 'Pada pengecekan pertama 6 <= 4 langsung bernilai Salah, sehingga badan loop dijalankan 0 kali dan hasil akhir tetap 0.',
      },
    ],
    traceTable: {
      instruction:
        'Lengkapi tabel trace untuk perulangan for yang menjumlahkan bilangan 1 sampai 4 (langkah +1).',
      codeSnippet: {
        c: `int total = 0;\nfor (int i = 1; i <= 4; i += 1) {\n    total = total + i;\n}`,
        cpp: `int total = 0;\nfor (int i = 1; i <= 4; i += 1) {\n    total = total + i;\n}`,
        python: `total = 0\nfor i in range(1, 5, 1):\n    total = total + i`,
      },
      columns: ['Iterasi', 'Nilai i', 'Kondisi (i <= 4)', 'total Baru'],
      rows: [
        {
          id: 'r1',
          label: 'Iterasi 1',
          givenCells: { Iterasi: '1', 'Nilai i': '1', 'Kondisi (i <= 4)': 'Benar' },
          expectedCells: { 'total Baru': '1' },
        },
        {
          id: 'r2',
          label: 'Iterasi 2',
          givenCells: { Iterasi: '2', 'Nilai i': '2', 'Kondisi (i <= 4)': 'Benar' },
          expectedCells: { 'total Baru': '3' },
        },
        {
          id: 'r3',
          label: 'Iterasi 3',
          givenCells: { Iterasi: '3', 'Kondisi (i <= 4)': 'Benar' },
          expectedCells: { 'Nilai i': '3', 'total Baru': '6' },
        },
        {
          id: 'r4',
          label: 'Iterasi 4',
          givenCells: { Iterasi: '4', 'Nilai i': '4', 'Kondisi (i <= 4)': 'Benar' },
          expectedCells: { 'total Baru': '10' },
        },
      ],
    },
    codingChallenge: {
      id: 'for-code-1',
      title: 'Tantangan Praktik: Jumlahkan Semua Bilangan Genap 2 s.d. n',
      problemStatement:
        'Tuliskan perulangan for untuk menjumlahkan semua bilangan genap mulai dari 2 hingga n (termasuk n jika genap) ke dalam variabel total.',
      requirements: [
        'Gunakan variabel input n dan akumulator total (berawal dari 0).',
        'Di C/C++ gunakan i <= n dengan i += 2; di Python gunakan range(2, n + 1, 2).',
        'Program harus menghasilkan total = 0 jika n < 2.',
      ],
      starterCode: {
        c: `int n = 6;\nint total = 0;\n// Tulis perulangan for untuk menjumlahkan bilangan genap 2..n\n\nprintf("Total genap: %d\\n", total);`,
        cpp: `int n = 6;\nint total = 0;\n// Tulis perulangan for untuk menjumlahkan bilangan genap 2..n\n\ncout << "Total genap: " << total << endl;`,
        python: `n = 6\ntotal = 0\n# Tulis perulangan for untuk menjumlahkan bilangan genap 2..n\n\nprint(f"Total genap: {total}")`,
      },
      solutionHint: {
        c: `int n = 6;\nint total = 0;\nfor (int i = 2; i <= n; i += 2) {\n    total = total + i;\n}\nprintf("Total genap: %d\\n", total);`,
        cpp: `int n = 6;\nint total = 0;\nfor (int i = 2; i <= n; i += 2) {\n    total = total + i;\n}\ncout << "Total genap: " << total << endl;`,
        python: `n = 6\ntotal = 0\nfor i in range(2, n + 1, 2):\n    total = total + i\nprint(f"Total genap: {total}")`,
      },
      unitTests: [
        {
          id: 'for-ut-1',
          name: 'Uji 1: n = 6 (2 + 4 + 6)',
          description: 'Untuk n = 6, total bilangan genap harus 12.',
          inputOverrides: { n: 6 },
          expectedVariables: { total: 12 },
        },
        {
          id: 'for-ut-2',
          name: 'Uji 2: n = 10 (2 + 4 + 6 + 8 + 10)',
          description: 'Untuk n = 10, total bilangan genap harus 30.',
          inputOverrides: { n: 10 },
          expectedVariables: { total: 30 },
        },
        {
          id: 'for-ut-3',
          name: 'Uji 3: Kasus Batas n = 1 (0 Iterasi)',
          description: 'Jika n = 1, tidak ada bilangan genap >= 2 sehingga total tetap 0.',
          inputOverrides: { n: 1 },
          expectedVariables: { total: 0 },
        },
      ],
    },
    quiz: [
      {
        id: 'for-q1',
        type: 'mcq',
        prompt: 'Di Python, angka apa saja yang dihasilkan oleh perintah for i in range(2, 8, 2): ?',
        options: ['2, 4, 6, 8', '2, 4, 6', '2, 3, 4, 5, 6, 7', '4, 6, 8'],
        correctAnswer: '2, 4, 6',
        explanation:
          'Parameter stop (8) pada range(2, 8, 2) bersifat eksklusif (tidak diikutsertakan), sehingga hanya menghasilkan 2, 4, dan 6.',
      },
      {
        id: 'for-q2',
        type: 'mcq',
        prompt: 'Pada for (int i = 1; i <= 5; i++), berapa kali bagian inisialisasi "int i = 1" dieksekusi?',
        options: ['5 kali', '6 kali', 'Hanya 1 kali di awal', '0 kali'],
        correctAnswer: 'Hanya 1 kali di awal',
        explanation:
          'Bagian inisialisasi pada loop for hanya berjalan tepat 1 kali sebelum pengecekan kondisi pertama.',
      },
      {
        id: 'for-q3',
        type: 'fill',
        prompt:
          'Agar perulangan Python range(1, ___) mencetak angka 1, 2, 3, 4, 5, angka berapa yang harus diisikan di tempat kosong?',
        correctAnswer: '6',
        acceptableAnswers: ['6'],
        explanation: 'Karena batas akhir range tidak ikut dicetak, untuk berhenti tepat di 5 kita harus menuliskan 5 + 1 = 6.',
      },
    ],
    reflectionPrompts: [
      {
        id: 'for-ref-1',
        question: 'Jelaskan urutan langkah eksekusi 1 siklus penuh pada perulangan for (inisialisasi, kondisi, badan, update).',
        placeholder: 'Tuliskan alur urutan langkah for...',
      },
    ],
  },

  while: {
    topicId: 'while',
    code: 'LKPD-05',
    title: 'Perulangan Pre-Test (while)',
    duration: '25 Menit',
    learningObjectives: [
      'Memahami karakteristik pre-test (entry-controlled) pada perulangan while.',
      'Menganalisis kondisi awal yang menyebabkan perulangan while berjalan 0 kali.',
      'Menulis perulangan while yang aman dengan pembaruan variabel kondisi agar bebas infinite loop.',
    ],
    experiments: [
      {
        id: 'wh-exp-1',
        title: 'Eksperimen 1: Mengisi Tangki dengan Debit 25 L',
        instruction:
          'Atur isiAwal = 10, kapasitas = 80, debit = 25 di simulator. Jalankan hingga selesai dan amati volume akhir tangki.',
        simParams: { isiAwal: 10, kapasitas: 80, debit: 25 },
        question: 'Berapa volume akhir air (dalam liter, angka saja) ketika loop while berhenti?',
        inputType: 'number',
        expectedAnswer: '85',
        hint: 'Putaran 1: 35 L (<80), Putaran 2: 60 L (<80), Putaran 3: 85 L (85 < 80 Salah -> berhenti di 85 L).',
      },
      {
        id: 'wh-exp-2',
        title: 'Eksperimen 2: Membuktikan 0 Iterasi pada while',
        instruction:
          'Atur isiAwal = 80, kapasitas = 80, debit = 20 di simulator. Amati jumlah putaran yang terjadi.',
        simParams: { isiAwal: 80, kapasitas: 80, debit: 20 },
        question: 'Berapa nilai akhir variabel putaran ketika isiAwal = 80 dan kapasitas = 80?',
        inputType: 'number',
        expectedAnswer: '0',
        hint: 'Karena 80 < 80 langsung bernilai Salah di awal (pre-test), badan while tidak pernah dimasuki.',
      },
    ],
    traceTable: {
      instruction:
        'Lacak perubahan nilai variabel air dan putaran saat isiAwal = 20, kapasitas = 80, dan debit = 20.',
      codeSnippet: {
        c: `int air = 20, putaran = 0;\nwhile (air < 80) {\n    air = air + 20;\n    putaran++;\n}`,
        cpp: `int air = 20, putaran = 0;\nwhile (air < 80) {\n    air = air + 20;\n    putaran++;\n}`,
        python: `air = 20\nputaran = 0\nwhile air < 80:\n    air = air + 20\n    putaran += 1`,
      },
      columns: ['Putaran', 'Cek (air < 80)', 'air Setelah +20', 'putaran'],
      rows: [
        {
          id: 'r1',
          label: 'Putaran 1',
          givenCells: { Putaran: '1', 'Cek (air < 80)': '20 < 80 (Benar)', putaran: '1' },
          expectedCells: { 'air Setelah +20': '40' },
        },
        {
          id: 'r2',
          label: 'Putaran 2',
          givenCells: { Putaran: '2', 'Cek (air < 80)': '40 < 80 (Benar)' },
          expectedCells: { 'air Setelah +20': '60', putaran: '2' },
        },
        {
          id: 'r3',
          label: 'Putaran 3',
          givenCells: { Putaran: '3', 'Cek (air < 80)': '60 < 80 (Benar)', putaran: '3' },
          expectedCells: { 'air Setelah +20': '80' },
        },
        {
          id: 'r4',
          label: 'Cek Akhir',
          givenCells: { Putaran: 'Stop', 'air Setelah +20': '80', putaran: '3' },
          expectedCells: { 'Cek (air < 80)': 'Salah' },
        },
      ],
    },
    codingChallenge: {
      id: 'wh-code-1',
      title: 'Tantangan Praktik: Simulasi Menabung Sampai Target',
      problemStatement:
        'Gunakan perulangan while selama saldo < target. Di setiap iterasi, tambahkan saldo sebesar 25 dan naikkan penghitung hari sebesar 1.',
      requirements: [
        'Pertahankan variabel saldo, target, dan hari.',
        'Periksa kondisi saldo < target di bagian awal while (pre-test).',
        'Jika saldo awal sudah >= target, loop harus berhenti dengan hari = 0.',
      ],
      starterCode: {
        c: `int saldo = 20;\nint target = 100;\nint hari = 0;\n// Tulis perulangan while di bawah ini\n\nprintf("Hari: %d, Saldo: %d\\n", hari, saldo);`,
        cpp: `int saldo = 20;\nint target = 100;\nint hari = 0;\n// Tulis perulangan while di bawah ini\n\ncout << "Hari: " << hari << ", Saldo: " << saldo << endl;`,
        python: `saldo = 20\ntarget = 100\nhari = 0\n# Tulis perulangan while di bawah ini\n\nprint(f"Hari: {hari}, Saldo: {saldo}")`,
      },
      solutionHint: {
        c: `int saldo = 20;\nint target = 100;\nint hari = 0;\nwhile (saldo < target) {\n    saldo = saldo + 25;\n    hari++;\n}\nprintf("Hari: %d, Saldo: %d\\n", hari, saldo);`,
        cpp: `int saldo = 20;\nint target = 100;\nint hari = 0;\nwhile (saldo < target) {\n    saldo = saldo + 25;\n    hari++;\n}\ncout << "Hari: " << hari << ", Saldo: " << saldo << endl;`,
        python: `saldo = 20\ntarget = 100\nhari = 0\nwhile saldo < target:\n    saldo = saldo + 25\n    hari += 1\nprint(f"Hari: {hari}, Saldo: {saldo}")`,
      },
      unitTests: [
        {
          id: 'wh-ut-1',
          name: 'Uji 1: saldo = 20 menuju target = 100',
          description: '20 -> 45 -> 70 -> 95 -> 120 membutuhkan 4 hari.',
          inputOverrides: { saldo: 20, target: 100 },
          expectedVariables: { saldo: 120, hari: 4 },
        },
        {
          id: 'wh-ut-2',
          name: 'Uji 2: saldo = 50 menuju target = 100',
          description: '50 -> 75 -> 100 membutuhkan tepat 2 hari.',
          inputOverrides: { saldo: 50, target: 100 },
          expectedVariables: { saldo: 100, hari: 2 },
        },
        {
          id: 'wh-ut-3',
          name: 'Uji 3: Pre-Test (saldo sudah >= target)',
          description: 'saldo = 120 >= 100 harus menghasilkan 0 hari dan saldo tetap 120.',
          inputOverrides: { saldo: 120, target: 100 },
          expectedVariables: { saldo: 120, hari: 0 },
        },
      ],
    },
    quiz: [
      {
        id: 'wh-q1',
        type: 'mcq',
        prompt: 'Apa yang akan terjadi jika baris "air = air + 20;" dihapus dari dalam blok while (air < 80)?',
        options: [
          'Program tetap berhenti setelah 4 putaran',
          'Terjadi infinite loop karena nilai air selalu 20 sehingga kondisi terus Benar',
          'Program langsung mencetak 80',
          'Kompiler otomatis menambahkan 20 setiap putaran',
        ],
        correctAnswer: 'Terjadi infinite loop karena nilai air selalu 20 sehingga kondisi terus Benar',
        explanation:
          'Tanpa pembaruan variabel kondisi di dalam badan while, syarat (20 < 80) tidak pernah berubah menjadi Salah sehingga loop berjalan terus tanpa akhir.',
      },
      {
        id: 'wh-q2',
        type: 'mcq',
        prompt: 'Mengapa perulangan while disebut perulangan Pre-Test?',
        options: [
          'Karena hanya bisa dipakai sebelum fungsi main',
          'Karena kondisi diperiksa di awal SEBELUM badan perulangan dijalankan',
          'Karena selalu dijalankan minimal satu kali',
          'Karena jumlah iterasinya harus selalu bilangan genap',
        ],
        correctAnswer: 'Karena kondisi diperiksa di awal SEBELUM badan perulangan dijalankan',
        explanation:
          'Pre-test berarti syarat diuji terlebih dahulu di pintu masuk loop. Jika langsung Salah, badan loop tidak dieksekusi sama sekali.',
      },
      {
        id: 'wh-q3',
        type: 'fill',
        prompt: 'Di Python, karena tidak ada operator putaran++, bagaimana cara singkat menambah variabel putaran sebesar 1? (contoh: x += 1)',
        correctAnswer: 'putaran += 1',
        acceptableAnswers: ['putaran += 1', 'putaran+=1', 'putaran = putaran + 1'],
        explanation: 'Python menggunakan operator assignment gabungan += 1 (atau putaran = putaran + 1).',
      },
    ],
    reflectionPrompts: [
      {
        id: 'wh-ref-1',
        question: 'Kapan sebaiknya programmer memilih perulangan while dibandingkan perulangan for?',
        placeholder: 'Beri contoh situasi nyata di mana while lebih cocok...',
      },
    ],
  },

  'do-while': {
    topicId: 'do-while',
    code: 'LKPD-06',
    title: 'Perulangan Post-Test (do-while)',
    duration: '25 Menit',
    learningObjectives: [
      'Membedakan perilaku post-test (do-while) dengan pre-test (while) pada kondisi awal yang sudah Salah.',
      'Menuliskan sintaks do-while di C/C++ dengan benar termasuk tanda titik koma penutup.',
      'Menerapkan pola padanan do-while di Python menggunakan while True dan if ... break.',
    ],
    experiments: [
      {
        id: 'dw-exp-1',
        title: 'Eksperimen 1: Kondisi Awal Sudah Melebihi Target',
        instruction:
          'Buka simulator dengan energiAwal = 90, targetEnergi = 80, tambahEnergi = 15. Perhatikan bahwa 90 sudah >= 80, lalu amati berapa energi akhir yang tercetak!',
        simParams: { energiAwal: 90, targetEnergi: 80, tambahEnergi: 15 },
        question: 'Berapa nilai energi akhir (angka saja, tanpa %) setelah do-while selesai?',
        inputType: 'number',
        expectedAnswer: '105',
        hint: 'Badan do-while tetap dijalankan 1 kali (90 + 15 = 105), baru kemudian mengecek 105 < 80 (Salah) lalu berhenti.',
      },
      {
        id: 'dw-exp-2',
        title: 'Eksperimen 2: Jumlah Sesi dari 30% ke 80%',
        instruction:
          'Atur energiAwal = 30, targetEnergi = 80, tambahEnergi = 20 di simulator. Jalankan dan hitung total sesi yang dieksekusi.',
        simParams: { energiAwal: 30, targetEnergi: 80, tambahEnergi: 20 },
        question: 'Berapa jumlah sesi yang dijalankan hingga energi mencapai minimal 80%?',
        inputType: 'number',
        expectedAnswer: '3',
        hint: 'Sesi 1: 50% (<80), Sesi 2: 70% (<80), Sesi 3: 90% (tidak <80 -> berhenti). Total 3 sesi.',
      },
    ],
    traceTable: {
      instruction:
        'Lacak eksekusi do-while saat energiAwal = 60, targetEnergi = 80, tambahEnergi = 15.',
      codeSnippet: {
        c: `int energi = 60, sesi = 0;\ndo {\n    energi = energi + 15;\n    sesi++;\n} while (energi < 80);`,
        cpp: `int energi = 60, sesi = 0;\ndo {\n    energi = energi + 15;\n    sesi++;\n} while (energi < 80);`,
        python: `energi = 60\nsesi = 0\nwhile True:\n    energi = energi + 15\n    sesi += 1\n    if not (energi < 80):\n        break`,
      },
      columns: ['Sesi', 'energi Baru', 'Cek Akhir (energi < 80)', 'Keputusan'],
      rows: [
        {
          id: 'r1',
          label: 'Sesi 1',
          givenCells: { Sesi: '1', Keputusan: 'Ulangi' },
          expectedCells: { 'energi Baru': '75', 'Cek Akhir (energi < 80)': 'Benar' },
        },
        {
          id: 'r2',
          label: 'Sesi 2',
          givenCells: { Sesi: '2', 'energi Baru': '90' },
          expectedCells: { 'Cek Akhir (energi < 80)': 'Salah', Keputusan: 'Keluar' },
        },
      ],
    },
    codingChallenge: {
      id: 'dw-code-1',
      title: 'Tantangan Praktik: Pengisian Daya Baterai Minimal 1 Siklus',
      problemStatement:
        'Gunakan perulangan post-test (do-while di C/C++, atau while True + if ... break di Python) untuk menambah baterai sebesar 20 dan siklus bertambah 1 minimal 1 kali, dan ulangi selama baterai < target.',
      requirements: [
        'Badan loop WAJIB dieksekusi minimal 1 kali meski baterai awal sudah >= target.',
        'Ulangi terus selama baterai < target.',
        'Di C/C++ akhiri } while (baterai < target); dengan titik koma.',
      ],
      starterCode: {
        c: `int baterai = 50;\nint target = 80;\nint siklus = 0;\n// Tulis perulangan do-while di bawah ini\n\nprintf("Baterai: %d, Siklus: %d\\n", baterai, siklus);`,
        cpp: `int baterai = 50;\nint target = 80;\nint siklus = 0;\n// Tulis perulangan do-while di bawah ini\n\ncout << "Baterai: " << baterai << ", Siklus: " << siklus << endl;`,
        python: `baterai = 50\ntarget = 80\nsiklus = 0\n# Tulis pola post-test (while True + if ... break) di bawah ini\n\nprint(f"Baterai: {baterai}, Siklus: {siklus}")`,
      },
      solutionHint: {
        c: `int baterai = 50;\nint target = 80;\nint siklus = 0;\ndo {\n    baterai = baterai + 20;\n    siklus++;\n} while (baterai < target);\nprintf("Baterai: %d, Siklus: %d\\n", baterai, siklus);`,
        cpp: `int baterai = 50;\nint target = 80;\nint siklus = 0;\ndo {\n    baterai = baterai + 20;\n    siklus++;\n} while (baterai < target);\ncout << "Baterai: " << baterai << ", Siklus: " << siklus << endl;`,
        python: `baterai = 50\ntarget = 80\nsiklus = 0\nwhile True:\n    baterai = baterai + 20\n    siklus += 1\n    if not (baterai < target):\n        break\nprint(f"Baterai: {baterai}, Siklus: {siklus}")`,
      },
      unitTests: [
        {
          id: 'dw-ut-1',
          name: 'Uji 1: baterai = 50 menuju target = 80',
          description: '50 -> 70 -> 90 membutuhkan 2 siklus.',
          inputOverrides: { baterai: 50, target: 80 },
          expectedVariables: { baterai: 90, siklus: 2 },
        },
        {
          id: 'dw-ut-2',
          name: 'Uji 2: Post-Test (baterai awal sudah >= target)',
          description: 'baterai = 90 tetap dijalankan 1 siklus menjadi 110 (siklus = 1)!',
          inputOverrides: { baterai: 90, target: 80 },
          expectedVariables: { baterai: 110, siklus: 1 },
        },
        {
          id: 'dw-ut-3',
          name: 'Uji 3: baterai = 20 menuju target = 80',
          description: '20 -> 40 -> 60 -> 80 tepat 3 siklus.',
          inputOverrides: { baterai: 20, target: 80 },
          expectedVariables: { baterai: 80, siklus: 3 },
        },
      ],
    },
    quiz: [
      {
        id: 'dw-q1',
        type: 'mcq',
        prompt: 'Berapa jumlah eksekusi MINIMAL badan perulangan pada struktur do-while?',
        options: ['0 kali', '1 kali', '2 kali', 'Tergantung nilai variabel awal'],
        correctAnswer: '1 kali',
        explanation:
          'Karena pengecekan syarat dilakukan di bagian bawah (post-test), badan do-while dijamin berjalan minimal 1 kali.',
      },
      {
        id: 'dw-q2',
        type: 'mcq',
        prompt: 'Python tidak memiliki kata kunci do-while bawaan. Kombinasi sintaks apa yang lazim digunakan di Python untuk menirunya?',
        options: [
          'for True: ... stop',
          'while True: ... if kondisi_keluar: break',
          'repeat: ... until kondisi',
          'do: ... while kondisi',
        ],
        correctAnswer: 'while True: ... if kondisi_keluar: break',
        explanation:
          'Dengan while True:, badan loop pasti masuk minimal 1 kali, lalu pemeriksaan if ...: break di akhir blok bertindak sebagai post-test.',
      },
      {
        id: 'dw-q3',
        type: 'fill',
        prompt: 'Tanda baca apa yang WAJIB ditulis tepat di akhir baris } while (kondisi) pada C dan C++?',
        correctAnswer: ';',
        acceptableAnswers: [';', 'titik koma'],
        explanation: 'Di C dan C++, penutup do-while harus diakhiri tanda titik koma (;) agar tidak terjadi galat kompilasi.',
      },
    ],
    reflectionPrompts: [
      {
        id: 'dw-ref-1',
        question: 'Buatlah perbandingan singkat antara while dan do-while ketika kondisi awal langsung bernilai Salah!',
        placeholder: 'Bandingkan jumlah iterasi dan alur kerja keduanya...',
      },
    ],
  },
};
