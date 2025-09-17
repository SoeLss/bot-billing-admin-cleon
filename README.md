# 🤖 Bot Penagihan WhatsApp via Google Sheets

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Google Sheets](https://img.shields.io/badge/Google_Sheets-34A853?style=for-the-badge&logo=google-sheets&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

Sebuah bot WhatsApp yang dirancang untuk mengirimkan pengingat tagihan bulanan kepada pelanggan secara otomatis. Bot ini mengambil data pelanggan langsung dari **Google Sheets**, memeriksa status pembayaran mereka, dan mengirimkan pesan tagihan yang dipersonalisasi hanya kepada pelanggan yang belum lunas.

Bot ini bersifat *one-shot*, artinya ia akan menjalankan tugas pengiriman pesan satu kali lalu berhenti, membuatnya efisien dan cocok untuk dijalankan secara manual atau melalui penjadwal tugas (seperti cron job).

---

### ✨ Fitur Utama

-   **Integrasi Google Sheets**: Membaca data pelanggan (nama, nomor WA, tagihan, status lunas) langsung dari Google Sheets, memudahkan manajemen data tanpa perlu mengubah kode.
-   **Pengecekan Status Pembayaran**: Bot secara cerdas memeriksa kolom `lunas_sampai` untuk menentukan apakah pelanggan perlu ditagih pada bulan berjalan atau tidak.
-   **Pesan Personalisasi**: Setiap pesan yang dikirim berisi detail spesifik pelanggan seperti nama, ID pelanggan, layanan, dan jumlah tagihan yang telah diformat ke dalam Rupiah.
-   **Log Proses Detail**: Memberikan informasi *real-time* di terminal mengenai setiap langkah yang diambil, mulai dari koneksi, pelanggan yang diproses, status pengiriman, hingga pelanggan yang sudah lunas.
-   **Mode Diagnostik**: Secara otomatis menampilkan nama-nama *header* kolom dari Google Sheets Anda untuk memudahkan proses *debugging* jika terjadi kesalahan pembacaan data.
-   **Pengiriman Aman**: Dilengkapi jeda antar pengiriman pesan untuk mengurangi risiko nomor WhatsApp diblokir.

---

### 🛠️ Teknologi yang Digunakan

-   **Runtime**: [Node.js](https://nodejs.org/)
-   **Koneksi WhatsApp**: [@whiskeysockets/baileys](https://github.com/WhiskeySockets/Baileys)
-   **API Google Sheets**: [google-spreadsheet](https://www.npmjs.com/package/google-spreadsheet) & [google-auth-library](https://www.npmjs.com/package/google-auth-library)
-   **QR Code Generator**: [qrcode-terminal](https://github.com/gtanner/qrcode-terminal)

---

### 🚀 Panduan Instalasi dan Penggunaan

Ikuti langkah-langkah di bawah ini untuk menyiapkan dan menjalankan bot.

#### 1. Prasyarat

-   **Node.js**: Pastikan Anda memiliki Node.js versi 18 atau yang lebih baru.
-   **Akun Google Service**: Anda memerlukan akun layanan Google (Google Service Account) untuk memberikan akses bot ke Google Sheets. Ikuti [panduan ini](https://theoephraim.github.io/node-google-spreadsheet/#/getting-started/authentication) untuk membuatnya.
-   **File `credentials.json`**: Setelah membuat akun layanan, Anda akan mendapatkan file JSON. **Ubah namanya menjadi `credentials.json`** dan letakkan di direktori yang sama dengan file bot Anda.
-   **Google Sheet**: Siapkan Google Sheet dengan data pelanggan. Pastikan *header* kolomnya jelas (contoh: `nama`, `nomor_wa`, `id_pelanggan`, `layanan`, `tagihan`, `lunas_sampai`).

#### 2. Konfigurasi Google Sheets

1.  Buka file `credentials.json` Anda, salin alamat email `client_email`.
2.  Buka Google Sheet Anda, klik tombol **"Share"** (Bagikan) di pojok kanan atas.
3.  Tempelkan alamat email tersebut dan berikan akses sebagai **"Editor"**.

#### 3. Instalasi Bot

1.  **Clone repositori ini:**
    ```sh
    git clone [https://github.com/USERNAME/REPO_NAME.git](https://github.com/USERNAME/REPO_NAME.git)
    ```
2.  **Masuk ke direktori proyek:**
    ```sh
    cd REPO_NAME
    ```
3.  **Install semua dependensi:**
    ```sh
    npm install @whiskeysockets/baileys google-spreadsheet google-auth-library qrcode-terminal
    ```

#### 4. Konfigurasi Bot

Buka file kode utama (misal `index.js`) dan sesuaikan konstanta berikut:

-   `SPREADSHEET_ID`: Ganti dengan ID Google Sheet Anda. ID ini bisa ditemukan di URL sheet (contoh: `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`).
-   `KONTAK_KONFIRMASI`: Nomor WhatsApp tujuan konfirmasi pembayaran (tanpa `+` atau `0` di depan, contoh: `628123456789`).

#### 5. Menjalankan Bot

1.  **Jalankan aplikasi dari terminal:**
    ```sh
    node index.js
    ```
2.  **Scan QR Code**: Pada saat pertama kali dijalankan, sebuah QR code akan muncul di terminal. Buka aplikasi WhatsApp di ponsel Anda, masuk ke **Menu > Perangkat tertaut > Tautkan perangkat**, lalu pindai QR code tersebut.
3.  Setelah terhubung, bot akan menunggu 1 menit, kemudian memulai proses pengambilan data dan pengiriman pesan. Setelah selesai, bot akan otomatis berhenti.

---

### 📖 Alur Kerja Bot

1.  **Inisialisasi**: Bot dijalankan dan mencoba terhubung ke WhatsApp.
2.  **Otentikasi**: Jika sesi belum ada, bot akan menampilkan QR Code untuk dipindai. Sesi akan disimpan di folder `auth_info_baileys` untuk login berikutnya.
3.  **Jeda**: Setelah koneksi berhasil, bot akan menunggu selama 1 menit.
4.  **Ambil Data**: Bot mengakses Google Sheets menggunakan kredensial yang diberikan untuk mengambil seluruh data pelanggan dari *sheet* pertama.
5.  **Proses & Kirim**:
    -   Bot akan melakukan iterasi pada setiap baris data pelanggan.
    -   Bot membandingkan data `lunas_sampai` (format: `YYYY-MM`) dengan bulan dan tahun saat ini.
    -   Jika pelanggan **belum lunas** untuk bulan ini, bot akan membuat dan mengirim pesan tagihan yang dipersonalisasi.
    -   Jika pelanggan **sudah lunas**, bot akan mencetak statusnya di log dan melanjutkan ke pelanggan berikutnya.
6.  **Selesai**: Setelah semua pelanggan diproses, bot akan otomatis menutup koneksi dan menghentikan prosesnya.
