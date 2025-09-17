// test_creds.js
const creds = require('./credentials.json');

console.log("--- Tes Kredensial Google Sheets ---");

try {
    if (!creds || !creds.client_email || !creds.private_key) {
        throw new Error("File credentials.json tidak lengkap atau salah format.");
    }

    const clientEmail = creds.client_email;
    const privateKeyRaw = creds.private_key;

    // Memformat private_key seperti yang dilakukan di getDataPelanggan
    const privateKeyFormatted = privateKeyRaw.replace(/\\n/g, '\n');

    console.log(`✅ File credentials.json berhasil dibaca.`);
    console.log(`Client Email: ${clientEmail}`);
    console.log(`Private Key (bagian awal setelah format): ${privateKeyFormatted.substring(0, 50)}...`);
    console.log(`Panjang Private Key setelah format: ${privateKeyFormatted.length} karakter`);

    // Anda bisa juga mencoba memeriksa karakter newline
    if (privateKeyFormatted.includes('\n')) {
        console.log("✅ Private key mengandung karakter newline yang benar.");
    } else {
        console.warn("⚠️ Private key mungkin tidak mengandung karakter newline yang diformat dengan benar.");
    }

} catch (error) {
    console.error(`❌ Gagal membaca atau memproses credentials.json: ${error.message}`);
}

console.log("--- Tes Selesai ---");
