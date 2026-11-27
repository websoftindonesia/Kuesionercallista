# Kuesioner Project Brief Kesehatan Digital

Paket ini memakai **Google Apps Script** untuk menyajikan website dan menerima isian, serta **Google Sheets** sebagai database. Spreadsheet respons dibuat otomatis ketika `setup()` dijalankan pertama kali.

## Isi paket

- `Code.gs` — backend Apps Script, validasi dasar, dan penulisan respons ke Sheets.
- `Index.html` — formulir responsif berisi 17 pertanyaan.

## Pemasangan

1. Masuk ke [Google Apps Script](https://script.google.com/) dengan akun Google yang akan memiliki spreadsheet data.
2. Pilih **New project**. Pada file `Code.gs`, ganti isi awal dengan isi berkas `Code.gs` dari paket ini.
3. Klik **+** di sebelah Files → **HTML**, beri nama persis `Index`, lalu ganti isinya dengan `Index.html` dari paket ini.
4. Pilih fungsi `setup` pada menu fungsi, lalu klik **Run**. Berikan izin yang diminta agar skrip dapat membuat spreadsheet. URL spreadsheet akan muncul di log eksekusi (**Execution log**). Simpan URL tersebut sebagai tautan admin/pengelola.
5. Pilih **Deploy** → **New deployment**. Pilih jenis **Web app**.
6. Atur **Execute as: Me** supaya form dapat menambahkan baris ke spreadsheet milik Anda. Atur akses sesuai kebutuhan; untuk form kelas yang bisa diisi publik, pilih **Anyone** jika opsi itu tersedia pada akun/domain Anda.
7. Klik **Deploy**, selesaikan otorisasi bila diminta, lalu bagikan URL Web app yang berakhiran `/exec` kepada responden.

> Setiap pengiriman akan menambahkan satu baris ke tab `Respons`. Satu baris mewakili satu kelompok. Jangan mengubah nama sheet `Respons` atau menghapus properti skrip `RESPONSE_SPREADSHEET_ID`.

## Pengelolaan data

Spreadsheet bernama **Data Kuesioner Project Brief Kesehatan Digital** akan dibuat pada Google Drive pemilik skrip. Kolom pertama berisi waktu pengiriman, lalu masing-masing kolom berisi jawaban pertanyaan 1–17. Jawaban kotak centang disimpan sebagai daftar teks dipisahkan koma.

Batasi akses spreadsheet kepada pengelola yang memang perlu melihat jawaban. Untuk kuesioner ini, hindari mengumpulkan data kesehatan individu/pasien.

## Catatan

- Validasi pertanyaan wajib dan batas maksimal empat fitur MVP dilakukan di browser. Apps Script menyimpan jawaban yang diterimanya ke spreadsheet.
- Form meminta satu respons dari setiap kelompok, tetapi paket ini belum membatasi pengiriman berulang oleh kelompok yang sama.
- Bila pilihan akses **Anyone** tidak tersedia, kebijakan Google Workspace organisasi mungkin membatasi publikasi web app. Minta admin domain mengizinkan deployment publik atau gunakan akun yang dapat menerbitkan web app untuk responden yang dituju.
