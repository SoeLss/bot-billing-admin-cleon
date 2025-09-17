// check_version.js
const fs = require('fs');
const path = require('path');

console.log("--- Memeriksa Lingkungan Proyek ---");

try {
    // Cek versi google-spreadsheet
    const gsheetPackageJson = require('google-spreadsheet/package.json');
    console.log(`✅ Versi google-spreadsheet yang terinstal: ${gsheetPackageJson.version}`);

    // Cek versi baileys
    const baileysPackageJson = require('@whiskeysockets/baileys/package.json');
    console.log(`✅ Versi @whiskeysockets/baileys yang terinstal: ${baileysPackageJson.version}`);

} catch (error) {
    console.error("❌ Gagal menemukan library yang terinstal. Apakah Anda sudah menjalankan 'npm install'?");
    console.error(error.message);
}

// Menampilkan isi direktori saat ini
console.log("\n--- Isi Direktori Saat Ini ---");
const currentDirectory = process.cwd();
console.log(`Lokasi: ${currentDirectory}\n`);
fs.readdirSync(currentDirectory).forEach(file => {
    console.log(`- ${file}`);
});

console.log("\n--- Tes Selesai ---");
