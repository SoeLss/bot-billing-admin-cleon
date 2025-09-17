const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const { GoogleSpreadsheet } = require('google-spreadsheet');
const { GoogleAuth } = require('google-auth-library');
const creds = require('./credentials.json');
const qrcode = require('qrcode-terminal');

// =================================================================
// KONFIGURASI
// =================================================================

const SPREADSHEET_ID = '1cZeTLpL8fVXJT3kOvXsoT5mQ_sfyslS2mJv30RipEuE';
const KONTAK_KONFIRMASI = '6283114400575';

// =================================================================
// BAGIAN UTAMA BOT
// =================================================================

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
}

function getPeriode() {
    const s = new Date();
    const bulan = s.toLocaleString('id-ID', { month: 'long' });
    const tahun = s.getFullYear();
    const akhirBulan = new Date(s.getFullYear(), s.getMonth() + 1, 0).getDate();
    return `01 ${bulan} ${tahun} - ${akhirBulan} ${bulan} ${tahun}`;
}

function getJatuhTempo() {
    const s = new Date();
    const bulan = s.toLocaleString('id-ID', { month: 'long' });
    const tahun = s.getFullYear();
    const akhirBulan = new Date(s.getFullYear(), s.getMonth() + 1, 0).getDate();
    return `${akhirBulan} ${bulan} ${tahun}`;
}

async function getDataPelanggan() {
    console.log('🔄 Mengakses Google Sheets untuk mengambil data pelanggan...');
    try {
        const auth = new GoogleAuth({
            credentials: {
                client_email: creds.client_email,
                private_key: creds.private_key.replace(/\\n/g, '\n') 
            },
            scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });

        const doc = new GoogleSpreadsheet(SPREADSHEET_ID, auth);

        await doc.loadInfo();
        const sheet = doc.sheetsByIndex[0];
        const rows = await sheet.getRows();
        
        // --- KODE DIAGNOSTIK ---
        // Mencetak header yang sebenarnya dibaca oleh bot dari sheet Anda
        console.log('\n================================================================');
        console.log('🔍 DIAGNOSTIK: Header Kolom yang Ditemukan di Google Sheet Anda:');
        console.log(sheet.headerValues);
        console.log('================================================================\n');
        // --- AKHIR DIAGNOSTIK ---

        const pelanggan = rows.map(row => ({
            // Pastikan nama kolom di bawah ini SAMA PERSIS (termasuk huruf besar/kecil)
            // dengan header yang ditampilkan di log diagnostik di atas.
            nama: row.get('nama'),
            nomor_wa: row.get('nomor_wa'),
            id_pelanggan: row.get('id_pelanggan'),
            layanan: row.get('layanan'),
            tagihan: parseFloat(row.get('tagihan')) || 0,
            lunas_sampai: row.get('lunas_sampai')
        }));
        
        console.log(`✅ ${pelanggan.length} data pelanggan berhasil diproses dari sheet.`);
        return pelanggan;
    } catch (error) {
        console.error('❌ Gagal mengambil data dari Google Sheets:', error.message);
        throw new Error('Gagal mengambil data pelanggan.');
    }
}

async function kirimPesanTagihan() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');
    const sock = makeWASocket({ auth: state });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log("\nScan QR Code ini dengan aplikasi WhatsApp Anda:\n");
            qrcode.generate(qr, { small: true });
        }
        
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.error('🔌 Koneksi WhatsApp terputus. Error:', lastDisconnect?.error || 'Tidak diketahui');
            if (shouldReconnect) {
                console.log('Mencoba menghubungkan kembali...');
                kirimPesanTagihan();
            } else {
                console.log('Bot logout. Hapus auth_info_baileys dan scan QR ulang.');
            }
        } else if (connection === 'open') {
            console.log('🚀 Bot terhubung ke WhatsApp!');
            // --- JEDA 1 MENIT SESUAI PERMINTAAN ---
            console.log('🕒 Menunggu 1 menit sebelum memulai proses pengiriman...');
            setTimeout(() => {
                jalankanPengiriman(sock);
            }, 60000); // 60000 milidetik = 1 menit
        }
    });
}

async function jalankanPengiriman(sock) {
    try {
        const dataPelanggan = await getDataPelanggan();
        if (dataPelanggan.length === 0) {
            console.log('Tidak ada data pelanggan untuk diproses. Bot akan berhenti.');
            sock.end();
            return;
        }

        const periode = getPeriode();
        const jatuhTempo = getJatuhTempo();
        const sekarang = new Date();
        const tahunSekarang = sekarang.getFullYear();
        const bulanSekarang = sekarang.getMonth() + 1;

        console.log(`\n▶️  Memulai proses pengiriman tagihan untuk periode ${tahunSekarang}-${bulanSekarang}...`);

        for (const pelanggan of dataPelanggan) {
            if (!pelanggan.lunas_sampai || !pelanggan.nomor_wa) {
                console.log(`⏭️  Melewati pelanggan "${pelanggan.nama || 'Tanpa Nama'}" karena data nomor_wa atau lunas_sampai kosong.`);
                continue;
            }

            const [tahunLunas, bulanLunas] = pelanggan.lunas_sampai.split('-').map(Number);
            
            if (tahunSekarang > tahunLunas || (tahunSekarang === tahunLunas && bulanSekarang > bulanLunas)) {
                console.log(`[MENAGIH] 💬 Pelanggan ${pelanggan.nama}`);
                const pesan = `
Pelanggan Yth.
Bapak/Ibu/Sdr : *${pelanggan.nama}*
--------------------------------------------
Informasi Pembayaran Layanan CLEON
Nomor Pelanggan : ${pelanggan.id_pelanggan}
Layanan : ${pelanggan.layanan}
Periode Berjalan : ${periode}
Jatuh Tempo : ${jatuhTempo}

*TAGIHAN : ${formatRupiah(pelanggan.tagihan)}*
--------------------------------------------
Untuk transfer bisa melalui:
1) Bank Mandiri - No.rek 1370011667371 atas nama Eksan Wahyu Nugroho
2) Bank BCA - No. rek 8465356509 atas nama Eksan Wahyu Nugroho

Konfirmasikan pembayaran ke nomor wa.me/${KONTAK_KONFIRMASI};
Abaikan informasi ini jika anda telah melakukan pembayaran, Terima Kasih.
                `;
                
                try {
                    const nomorTujuan = `${pelanggan.nomor_wa.replace(/\s/g, '')}@s.whatsapp.net`;
                    await sock.sendMessage(nomorTujuan, { text: pesan.trim() });
                    console.log(`   └─ ✔️  Pesan berhasil dikirim ke ${pelanggan.nama}.`);
                    await new Promise(resolve => setTimeout(resolve, 5000));
                } catch (err) {
                    console.error(`   └─ ❌ Gagal mengirim pesan ke ${pelanggan.nama}:`, err.message);
                }
            } else {
                console.log(`[LUNAS] 👍 Pelanggan ${pelanggan.nama} sudah lunas.`);
            }
        }

        console.log('\n🏁 Semua pelanggan telah diproses. Bot akan ditutup.');
        sock.end();
        process.exit(0);
    } catch (err) {
        console.error('❌ Terjadi kesalahan fatal dalam proses pengiriman:', err.message);
        if (sock && sock.ws.readyState === sock.ws.OPEN) sock.end();
        process.exit(1);
    }
}

kirimPesanTagihan().catch(err => {
    console.error("FATAL ERROR pada inisialisasi bot:", err.message);
    process.exit(1);
});
