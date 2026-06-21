# Kalkulator Nexa

**Kalkulator Nexa** adalah aplikasi kalkulator modern dan futuristik berbasis **HTML, CSS, dan JavaScript**. Aplikasi ini dibuat agar mudah diakses, ringan, responsif, dan dapat langsung dijalankan tanpa server, database, XAMPP, Node.js, ataupun Java.

Watermark aplikasi: **Edy Gunawan**

---

## 1. Cara Menjalankan

1. Ekstrak file ZIP aplikasi.
2. Buka folder `KalkulatorNexa`.
3. Klik dua kali file:

```text
index.html
```

4. Aplikasi akan langsung terbuka di browser.

Aplikasi dapat dijalankan menggunakan browser modern seperti Google Chrome, Microsoft Edge, Mozilla Firefox, atau Safari.

---

## 2. Teknologi yang Digunakan

- HTML5 untuk struktur halaman.
- CSS3 untuk tampilan modern, responsif, glassmorphism, dan layout futuristik.
- JavaScript untuk logika kalkulator, konversi satuan, BMI, simulasi pinjaman, penyimpanan riwayat, dan export CSV.
- LocalStorage browser untuk menyimpan riwayat, tema, mode sudut, dan memori kalkulator.

---

## 3. Struktur Folder

```text
KalkulatorNexa/
├── index.html
├── manifest.webmanifest
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── app.js
    └── img/
        ├── favicon.svg
        ├── logo.svg
        └── profile-icon.svg
```

---

## 4. Fitur Utama

### A. Kalkulator Standar

- Penjumlahan
- Pengurangan
- Perkalian
- Pembagian
- Persentase
- Tanda kurung
- Desimal
- Hapus satu karakter
- Reset semua input
- Copy hasil

### B. Kalkulator Ilmiah

- Sinus `sin`
- Cosinus `cos`
- Tangen `tan`
- Akar kuadrat `sqrt`
- Logaritma basis 10 `log`
- Logaritma natural `ln`
- Pangkat `xʸ`
- Faktorial `x!`
- Konstanta π
- Konstanta e
- Mode sudut DEG dan RAD

### C. Fitur Memori

- `MC` untuk menghapus memori.
- `MR` untuk mengambil nilai memori.
- `M+` untuk menambahkan hasil ke memori.
- `M-` untuk mengurangi memori dengan hasil aktif.

### D. Konverter Satuan

Aplikasi mendukung beberapa jenis konversi:

- Panjang
- Berat/massa
- Suhu
- Luas
- Volume

### E. Kalkulator BMI

Menghitung indeks massa tubuh berdasarkan:

- Berat badan dalam kilogram.
- Tinggi badan dalam sentimeter.

Hasil akan menampilkan nilai BMI dan kategori kondisi tubuh.

### F. Kalkulator Pinjaman

Fitur ini dapat digunakan untuk menghitung estimasi cicilan bulanan berdasarkan:

- Jumlah pinjaman.
- Persentase bunga per tahun.
- Tenor dalam bulan.

Hasil yang ditampilkan:

- Cicilan per bulan.
- Total pembayaran.
- Total bunga.

### G. Riwayat Perhitungan

- Setiap hasil perhitungan utama otomatis masuk ke riwayat.
- Riwayat tersimpan di browser menggunakan LocalStorage.
- Riwayat dapat diklik untuk digunakan ulang.
- Riwayat dapat diekspor ke file CSV.
- Riwayat dapat dihapus seluruhnya.

### H. Tampilan dan Aksesibilitas

- Tampilan modern futuristik.
- Efek glassmorphism.
- Responsif untuk desktop, tablet, dan ponsel.
- Logo pada tab browser/favicon.
- Icon profile pada header.
- Watermark nama **Edy Gunawan**.
- Mode tema gelap dan terang.

---

## 5. Cara Menggunakan Kalkulator

1. Buka aplikasi melalui `index.html`.
2. Gunakan tombol angka dan operator.
3. Tekan tombol `=` untuk mendapatkan hasil akhir.
4. Hasil otomatis masuk ke menu **Riwayat**.
5. Gunakan tombol `Copy` untuk menyalin hasil.
6. Gunakan menu samping untuk berpindah ke Konverter, BMI, Pinjaman, atau Riwayat.

---

## 6. Keyboard Shortcut

Aplikasi juga mendukung input dari keyboard:

```text
0-9     : Input angka
+ - * / : Operator matematika
( )     : Tanda kurung
.       : Desimal
Enter   : Hitung hasil
=       : Hitung hasil
Backspace : Hapus satu karakter
Escape  : Reset kalkulator
%       : Persentase
```

---

## 7. Penyimpanan Data

Aplikasi tidak menggunakan database eksternal. Data disimpan secara lokal di browser dengan LocalStorage.

Data yang disimpan:

- Riwayat perhitungan.
- Tema terang/gelap.
- Mode sudut DEG/RAD.
- Nilai memori kalkulator.

Catatan: jika cache atau data browser dihapus, riwayat aplikasi juga dapat ikut terhapus.

---

## 8. Kelebihan Aplikasi

- Tidak perlu instalasi tambahan.
- Tidak membutuhkan internet.
- Tidak membutuhkan server.
- Tidak membutuhkan database.
- Mudah dipindahkan ke flashdisk atau laptop lain.
- Cocok untuk tugas praktikum, presentasi, portofolio, dan pengembangan lanjutan.

---

## 9. Kustomisasi

### Mengganti Nama Watermark

Buka file:

```text
index.html
```

Cari teks:

```text
Edy Gunawan
```

Lalu ubah sesuai nama yang diinginkan.

### Mengganti Logo

Logo tersimpan di folder:

```text
assets/img/
```

File yang dapat diganti:

```text
favicon.svg
logo.svg
profile-icon.svg
```

### Mengubah Warna Tema

Buka file:

```text
assets/css/style.css
```

Ubah bagian variabel warna di selector:

```css
:root
```

---

## 10. Catatan Pengembangan

Aplikasi ini menggunakan parser ekspresi matematika sederhana berbasis tokenisasi, Reverse Polish Notation, dan evaluasi stack. Dengan pendekatan ini, kalkulator tidak hanya membaca angka tunggal, tetapi juga mampu menghitung ekspresi gabungan seperti:

```text
sqrt(144)+25
sin(30)+cos(60)
2^8+10!
(1500000*12)/100
```

---

## 11. Identitas Aplikasi

Nama aplikasi: **Kalkulator Nexa**  
Versi: **1.0.0**  
Watermark: **Edy Gunawan**  
Jenis aplikasi: **Static Web Application**  
Bahasa utama: **HTML, CSS, JavaScript**

---

## 12. Lisensi Penggunaan

Aplikasi ini dapat digunakan dan dimodifikasi untuk kebutuhan pembelajaran, tugas kampus, portofolio, dan demonstrasi aplikasi web sederhana.
