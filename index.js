const inquirer = require('inquirer');
const chalk = require('chalk');
const figlet = require('figlet');
const fs = require('fs');
const { execSync } = require('child_process');

function showBanner() {
    console.clear();
    console.log(chalk.cyan(figlet.textSync('FLOW DECK', { horizontalLayout: 'default' })));
    console.log(chalk.gray('=================================================='));
    console.log(chalk.green('       WhatsApp C2 Blaster & Malware Distributor  '));
    console.log(chalk.gray('==================================================\n'));
}

async function mainMenu() {
    showBanner();
    
    const answer = await inquirer.prompt([
        {
            type: 'list',
            name: 'menu',
            message: 'Pilih Menu:',
            choices: [
                { name: '1. Tautkan Perangkat (Pairing Code)', value: 'pairing' },
                { name: '2. Mulai Blast (Kirim APK ke Target)', value: 'blast' },
                { name: '3. Cek Hasil Blast (Log History)', value: 'log' },
                { name: '4. Hapus Sesi (Logout WA)', value: 'logout' },
                { name: '5. Keluar', value: 'exit' }
            ]
        }
    ]);

    switch (answer.menu) {
        case 'pairing':
            console.log(chalk.yellow('\n[*] Membuka proses Pairing...'));
            try {
                execSync('node pairing.js', { stdio: 'inherit' });
            } catch (e) {}
            await pause();
            break;

        case 'blast':
            const blastConfig = await inquirer.prompt([
                { type: 'number', name: 'amount', message: 'Berapa nomor target yang mau di-blast?', default: 50 },
                { type: 'number', name: 'delay', message: 'Jeda per pesan (detik)?', default: 20 }
            ]);
            
            console.log(chalk.yellow(`\n[*] Memulai Blasting ke ${blastConfig.amount} nomor random (Delay: ${blastConfig.delay}s)...`));
            try {
                execSync(`node blaster.js ${blastConfig.amount} ${blastConfig.delay}`, { stdio: 'inherit' });
            } catch (e) {}
            await pause();
            break;

        case 'log':
            console.log(chalk.cyan('\n--- LOG HASIL BLASTING ---'));
            if (fs.existsSync('blast_history.txt')) {
                console.log(fs.readFileSync('blast_history.txt', 'utf8'));
            } else {
                console.log(chalk.red('Belum ada history blasting.'));
            }
            await pause();
            break;

        case 'logout':
            console.log(chalk.red('\n[*] Menghapus sesi WhatsApp...'));
            if (fs.existsSync('auth_info_random')) {
                fs.rmSync('auth_info_random', { recursive: true, force: true });
                fs.rmSync('status.txt', { force: true });
                console.log(chalk.green('[+] Sesi berhasil dihapus. Silakan pairing ulang.'));
            } else {
                console.log(chalk.yellow('[!] Tidak ada sesi yang tersimpan.'));
            }
            await pause();
            break;

        case 'exit':
            console.log(chalk.green('\n[+] Keluar dari sistem. Jangan biarkan kopi dingin!'));
            process.exit(0);
    }
}

async function pause() {
    await inquirer.prompt([{ type: 'input', name: 'lanjut', message: 'Tekan Enter untuk kembali ke menu...' }]);
}

(async () => {
    while (true) {
        await mainMenu();
    }
})();
