// test_gsheet.js - VERSI UNTUK GOOGLE-SPREADSHEET v4 (TERBARU)
const { GoogleSpreadsheet } = require('google-spreadsheet');
const creds = require('./credentials.json');

// --- GANTI DENGAN ID SPREADSHEET ANDA ---
const SPREADSHEET_ID = '1cZeTLpL8fVXJT3kOvXsoT5mQ_sfyslS2mJv30RipEuE'; // <--- PASTIKAN INI SAMA
// ----------------------------------------

console.log("--- Tes Google Sheets (Versi Terbaru) ---");

async function runTest() {
    try {
        const doc = new GoogleSpreadsheet(SPREADSHEET_ID);

        // Menggunakan sintaks autentikasi untuk google-spreadsheet v4 (TERBARU)
        await doc.useServiceAccountAuth(creds);

        await doc.loadInfo(); // Memuat properti spreadsheet
        console.log(`✅ Berhasil terhubung ke spreadsheet: "${doc.title}"`);

        const sheet = doc.sheetsByIndex[0]; // Ambil sheet pertama
        console.log(`✅ Mengakses sheet "${sheet.title}"`);

        const rows = await sheet.getRows(); // Ambil baris-baris data
        console.log(`✅ Berhasil mengambil ${rows.length} baris data.`);

        if (rows.length > 0) {
            console.log(`Contoh data baris pertama (nama): ${rows[0].nama || 'Tidak ditemukan kolom "nama"'}`);
            console.log(`Contoh data baris pertama (nomor_wa): ${rows[0].nomor_wa || 'Tidak ditemukan kolom "nomor_wa"'}`);
        } else {
            console.log("⚠️ Spreadsheet kosong atau tidak ada data.");
        }

    } catch (error) {
        console.error(`❌ Gagal otentikasi atau mengambil data dari Google Sheets:`);
        console.error(error.message); // Cetak pesan error yang lebih detail

        if (error.message.includes('permission denied')) {
            console.error("\n💡 SARAN: Pastikan Anda telah membagikan Google Sheet ini ke email layanan:");
            console.error(`   ${creds.client_email} dengan akses sebagai 'Editor'.`);
        }
        if (error.message.includes('API has not been used')) {
            console.error("\n💡 SARAN: Pastikan Google Sheets API telah diaktifkan di Google Cloud Console.");
        }
    }
}

runTest().then(() => console.log("\n--- Tes Selesai ---"));
