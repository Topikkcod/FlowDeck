const { default: makeWASocket, useMultiFileAuthState, delay, fetchLatestBaileysVersion, DisconnectReason } = require("@whiskeysockets/baileys");
const pino = require("pino");
const readline = require("readline");
const fs = require("fs");

async function startPairing() {
    let phoneNumber = "";
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    
    rl.question("Masukkan Nomor WA Burner (cth: 628123456789): ", (num) => {
        phoneNumber = num.trim();
        rl.close();
        console.log(`\n[*] Menyiapkan koneksi untuk nomor: ${phoneNumber}`);
        connectToWhatsApp(phoneNumber);
    });
}

async function connectToWhatsApp(phoneNumber) {
    const { state, saveCreds } = await useMultiFileAuthState("auth_info_random");
    const { version } = await fetchLatestBaileysVersion();
    
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        logger: pino({ level: "silent" }),
        version: version,
        browser: ["Mac OS", "Chrome", "124.0.0.0"] 
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        // Minta kode pairing cuma sekali di awal
        if (qr && !sock.authState.creds.registered) {
            try {
                await delay(2000);
                const code = await sock.requestPairingCode(phoneNumber);
                console.log(`\n=========================================`);
                console.log(`[!] KODE PAIRING LU: ${code}`);
                console.log(`=========================================`);
                console.log(`[*] Buka WA di HP -> Tautkan Perangkat -> Masukin Kode.`);
                console.log(`[*] TUNGGU PROSES SELESAI, JANGAN DICLOSE!`);
            } catch (e) {
                console.log("[!] Gagal request pairing:", e.message);
            }
        }

        if (connection === "close") {
            const statusCode = lastDisconnect.error?.output?.statusCode;
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
            
            console.log(`\n[-] Koneksi terputus (Kode: ${statusCode || 'Unknown'}).`);
            
            if (shouldReconnect) {
                console.log("[*] Menyambung ulang otomatis... (Tunggu bentar)");
                // Auto-reconnect
                connectToWhatsApp(phoneNumber);
            } else {
                console.log("[!] Lu udah logout. Hapus folder auth_info_random.");
                process.exit(0);
            }
        } else if (connection === "open") {
            console.log("\n[+] KONEKSI BERHASIL! HP LU UDAH TERHUBUNG KE TOOLS INI.");
            fs.writeFileSync("status.txt", "connected");
            setTimeout(() => process.exit(0), 3000);
        }
    });
}
startPairing();
