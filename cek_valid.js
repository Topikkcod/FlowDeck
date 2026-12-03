const { default: makeWASocket, useMultiFileAuthState, delay, fetchLatestBaileysVersion } = require("@whiskeysockets/baileys");
const pino = require("pino");
const fs = require("fs");
const chalk = require("chalk");

const INPUT_FILE = process.argv[2] || "daftar_target.txt";
const OUTPUT_FILE = process.argv[3] || "active.txt";
const BATCH_SIZE = 50; // Cek 50 nomor sekaligus

function generateRandomNumber() {
    const prefixes = ["62811", "62812", "62813", "62821", "62822", "62823", "62851", "62852", "62853", "62855", "62856", "62857", "62858", "62895", "62896", "62897", "62898", "62899", "62877", "62878", "62838", "62831", "62832", "62833"];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = Math.floor(Math.random() * 90000000) + 10000000;
    return prefix + suffix;
}

async function startValidator() {
    let numbers = [];
    
    if (fs.existsSync(INPUT_FILE)) {
        numbers = fs.readFileSync(INPUT_FILE, "utf-8").split("\n").filter(n => n.trim() !== "");
        console.log(chalk.cyan(`[*] Membaca ${numbers.length} nomor dari ${INPUT_FILE}`));
    } else {
        console.log(chalk.yellow(`[!] File ${INPUT_FILE} tidak ada. Membuat 1000 nomor random otomatis...`));
        for (let i = 0; i < 1000; i++) numbers.push(generateRandomNumber());
    }

    if (!fs.existsSync("status.txt")) {
        console.log(chalk.red("[!] Lu belum pairing! Pilih menu 1 dulu di index.js."));
        return;
    }

    const { state, saveCreds } = await useMultiFileAuthState("auth_info_random");
    const { version } = await fetchLatestBaileysVersion();
    
    console.log(chalk.yellow(`[*] Menyiapkan koneksi untuk Validasi Cepat...`));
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
        
        if (connection === "close") {
            console.log(chalk.red(`\n[!] Koneksi terputus. Pastiin WA lu sehat.`));
            process.exit(1);
        }

        if (connection === "open") {
            console.log(chalk.green(`\n[*] Koneksi Siap! Mulai ngecek ${numbers.length} nomor (Batch Mode)...`));
            let validCount = 0;
            let checkedCount = 0;

            fs.writeFileSync(OUTPUT_FILE, "");

            // LOOPING PER BATCH (50 nomor sekali tembak)
            for (let i = 0; i < numbers.length; i += BATCH_SIZE) {
                const batch = numbers.slice(i, i + BATCH_SIZE);
                const jids = batch.map(num => num.replace(/[^0-9]/g, '') + "@s.whatsapp.net");
                
                try {
                    const results = await sock.onWhatsApp(...jids);
                    if (results) {
                        for (let j = 0; j < results.length; j++) {
                            if (results[j] && results[j].exists) {
                                const validNum = results[j].jid.split("@")[0];
                                console.log(chalk.cyan(`\n[FOUND] ${validNum} VALID!`));
                                fs.appendFileSync(OUTPUT_FILE, validNum + "\n");
                                validCount++;
                            }
                        }
                    }
                    checkedCount += batch.length;
                    process.stdout.write(chalk.gray(`\r[Progress] Dicek: ${checkedCount}/${numbers.length} | Valid: ${validCount}...   `));
                    
                    // Jeda per batch biar akun gak kena banned (3 detik)
                    await delay(3000); 
                } catch (e) {
                    console.log(chalk.red(`\n[!] Error batch: ${e.message}`));
                    await delay(5000);
                }
            }

            console.log(chalk.green(`\n\n[+] VALIDASI SELESAI!`));
            console.log(chalk.green(`[+] Nomor valid ditemukan: ${validCount} (Disimpan di ${OUTPUT_FILE})`));
            process.exit(0);
        }
    });
}
startValidator();
