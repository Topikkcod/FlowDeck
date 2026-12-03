const { default: makeWASocket, useMultiFileAuthState, delay, fetchLatestBaileysVersion } = require("@whiskeysockets/baileys");
const pino = require("pino");
const fs = require("fs");
const chalk = require("chalk");

const FILE_TARGET = process.argv[2] || "active.txt";
// Jeda 120 detik (2 menit) biar nomor baru lu gak langsung kena banned
const DELAY_SEC = parseInt(process.argv[3]) || 120; 

async function startBlast() {
    if (!fs.existsSync(FILE_TARGET)) {
        console.log(chalk.red(`[!] File ${FILE_TARGET} tidak ditemukan!`));
        return;
    }
    if (!fs.existsSync("status.txt")) {
        console.log(chalk.red("[!] Lu belum pairing! Pilih menu 1 dulu."));
        return;
    }

    const numbers = fs.readFileSync(FILE_TARGET, "utf-8").split("\n").filter(n => n.trim() !== "");
    console.log(chalk.green(`\n[*] Ditemukan ${numbers.length} nomor valid di ${FILE_TARGET}.`));

    // ==========================================
    // LINK BITLY TUAN ADI UDAH DIPASANG DI SINI
    // ==========================================
    const linkPendek = "https://bit.ly/4jQ4HeO"; 
    
    const pesan = `⚠️ PERINGATAN KEAMANAN ⚠️\n\nHP Anda terdeteksi belum memiliki perlindungan ekstra. Segera unduh dan instal aplikasi Keamanan HP Extra di link bawah ini untuk mencegah kebocoran data dan virus.\n\n👉 ${linkPendek}\n\n(Cara Instal: Buka link di atas -> Download -> Jika muncul 'File mungkin berbahaya', klik 'Tetap Instal' atau 'Install Anyway').`;

    async function connectAndBlast() {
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
            const { connection, lastDisconnect } = update;
            
            if (connection === "open") {
                console.log(chalk.yellow(`\n[*] Koneksi tersambung! Menunggu 10 detik biar aman...`));
                await delay(10000); 
                console.log(chalk.yellow(`[*] Mulai Blast (Mode Kirim Link)...`));
                
                for (let i = 0; i < numbers.length; i++) {
                    let num = numbers[i].replace(/[^0-9]/g, '');
                    let jid = num + "@s.whatsapp.net";
                    
                    try {
                        console.log(chalk.cyan(`[${i+1}/${numbers.length}] Mengirim Link ke: ${num}...`));
                        await sock.sendMessage(jid, { text: pesan }); 
                        console.log(chalk.green(`    [+] Terkirim!`));
                    } catch (e) {
                        console.log(chalk.red(`    [-] Gagal ke: ${num}: ${e.message}`));
                    }
                    
                    if (i < numbers.length - 1) {
                        console.log(chalk.yellow(`    [*] Jeda ${DELAY_SEC} detik...`));
                        await delay(DELAY_SEC * 1000);
                    }
                }
                console.log(chalk.green("\n[+] BLASTING SELESAI!"));
                process.exit(0);
                
            } else if (connection === "close") {
                const statusCode = lastDisconnect.error?.output?.statusCode;
                console.log(chalk.red(`\n[!] Koneksi terputus (Kode: ${statusCode || 'Unknown'}).`));
                process.exit(1);
            }
        });
    }

    connectAndBlast();
}
startBlast();
