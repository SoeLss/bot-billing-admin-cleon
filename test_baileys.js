// test_baileys.js
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');

console.log("--- Tes Koneksi Baileys ---");

async function runBaileysTest() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_test_baileys'); // Gunakan sesi terpisah

    const sock = makeWASocket({
        auth: state,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log("\nScan QR Code ini dengan aplikasi WhatsApp Anda (Pengaturan -> Perangkat Tertaut -> Tautkan Perangkat):\n");
            qrcode.generate(qr, { small: true });
            console.log("\nScan dengan cepat! Jika masih error 515, coba ulangi langkah:");
            console.log("1. Hapus SEMUA perangkat tertaut di HP Anda.");
            console.log("2. Restart HP Anda.");
            console.log("3. Hapus folder 'auth_info_test_baileys' ini.");
            console.log("4. Jalankan script ini lagi dan scan dengan SANGAT cepat.");
        }

        if (connection === 'close') {
            const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.error('🔌 Koneksi WhatsApp terputus. Error:', lastDisconnect?.error || 'Tidak diketahui');

            if (shouldReconnect) {
                console.log('Bot tidak logout, mencoba menghubungkan kembali (jika proses ini terus berjalan)...');
                // Di sini kita tidak akan keluar, biarkan Baileys mencoba reconnect secara internal
                // Untuk tujuan testing, kita bisa biarkan dia mencoba terus.
                // Atau bisa panggil runBaileysTest() lagi jika ingin restart total
                // Tapi biasanya Baileys akan otomatis coba reconnect jika shouldReconnect true.
            } else {
                console.log('Bot logout. Perlu menghapus auth_info_test_baileys dan scan QR ulang.');
                process.exit(1); // Keluar jika logout
            }
        } else if (connection === 'open') {
            console.log('🚀 Bot berhasil terhubung ke WhatsApp!');
            console.log('Bot akan tetap berjalan selama 1 menit untuk menjaga sesi...');
            setTimeout(() => {
                console.log("Menutup koneksi Baileys setelah 1 menit.");
                sock.end(); // Tutup koneksi setelah 1 menit
                process.exit(0);
            }, 60000); // 1 menit
        }
    });
}

runBaileysTest().catch(err => {
    console.error("FATAL ERROR pada inisialisasi Baileys:", err.message);
    process.exit(1);
});
