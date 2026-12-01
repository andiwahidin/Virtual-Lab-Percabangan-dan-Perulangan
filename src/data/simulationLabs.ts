import { TopicId, TopicStudioSpec } from '../types/lab';

export const SIMULATION_LABS: Record<TopicId, TopicStudioSpec> = {
  // =========================================================================
  // 1. PERCABANGAN IF TUNGGAL
  // =========================================================================
  if: {
    topicId: 'if',
    fillIn: {
      title: 'Tahap 1: Lengkapi Percabangan if — Kasir Diskon Koperasi Sekolah',
      scenario:
        'Koperasi sekolah memberikan potongan harga sebesar Rp15.000 jika total belanja pelanggan mencapai minimal Rp100.000 (belanja >= 100000). Jika kurang dari itu, pelanggan membayar sesuai harga normal.',
      instructions: [
        'Lengkapi struktur percabangan if pada bagian bertanda TODO.',
        'Jika belanja >= 100000, ubah nilai variabel diskon menjadi 15000.',
        'Hitung variabel bayar = belanja - diskon, lalu cetak nilai bayar.',
        'Tekan "Compile & Jalankan" untuk memastikan tidak ada error sintaks, lalu tekan "Cek Uji Kasus".',
      ],
      hint: {
        c: 'Gunakan:\nif (belanja >= 100000) {\n    diskon = 15000;\n}\nbayar = belanja - diskon;',
        cpp: 'Gunakan:\nif (belanja >= 100000) {\n    diskon = 15000;\n}\nbayar = belanja - diskon;',
        python: 'Gunakan:\nif belanja >= 100000:\n    diskon = 15000\nbayar = belanja - diskon',
      },
      starterCode: {
        c: `#include <stdio.h>

int main() {
    int belanja = 120000;
    int diskon = 0;
    int bayar = 0;

    /* TODO: Tulis percabangan if jika belanja >= 100000, maka diskon = 15000; */


    /* TODO: Hitung bayar = belanja - diskon; */


    printf("Total Bayar: %d\\n", bayar);
    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    int belanja = 120000;
    int diskon = 0;
    int bayar = 0;

    // TODO: Tulis percabangan if jika belanja >= 100000, maka diskon = 15000;


    // TODO: Hitung bayar = belanja - diskon;


    cout << "Total Bayar: " << bayar << endl;
    return 0;
}`,
        python: `belanja = 120000
diskon = 0
bayar = 0

# TODO: Tulis percabangan if jika belanja >= 100000, maka diskon = 15000


# TODO: Hitung bayar = belanja - diskon


print(f"Total Bayar: {bayar}")`,
      },
      unitTests: [
        {
          id: 'if-fill-1',
          name: 'Belanja di atas batas (Rp120.000)',
          description: 'Mendapat diskon Rp15.000 sehingga bayar = 105000.',
          inputOverrides: { belanja: 120000 },
          expectedVariables: { diskon: 15000, bayar: 105000 },
          expectedOutputContains: ['105000'],
        },
        {
          id: 'if-fill-2',
          name: 'Belanja tepat di batas (Rp100.000)',
          description: 'Syarat >= 100000 terpenuhi, diskon = 15000, bayar = 85000.',
          inputOverrides: { belanja: 100000 },
          expectedVariables: { diskon: 15000, bayar: 85000 },
          expectedOutputContains: ['85000'],
        },
        {
          id: 'if-fill-3',
          name: 'Belanja di bawah batas (Rp75.000)',
          description: 'Tidak mendapat diskon, diskon = 0, bayar = 75000.',
          inputOverrides: { belanja: 75000 },
          expectedVariables: { diskon: 0, bayar: 75000 },
          expectedOutputContains: ['75000'],
        },
      ],
    },

    debugCases: [
      {
        id: 'if-bug-1',
        title: 'Bug #1: Gagal Compile (Titik Koma / Titik Dua)',
        bugCategory: 'compile',
        symptom:
          'Program pengecekan gratis ongkir gagal di-compile! Temukan kesalahan tanda baca wajib (titik koma ";" di C/C++ atau titik dua ":" dan indentasi di Python) lalu perbaiki hingga lulus uji kasus.',
        hint: {
          c: 'Periksa ujung setiap pernyataan (tanda ";") dan pastikan kondisi if memakai tanda kurung ().',
          cpp: 'Periksa tanda titik koma ";" di akhir perintah penugasan dan cout.',
          python: 'Pastikan baris if diakhiri titik dua ":" dan baris di dalam if menjorok 4 spasi.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int total = 80000
    int ongkir = 12000;
    if (total >= 50000) {
        ongkir = 0
    }
    printf("Ongkir: %d\\n", ongkir);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int total = 80000
    int ongkir = 12000;
    if (total >= 50000) {
        ongkir = 0
    }
    cout << "Ongkir: " << ongkir << endl;
    return 0;
}`,
          python: `total = 80000
ongkir = 12000
if total >= 50000
ongkir = 0
print(f"Ongkir: {ongkir}")`,
        },
        unitTests: [
          {
            id: 'if-b1-t1',
            name: 'Belanja Rp80.000 (Gratis Ongkir)',
            description: 'total >= 50000 -> ongkir = 0',
            inputOverrides: { total: 80000 },
            expectedVariables: { ongkir: 0 },
            expectedOutputContains: ['0'],
          },
          {
            id: 'if-b1-t2',
            name: 'Belanja Rp30.000 (Bayar Ongkir)',
            description: 'total < 50000 -> ongkir tetap 12000',
            inputOverrides: { total: 30000 },
            expectedVariables: { ongkir: 12000 },
            expectedOutputContains: ['12000'],
          },
        ],
      },
      {
        id: 'if-bug-2',
        title: 'Bug #2: Variabel Belum Dideklarasikan / Salah Nama',
        bugCategory: 'compile',
        symptom:
          'Program bonus poin member mengalami error kompilasi/runtime karena ada variabel yang belum dideklarasikan atau salah ketik (typo). Baca pesan error di Konsol Compiler untuk menemukan baris bermasalah.',
        hint: {
          c: 'Cek apakah variabel "bonus" sudah dideklarasikan dengan tipe int dan cek ejaan variabel "poin".',
          cpp: 'Cek deklarasi tipe data variabel "bonus" serta ejaan nama variabel "poin" (huruf besar/kecil berpengaruh).',
          python: 'Python peka terhadap huruf besar/kecil (case-sensitive): "Poin" berbeda dengan "poin", dan variabel "bonus" harus punya nilai awal sebelum dipakai.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int poin = 120;
    bonus = 0;
    if (poin >= 100) {
        bonus = 25;
    }
    int totalPoin = Poin + bonus;
    printf("Total Poin: %d\\n", totalPoin);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int poin = 120;
    bonus = 0;
    if (poin >= 100) {
        bonus = 25;
    }
    int totalPoin = Poin + bonus;
    cout << "Total Poin: " << totalPoin << endl;
    return 0;
}`,
          python: `poin = 120
if poin >= 100:
    bonus = 25
totalPoin = Poin + bonus
print(f"Total Poin: {totalPoin}")`,
        },
        unitTests: [
          {
            id: 'if-b2-t1',
            name: 'Poin 120 (Dapat Bonus 25)',
            description: 'bonus = 25, totalPoin = 145',
            inputOverrides: { poin: 120 },
            expectedVariables: { bonus: 25, totalPoin: 145 },
          },
          {
            id: 'if-b2-t2',
            name: 'Poin 60 (Tanpa Bonus)',
            description: 'bonus = 0, totalPoin = 60 (tidak boleh NameError!)',
            inputOverrides: { poin: 60 },
            expectedVariables: { bonus: 0, totalPoin: 60 },
          },
        ],
      },
      {
        id: 'if-bug-3',
        title: 'Bug #3: Bug Logika (Operator Batas Salah)',
        bugCategory: 'logic',
        symptom:
          'Program ini BERHASIL di-compile tanpa error, tetapi siswa dengan suhu tepat 38 derajat tidak terdeteksi demam! Seharusnya suhu >= 38 menyalakan alarm (alarm = 1). Temukan dan perbaiki bug logikanya.',
        hint: {
          c: 'Bandingkan operator ">" dengan ">=" pada kondisi if (suhu > 38).',
          cpp: 'Bandingkan operator ">" dengan ">=" pada kondisi if (suhu > 38).',
          python: 'Ubah kondisi `suhu > 38` menjadi `suhu >= 38` agar nilai batas 38 ikut tercakup.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int suhu = 38;
    int alarm = 0;
    if (suhu > 38) {
        alarm = 1;
    }
    printf("Alarm: %d\\n", alarm);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int suhu = 38;
    int alarm = 0;
    if (suhu > 38) {
        alarm = 1;
    }
    cout << "Alarm: " << alarm << endl;
    return 0;
}`,
          python: `suhu = 38
alarm = 0
if suhu > 38:
    alarm = 1
print(f"Alarm: {alarm}")`,
        },
        unitTests: [
          {
            id: 'if-b3-t1',
            name: 'Suhu tepat batas 38°C',
            description: 'suhu == 38 wajib menyalakan alarm (alarm = 1)',
            inputOverrides: { suhu: 38 },
            expectedVariables: { alarm: 1 },
          },
          {
            id: 'if-b3-t2',
            name: 'Suhu tinggi 40°C',
            description: 'suhu > 38 menyalakan alarm (alarm = 1)',
            inputOverrides: { suhu: 40 },
            expectedVariables: { alarm: 1 },
          },
          {
            id: 'if-b3-t3',
            name: 'Suhu normal 36°C',
            description: 'suhu < 38 tidak menyalakan alarm (alarm = 0)',
            inputOverrides: { suhu: 36 },
            expectedVariables: { alarm: 0 },
          },
        ],
      },
    ],

    independent: {
      title: 'Tahap 3: Coding Mandiri — Denda Keterlambatan Perpustakaan',
      scenario:
        'Bangun program dari nol untuk menghitung denda keterlambatan pengembalian buku perpustakaan SMA. Masa pinjam gratis adalah 7 hari. Jika lama pinjam lebih dari 7 hari (hari > 7), denda adalah Rp2.000 per hari keterlambatan: denda = (hari - 7) * 2000.',
      requirements: [
        'Buat variabel masukan `hari` (misal nilai awal `10`) dan variabel `denda` dengan nilai awal `0`.',
        'Gunakan percabangan `if` untuk memeriksa apakah `hari > 7`.',
        'Jika benar, hitung `denda = (hari - 7) * 2000`.',
        'Cetak nilai `denda` ke konsol (misal: `Denda: 6000`).',
      ],
      hint: {
        c: 'int hari = 10;\nint denda = 0;\nif (hari > 7) {\n    denda = (hari - 7) * 2000;\n}\nprintf("Denda: %d\\n", denda);',
        cpp: 'int hari = 10;\nint denda = 0;\nif (hari > 7) {\n    denda = (hari - 7) * 2000;\n}\ncout << "Denda: " << denda << endl;',
        python: 'hari = 10\ndenda = 0\nif hari > 7:\n    denda = (hari - 7) * 2000\nprint(f"Denda: {denda}")',
      },
      minimalCode: {
        c: `#include <stdio.h>

int main() {
    /* Tulis program Anda dari nol di sini */

    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    // Tulis program Anda dari nol di sini

    return 0;
}`,
        python: `# Tulis program Python Anda dari nol di sini
`,
      },
      unitTests: [
        {
          id: 'if-ind-1',
          name: 'Pinjam 10 hari (Terlambat 3 hari)',
          description: 'denda = (10 - 7) * 2000 = 6000',
          inputOverrides: { hari: 10 },
          expectedVariables: { denda: 6000 },
          expectedOutputContains: ['6000'],
        },
        {
          id: 'if-ind-2',
          name: 'Pinjam tepat 7 hari (Batas gratis)',
          description: 'Tidak terlambat -> denda = 0',
          inputOverrides: { hari: 7 },
          expectedVariables: { denda: 0 },
          expectedOutputContains: ['0'],
        },
        {
          id: 'if-ind-3',
          name: 'Pinjam 4 hari (Tepat waktu)',
          description: 'Tidak terlambat -> denda = 0',
          inputOverrides: { hari: 4 },
          expectedVariables: { denda: 0 },
          expectedOutputContains: ['0'],
        },
      ],
    },
  },

  // =========================================================================
  // 2. PERCABANGAN IF-ELSE & ELSE-IF
  // =========================================================================
  'if-else': {
    topicId: 'if-else',
    fillIn: {
      title: 'Tahap 1: Lengkapi if - else if - else — Predikat Nilai Informatika',
      scenario:
        'Sistem rapor menentukan predikat huruf berdasarkan skor ujian siswa: >= 85 mendapat "A", >= 75 mendapat "B", >= 65 mendapat "C", dan di bawah 65 mendapat "D".',
      instructions: [
        'Lengkapi rantai percabangan `if`, `else if` (atau `elif` di Python), dan `else` pada bagian TODO.',
        'Simpan huruf predikat ("A", "B", "C", atau "D") ke variabel `predikat`.',
        'Pastikan urutan pemeriksaan dimulai dari batas terbesar (85) hingga terkecil (65).',
      ],
      hint: {
        c: 'if (nilai >= 85) {\n    predikat = "A";\n} else if (nilai >= 75) {\n    predikat = "B";\n} else if (nilai >= 65) {\n    predikat = "C";\n} else {\n    predikat = "D";\n}',
        cpp: 'if (nilai >= 85) {\n    predikat = "A";\n} else if (nilai >= 75) {\n    predikat = "B";\n} else if (nilai >= 65) {\n    predikat = "C";\n} else {\n    predikat = "D";\n}',
        python: 'if nilai >= 85:\n    predikat = "A"\nelif nilai >= 75:\n    predikat = "B"\nelif nilai >= 65:\n    predikat = "C"\nelse:\n    predikat = "D"',
      },
      starterCode: {
        c: `#include <stdio.h>

int main() {
    int nilai = 82;
    const char* predikat = "";

    /* TODO: Tulis percabangan if - else if - else untuk predikat A, B, C, D */


    printf("Predikat: %s\\n", predikat);
    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    int nilai = 82;
    string predikat = "";

    // TODO: Tulis percabangan if - else if - else untuk predikat A, B, C, D


    cout << "Predikat: " << predikat << endl;
    return 0;
}`,
        python: `nilai = 82
predikat = ""

# TODO: Tulis percabangan if - elif - else untuk predikat A, B, C, D


print(f"Predikat: {predikat}")`,
      },
      unitTests: [
        {
          id: 'ie-fill-1',
          name: 'Nilai 92 -> Predikat A',
          description: 'nilai >= 85 menghasilkan A',
          inputOverrides: { nilai: 92 },
          expectedVariables: { predikat: 'A' },
          expectedOutputContains: ['A'],
        },
        {
          id: 'ie-fill-2',
          name: 'Nilai 75 -> Predikat B',
          description: 'nilai tepat 75 menghasilkan B',
          inputOverrides: { nilai: 75 },
          expectedVariables: { predikat: 'B' },
          expectedOutputContains: ['B'],
        },
        {
          id: 'ie-fill-3',
          name: 'Nilai 68 -> Predikat C',
          description: 'nilai 65..74 menghasilkan C',
          inputOverrides: { nilai: 68 },
          expectedVariables: { predikat: 'C' },
          expectedOutputContains: ['C'],
        },
        {
          id: 'ie-fill-4',
          name: 'Nilai 50 -> Predikat D',
          description: 'nilai < 65 masuk blok else -> D',
          inputOverrides: { nilai: 50 },
          expectedVariables: { predikat: 'D' },
          expectedOutputContains: ['D'],
        },
      ],
    },

    debugCases: [
      {
        id: 'ie-bug-1',
        title: 'Bug #1: Salah Kata Kunci (elif vs else if)',
        bugCategory: 'compile',
        symptom:
          'Siswa menukar sintaks bahasa Python dan C/C++ sehingga gagal di-compile! Perbaiki kata kunci percabangan bertingkat dan struktur blok agar valid di bahasa aktif.',
        hint: {
          c: 'Di bahasa C tidak ada kata kunci "elif" — gunakan "else if (kondisi) {".',
          cpp: 'Di C++ tidak ada kata kunci "elif" — gunakan "else if (kondisi) {".',
          python: 'Di Python tidak ada "else if" — gunakan "elif kondisi:" dengan titik dua.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int skor = 78;
    const char* status = "";
    if (skor >= 85) {
        status = "Sangat Baik";
    } elif (skor >= 70) {
        status = "Lulus";
    } else {
        status = "Remedial";
    }
    printf("Status: %s\\n", status);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int skor = 78;
    string status = "";
    if (skor >= 85) {
        status = "Sangat Baik";
    } elif (skor >= 70) {
        status = "Lulus";
    } else {
        status = "Remedial";
    }
    cout << "Status: " << status << endl;
    return 0;
}`,
          python: `skor = 78
status = ""
if skor >= 85:
    status = "Sangat Baik"
else if skor >= 70:
    status = "Lulus"
else:
    status = "Remedial"
print(f"Status: {status}")`,
        },
        unitTests: [
          {
            id: 'ie-b1-t1',
            name: 'Skor 90 -> Sangat Baik',
            description: 'skor >= 85',
            inputOverrides: { skor: 90 },
            expectedVariables: { status: 'Sangat Baik' },
          },
          {
            id: 'ie-b1-t2',
            name: 'Skor 78 -> Lulus',
            description: '70 <= skor < 85',
            inputOverrides: { skor: 78 },
            expectedVariables: { status: 'Lulus' },
          },
          {
            id: 'ie-b1-t3',
            name: 'Skor 55 -> Remedial',
            description: 'skor < 70',
            inputOverrides: { skor: 55 },
            expectedVariables: { status: 'Remedial' },
          },
        ],
      },
      {
        id: 'ie-bug-2',
        title: 'Bug #2: Kurung Kurawal Tidak Seimbang / Indentasi Salah',
        bugCategory: 'compile',
        symptom:
          'Program cek bilangan genap/ganjil tidak bisa di-compile karena struktur blok percabangannya rusak (kurung tutup hilang atau indentasi salah).',
        hint: {
          c: 'Hitung pasangan "{" dan "}" pada blok if, else, dan int main().',
          cpp: 'Pastikan setiap blok if dan else punya pasangan "{" dan "}" yang lengkap.',
          python: 'Pastikan perintah di dalam blok else menjorok 4 spasi ke dalam, bukan sejajar dengan else.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int angka = 14;
    const char* jenis = "";
    if (angka % 2 == 0) {
        jenis = "Genap";
    else {
        jenis = "Ganjil";
    }
    printf("Jenis: %s\\n", jenis);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int angka = 14;
    string jenis = "";
    if (angka % 2 == 0) {
        jenis = "Genap";
    else {
        jenis = "Ganjil";
    }
    cout << "Jenis: " << jenis << endl;
    return 0;
}`,
          python: `angka = 14
jenis = ""
if angka % 2 == 0:
    jenis = "Genap"
else:
jenis = "Ganjil"
print(f"Jenis: {jenis}")`,
        },
        unitTests: [
          {
            id: 'ie-b2-t1',
            name: 'Angka 14 -> Genap',
            description: '14 % 2 == 0 -> Genap',
            inputOverrides: { angka: 14 },
            expectedVariables: { jenis: 'Genap' },
          },
          {
            id: 'ie-b2-t2',
            name: 'Angka 9 -> Ganjil',
            description: '9 % 2 != 0 -> Ganjil',
            inputOverrides: { angka: 9 },
            expectedVariables: { jenis: 'Ganjil' },
          },
        ],
      },
      {
        id: 'ie-bug-3',
        title: 'Bug #3: Bug Logika (Urutan Kondisi Terbalik)',
        bugCategory: 'logic',
        symptom:
          'Kode ini lolos kompilasi, tetapi nilai 95 justru mendapat predikat "C" bukan "A"! Mengapa cabang >= 85 tidak pernah tercapai? Perbaiki urutan kondisinya.',
        hint: {
          c: 'Karena 95 >= 65 bernilai benar lebih dulu, cabang pertama langsung dipilih! Balik urutan pengecekan mulai dari nilai >= 85 lalu >= 75 lalu >= 65.',
          cpp: 'Urutkan syarat if - else if dari batas nilai TERTINGGI (85) ke TERENDAH (65).',
          python: 'Urutkan syarat if - elif dari batas TERTINGGI (85) ke TERENDAH (65) agar nilai besar tidak tertangkap duluan oleh >= 65.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int nilai = 95;
    const char* grade = "";
    if (nilai >= 65) {
        grade = "C";
    } else if (nilai >= 75) {
        grade = "B";
    } else if (nilai >= 85) {
        grade = "A";
    } else {
        grade = "D";
    }
    printf("Grade: %s\\n", grade);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int nilai = 95;
    string grade = "";
    if (nilai >= 65) {
        grade = "C";
    } else if (nilai >= 75) {
        grade = "B";
    } else if (nilai >= 85) {
        grade = "A";
    } else {
        grade = "D";
    }
    cout << "Grade: " << grade << endl;
    return 0;
}`,
          python: `nilai = 95
grade = ""
if nilai >= 65:
    grade = "C"
elif nilai >= 75:
    grade = "B"
elif nilai >= 85:
    grade = "A"
else:
    grade = "D"
print(f"Grade: {grade}")`,
        },
        unitTests: [
          {
            id: 'ie-b3-t1',
            name: 'Nilai 95 -> A',
            description: 'nilai >= 85 harus menghasilkan A',
            inputOverrides: { nilai: 95 },
            expectedVariables: { grade: 'A' },
          },
          {
            id: 'ie-b3-t2',
            name: 'Nilai 80 -> B',
            description: 'nilai 75..84 harus menghasilkan B',
            inputOverrides: { nilai: 80 },
            expectedVariables: { grade: 'B' },
          },
          {
            id: 'ie-b3-t3',
            name: 'Nilai 67 -> C',
            description: 'nilai 65..74 harus menghasilkan C',
            inputOverrides: { nilai: 67 },
            expectedVariables: { grade: 'C' },
          },
          {
            id: 'ie-b3-t4',
            name: 'Nilai 40 -> D',
            description: 'nilai < 65 harus menghasilkan D',
            inputOverrides: { nilai: 40 },
            expectedVariables: { grade: 'D' },
          },
        ],
      },
    ],

    independent: {
      title: 'Tahap 3: Coding Mandiri — Klasifikasi Tarif Tiket Museum',
      scenario:
        'Buat program lengkap dari awal untuk menentukan harga tiket masuk museum berdasarkan variabel `usia`: usia < 12 tahun tarifnya Rp10.000, usia 12 sampai 60 tahun (usia <= 60) tarifnya Rp25.000, dan lansia (usia > 60) tarifnya Rp15.000.',
      requirements: [
        'Deklarasikan variabel `usia` (misal 16) dan `tarif` (nilai awal 0).',
        'Gunakan percabangan `if` - `else if`/`elif` - `else` untuk mengatur nilai `tarif`.',
        'Aturan: `usia < 12` -> `10000`; `usia <= 60` -> `25000`; selain itu (`> 60`) -> `15000`.',
        'Cetak nilai `tarif` ke layar konsol.',
      ],
      hint: {
        c: 'int usia = 16;\nint tarif = 0;\nif (usia < 12) {\n    tarif = 10000;\n} else if (usia <= 60) {\n    tarif = 25000;\n} else {\n    tarif = 15000;\n}\nprintf("Tarif: %d\\n", tarif);',
        cpp: 'int usia = 16;\nint tarif = 0;\nif (usia < 12) {\n    tarif = 10000;\n} else if (usia <= 60) {\n    tarif = 25000;\n} else {\n    tarif = 15000;\n}\ncout << "Tarif: " << tarif << endl;',
        python: 'usia = 16\ntarif = 0\nif usia < 12:\n    tarif = 10000\nelif usia <= 60:\n    tarif = 25000\nelse:\n    tarif = 15000\nprint(f"Tarif: {tarif}")',
      },
      minimalCode: {
        c: `#include <stdio.h>

int main() {
    /* Tulis program klasifikasi tarif tiket di sini */

    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    // Tulis program klasifikasi tarif tiket di sini

    return 0;
}`,
        python: `# Tulis program klasifikasi tarif tiket di sini
`,
      },
      unitTests: [
        {
          id: 'ie-ind-1',
          name: 'Anak-anak (usia 8)',
          description: 'usia < 12 -> tarif = 10000',
          inputOverrides: { usia: 8 },
          expectedVariables: { tarif: 10000 },
          expectedOutputContains: ['10000'],
        },
        {
          id: 'ie-ind-2',
          name: 'Pelajar/Dewasa (usia 16)',
          description: '12 <= usia <= 60 -> tarif = 25000',
          inputOverrides: { usia: 16 },
          expectedVariables: { tarif: 25000 },
          expectedOutputContains: ['25000'],
        },
        {
          id: 'ie-ind-3',
          name: 'Lansia (usia 68)',
          description: 'usia > 60 -> tarif = 15000',
          inputOverrides: { usia: 68 },
          expectedVariables: { tarif: 15000 },
          expectedOutputContains: ['15000'],
        },
      ],
    },
  },

  // =========================================================================
  // 3. PERCABANGAN SWITCH-CASE / MATCH-CASE
  // =========================================================================
  'switch-case': {
    topicId: 'switch-case',
    fillIn: {
      title: 'Tahap 1: Lengkapi switch-case / match-case — Menu Kantin Digital',
      scenario:
        'Mesin pemesanan kantin sekolah menerima kode menu 1, 2, atau 3. Menu 1: harga = 12000 (Nasi Goreng), Menu 2: harga = 10000 (Mie Ayam), Menu 3: harga = 5000 (Es Teh). Kode selain 1-3 membuat harga = 0.',
      instructions: [
        'Lengkapi struktur `switch (menu)` (C/C++) atau `match menu:` (Python) pada bagian TODO.',
        'Atur nilai variabel `harga` untuk case 1 (12000), case 2 (10000), case 3 (5000), dan default/case _ (0).',
        'Khusus C/C++, JANGAN LUPA menulis `break;` di akhir setiap case!',
      ],
      hint: {
        c: 'switch (menu) {\n    case 1:\n        harga = 12000;\n        break;\n    case 2:\n        harga = 10000;\n        break;\n    case 3:\n        harga = 5000;\n        break;\n    default:\n        harga = 0;\n        break;\n}',
        cpp: 'switch (menu) {\n    case 1:\n        harga = 12000;\n        break;\n    case 2:\n        harga = 10000;\n        break;\n    case 3:\n        harga = 5000;\n        break;\n    default:\n        harga = 0;\n        break;\n}',
        python: 'match menu:\n    case 1:\n        harga = 12000\n    case 2:\n        harga = 10000\n    case 3:\n        harga = 5000\n    case _:\n        harga = 0',
      },
      starterCode: {
        c: `#include <stdio.h>

int main() {
    int menu = 2;
    int harga = 0;

    /* TODO: Tulis switch (menu) untuk mengatur harga menu 1, 2, 3, dan default */


    printf("Harga: %d\\n", harga);
    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    int menu = 2;
    int harga = 0;

    // TODO: Tulis switch (menu) untuk mengatur harga menu 1, 2, 3, dan default


    cout << "Harga: " << harga << endl;
    return 0;
}`,
        python: `menu = 2
harga = 0

# TODO: Tulis match menu: untuk mengatur harga case 1, 2, 3, dan case _


print(f"Harga: {harga}")`,
      },
      unitTests: [
        {
          id: 'sw-fill-1',
          name: 'Menu 1 -> 12000',
          description: 'case 1 mengatur harga = 12000',
          inputOverrides: { menu: 1 },
          expectedVariables: { harga: 12000 },
          expectedOutputContains: ['12000'],
        },
        {
          id: 'sw-fill-2',
          name: 'Menu 2 -> 10000',
          description: 'case 2 mengatur harga = 10000',
          inputOverrides: { menu: 2 },
          expectedVariables: { harga: 10000 },
          expectedOutputContains: ['10000'],
        },
        {
          id: 'sw-fill-3',
          name: 'Menu 3 -> 5000',
          description: 'case 3 mengatur harga = 5000',
          inputOverrides: { menu: 3 },
          expectedVariables: { harga: 5000 },
          expectedOutputContains: ['5000'],
        },
        {
          id: 'sw-fill-4',
          name: 'Menu 9 -> Default 0',
          description: 'kode tidak dikenal -> harga = 0',
          inputOverrides: { menu: 9 },
          expectedVariables: { harga: 0 },
          expectedOutputContains: ['0'],
        },
      ],
    },

    debugCases: [
      {
        id: 'sw-bug-1',
        title: 'Bug #1: Lupa Titik Dua (:) pada Label Case',
        bugCategory: 'compile',
        symptom:
          'Program pemilihan paket kuota gagal di-compile karena penulisan label case/default tidak lengkap. Periksa pesan error compiler dan perbaiki sintaksnya.',
        hint: {
          c: 'Setiap label `case 1:`, `case 2:`, dan `default:` wajib diakhiri tanda titik dua `:`.',
          cpp: 'Setiap label `case 1:`, `case 2:`, dan `default:` wajib diakhiri tanda titik dua `:`.',
          python: 'Pada Python `match-case`, baris `match paket:` dan setiap `case 1:` wajib diakhiri tanda titik dua `:`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int paket = 1;
    int kuota = 0;
    switch (paket) {
        case 1
            kuota = 10;
            break;
        case 2:
            kuota = 25;
            break;
        default
            kuota = 0;
            break;
    }
    printf("Kuota: %d GB\\n", kuota);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int paket = 1;
    int kuota = 0;
    switch (paket) {
        case 1
            kuota = 10;
            break;
        case 2:
            kuota = 25;
            break;
        default
            kuota = 0;
            break;
    }
    cout << "Kuota: " << kuota << " GB" << endl;
    return 0;
}`,
          python: `paket = 1
kuota = 0
match paket
    case 1
        kuota = 10
    case 2:
        kuota = 25
    case _:
        kuota = 0
print(f"Kuota: {kuota} GB")`,
        },
        unitTests: [
          {
            id: 'sw-b1-t1',
            name: 'Paket 1 -> 10 GB',
            description: 'kuota = 10',
            inputOverrides: { paket: 1 },
            expectedVariables: { kuota: 10 },
          },
          {
            id: 'sw-b1-t2',
            name: 'Paket 2 -> 25 GB',
            description: 'kuota = 25',
            inputOverrides: { paket: 2 },
            expectedVariables: { kuota: 25 },
          },
          {
            id: 'sw-b1-t3',
            name: 'Paket 5 -> 0 GB',
            description: 'default -> kuota = 0',
            inputOverrides: { paket: 5 },
            expectedVariables: { kuota: 0 },
          },
        ],
      },
      {
        id: 'sw-bug-2',
        title: 'Bug #2: Header Hilang / Salah Operator Output',
        bugCategory: 'compile',
        symptom:
          'Program pengubah kode hari gagal di-compile karena ada kesalahan header / perintah output di C/C++, atau kata kunci switch yang salah dipakai di Python.',
        hint: {
          c: 'Cek baris paling atas: apakah #include <stdio.h> sudah ditulis?',
          cpp: 'Cek operator pada cout: output menggunakan `<<`, bukan `>>`!',
          python: 'Python tidak memiliki perintah `switch (kode) { ... }`. Gunakan `match kode:` dan `case 1:` dengan indentasi!',
        },
        buggyCode: {
          c: `int main() {
    int kode = 1;
    const char* hari = "";
    switch (kode) {
        case 1:
            hari = "Senin";
            break;
        case 2:
            hari = "Selasa";
            break;
        default:
            hari = "Lainnya";
            break;
    }
    printf("Hari: %s\\n", hari);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int kode = 1;
    string hari = "";
    switch (kode) {
        case 1:
            hari = "Senin";
            break;
        case 2:
            hari = "Selasa";
            break;
        default:
            hari = "Lainnya";
            break;
    }
    cout >> "Hari: " >> hari >> endl;
    return 0;
}`,
          python: `kode = 1
hari = ""
switch (kode) {
    case 1:
        hari = "Senin"
    case 2:
        hari = "Selasa"
}
print(f"Hari: {hari}")`,
        },
        unitTests: [
          {
            id: 'sw-b2-t1',
            name: 'Kode 1 -> Senin',
            description: 'hari = Senin',
            inputOverrides: { kode: 1 },
            expectedVariables: { hari: 'Senin' },
          },
          {
            id: 'sw-b2-t2',
            name: 'Kode 2 -> Selasa',
            description: 'hari = Selasa',
            inputOverrides: { kode: 2 },
            expectedVariables: { hari: 'Selasa' },
          },
        ],
      },
      {
        id: 'sw-bug-3',
        title: 'Bug #3: Bug Logika (Lupa break / Salah Tipe Pola Case)',
        bugCategory: 'logic',
        symptom:
          'Program ini BERHASIL di-compile, tetapi ketika memilih kode 1 (Motor), hasilnya malah menjadi 0! Coba jalankan dan lihat Debugger Langkah-demi-Langkah untuk menyaksikan penyebabnya.',
        hint: {
          c: 'Tanpa `break;` di akhir case 1 dan case 2, eksekusi jatuh (fall-through) hingga default yang mengubah tarif menjadi 0!',
          cpp: 'Tambahkan `break;` di akhir setiap blok case agar eksekusi langsung keluar dari switch.',
          python: 'Perhatikan tanda kutip pada `case "1":` dan `case "2":`! Karena `kendaraan` bertipe angka (int), pola string `"1"` tidak cocok sehingga jatuh ke `case _:`. Hapus tanda kutip menjadi `case 1:` dan `case 2:`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int kendaraan = 1;
    int parkir = 0;
    switch (kendaraan) {
        case 1:
            parkir = 2000;
        case 2:
            parkir = 5000;
        default:
            parkir = 0;
    }
    printf("Parkir: %d\\n", parkir);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int kendaraan = 1;
    int parkir = 0;
    switch (kendaraan) {
        case 1:
            parkir = 2000;
        case 2:
            parkir = 5000;
        default:
            parkir = 0;
    }
    cout << "Parkir: " << parkir << endl;
    return 0;
}`,
          python: `kendaraan = 1
parkir = 0
match kendaraan:
    case "1":
        parkir = 2000
    case "2":
        parkir = 5000
    case _:
        parkir = 0
print(f"Parkir: {parkir}")`,
        },
        unitTests: [
          {
            id: 'sw-b3-t1',
            name: 'Kendaraan 1 (Motor) -> 2000',
            description: 'parkir = 2000 (tidak jatuh ke case 2/default)',
            inputOverrides: { kendaraan: 1 },
            expectedVariables: { parkir: 2000 },
          },
          {
            id: 'sw-b3-t2',
            name: 'Kendaraan 2 (Mobil) -> 5000',
            description: 'parkir = 5000',
            inputOverrides: { kendaraan: 2 },
            expectedVariables: { parkir: 5000 },
          },
          {
            id: 'sw-b3-t3',
            name: 'Kendaraan 9 (Tidak valid) -> 0',
            description: 'default -> parkir = 0',
            inputOverrides: { kendaraan: 9 },
            expectedVariables: { parkir: 0 },
          },
        ],
      },
    ],

    independent: {
      title: 'Tahap 3: Coding Mandiri — Kalkulator Sederhana Berbasis Kode Operasi',
      scenario:
        'Bangun program dari nol yang menerima angka `a`, angka `b`, dan `kode` operasi (1 = penjumlahan `a + b`, 2 = pengurangan `a - b`, 3 = perkalian `a * b`, selain itu `hasil = 0`). Gunakan struktur `switch-case` (C/C++) atau `match-case` (Python).',
      requirements: [
        'Buat variabel masukan `a` (misal 10), `b` (misal 4), `kode` (misal 1), dan `hasil` (awal 0).',
        'Gunakan `switch (kode)` di C/C++ (lengkap dengan `break;`) atau `match kode:` di Python.',
        'case 1: `hasil = a + b`, case 2: `hasil = a - b`, case 3: `hasil = a * b`, default/case _: `hasil = 0`.',
        'Cetak nilai `hasil` ke layar konsol.',
      ],
      hint: {
        c: 'int a = 10;\nint b = 4;\nint kode = 1;\nint hasil = 0;\nswitch (kode) {\n    case 1: hasil = a + b; break;\n    case 2: hasil = a - b; break;\n    case 3: hasil = a * b; break;\n    default: hasil = 0; break;\n}\nprintf("Hasil: %d\\n", hasil);',
        cpp: 'int a = 10;\nint b = 4;\nint kode = 1;\nint hasil = 0;\nswitch (kode) {\n    case 1: hasil = a + b; break;\n    case 2: hasil = a - b; break;\n    case 3: hasil = a * b; break;\n    default: hasil = 0; break;\n}\ncout << "Hasil: " << hasil << endl;',
        python: 'a = 10\nb = 4\nkode = 1\nhasil = 0\nmatch kode:\n    case 1:\n        hasil = a + b\n    case 2:\n        hasil = a - b\n    case 3:\n        hasil = a * b\n    case _:\n        hasil = 0\nprint(f"Hasil: {hasil}")',
      },
      minimalCode: {
        c: `#include <stdio.h>

int main() {
    /* Tulis program kalkulator switch-case Anda di sini */

    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    // Tulis program kalkulator switch-case Anda di sini

    return 0;
}`,
        python: `# Tulis program kalkulator match-case Anda di sini
`,
      },
      unitTests: [
        {
          id: 'sw-ind-1',
          name: 'Kode 1: 10 + 4 = 14',
          description: 'Penjumlahan -> hasil = 14',
          inputOverrides: { a: 10, b: 4, kode: 1 },
          expectedVariables: { hasil: 14 },
          expectedOutputContains: ['14'],
        },
        {
          id: 'sw-ind-2',
          name: 'Kode 2: 10 - 4 = 6',
          description: 'Pengurangan -> hasil = 6',
          inputOverrides: { a: 10, b: 4, kode: 2 },
          expectedVariables: { hasil: 6 },
          expectedOutputContains: ['6'],
        },
        {
          id: 'sw-ind-3',
          name: 'Kode 3: 10 * 4 = 40',
          description: 'Perkalian -> hasil = 40',
          inputOverrides: { a: 10, b: 4, kode: 3 },
          expectedVariables: { hasil: 40 },
          expectedOutputContains: ['40'],
        },
        {
          id: 'sw-ind-4',
          name: 'Kode 7: Tidak valid -> 0',
          description: 'Default -> hasil = 0',
          inputOverrides: { a: 10, b: 4, kode: 7 },
          expectedVariables: { hasil: 0 },
        },
      ],
    },
  },

  // =========================================================================
  // 4. PERULANGAN FOR
  // =========================================================================
  for: {
    topicId: 'for',
    fillIn: {
      title: 'Tahap 1: Lengkapi Perulangan for — Penjumlahan Deret 1 sampai n',
      scenario:
        'Hitung jumlah seluruh bilangan bulat dari 1 hingga `n` (1 + 2 + 3 + ... + n) menggunakan perulangan `for`, lalu simpan hasilnya pada variabel `total`.',
      instructions: [
        'Lengkapi perulangan `for` pada bagian bertanda TODO.',
        'Pada setiap iterasi dari `i = 1` hingga `n` (inklusif), tambahkan `i` ke `total` (`total += i`).',
        'Ingat: di Python `range(1, n + 1)` karena batas akhir `range()` bersifat eksklusif!',
      ],
      hint: {
        c: 'for (int i = 1; i <= n; i++) {\n    total += i;\n}',
        cpp: 'for (int i = 1; i <= n; i++) {\n    total += i;\n}',
        python: 'for i in range(1, n + 1):\n    total += i',
      },
      starterCode: {
        c: `#include <stdio.h>

int main() {
    int n = 5;
    int total = 0;

    /* TODO: Tulis perulangan for dari i = 1 sampai i <= n untuk menjumlahkan i ke total */


    printf("Total: %d\\n", total);
    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    int n = 5;
    int total = 0;

    // TODO: Tulis perulangan for dari i = 1 sampai i <= n untuk menjumlahkan i ke total


    cout << "Total: " << total << endl;
    return 0;
}`,
        python: `n = 5
total = 0

# TODO: Tulis perulangan for i in range(...) untuk menjumlahkan i ke total


print(f"Total: {total}")`,
      },
      unitTests: [
        {
          id: 'for-fill-1',
          name: 'n = 5 -> 1+2+3+4+5 = 15',
          description: 'total = 15',
          inputOverrides: { n: 5 },
          expectedVariables: { total: 15 },
          expectedOutputContains: ['15'],
        },
        {
          id: 'for-fill-2',
          name: 'n = 10 -> 55',
          description: 'total = 55',
          inputOverrides: { n: 10 },
          expectedVariables: { total: 55 },
          expectedOutputContains: ['55'],
        },
        {
          id: 'for-fill-3',
          name: 'n = 1 -> 1',
          description: 'total = 1',
          inputOverrides: { n: 1 },
          expectedVariables: { total: 1 },
          expectedOutputContains: ['1'],
        },
      ],
    },

    debugCases: [
      {
        id: 'for-bug-1',
        title: 'Bug #1: Header for Salah Pemisah (Koma vs Titik Koma)',
        bugCategory: 'compile',
        symptom:
          'Header perulangan `for` gagal di-compile! Di C/C++ pemisah 3 bagian header `for` harus titik koma `;` (bukan koma `,`), sedangkan di Python harus memakai `in range(...):`.',
        hint: {
          c: 'Ganti tanda koma "," di dalam for(...) menjadi titik koma ";": for (int i = 1; i <= n; i++).',
          cpp: 'Ganti tanda koma "," di dalam for(...) menjadi titik koma ";": for (int i = 1; i <= n; i++).',
          python: 'Gunakan `for i in range(1, n + 1):` lengkap dengan kata kunci `in` dan titik dua `:`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int n = 4;
    int hasil = 0;
    for (int i = 1, i <= n, i++) {
        hasil += i * 2;
    }
    printf("Hasil: %d\\n", hasil);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int n = 4;
    int hasil = 0;
    for (int i = 1, i <= n, i++) {
        hasil += i * 2;
    }
    cout << "Hasil: " << hasil << endl;
    return 0;
}`,
          python: `n = 4
hasil = 0
for i range(1, n + 1)
    hasil += i * 2
print(f"Hasil: {hasil}")`,
        },
        unitTests: [
          {
            id: 'for-b1-t1',
            name: 'n = 4 -> 2+4+6+8 = 20',
            description: 'hasil = 20',
            inputOverrides: { n: 4 },
            expectedVariables: { hasil: 20 },
          },
          {
            id: 'for-b1-t2',
            name: 'n = 3 -> 2+4+6 = 12',
            description: 'hasil = 12',
            inputOverrides: { n: 3 },
            expectedVariables: { hasil: 12 },
          },
        ],
      },
      {
        id: 'for-bug-2',
        title: 'Bug #2: Variabel Akumulator Belum Dideklarasikan / Indentasi Loop',
        bugCategory: 'compile',
        symptom:
          'Program menghitung faktorial (`1 * 2 * ... * n`) gagal di-compile karena ada kesalahan deklarasi variabel atau penulisan blok perulangan.',
        hint: {
          c: 'Periksa apakah variabel `faktorial` sudah dideklarasikan dengan tipe `int` dan periksa tanda titik koma ";".',
          cpp: 'Tambahkan tipe data `int` saat mendeklarasikan `faktorial = 1;` dan pastikan setiap baris diakhiri ";".',
          python: 'Perhatikan tanda kurung `range` dan indentasi baris `faktorial *= i` di dalam `for`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int n = 5;
    faktorial = 1;
    for (int i = 1; i <= n; i++) {
        faktorial *= i
    }
    printf("Faktorial: %d\\n", faktorial);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int n = 5;
    faktorial = 1;
    for (int i = 1; i <= n; i++) {
        faktorial *= i
    }
    cout << "Faktorial: " << faktorial << endl;
    return 0;
}`,
          python: `n = 5
faktorial = 1
for i in range(1, n + 1):
faktorial *= i
print(f"Faktorial: {faktorial}")`,
        },
        unitTests: [
          {
            id: 'for-b2-t1',
            name: 'n = 5 -> 5! = 120',
            description: 'faktorial = 120',
            inputOverrides: { n: 5 },
            expectedVariables: { faktorial: 120 },
          },
          {
            id: 'for-b2-t2',
            name: 'n = 4 -> 4! = 24',
            description: 'faktorial = 24',
            inputOverrides: { n: 4 },
            expectedVariables: { faktorial: 24 },
          },
        ],
      },
      {
        id: 'for-bug-3',
        title: 'Bug #3: Bug Logika Off-By-One (Kurang 1 Iterasi)',
        bugCategory: 'logic',
        symptom:
          'Kode ini lolos kompilasi tanpa error, tetapi hasil penjumlahan 1 sampai `n` selalu kurang `n` (misal untuk n = 5 hasilnya 10, bukan 15)! Temukan kesalahan batas akhir perulangannya.',
        hint: {
          c: 'Kondisi `i < n` berhenti di `i = 4`. Ubah menjadi `i <= n` agar nilai `n` ikut dijumlahkan.',
          cpp: 'Kondisi `i < n` berhenti di `i = 4`. Ubah menjadi `i <= n` agar nilai `n` ikut dijumlahkan.',
          python: 'Fungsi `range(1, n)` berhenti pada `n - 1`. Ubah menjadi `range(1, n + 1)`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int n = 5;
    int jumlah = 0;
    for (int i = 1; i < n; i++) {
        jumlah += i;
    }
    printf("Jumlah: %d\\n", jumlah);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int n = 5;
    int jumlah = 0;
    for (int i = 1; i < n; i++) {
        jumlah += i;
    }
    cout << "Jumlah: " << jumlah << endl;
    return 0;
}`,
          python: `n = 5
jumlah = 0
for i in range(1, n):
    jumlah += i
print(f"Jumlah: {jumlah}")`,
        },
        unitTests: [
          {
            id: 'for-b3-t1',
            name: 'n = 5 -> 15',
            description: '1+2+3+4+5 = 15 (bukan 10)',
            inputOverrides: { n: 5 },
            expectedVariables: { jumlah: 15 },
          },
          {
            id: 'for-b3-t2',
            name: 'n = 6 -> 21',
            description: '1+2+3+4+5+6 = 21',
            inputOverrides: { n: 6 },
            expectedVariables: { jumlah: 21 },
          },
        ],
      },
    ],

    independent: {
      title: 'Tahap 3: Coding Mandiri — Jumlah Bilangan Genap dari 1 sampai batas',
      scenario:
        'Bangun program lengkap dari nol untuk menjumlahkan HANYA bilangan genap (habis dibagi 2, yaitu `i % 2 == 0`) dari 1 hingga `batas`, dan hitung pula berapa banyak bilangan genap yang ditemukan pada variabel `banyak`.',
      requirements: [
        'Buat variabel `batas` (misal `10`), `jumlahGenap` (awal `0`), dan `banyak` (awal `0`).',
        'Gunakan perulangan `for` dari `1` sampai `batas` (inklusif).',
        'Di dalam loop, gunakan `if (i % 2 == 0)` untuk menambahkan `i` ke `jumlahGenap` dan menambah `banyak` sebesar `1`.',
        'Cetak nilai `jumlahGenap` ke layar konsol.',
      ],
      hint: {
        c: 'int batas = 10;\nint jumlahGenap = 0;\nint banyak = 0;\nfor (int i = 1; i <= batas; i++) {\n    if (i % 2 == 0) {\n        jumlahGenap += i;\n        banyak++;\n    }\n}\nprintf("Jumlah Genap: %d\\n", jumlahGenap);',
        cpp: 'int batas = 10;\nint jumlahGenap = 0;\nint banyak = 0;\nfor (int i = 1; i <= batas; i++) {\n    if (i % 2 == 0) {\n        jumlahGenap += i;\n        banyak++;\n    }\n}\ncout << "Jumlah Genap: " << jumlahGenap << endl;',
        python: 'batas = 10\njumlahGenap = 0\nbanyak = 0\nfor i in range(1, batas + 1):\n    if i % 2 == 0:\n        jumlahGenap += i\n        banyak += 1\nprint(f"Jumlah Genap: {jumlahGenap}")',
      },
      minimalCode: {
        c: `#include <stdio.h>

int main() {
    /* Tulis program jumlah bilangan genap Anda di sini */

    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    // Tulis program jumlah bilangan genap Anda di sini

    return 0;
}`,
        python: `# Tulis program jumlah bilangan genap Anda di sini
`,
      },
      unitTests: [
        {
          id: 'for-ind-1',
          name: 'batas = 10 -> 2+4+6+8+10 = 30 (5 angka)',
          description: 'jumlahGenap = 30, banyak = 5',
          inputOverrides: { batas: 10 },
          expectedVariables: { jumlahGenap: 30, banyak: 5 },
          expectedOutputContains: ['30'],
        },
        {
          id: 'for-ind-2',
          name: 'batas = 7 -> 2+4+6 = 12 (3 angka)',
          description: 'jumlahGenap = 12, banyak = 3',
          inputOverrides: { batas: 7 },
          expectedVariables: { jumlahGenap: 12, banyak: 3 },
          expectedOutputContains: ['12'],
        },
        {
          id: 'for-ind-3',
          name: 'batas = 1 -> 0 (0 angka)',
          description: 'jumlahGenap = 0, banyak = 0',
          inputOverrides: { batas: 1 },
          expectedVariables: { jumlahGenap: 0, banyak: 0 },
        },
      ],
    },
  },

  // =========================================================================
  // 5. PERULANGAN WHILE (PRE-TEST)
  // =========================================================================
  while: {
    topicId: 'while',
    fillIn: {
      title: 'Tahap 1: Lengkapi Perulangan while — Pengisian Tangki Air Otomatis',
      scenario:
        'Pompa air mengisi tangki selama volume `air < kapasitas`. Setiap 1 putaran pompa, volume `air` bertambah sebesar `debit` dan penghitung `putaran` bertambah 1. Jika tangki sudah penuh sejak awal (`air >= kapasitas`), pompa tidak menyala sama sekali (`putaran = 0`).',
      instructions: [
        'Lengkapi perulangan `while` pada bagian TODO dengan kondisi `air < kapasitas`.',
        'Di dalam blok `while`, tambahkan `debit` ke `air` (`air += debit`) dan tambah `putaran` sebanyak `1`.',
        'Uji dengan tombol "Cek Uji Kasus" termasuk kasus saat tangki sudah penuh sejak awal (0 iterasi).',
      ],
      hint: {
        c: 'while (air < kapasitas) {\n    air += debit;\n    putaran++;\n}',
        cpp: 'while (air < kapasitas) {\n    air += debit;\n    putaran++;\n}',
        python: 'while air < kapasitas:\n    air += debit\n    putaran += 1',
      },
      starterCode: {
        c: `#include <stdio.h>

int main() {
    int air = 20;
    int kapasitas = 100;
    int debit = 25;
    int putaran = 0;

    /* TODO: Tulis perulangan while selama air < kapasitas */


    printf("Putaran: %d, Air Akhir: %d\\n", putaran, air);
    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    int air = 20;
    int kapasitas = 100;
    int debit = 25;
    int putaran = 0;

    // TODO: Tulis perulangan while selama air < kapasitas


    cout << "Putaran: " << putaran << ", Air Akhir: " << air << endl;
    return 0;
}`,
        python: `air = 20
kapasitas = 100
debit = 25
putaran = 0

# TODO: Tulis perulangan while selama air < kapasitas


print(f"Putaran: {putaran}, Air Akhir: {air}")`,
      },
      unitTests: [
        {
          id: 'wh-fill-1',
          name: 'Awal 20L, kapasitas 100L, debit 25L -> 4 putaran (120L)',
          description: '20 -> 45 -> 70 -> 95 -> 120 (4 putaran)',
          inputOverrides: { air: 20, kapasitas: 100, debit: 25 },
          expectedVariables: { putaran: 4, air: 120 },
        },
        {
          id: 'wh-fill-2',
          name: 'Sudah penuh sejak awal (100L) -> 0 putaran',
          description: 'Pre-test while: kondisi langsung salah -> 0 iterasi',
          inputOverrides: { air: 100, kapasitas: 100, debit: 25 },
          expectedVariables: { putaran: 0, air: 100 },
        },
        {
          id: 'wh-fill-3',
          name: 'Awal 50L, kapasitas 90L, debit 20L -> 2 putaran (90L)',
          description: '50 -> 70 -> 90 (2 putaran)',
          inputOverrides: { air: 50, kapasitas: 90, debit: 20 },
          expectedVariables: { putaran: 2, air: 90 },
        },
      ],
    },

    debugCases: [
      {
        id: 'wh-bug-1',
        title: 'Bug #1: Gagal Compile (Kondisi Tanpa Kurung / Lupa Titik Dua)',
        bugCategory: 'compile',
        symptom:
          'Program hitung mundur roket gagal di-compile karena penulisan header `while` melanggar aturan baku bahasa.',
        hint: {
          c: 'Di bahasa C, kondisi while wajib di dalam tanda kurung `(...)` dan blok menggunakan `{ ... }`.',
          cpp: 'Di C++, kondisi while wajib di dalam tanda kurung `(...)` dan setiap pernyataan diakhiri `;`.',
          python: 'Di Python, baris `while hitung > 0:` wajib diakhiri titik dua `:` dan tidak memakai kurung kurawal `{ }`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int hitung = 3;
    int langkah = 0;
    while hitung > 0 {
        hitung--;
        langkah++;
    }
    printf("Langkah: %d\\n", langkah);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int hitung = 3;
    int langkah = 0;
    while hitung > 0 {
        hitung--;
        langkah++;
    }
    cout << "Langkah: " << langkah << endl;
    return 0;
}`,
          python: `hitung = 3
langkah = 0
while hitung > 0
    hitung -= 1
    langkah += 1
print(f"Langkah: {langkah}")`,
        },
        unitTests: [
          {
            id: 'wh-b1-t1',
            name: 'hitung = 3 -> 3 langkah, hitung akhir 0',
            description: 'langkah = 3, hitung = 0',
            inputOverrides: { hitung: 3 },
            expectedVariables: { langkah: 3, hitung: 0 },
          },
          {
            id: 'wh-b1-t2',
            name: 'hitung = 0 -> 0 langkah',
            description: 'Pre-test langsung berhenti',
            inputOverrides: { hitung: 0 },
            expectedVariables: { langkah: 0, hitung: 0 },
          },
        ],
      },
      {
        id: 'wh-bug-2',
        title: 'Bug #2: Salah Operator (Python ++ / C++ Kurung Tidak Tutup)',
        bugCategory: 'compile',
        symptom:
          'Program menabung harian gagal di-compile! Baca pesan error di Konsol Compiler untuk mengetahui operator atau tanda baca yang tidak valid.',
        hint: {
          c: 'Periksa tanda kurung penutup ")" pada kondisi while dan tanda ";" di akhir baris.',
          cpp: 'Periksa tanda kurung penutup ")" pada kondisi while dan pastikan `using namespace std;` lengkap.',
          python: 'Python TIDAK mengenal operator `++`! Ganti `hari++` menjadi `hari += 1`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int tabungan = 0;
    int target = 50000;
    int hari = 0;
    while (tabungan < target {
        tabungan += 10000;
        hari++;
    }
    printf("Hari: %d\\n", hari);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int tabungan = 0;
    int target = 50000;
    int hari = 0;
    while (tabungan < target {
        tabungan += 10000;
        hari++;
    }
    cout << "Hari: " << hari << endl;
    return 0;
}`,
          python: `tabungan = 0
target = 50000
hari = 0
while tabungan < target:
    tabungan += 10000
    hari++
print(f"Hari: {hari}")`,
        },
        unitTests: [
          {
            id: 'wh-b2-t1',
            name: 'Target 50.000 -> 5 hari',
            description: 'hari = 5, tabungan = 50000',
            inputOverrides: { target: 50000 },
            expectedVariables: { hari: 5, tabungan: 50000 },
          },
          {
            id: 'wh-b2-t2',
            name: 'Target 30.000 -> 3 hari',
            description: 'hari = 3, tabungan = 30000',
            inputOverrides: { target: 30000 },
            expectedVariables: { hari: 3, tabungan: 30000 },
          },
        ],
      },
      {
        id: 'wh-bug-3',
        title: 'Bug #3: Bug Logika Infinite Loop (Lupa Update Variabel Kondisi)',
        bugCategory: 'logic',
        symptom:
          'Program ini berhasil di-compile tetapi terkena peringatan Infinite Loop (berjalan terus tanpa berhenti)! Amati variabel di dalam kondisi `while` dan tambahkan pembaruan yang hilang.',
        hint: {
          c: 'Kondisi memeriksa `baterai < 100`, tetapi di dalam loop nilai `baterai` tidak pernah ditambah `20` (`baterai += 20;`)!',
          cpp: 'Tambahkan `baterai += 20;` di dalam blok while agar nilai baterai terus naik hingga mencapai 100.',
          python: 'Tambahkan `baterai += 20` di dalam blok `while` agar kondisi `baterai < 100` akhirnya menjadi False.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int baterai = 40;
    int menit = 0;
    while (baterai < 100) {
        menit += 10;
    }
    printf("Menit: %d, Baterai: %d\\n", menit, baterai);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int baterai = 40;
    int menit = 0;
    while (baterai < 100) {
        menit += 10;
    }
    cout << "Menit: " << menit << ", Baterai: " << baterai << endl;
    return 0;
}`,
          python: `baterai = 40
menit = 0
while baterai < 100:
    menit += 10
print(f"Menit: {menit}, Baterai: {baterai}")`,
        },
        unitTests: [
          {
            id: 'wh-b3-t1',
            name: 'Baterai awal 40% -> 3 sesi (30 menit, 100%)',
            description: '40 -> 60 -> 80 -> 100 (menit = 30)',
            inputOverrides: { baterai: 40 },
            expectedVariables: { menit: 30, baterai: 100 },
          },
          {
            id: 'wh-b3-t2',
            name: 'Baterai awal 80% -> 1 sesi (10 menit, 100%)',
            description: '80 -> 100 (menit = 10)',
            inputOverrides: { baterai: 80 },
            expectedVariables: { menit: 10, baterai: 100 },
          },
        ],
      },
    ],

    independent: {
      title: 'Tahap 3: Coding Mandiri — Simulasi Pengurangan Stok Barang',
      scenario:
        'Gudang koperasi memiliki `stok` buku dan setiap hari terjual sebanyak `terjualPerHari`. Selama `stok >= terjualPerHari`, kurangi `stok` sebesar `terjualPerHari` dan tambah penghitung `hari` sebanyak 1. Di akhir program, `stok` menyimpan sisa buku dan `hari` menyimpan berapa hari stok bertahan.',
      requirements: [
        'Buat variabel `stok` (misal 25), `terjualPerHari` (misal 6), dan `hari` (awal 0).',
        'Gunakan perulangan `while` dengan kondisi `stok >= terjualPerHari`.',
        'Di dalam loop: kurangi `stok -= terjualPerHari` dan tambah `hari` sebesar `1`.',
        'Cetak nilai `hari` dan sisa `stok` ke konsol.',
      ],
      hint: {
        c: 'int stok = 25;\nint terjualPerHari = 6;\nint hari = 0;\nwhile (stok >= terjualPerHari) {\n    stok -= terjualPerHari;\n    hari++;\n}\nprintf("Hari: %d, Sisa: %d\\n", hari, stok);',
        cpp: 'int stok = 25;\nint terjualPerHari = 6;\nint hari = 0;\nwhile (stok >= terjualPerHari) {\n    stok -= terjualPerHari;\n    hari++;\n}\ncout << "Hari: " << hari << ", Sisa: " << stok << endl;',
        python: 'stok = 25\nterjualPerHari = 6\nhari = 0\nwhile stok >= terjualPerHari:\n    stok -= terjualPerHari\n    hari += 1\nprint(f"Hari: {hari}, Sisa: {stok}")',
      },
      minimalCode: {
        c: `#include <stdio.h>

int main() {
    /* Tulis program simulasi stok while Anda di sini */

    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    // Tulis program simulasi stok while Anda di sini

    return 0;
}`,
        python: `# Tulis program simulasi stok while Anda di sini
`,
      },
      unitTests: [
        {
          id: 'wh-ind-1',
          name: 'Stok 25, terjual 6/hari -> 4 hari, sisa 1',
          description: '25 -> 19 -> 13 -> 7 -> 1 (4 hari)',
          inputOverrides: { stok: 25, terjualPerHari: 6 },
          expectedVariables: { hari: 4, stok: 1 },
        },
        {
          id: 'wh-ind-2',
          name: 'Stok 12, terjual 4/hari -> 3 hari, sisa 0',
          description: '12 -> 8 -> 4 -> 0 (3 hari)',
          inputOverrides: { stok: 12, terjualPerHari: 4 },
          expectedVariables: { hari: 3, stok: 0 },
        },
        {
          id: 'wh-ind-3',
          name: 'Stok 3, terjual 5/hari -> 0 hari, sisa 3',
          description: 'Kondisi langsung salah -> 0 iterasi',
          inputOverrides: { stok: 3, terjualPerHari: 5 },
          expectedVariables: { hari: 0, stok: 3 },
        },
      ],
    },
  },

  // =========================================================================
  // 6. PERULANGAN DO-WHILE (POST-TEST)
  // =========================================================================
  'do-while': {
    topicId: 'do-while',
    fillIn: {
      title: 'Tahap 1: Lengkapi Post-Test do-while — Pengisian Energi Robot',
      scenario:
        'Robot wajib menjalani MINIMAL 1 sesi pengisian daya (+20% energi, `sesi` bertambah 1) sebelum mengecek apakah `energi < target`. Bahkan jika `energi` sudah >= `target` sejak awal, 1 sesi kalibrasi tetap dijalankan (ciri khas post-test).',
      instructions: [
        'Lengkapi blok `do { ... } while (energi < target);` di C/C++ (wajib ada `;` setelah while!).',
        'Di Python (yang tidak punya keyword `do-while`), gunakan pola emulasi post-test: `while True:` lalu tambah energi & sesi, kemudian `if energi >= target: break`.',
        'Uji dengan tombol "Cek Uji Kasus" termasuk kasus saat energi awal sudah 100% (tetap 1 sesi!).',
      ],
      hint: {
        c: 'do {\n    energi += 20;\n    sesi++;\n} while (energi < target);',
        cpp: 'do {\n    energi += 20;\n    sesi++;\n} while (energi < target);',
        python: 'while True:\n    energi += 20\n    sesi += 1\n    if energi >= target:\n        break',
      },
      starterCode: {
        c: `#include <stdio.h>

int main() {
    int energi = 30;
    int target = 80;
    int sesi = 0;

    /* TODO: Tulis perulangan do { ... } while (energi < target); */


    printf("Sesi: %d, Energi: %d\\n", sesi, energi);
    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    int energi = 30;
    int target = 80;
    int sesi = 0;

    // TODO: Tulis perulangan do { ... } while (energi < target);


    cout << "Sesi: " << sesi << ", Energi: " << energi << endl;
    return 0;
}`,
        python: `energi = 30
target = 80
sesi = 0

# TODO: Tulis pola post-test (while True: ... if energi >= target: break)


print(f"Sesi: {sesi}, Energi: {energi}")`,
      },
      unitTests: [
        {
          id: 'dw-fill-1',
          name: 'Energi 30, target 80 -> 3 sesi (energi 90)',
          description: '30 -> 50 -> 70 -> 90 (3 sesi)',
          inputOverrides: { energi: 30, target: 80 },
          expectedVariables: { sesi: 3, energi: 90 },
        },
        {
          id: 'dw-fill-2',
          name: 'Energi sudah penuh (90 >= 80) -> TETAP 1 sesi (110)',
          description: 'Ciri post-test: minimal berjalan 1 kali walau kondisi awal salah!',
          inputOverrides: { energi: 90, target: 80 },
          expectedVariables: { sesi: 1, energi: 110 },
        },
        {
          id: 'dw-fill-3',
          name: 'Energi 60, target 80 -> 1 sesi (80)',
          description: '60 -> 80 (1 sesi, lalu berhenti)',
          inputOverrides: { energi: 60, target: 80 },
          expectedVariables: { sesi: 1, energi: 80 },
        },
      ],
    },

    debugCases: [
      {
        id: 'dw-bug-1',
        title: 'Bug #1: Lupa Titik Koma (;) Setelah } while (...)',
        bugCategory: 'compile',
        symptom:
          'Program do-while gagal di-compile! Ini adalah kesalahan paling sering dialami pemula di C/C++ (lupa ";" di ujung `} while (kondisi);`) dan di Python (salah menulis kata kunci `do` atau lupa `:` pada `while True:`).',
        hint: {
          c: 'Penutup `do-while` WAJIB diakhiri tanda titik koma `;`: `} while (poin < 50);`',
          cpp: 'Penutup `do-while` WAJIB diakhiri tanda titik koma `;`: `} while (poin < 50);`',
          python: 'Python tidak memiliki kata kunci `do { ... }`. Ganti dengan `while True:` lalu `if poin >= 50: break`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int poin = 10;
    int ronde = 0;
    do {
        poin += 15;
        ronde++;
    } while (poin < 50)
    printf("Ronde: %d, Poin: %d\\n", ronde, poin);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int poin = 10;
    int ronde = 0;
    do {
        poin += 15;
        ronde++;
    } while (poin < 50)
    cout << "Ronde: " << ronde << ", Poin: " << poin << endl;
    return 0;
}`,
          python: `poin = 10
ronde = 0
do:
    poin += 15
    ronde += 1
while poin < 50
print(f"Ronde: {ronde}, Poin: {poin}")`,
        },
        unitTests: [
          {
            id: 'dw-b1-t1',
            name: 'Poin awal 10 -> 3 ronde (poin 55)',
            description: '10 -> 25 -> 40 -> 55',
            inputOverrides: { poin: 10 },
            expectedVariables: { ronde: 3, poin: 55 },
          },
          {
            id: 'dw-b1-t2',
            name: 'Poin awal 60 -> tetap 1 ronde (poin 75)',
            description: 'Post-test tetap jalan 1 kali',
            inputOverrides: { poin: 60 },
            expectedVariables: { ronde: 1, poin: 75 },
          },
        ],
      },
      {
        id: 'dw-bug-2',
        title: 'Bug #2: Header / Namespace Hilang & Variabel Belum Dideklarasi',
        bugCategory: 'compile',
        symptom:
          'Program penghitung putaran lari gagal di-compile karena ada komponen struktur wajib yang hilang. Baca pesan error compiler baris demi baris untuk memperbaikinya.',
        hint: {
          c: 'Deklarasikan variabel `putaran` dengan tipe `int` sebelum blok `do`.',
          cpp: 'Periksa apakah `using namespace std;` sudah ditulis (atau gunakan `std::cout`) dan deklarasikan `int putaran = 0;`.',
          python: 'Perhatikan `True` di Python harus berhuruf kapital T (`while True:`), dan variabel `putaran` harus diinisialisasi `0` sebelum `+= 1`.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int jarak = 0;
    int target = 600;
    do {
        jarak += 200;
        putaran++;
    } while (jarak < target);
    printf("Putaran: %d\\n", putaran);
    return 0;
}`,
          cpp: `#include <iostream>

int main() {
    int jarak = 0;
    int target = 600;
    do {
        jarak += 200;
        putaran++;
    } while (jarak < target);
    cout << "Putaran: " << putaran << endl;
    return 0;
}`,
          python: `jarak = 0
target = 600
while true:
    jarak += 200
    putaran += 1
    if jarak >= target:
        break
print(f"Putaran: {putaran}")`,
        },
        unitTests: [
          {
            id: 'dw-b2-t1',
            name: 'Target 600m -> 3 putaran',
            description: '200 -> 400 -> 600 (3 putaran)',
            inputOverrides: { jarak: 0, target: 600 },
            expectedVariables: { putaran: 3, jarak: 600 },
          },
          {
            id: 'dw-b2-t2',
            name: 'Sudah 700m -> tetap 1 putaran (900m)',
            description: 'Post-test tetap menjalankan 1 putaran',
            inputOverrides: { jarak: 700, target: 600 },
            expectedVariables: { putaran: 1, jarak: 900 },
          },
        ],
      },
      {
        id: 'dw-bug-3',
        title: 'Bug #3: Bug Logika (Pre-Test Dipakai Padahal Wajib Post-Test)',
        bugCategory: 'logic',
        symptom:
          'Program ini lolos compile dan lulus kasus normal, tetapi GAGAL ketika `skor` awal sudah 100! Mesin tes diagnostik wajib menjalankan minimal 1 kali pemeriksaan (`cek = 1`, `skor += 10`). Ubah menjadi pola post-test yang benar!',
        hint: {
          c: 'Ubah `while (skor < 100) { ... }` menjadi `do { ... } while (skor < 100);` agar berjalan minimal 1 kali.',
          cpp: 'Ubah `while (skor < 100) { ... }` menjadi `do { ... } while (skor < 100);` agar berjalan minimal 1 kali.',
          python: 'Ubah `while skor < 100:` menjadi `while True:`, lakukan aksi dulu, lalu `if skor >= 100: break` di akhir blok.',
        },
        buggyCode: {
          c: `#include <stdio.h>

int main() {
    int skor = 100;
    int cek = 0;
    while (skor < 100) {
        skor += 10;
        cek++;
    }
    printf("Cek: %d, Skor: %d\\n", cek, skor);
    return 0;
}`,
          cpp: `#include <iostream>
using namespace std;

int main() {
    int skor = 100;
    int cek = 0;
    while (skor < 100) {
        skor += 10;
        cek++;
    }
    cout << "Cek: " << cek << ", Skor: " << skor << endl;
    return 0;
}`,
          python: `skor = 100
cek = 0
while skor < 100:
    skor += 10
    cek += 1
print(f"Cek: {cek}, Skor: {skor}")`,
        },
        unitTests: [
          {
            id: 'dw-b3-t1',
            name: 'Skor awal 100 -> Tetap 1 kali cek (skor 110)',
            description: 'Wajib post-test: minimal 1 kali eksekusi',
            inputOverrides: { skor: 100 },
            expectedVariables: { cek: 1, skor: 110 },
          },
          {
            id: 'dw-b3-t2',
            name: 'Skor awal 70 -> 3 kali cek (skor 100)',
            description: '70 -> 80 -> 90 -> 100 (cek = 3)',
            inputOverrides: { skor: 70 },
            expectedVariables: { cek: 3, skor: 100 },
          },
        ],
      },
    ],

    independent: {
      title: 'Tahap 3: Coding Mandiri — Simulasi Pengiriman Paket (Minimal 1 Trip)',
      scenario:
        'Kurir sekolah wajib melakukan MINIMAL 1 kali perjalanan pengiriman (`trip` bertambah 1) yang mengangkut `muatan` paket setiap trip sehingga `terkirim` bertambah sebesar `muatan`. Pengiriman diulang selama `terkirim < totalPaket` (post-test).',
      requirements: [
        'Buat variabel `terkirim` (misal 0), `totalPaket` (misal 15), `muatan` (misal 6), dan `trip` (awal 0).',
        'Gunakan `do { ... } while (terkirim < totalPaket);` di C/C++ atau `while True:` + `if terkirim >= totalPaket: break` di Python.',
        'Di dalam loop, tambahkan `terkirim += muatan` dan tambah `trip` sebanyak `1`.',
        'Cetak nilai `trip` dan `terkirim` ke konsol.',
      ],
      hint: {
        c: 'int terkirim = 0;\nint totalPaket = 15;\nint muatan = 6;\nint trip = 0;\ndo {\n    terkirim += muatan;\n    trip++;\n} while (terkirim < totalPaket);\nprintf("Trip: %d, Terkirim: %d\\n", trip, terkirim);',
        cpp: 'int terkirim = 0;\nint totalPaket = 15;\nint muatan = 6;\nint trip = 0;\ndo {\n    terkirim += muatan;\n    trip++;\n} while (terkirim < totalPaket);\ncout << "Trip: " << trip << ", Terkirim: " << terkirim << endl;',
        python: 'terkirim = 0\ntotalPaket = 15\nmuatan = 6\ntrip = 0\nwhile True:\n    terkirim += muatan\n    trip += 1\n    if terkirim >= totalPaket:\n        break\nprint(f"Trip: {trip}, Terkirim: {terkirim}")',
      },
      minimalCode: {
        c: `#include <stdio.h>

int main() {
    /* Tulis program post-test do-while Anda di sini */

    return 0;
}`,
        cpp: `#include <iostream>
using namespace std;

int main() {
    // Tulis program post-test do-while Anda di sini

    return 0;
}`,
        python: `# Tulis program post-test (while True + break) Anda di sini
`,
      },
      unitTests: [
        {
          id: 'dw-ind-1',
          name: '0 terkirim, target 15, muatan 6 -> 3 trip (18 terkirim)',
          description: '6 -> 12 -> 18 (3 trip)',
          inputOverrides: { terkirim: 0, totalPaket: 15, muatan: 6 },
          expectedVariables: { trip: 3, terkirim: 18 },
        },
        {
          id: 'dw-ind-2',
          name: 'Sudah 20 >= 15 -> Tetap 1 trip (26 terkirim)',
          description: 'Ciri khas post-test: minimal 1 trip tetap berjalan',
          inputOverrides: { terkirim: 20, totalPaket: 15, muatan: 6 },
          expectedVariables: { trip: 1, terkirim: 26 },
        },
        {
          id: 'dw-ind-3',
          name: '0 terkirim, target 10, muatan 5 -> 2 trip (10 terkirim)',
          description: '5 -> 10 (2 trip)',
          inputOverrides: { terkirim: 0, totalPaket: 10, muatan: 5 },
          expectedVariables: { trip: 2, terkirim: 10 },
        },
      ],
    },
  },
};
