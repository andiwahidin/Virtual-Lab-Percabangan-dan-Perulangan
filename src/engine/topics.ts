import { Language, TopicConfig, TopicId, TopicParams } from '../types/lab';

export const DEFAULT_PARAMS: TopicParams = {
  // if
  totalBelanja: 120000,
  batasDiskon: 100000,
  // if-else
  nilai: 82,
  // switch-case
  pilihan: 2,
  pakaiBreak: true,
  // for
  awal: 1,
  batas: 4,
  langkah: 1,
  // while
  isiAwal: 20,
  kapasitas: 80,
  debit: 20,
  // do-while
  energiAwal: 60,
  targetEnergi: 80,
  tambahEnergi: 15,
};

export const TOPICS: TopicConfig[] = [
  {
    id: 'if',
    category: 'percabangan',
    categoryLabel: 'Percabangan',
    shortTitle: 'if',
    title: 'Percabangan Tunggal (if)',
    subtitle: 'Mengeksekusi blok kode hanya ketika satu syarat bernilai benar.',
    caseTitle: 'Kasus: Cek Diskon Belanja Kasir',
    caseScenario: {
      title: 'Sistem Kasir Promo Diskon Minimarket',
      context:
        'Sebuah minimarket memberikan potongan harga otomatis sebesar Rp15.000 kepada pelanggan yang total belanjanya memenuhi batas minimal promo. Jika belanja di bawah batas, potongan tetap Rp0.',
      inputsSummary: 'totalBelanja (Rp) dan batasDiskon (Rp)',
      logicRule: 'Jika belanja >= batasDiskon, maka potongan = 15000 dan tampilkan pesan diskon.',
      goal: 'Amati bagaimana blok if dijalankan saat syarat Benar (YA) dan dilewati seluruhnya saat syarat Salah (TIDAK), sedangkan perhitungan bayar di bawahnya tetap berjalan.',
    },
    conceptSummary:
      'Struktur if mengevaluasi satu ekspresi logika (boolean). Jika hasilnya benar (True), program masuk ke blok kode di dalamnya. Jika salah (False), blok tersebut dilewati sepenuhnya dan eksekusi berlanjut ke baris setelahnya.',
    analogy:
      'Seperti promo kasir minimarket: "Jika total belanja minimal Rp100.000, berikan potongan Rp15.000." Pembeli dengan belanja di bawah Rp100.000 langsung membayar tanpa potongan.',
    syntaxTemplates: {
      c: `if (kondisi) {\n    // pernyataan dijalankan jika kondisi BENAR\n}`,
      cpp: `if (kondisi) {\n    // pernyataan dijalankan jika kondisi BENAR\n}`,
      python: `if kondisi:\n    # pernyataan dijalankan jika kondisi BENAR (indentasi 4 spasi)`,
    },
    syntaxAnatomy: [
      {
        part: 'if',
        role: 'Kata kunci pembuka percabangan tunggal di C, C++, dan Python.',
      },
      {
        part: '(kondisi) / kondisi:',
        role: 'Ekspresi perbandingan/logika yang menghasilkan Benar atau Salah. C/C++ wajib tanda kurung (), Python wajib titik dua (:).',
      },
      {
        part: '{ ... } / Indentasi',
        role: 'Penanda ruang lingkup blok aksi. C/C++ memakai kurung kurawal {}, sedangkan Python memakai spasi menjorok ke dalam (4 spasi).',
      },
    ],
    workedExample: {
      caption: 'Contoh cek diskon saat belanja = 120000 dan batas = 100000:',
      code: {
        c: `int belanja = 120000, potongan = 0;\nif (belanja >= 100000) {\n    potongan = 15000;\n}\nprintf("Bayar: %d\\n", belanja - potongan);`,
        cpp: `int belanja = 120000, potongan = 0;\nif (belanja >= 100000) {\n    potongan = 15000;\n}\ncout << "Bayar: " << (belanja - potongan) << endl;`,
        python: `belanja = 120000\npotongan = 0\nif belanja >= 100000:\n    potongan = 15000\nprint(f"Bayar: {belanja - potongan}")`,
      },
      output: 'Bayar: 105000',
    },
    syntaxNotes: {
      c: 'C mewajibkan tanda kurung () pada kondisi dan kurung kurawal {} untuk mengelompokkan blok pernyataan.',
      cpp: 'C++ memiliki sintaks if yang identik dengan C, menggunakan cout untuk mencetak hasil ke layar.',
      python: 'Python tidak memakai tanda kurung kurawal {}. Blok kode ditentukan oleh titik dua (:) dan indentasi 4 spasi.',
    },
    keyPoints: [
      'Kondisi selalu menghasilkan nilai boolean: Benar (True/1) atau Salah (False/0).',
      'Baris di luar blok if akan selalu dieksekusi, baik kondisi benar maupun salah.',
      'Gunakan operator perbandingan (==, !=, >=, <=, >, <), bukan operator penugasan (=).',
    ],
    presets: [
      {
        id: 'if-true',
        label: 'Dapat Diskon (True)',
        description: 'Belanja Rp120.000 memenuhi syarat minimal Rp100.000.',
        params: { totalBelanja: 120000, batasDiskon: 100000 },
      },
      {
        id: 'if-boundary',
        label: 'Tepat di Batas (>=)',
        description: 'Belanja Rp100.000 tepat sama dengan batas Rp100.000.',
        params: { totalBelanja: 100000, batasDiskon: 100000 },
      },
      {
        id: 'if-false',
        label: 'Tidak Diskon (False)',
        description: 'Belanja Rp70.000 di bawah batas sehingga blok if dilewati.',
        params: { totalBelanja: 70000, batasDiskon: 100000 },
      },
    ],
    misconceptions: [
      {
        id: 'if-assign-vs-eq',
        title: 'Tertukar antara = (isi nilai) dan == (bandingkan)',
        wrongCode: 'if (nilai = 100) { /* selalu dianggap benar di C/C++! */ }',
        rightCode: 'if (nilai == 100) { /* membandingkan kesamaan */ }',
        explanation:
          'Di C/C++, tanda = tunggal mengubah isi variabel dan menghasilkan nilai non-nol (dianggap True). Di Python, ini langsung menimbulkan SyntaxError.',
      },
      {
        id: 'if-semicolon',
        title: 'Menaruh titik koma (;) tepat setelah if(...) di C/C++',
        wrongCode: 'if (belanja >= 100000); {\n    potongan = 15000; // selalu jalan!\n}',
        rightCode: 'if (belanja >= 100000) {\n    potongan = 15000;\n}',
        explanation:
          'Titik koma setelah if(...) mengakhiri pernyataan if secara kosong, sehingga blok kurawal di bawahnya dieksekusi tanpa syarat.',
        simParams: { totalBelanja: 70000, batasDiskon: 100000 },
      },
    ],
    traceColumns: ['Langkah', 'belanja', 'potongan', 'bayar', 'Kondisi'],
  },
  {
    id: 'if-else',
    category: 'percabangan',
    categoryLabel: 'Percabangan',
    shortTitle: 'if-else',
    title: 'Percabangan Ganda & Bertingkat (if-else)',
    subtitle: 'Memilih tepat satu jalur dari dua atau beberapa kemungkinan kondisi.',
    caseTitle: 'Kasus: Penentuan Predikat Nilai Ujian',
    caseScenario: {
      title: 'Sistem Klasifikasi Predikat Nilai Rapor SMA',
      context:
        'Sistem akademik sekolah mengelompokkan nilai ujian siswa (0–100) ke dalam empat predikat huruf secara berjenjang: A, B, C, atau D.',
      inputsSummary: 'nilai (bilangan bulat 0 s.d. 100)',
      logicRule: 'nilai >= 85 → A; selain itu jika >= 75 → B; selain itu jika >= 60 → C; sisanya → D.',
      goal: 'Amati bagaimana pengujian berjalan berurutan dari atas ke bawah, dan begitu satu kondisi terpenuhi, seluruh cabang di bawahnya langsung dilewati.',
    },
    conceptSummary:
      'Struktur if - else if - else (atau if - elif - else di Python) menguji kondisi secara berurutan dari atas ke bawah. Begitu satu kondisi bernilai benar, bloknya dijalankan dan seluruh cabang lainnya langsung dilewati.',
    analogy:
      'Seperti saringan ukuran buah bertingkat: jika lolos saringan A, buah langsung masuk keranjang A dan tidak perlu dicek lagi di saringan B atau C.',
    syntaxTemplates: {
      c: `if (kondisi_1) {\n    // aksi jika kondisi_1 benar\n} else if (kondisi_2) {\n    // aksi jika kondisi_2 benar\n} else {\n    // aksi jika semua kondisi salah\n}`,
      cpp: `if (kondisi_1) {\n    // aksi jika kondisi_1 benar\n} else if (kondisi_2) {\n    // aksi jika kondisi_2 benar\n} else {\n    // aksi jika semua kondisi salah\n}`,
      python: `if kondisi_1:\n    # aksi jika kondisi_1 benar\nelif kondisi_2:\n    # aksi jika kondisi_2 benar\nelse:\n    # aksi jika semua kondisi salah`,
    },
    syntaxAnatomy: [
      {
        part: 'else if / elif',
        role: 'Cabang syarat tambahan yang hanya diperiksa jika syarat sebelumnya bernilai Salah. C/C++ menulis "else if", Python menyingkatnya menjadi "elif".',
      },
      {
        part: 'else',
        role: 'Jalur cadangan terakhir tanpa syarat. Otomatis dieksekusi bila seluruh kondisi if dan else if/elif di atasnya bernilai Salah.',
      },
      {
        part: 'Urutan Syarat',
        role: 'Pengujian selalu dari atas ke bawah; syarat lebih ketat (misal >= 85) harus ditulis sebelum syarat lebih longgar (>= 75).',
      },
    ],
    workedExample: {
      caption: 'Contoh klasifikasi predikat saat nilai = 82:',
      code: {
        c: `int nilai = 82;\nchar predikat;\nif (nilai >= 85) predikat = 'A';\nelse if (nilai >= 75) predikat = 'B';\nelse if (nilai >= 60) predikat = 'C';\nelse predikat = 'D';\nprintf("Predikat: %c\\n", predikat);`,
        cpp: `int nilai = 82;\nchar predikat;\nif (nilai >= 85) predikat = 'A';\nelse if (nilai >= 75) predikat = 'B';\nelse if (nilai >= 60) predikat = 'C';\nelse predikat = 'D';\ncout << "Predikat: " << predikat << endl;`,
        python: `nilai = 82\nif nilai >= 85:\n    predikat = "A"\nelif nilai >= 75:\n    predikat = "B"\nelif nilai >= 60:\n    predikat = "C"\nelse:\n    predikat = "D"\nprint(f"Predikat: {predikat}")`,
      },
      output: 'Predikat: B',
    },
    syntaxNotes: {
      c: 'C menggunakan kata kunci "else if" untuk menambahkan cabang kondisi lanjutan sebelum blok "else".',
      cpp: 'C++ menggunakan "else if" seperti C, dan blok "else" bersifat opsional sebagai jalur cadangan terakhir.',
      python: 'Python menyingkat "else if" menjadi kata kunci "elif" agar kode lebih ringkas dan mudah dibaca.',
    },
    keyPoints: [
      'Hanya tepat SATU cabang yang akan dieksekusi dalam satu rangkaian if-else if-else.',
      'Urutan pengujian kondisi sangat penting: syarat yang lebih ketat (misal >= 85) diletakkan di atas (>= 75).',
      'Blok else tidak memiliki kondisi; ia berjalan otomatis jika semua kondisi di atasnya salah.',
    ],
    presets: [
      {
        id: 'grade-a',
        label: 'Cabang 1: Predikat A',
        description: 'Nilai 92 langsung cocok di kondisi pertama (nilai >= 85).',
        params: { nilai: 92 },
      },
      {
        id: 'grade-b',
        label: 'Cabang 2: Predikat B',
        description: 'Nilai 82 gagal di >= 85, lalu cocok di >= 75.',
        params: { nilai: 82 },
      },
      {
        id: 'grade-c',
        label: 'Cabang 3: Predikat C',
        description: 'Nilai 68 melewati dua syarat pertama dan cocok di >= 60.',
        params: { nilai: 68 },
      },
      {
        id: 'grade-d',
        label: 'Cabang Else: Predikat D',
        description: 'Nilai 45 tidak memenuhi semua syarat dan masuk ke else.',
        params: { nilai: 45 },
      },
    ],
    misconceptions: [
      {
        id: 'ifelse-order',
        title: 'Urutan kondisi terbalik dari kecil ke besar',
        wrongCode: 'if nilai >= 60: predikat = "C"\nelif nilai >= 85: predikat = "A" # tidak pernah tercapai!',
        rightCode: 'if nilai >= 85: predikat = "A"\nelif nilai >= 75: predikat = "B"\nelif nilai >= 60: predikat = "C"',
        explanation:
          'Jika nilai = 92 diuji >= 60 terlebih dahulu, hasilnya langsung benar (C) sehingga cabang >= 85 dilewati selamanya.',
        simParams: { nilai: 92 },
      },
      {
        id: 'ifelse-multi-if',
        title: 'Memakai beberapa if terpisah alih-alih else if / elif',
        wrongCode: "if (nilai >= 85) predikat = 'A';\nif (nilai >= 75) predikat = 'B'; // menimpa A jadi B!",
        rightCode: "if (nilai >= 85) predikat = 'A';\nelse if (nilai >= 75) predikat = 'B';",
        explanation:
          'Dua if yang berdiri sendiri akan sama-sama diuji. Nilai 90 akan mendapat A lalu tertimpa menjadi B.',
        simParams: { nilai: 90 },
      },
    ],
    traceColumns: ['Langkah', 'nilai', 'predikat', 'Kondisi Diuji', 'Hasil'],
  },
  {
    id: 'switch-case',
    category: 'percabangan',
    categoryLabel: 'Percabangan',
    shortTitle: 'switch-case',
    title: 'Percabangan Majemuk (switch-case / match)',
    subtitle: 'Mencocokkan satu nilai diskrit ke beberapa pilihan tetap secara terstruktur.',
    caseTitle: 'Kasus: Menu Pemesanan Kantin Digital',
    caseScenario: {
      title: 'Kios Pemesanan Menu Kantin Sekolah',
      context:
        'Siswa memilih nomor paket makanan/minuman pada layar kantin (1 = Nasi Goreng, 2 = Mie Ayam, 3 = Es Teh). Jika nomor tidak ada dalam daftar, sistem menampilkan pesan menu tidak tersedia.',
      inputsSummary: 'menu (kode pilihan 1, 2, 3, atau 5) dan sakelar break (C/C++)',
      logicRule: 'Cocokkan nilai menu ke label case 1, 2, 3, atau default / case _. Uji juga efek lupa break di C/C++.',
      goal: 'Pahami cara pencocokan nilai diskrit, fungsi default/case _, serta buktikan bahaya fall-through saat break dihilangkan pada C/C++.',
    },
    conceptSummary:
      'Struktur switch-case di C/C++ (dan match-case di Python 3.10+) membandingkan nilai sebuah variabel dengan daftar konstanta (case). Sangat cocok untuk menu pilihan angka atau karakter tetap.',
    analogy:
      'Seperti tombol lift gedung: menekan angka 2 langsung membawa Anda ke lantai 2 tanpa harus bertanya satu per satu apakah ini lantai 1.',
    syntaxTemplates: {
      c: `switch (variabel) {\n    case nilai_1:\n        // aksi 1\n        break;\n    case nilai_2:\n        // aksi 2\n        break;\n    default:\n        // aksi jika tidak ada yang cocok\n}`,
      cpp: `switch (variabel) {\n    case nilai_1:\n        // aksi 1\n        break;\n    case nilai_2:\n        // aksi 2\n        break;\n    default:\n        // aksi jika tidak ada yang cocok\n}`,
      python: `match variabel:\n    case nilai_1:\n        # aksi 1 (otomatis berhenti)\n    case nilai_2:\n        # aksi 2\n    case _:\n        # aksi jika tidak ada yang cocok`,
    },
    syntaxAnatomy: [
      {
        part: 'switch (var) / match var:',
        role: 'Menentukan variabel yang nilainya akan dicocokkan terhadap daftar pilihan konstanta.',
      },
      {
        part: 'case nilai:',
        role: 'Label nilai tetap yang dibandingkan. Di C/C++ hanya menerima bilangan bulat (int) atau karakter (char).',
      },
      {
        part: 'break; (C/C++)',
        role: 'Menghentikan eksekusi agar keluar dari blok switch. Jika lupa ditulis, eksekusi jatuh ke case berikutnya (fall-through). Python otomatis berhenti.',
      },
      {
        part: 'default: / case _:',
        role: 'Pilihan cadangan bila tidak ada satu pun label case yang cocok.',
      },
    ],
    workedExample: {
      caption: 'Contoh pemilihan menu saat menu = 2:',
      code: {
        c: `int menu = 2;\nswitch (menu) {\n    case 1: printf("Nasi Goreng\\n"); break;\n    case 2: printf("Mie Ayam\\n"); break;\n    default: printf("Tidak tersedia\\n");\n}`,
        cpp: `int menu = 2;\nswitch (menu) {\n    case 1: cout << "Nasi Goreng" << endl; break;\n    case 2: cout << "Mie Ayam" << endl; break;\n    default: cout << "Tidak tersedia" << endl;\n}`,
        python: `menu = 2\nmatch menu:\n    case 1:\n        print("Nasi Goreng")\n    case 2:\n        print("Mie Ayam")\n    case _:\n        print("Tidak tersedia")`,
      },
      output: 'Mie Ayam',
    },
    syntaxNotes: {
      c: 'C hanya mendukung tipe bulat/karakter (int, char) di switch dan WAJIB memakai "break;" agar tidak jatuh ke case berikutnya (fall-through).',
      cpp: 'C++ memiliki perilaku fall-through yang sama seperti C: tanpa "break;", semua case di bawah case yang cocok ikut dieksekusi.',
      python: 'Python 3.10+ menggunakan "match ... case" dengan wildcard "case _:". Python otomatis berhenti setelah satu case cocok (tidak ada fall-through).',
    },
    keyPoints: [
      'Di C dan C++, lupa menulis "break;" menyebabkan efek fall-through ke case di bawahnya.',
      'Blok "default:" (C/C++) atau "case _:" (Python) menangani pilihan yang tidak ada dalam daftar.',
      'Lebih rapi dibanding rantai if-else if panjang jika membandingkan kesamaan nilai tetap (==).',
    ],
    presets: [
      {
        id: 'sw-normal',
        label: 'Pilihan 2 (Dengan break)',
        description: 'Mencocokkan case 2, mencetak Mie Ayam, lalu keluar dengan break.',
        params: { pilihan: 2, pakaiBreak: true },
      },
      {
        id: 'sw-fallthrough',
        label: 'Uji Fall-Through (Tanpa break)',
        description: 'Lihat bahaya lupa break di C/C++: case 1 lanjut mengeksekusi case 2, 3, dan default!',
        params: { pilihan: 1, pakaiBreak: false },
      },
      {
        id: 'sw-default',
        label: 'Pilihan Tidak Valid (default)',
        description: 'Pilihan 5 tidak cocok di case mana pun sehingga masuk ke default / case _.',
        params: { pilihan: 5, pakaiBreak: true },
      },
    ],
    misconceptions: [
      {
        id: 'sw-missing-break',
        title: 'Lupa menulis break di setiap case (C/C++)',
        wrongCode: 'case 1:\n  printf("Nasi Goreng");\ncase 2:\n  printf("Mie Ayam"); // ikut tercetak!',
        rightCode: 'case 1:\n  printf("Nasi Goreng");\n  break;\ncase 2:\n  printf("Mie Ayam");\n  break;',
        explanation:
          'Di C/C++, label case hanyalah titik masuk. Tanpa break, CPU terus mengalir ke baris bawahnya sampai bertemu break atau akhir switch.',
        simParams: { pilihan: 1, pakaiBreak: false },
        simLang: 'c',
      },
      {
        id: 'sw-range-check',
        title: 'Mencoba memakai kondisi rentang di switch standar',
        wrongCode: 'switch (nilai) { case >= 85: ... } // Error di C/C++!',
        rightCode: 'if (nilai >= 85) { ... } // Gunakan if-else untuk rentang',
        explanation:
          "switch di C/C++ hanya menerima konstanta tunggal (1, 2, 'A'). Untuk perbandingan rentang (>=, <), gunakan if-else.",
      },
    ],
    traceColumns: ['Langkah', 'menu', 'Case Cocok', 'Aksi', 'Output'],
  },
  {
    id: 'for',
    category: 'perulangan',
    categoryLabel: 'Perulangan',
    shortTitle: 'for',
    title: 'Perulangan Terhitung (for)',
    subtitle: 'Mengulang blok kode dengan jumlah iterasi yang sudah terukur jelas.',
    caseTitle: 'Kasus: Akumulasi Total Deret Bilangan',
    caseScenario: {
      title: 'Kalkulator Jumlah Deret Bilangan Otomatis',
      context:
        'Program menjumlahkan deret bilangan dari nilai awal hingga batas akhir dengan loncatan (step) tertentu, lalu mencatat perkembangan variabel akumulator total di setiap putaran.',
      inputsSummary: 'awal (nilai mulai i), batas (nilai akhir), dan langkah (step penambahan)',
      logicRule: 'Selama i <= batas, tambahkan i ke total, cetak nilai saat ini, lalu naikkan i sebesar langkah.',
      goal: 'Amati siklus 4 tahap perulangan for: Inisialisasi → Cek Kondisi → Badan Loop → Update Pencacah, serta perhatikan batas stop+1 pada range() Python.',
    },
    conceptSummary:
      'Perulangan for menyatukan tiga komponen kendali dalam satu baris: nilai awal (inisialisasi), syarat berhenti (kondisi), dan perubahan pencacah (update/step). Sangat ideal saat jumlah pengulangan sudah diketahui.',
    analogy:
      'Seperti berlari mengelilingi lintasan stadion sebanyak 4 putaran: Anda mulai dari putaran 1, berhenti saat melewati putaran 4, dan setiap selesai satu keliling hitungan bertambah 1.',
    syntaxTemplates: {
      c: `for (inisialisasi; kondisi; update) {\n    // badan perulangan\n}`,
      cpp: `for (int i = awal; i <= batas; i += langkah) {\n    // badan perulangan\n}`,
      python: `for i in range(awal, batas + 1, langkah):\n    # badan perulangan`,
    },
    syntaxAnatomy: [
      {
        part: 'Inisialisasi (int i = awal)',
        role: 'Menetapkan nilai awal variabel pencacah; hanya dijalankan tepat 1 kali sebelum perulangan dimulai.',
      },
      {
        part: 'Kondisi (i <= batas)',
        role: 'Diperiksa sebelum setiap iterasi. Jika Benar masuk ke badan loop; jika Salah perulangan berakhir.',
      },
      {
        part: 'Update (i += langkah / i++)',
        role: 'Mengubah nilai pencacah setelah badan loop selesai agar kondisi suatu saat berhenti.',
      },
      {
        part: 'range(start, stop, step)',
        role: 'Khusus Python: menghasilkan urutan angka mulai dari start hingga sebelum stop (nilai stop tidak ikut).',
      },
    ],
    workedExample: {
      caption: 'Contoh menjumlahkan 1 + 2 + 3 + 4:',
      code: {
        c: `int total = 0;\nfor (int i = 1; i <= 4; i++) {\n    total = total + i;\n}\nprintf("Hasil: %d\\n", total);`,
        cpp: `int total = 0;\nfor (int i = 1; i <= 4; i++) {\n    total = total + i;\n}\ncout << "Hasil: " << total << endl;`,
        python: `total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(f"Hasil: {total}")`,
      },
      output: 'Hasil: 10',
    },
    syntaxNotes: {
      c: 'C menggunakan format 3 bagian: for (inisialisasi; kondisi; update). Variabel i umumnya dideklarasikan sebagai int.',
      cpp: 'C++ menggunakan struktur for (int i = awal; i <= batas; i += langkah) yang identik dengan C modern (C99+).',
      python: 'Python menggunakan range(awal, stop, langkah). Ingat: nilai "stop" bersifat eksklusif, jadi untuk mencakup 4 kita menulis range(1, 5, 1).',
    },
    keyPoints: [
      'Inisialisasi hanya dijalankan 1 kali di awal sebelum iterasi pertama dimulai.',
      'Kondisi selalu diperiksa sebelum setiap iterasi dijalankan.',
      'Di Python, range(1, 5) menghasilkan 1, 2, 3, 4 (angka 5 tidak ikut).',
    ],
    presets: [
      {
        id: 'for-standard',
        label: 'Deret 1 s.d. 4 (Langkah +1)',
        description: 'Menjumlahkan 1 + 2 + 3 + 4 = 10 dalam 4 iterasi.',
        params: { awal: 1, batas: 4, langkah: 1 },
      },
      {
        id: 'for-odd',
        label: 'Bilangan Ganjil (+2)',
        description: 'Mulai dari 1 sampai 7 dengan loncatan +2 (1, 3, 5, 7).',
        params: { awal: 1, batas: 7, langkah: 2 },
      },
      {
        id: 'for-zero',
        label: 'Kondisi Awal Salah (0 Iterasi)',
        description: 'Jika awal (6) sudah melewati batas (4), badan loop tidak pernah jalan.',
        params: { awal: 6, batas: 4, langkah: 1 },
      },
    ],
    misconceptions: [
      {
        id: 'for-python-range',
        title: 'Kesalahan off-by-one pada range() di Python',
        wrongCode: 'for i in range(1, 4): # hanya menghasilkan 1, 2, 3!',
        rightCode: 'for i in range(1, 5): # menghasilkan 1, 2, 3, 4',
        explanation:
          'Batas atas pada range(start, stop) tidak disertakan. Untuk menyertakan angka batas, tuliskan batas + 1.',
        simParams: { awal: 1, batas: 4, langkah: 1 },
        simLang: 'python',
      },
      {
        id: 'for-strict-lt',
        title: 'Tertukar < dan <= pada kondisi batas C/C++',
        wrongCode: 'for (int i = 1; i < 4; i++) // berhenti di 3',
        rightCode: 'for (int i = 1; i <= 4; i++) // mencakup 1, 2, 3, 4',
        explanation:
          'Operator < berhenti sebelum nilai batas tercapai, sedangkan <= tetap menjalankan iterasi saat i sama dengan batas.',
        simParams: { awal: 1, batas: 4, langkah: 1 },
        simLang: 'cpp',
      },
    ],
    traceColumns: ['Iterasi', 'i', 'total', 'Kondisi', 'Output'],
  },
  {
    id: 'while',
    category: 'perulangan',
    categoryLabel: 'Perulangan',
    shortTitle: 'while',
    title: 'Perulangan Pre-Test (while)',
    subtitle: 'Memeriksa kondisi di awal sebelum menjalankan badan perulangan.',
    caseTitle: 'Kasus: Simulasi Pengisian Tangki Air',
    caseScenario: {
      title: 'Sensor Pelampung Otomatis Tangki Air',
      context:
        'Pompa air otomatis memeriksa tinggi air di dalam tangki sebelum menyala. Selama volume air masih kurang dari kapasitas target, pompa mengalirkan debit air berulang kali hingga penuh.',
      inputsSummary: 'isiAwal (L), kapasitas target (L), dan debit per putaran (L)',
      logicRule: 'Periksa dulu apakah air < kapasitas. Jika Benar, tambahkan debit dan naikkan putaran; jika Salah dari awal, pompa tidak menyala (0 iterasi).',
      goal: 'Pahami konsep pre-test (uji kondisi di awal) dan buktikan bahwa while dapat berjalan 0 kali saat kondisi awal sudah tidak terpenuhi.',
    },
    conceptSummary:
      'Perulangan while (pre-test / entry-controlled) mengecek kondisi terlebih dahulu di bagian atas. Selama kondisi bernilai Benar, badan loop dijalankan berulang kali. Jika sejak awal kondisi sudah Salah, badan loop dijalankan 0 kali.',
    analogy:
      'Seperti mengisi tangki air dengan pelampung otomatis: sebelum keran dibuka, sensor mengecek apakah tangki masih di bawah kapasitas. Jika tangki sudah penuh dari awal, keran tidak dibuka sama sekali.',
    syntaxTemplates: {
      c: `// inisialisasi variabel kondisi\nwhile (kondisi) {\n    // aksi berulang\n    // pembaruan variabel kondisi!\n}`,
      cpp: `// inisialisasi variabel kondisi\nwhile (kondisi) {\n    // aksi berulang\n    // pembaruan variabel kondisi!\n}`,
      python: `# inisialisasi variabel kondisi\nwhile kondisi:\n    # aksi berulang\n    # pembaruan variabel kondisi!`,
    },
    syntaxAnatomy: [
      {
        part: 'Inisialisasi Sebelum while',
        role: 'Variabel yang dipakai dalam kondisi harus memiliki nilai awal terlebih dahulu sebelum baris while.',
      },
      {
        part: 'while (kondisi) / while kondisi:',
        role: 'Uji syarat dilakukan di awal (pre-test). Bila langsung Salah, seluruh isi blok dilewati.',
      },
      {
        part: 'Pembaruan di Dalam Blok',
        role: 'Wajib ada baris yang mengubah variabel kondisi (misal air = air + 20) agar tidak terjebak infinite loop.',
      },
    ],
    workedExample: {
      caption: 'Contoh pengisian tangki dari 20 L ke 80 L dengan debit +20 L:',
      code: {
        c: `int air = 20, putaran = 0;\nwhile (air < 80) {\n    air = air + 20;\n    putaran++;\n}\nprintf("Penuh %d L dalam %d putaran\\n", air, putaran);`,
        cpp: `int air = 20, putaran = 0;\nwhile (air < 80) {\n    air = air + 20;\n    putaran++;\n}\ncout << "Penuh " << air << " L dalam " << putaran << " putaran" << endl;`,
        python: `air = 20\nputaran = 0\nwhile air < 80:\n    air = air + 20\n    putaran += 1\nprint(f"Penuh {air} L dalam {putaran} putaran")`,
      },
      output: 'Penuh 80 L dalam 3 putaran',
    },
    syntaxNotes: {
      c: 'C memeriksa kondisi di dalam while (kondisi). Pastikan ada baris yang mengubah variabel kondisi di dalam blok agar tidak terjadi infinite loop.',
      cpp: 'C++ memakai struktur while (air < kapasitas) { ... } yang sama dengan C.',
      python: 'Python menulis while air < kapasitas: diikuti blok berindentasi. Increment ditulis putaran += 1 karena Python tidak memiliki operator ++.',
    },
    keyPoints: [
      'Cek kondisi dilakukan SEBELUM memasuki badan loop (pre-test).',
      'Bisa berjalan 0 kali jika kondisi awal sudah bernilai Salah.',
      'Wajib ada perubahan nilai variabel di dalam loop agar kondisi suatu saat menjadi Salah (mencegah infinite loop).',
    ],
    presets: [
      {
        id: 'while-normal',
        label: 'Isi 20 L -> 80 L (+20 L)',
        description: 'Tangki terisi dalam 3 putaran hingga mencapai tepat 80 L.',
        params: { isiAwal: 20, kapasitas: 80, debit: 20 },
      },
      {
        id: 'while-zero',
        label: 'Sudah Penuh (0 Iterasi)',
        description: 'Air awal 80 L tidak lebih kecil dari 80 L -> badan while dilewati 0 kali!',
        params: { isiAwal: 80, kapasitas: 80, debit: 20 },
      },
      {
        id: 'while-overshoot',
        label: 'Melewati Kapasitas (+25 L)',
        description: 'Mulai dari 10 L menuju 80 L dengan debit 25 L -> berhenti di 85 L.',
        params: { isiAwal: 10, kapasitas: 80, debit: 25 },
      },
    ],
    misconceptions: [
      {
        id: 'while-infinite',
        title: 'Lupa memperbarui variabel kondisi (Infinite Loop)',
        wrongCode: 'while (air < 80) {\n    printf("Mengisi...");\n    // lupa air = air + 20;\n}',
        rightCode: 'while (air < 80) {\n    air = air + 20;\n    printf("Air: %d L\\n", air);\n}',
        explanation:
          'Jika nilai "air" tidak pernah bertambah, ekspresi (air < 80) akan selalu Benar sehingga program macet berulang tanpa akhir.',
      },
      {
        id: 'while-zero-surprise',
        title: 'Mengira while selalu berjalan minimal sekali',
        wrongCode: 'air = 90;\nwhile (air < 80) { /* tidak pernah jalan! */ }',
        rightCode: '// Jika butuh minimal 1 kali jalan, gunakan do-while',
        explanation:
          'Karena kondisi dicek di awal, while langsung berhenti (0 iterasi) saat syarat pertama kali diuji sudah Salah.',
        simParams: { isiAwal: 90, kapasitas: 80, debit: 20 },
      },
    ],
    traceColumns: ['Putaran', 'air', 'putaran', 'Kondisi (air < cap)', 'Output'],
  },
  {
    id: 'do-while',
    category: 'perulangan',
    categoryLabel: 'Perulangan',
    shortTitle: 'do-while',
    title: 'Perulangan Post-Test (do-while)',
    subtitle: 'Menjalankan badan kode minimal 1 kali sebelum memeriksa kondisi berhenti.',
    caseTitle: 'Kasus: Pengisian Energi Minimal 1 Sesi',
    caseScenario: {
      title: 'Stasiun Pengisian Energi Robot (Wajib 1 Sesi)',
      context:
        'Sebuah robot layanan selalu menjalankan minimal 1 sesi pengisian daya kalibrasi saat masuk dok, barulah sensor memeriksa apakah energinya masih di bawah target untuk mengulang sesi berikutnya.',
      inputsSummary: 'energiAwal (%), targetEnergi (%), dan tambahEnergi per sesi (%)',
      logicRule: 'Jalankan 1 sesi pengisian dulu (energi += tambahEnergi, sesi++), baru periksa apakah energi < targetEnergi.',
      goal: 'Bandingkan dengan while: uji kondisi saat energiAwal (90%) sudah melebihi target (80%) dan lihat bahwa do-while tetap mengeksekusi 1 sesi.',
    },
    conceptSummary:
      'Perulangan do-while (post-test / exit-controlled) menjalankan isi blok terlebih dahulu, baru memeriksa kondisi di bagian bawah. Karena itu, badan loop DIJAMIN tereksekusi minimal 1 kali meskipun kondisi awalnya sudah salah.',
    analogy:
      'Seperti meminta PIN ATM atau menampilkan menu utama aplikasi: layar menu harus ditampilkan minimal 1 kali terlebih dahulu sebelum sistem bertanya apakah pengguna ingin mengulang lagi.',
    syntaxTemplates: {
      c: `do {\n    // dijalankan minimal 1 kali\n    // pembaruan variabel kondisi\n} while (kondisi);`,
      cpp: `do {\n    // dijalankan minimal 1 kali\n    // pembaruan variabel kondisi\n} while (kondisi);`,
      python: `# Python tidak punya do-while bawaan; tiru dengan while True + break:\nwhile True:\n    # dijalankan minimal 1 kali\n    if not (kondisi):\n        break`,
    },
    syntaxAnatomy: [
      {
        part: 'do { ... }',
        role: 'Blok aksi yang langsung dieksekusi pertama kali tanpa syarat.',
      },
      {
        part: 'while (kondisi);',
        role: 'Pemeriksaan di bagian akhir (post-test). Di C/C++ WAJIB diakhiri tanda titik koma (;).',
      },
      {
        part: 'while True + if not ...: break',
        role: 'Pola idiomatik di Python untuk meniru perilaku post-test do-while agar badan loop berjalan minimal 1 kali.',
      },
    ],
    workedExample: {
      caption: 'Contoh energi awal 90% dengan target 80% (tetap jalan 1 sesi!):',
      code: {
        c: `int energi = 90, sesi = 0;\ndo {\n    energi += 15;\n    sesi++;\n} while (energi < 80);\nprintf("Energi: %d%% (%d sesi)\\n", energi, sesi);`,
        cpp: `int energi = 90, sesi = 0;\ndo {\n    energi += 15;\n    sesi++;\n} while (energi < 80);\ncout << "Energi: " << energi << "% (" << sesi << " sesi)" << endl;`,
        python: `energi = 90\nsesi = 0\nwhile True:\n    energi += 15\n    sesi += 1\n    if not (energi < 80):\n        break\nprint(f"Energi: {energi}% ({sesi} sesi)")`,
      },
      output: 'Energi: 105% (1 sesi)',
    },
    syntaxNotes: {
      c: 'C menuliskan do { ... } while (kondisi); — perhatikan tanda titik koma (;) WAJIB di akhir baris while.',
      cpp: 'C++ memiliki sintaks do { ... } while (kondisi); yang identik dengan C, sangat umum dipakai untuk validasi input.',
      python: 'Python tidak memiliki kata kunci do-while bawaan. Cara standar menirunya adalah "while True:" dengan pemeriksaan "if not kondisi: break" di akhir blok.',
    },
    keyPoints: [
      'Badan perulangan pasti dijalankan MINIMAL 1 kali sebelum kondisi diuji.',
      'Kondisi diuji di bagian bawah (post-test): jika Benar ulangi ke atas, jika Salah keluar loop.',
      'Di C/C++, jangan lupakan titik koma (;) setelah while (kondisi);.',
    ],
    presets: [
      {
        id: 'dowhile-normal',
        label: 'Normal: 60% -> 80% (+15%)',
        description: 'Menjalankan 2 sesi pengisian (75%, lalu 90%) hingga syarat >= 80% terpenuhi.',
        params: { energiAwal: 60, targetEnergi: 80, tambahEnergi: 15 },
      },
      {
        id: 'dowhile-once',
        label: 'Sudah Cukup (Tetap 1x Jalan!)',
        description: 'Energi awal 90% sudah di atas target 80%, namun do-while TETAP berjalan 1 sesi!',
        params: { energiAwal: 90, targetEnergi: 80, tambahEnergi: 15 },
      },
      {
        id: 'dowhile-many',
        label: 'Mulai Rendah: 30% -> 80% (+20%)',
        description: 'Menjalankan 3 sesi berturut-turut (50%, 70%, 90%).',
        params: { energiAwal: 30, targetEnergi: 80, tambahEnergi: 20 },
      },
    ],
    misconceptions: [
      {
        id: 'dowhile-semicolon',
        title: 'Lupa titik koma (;) setelah while (...) di C/C++',
        wrongCode: 'do {\n    sesi++;\n} while (energi < 80) // Syntax Error!',
        rightCode: 'do {\n    sesi++;\n} while (energi < 80);',
        explanation:
          'Berbeda dengan while biasa, penutup do-while di C/C++ harus diakhiri tanda titik koma (;).',
      },
      {
        id: 'dowhile-vs-while',
        title: 'Tidak sadar do-while tetap jalan saat kondisi awal Salah',
        wrongCode: '// Mengira energi=90 tidak akan ditambah karena 90 < 80 salah',
        rightCode: '// do-while menambah dulu menjadi 105, baru mengecek 105 < 80 (Salah)',
        explanation:
          'Coba jalankan preset "Sudah Cukup (Tetap 1x Jalan!)" untuk melihat bagaimana blok do langsung masuk tanpa cek kondisi di awal.',
        simParams: { energiAwal: 90, targetEnergi: 80, tambahEnergi: 15 },
      },
    ],
    traceColumns: ['Sesi', 'energi', 'sesi', 'Kondisi Akhir', 'Output'],
  },
];

export function getTopicById(id: TopicId): TopicConfig {
  return TOPICS.find((t) => t.id === id) ?? TOPICS[0];
}

export function generateCodeLines(
  topicId: TopicId,
  lang: Language,
  params: TopicParams
): string[] {
  switch (topicId) {
    case 'if': {
      const { totalBelanja, batasDiskon } = params;
      if (lang === 'c') {
        return [
          '#include <stdio.h>',
          '',
          'int main() {',
          `    int belanja = ${totalBelanja};`,
          '    int potongan = 0;',
          `    if (belanja >= ${batasDiskon}) {`,
          '        potongan = 15000;',
          '        printf("Selamat! Dapat diskon Rp15000\\n");',
          '    }',
          '    int bayar = belanja - potongan;',
          '    printf("Total bayar: Rp%d\\n", bayar);',
          '    return 0;',
          '}',
        ];
      }
      if (lang === 'cpp') {
        return [
          '#include <iostream>',
          'using namespace std;',
          'int main() {',
          `    int belanja = ${totalBelanja};`,
          '    int potongan = 0;',
          `    if (belanja >= ${batasDiskon}) {`,
          '        potongan = 15000;',
          '        cout << "Selamat! Dapat diskon Rp15000" << endl;',
          '    }',
          '    int bayar = belanja - potongan;',
          '    cout << "Total bayar: Rp" << bayar << endl;',
          '    return 0;',
          '}',
        ];
      }
      return [
        '# Program Cek Diskon Belanja',
        `belanja = ${totalBelanja}`,
        'potongan = 0',
        `if belanja >= ${batasDiskon}:`,
        '    potongan = 15000',
        '    print("Selamat! Dapat diskon Rp15000")',
        'bayar = belanja - potongan',
        'print(f"Total bayar: Rp{bayar}")',
      ];
    }

    case 'if-else': {
      const { nilai } = params;
      if (lang === 'c') {
        return [
          '#include <stdio.h>',
          'int main() {',
          `    int nilai = ${nilai};`,
          '    char predikat;',
          '    if (nilai >= 85) {',
          "        predikat = 'A';",
          '    } else if (nilai >= 75) {',
          "        predikat = 'B';",
          '    } else if (nilai >= 60) {',
          "        predikat = 'C';",
          '    } else {',
          "        predikat = 'D';",
          '    }',
          '    printf("Nilai %d -> Predikat: %c\\n", nilai, predikat);',
          '    return 0;',
          '}',
        ];
      }
      if (lang === 'cpp') {
        return [
          '#include <iostream>',
          'using namespace std;',
          'int main() {',
          `    int nilai = ${nilai};`,
          '    char predikat;',
          '    if (nilai >= 85) {',
          "        predikat = 'A';",
          '    } else if (nilai >= 75) {',
          "        predikat = 'B';",
          '    } else if (nilai >= 60) {',
          "        predikat = 'C';",
          '    } else {',
          "        predikat = 'D';",
          '    }',
          '    cout << "Nilai " << nilai << " -> Predikat: " << predikat << endl;',
          '    return 0;',
          '}',
        ];
      }
      return [
        '# Penentuan Predikat Nilai',
        `nilai = ${nilai}`,
        'if nilai >= 85:',
        '    predikat = "A"',
        'elif nilai >= 75:',
        '    predikat = "B"',
        'elif nilai >= 60:',
        '    predikat = "C"',
        'else:',
        '    predikat = "D"',
        'print(f"Nilai {nilai} -> Predikat: {predikat}")',
      ];
    }

    case 'switch-case': {
      const { pilihan, pakaiBreak } = params;
      const breakLine = pakaiBreak ? 'break;' : '// tanpa break (fall-through)';
      if (lang === 'c') {
        return [
          '#include <stdio.h>',
          'int main() {',
          `    int menu = ${pilihan};`,
          '    switch (menu) {',
          '        case 1:',
          '            printf("Pesanan: Nasi Goreng (Rp15000)\\n");',
          `            ${breakLine}`,
          '        case 2:',
          '            printf("Pesanan: Mie Ayam (Rp12000)\\n");',
          `            ${breakLine}`,
          '        case 3:',
          '            printf("Pesanan: Es Teh (Rp5000)\\n");',
          `            ${breakLine}`,
          '        default:',
          '            printf("Menu tidak tersedia\\n");',
          '    }',
          '    printf("Transaksi selesai.\\n");',
          '    return 0;',
          '}',
        ];
      }
      if (lang === 'cpp') {
        return [
          '#include <iostream>',
          'using namespace std;',
          'int main() {',
          `    int menu = ${pilihan};`,
          '    switch (menu) {',
          '        case 1:',
          '            cout << "Pesanan: Nasi Goreng (Rp15000)" << endl;',
          `            ${breakLine}`,
          '        case 2:',
          '            cout << "Pesanan: Mie Ayam (Rp12000)" << endl;',
          `            ${breakLine}`,
          '        case 3:',
          '            cout << "Pesanan: Es Teh (Rp5000)" << endl;',
          `            ${breakLine}`,
          '        default:',
          '            cout << "Menu tidak tersedia" << endl;',
          '    }',
          '    cout << "Transaksi selesai." << endl;',
          '    return 0;',
          '}',
        ];
      }
      return [
        '# Python 3.10+ match-case (otomatis tanpa fall-through)',
        `menu = ${pilihan}`,
        'match menu:',
        '    case 1:',
        '        print("Pesanan: Nasi Goreng (Rp15000)")',
        '    case 2:',
        '        print("Pesanan: Mie Ayam (Rp12000)")',
        '    case 3:',
        '        print("Pesanan: Es Teh (Rp5000)")',
        '    case _:',
        '        print("Menu tidak tersedia")',
        'print("Transaksi selesai.")',
      ];
    }

    case 'for': {
      const { awal, batas, langkah } = params;
      if (lang === 'c') {
        return [
          '#include <stdio.h>',
          'int main() {',
          '    int total = 0;',
          `    for (int i = ${awal}; i <= ${batas}; i += ${langkah}) {`,
          '        total = total + i;',
          '        printf("i=%d, total=%d\\n", i, total);',
          '    }',
          '    printf("Hasil akhir: %d\\n", total);',
          '    return 0;',
          '}',
        ];
      }
      if (lang === 'cpp') {
        return [
          '#include <iostream>',
          'using namespace std;',
          'int main() {',
          '    int total = 0;',
          `    for (int i = ${awal}; i <= ${batas}; i += ${langkah}) {`,
          '        total = total + i;',
          '        cout << "i=" << i << ", total=" << total << endl;',
          '    }',
          '    cout << "Hasil akhir: " << total << endl;',
          '    return 0;',
          '}',
        ];
      }
      return [
        '# Perulangan for dengan range(awal, batas+1, langkah)',
        'total = 0',
        `for i in range(${awal}, ${batas + 1}, ${langkah}):`,
        '    total = total + i',
        '    print(f"i={i}, total={total}")',
        'print(f"Hasil akhir: {total}")',
      ];
    }

    case 'while': {
      const { isiAwal, kapasitas, debit } = params;
      if (lang === 'c') {
        return [
          '#include <stdio.h>',
          'int main() {',
          `    int air = ${isiAwal};`,
          '    int putaran = 0;',
          `    while (air < ${kapasitas}) {`,
          `        air = air + ${debit};`,
          '        putaran++;',
          '        printf("Putaran %d: air = %d L\\n", putaran, air);',
          '    }',
          '    printf("Selesai! Total air: %d L\\n", air);',
          '    return 0;',
          '}',
        ];
      }
      if (lang === 'cpp') {
        return [
          '#include <iostream>',
          'using namespace std;',
          'int main() {',
          `    int air = ${isiAwal};`,
          '    int putaran = 0;',
          `    while (air < ${kapasitas}) {`,
          `        air = air + ${debit};`,
          '        putaran++;',
          '        cout << "Putaran " << putaran << ": air = " << air << " L" << endl;',
          '    }',
          '    cout << "Selesai! Total air: " << air << " L" << endl;',
          '    return 0;',
          '}',
        ];
      }
      return [
        '# Perulangan while (cek kondisi di awal)',
        `air = ${isiAwal}`,
        'putaran = 0',
        `while air < ${kapasitas}:`,
        `    air = air + ${debit}`,
        '    putaran += 1',
        '    print(f"Putaran {putaran}: air = {air} L")',
        'print(f"Selesai! Total air: {air} L")',
      ];
    }

    case 'do-while': {
      const { energiAwal, targetEnergi, tambahEnergi } = params;
      if (lang === 'c') {
        return [
          '#include <stdio.h>',
          'int main() {',
          `    int energi = ${energiAwal};`,
          '    int sesi = 0;',
          '    do {',
          `        energi = energi + ${tambahEnergi};`,
          '        sesi++;',
          '        printf("Sesi %d: energi = %d%%\\n", sesi, energi);',
          `    } while (energi < ${targetEnergi});`,
          '    printf("Siap! Energi akhir: %d%% (%d sesi)\\n", energi, sesi);',
          '    return 0;',
          '}',
        ];
      }
      if (lang === 'cpp') {
        return [
          '#include <iostream>',
          'using namespace std;',
          'int main() {',
          `    int energi = ${energiAwal};`,
          '    int sesi = 0;',
          '    do {',
          `        energi = energi + ${tambahEnergi};`,
          '        sesi++;',
          '        cout << "Sesi " << sesi << ": energi = " << energi << "%" << endl;',
          `    } while (energi < ${targetEnergi});`,
          '    cout << "Siap! Energi akhir: " << energi << "% (" << sesi << " sesi)" << endl;',
          '    return 0;',
          '}',
        ];
      }
      return [
        '# Python meniru do-while dengan while True + break di akhir',
        `energi = ${energiAwal}`,
        'sesi = 0',
        'while True:',
        `    energi = energi + ${tambahEnergi}`,
        '    sesi += 1',
        '    print(f"Sesi {sesi}: energi = {energi}%")',
        `    if not (energi < ${targetEnergi}):`,
        '        break',
        'print(f"Siap! Energi akhir: {energi}% ({sesi} sesi)")',
      ];
    }
  }
}
