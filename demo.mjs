// Laragon mengelola MySQL. Laravel membaca koneksi dari flipplay-api/.env.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const backend = join(root, 'flipplay-api');
const frontend = join(root, 'flipplay-web');

function fail(message) {
  console.error(message);
  process.exit(1);
}

function artisan(...args) {
  const result = spawnSync('php', ['artisan', ...args, '--no-ansi', '--no-interaction'], {
    cwd: backend, encoding: 'utf8', windowsHide: true,
  });
  if (result.error) fail('PHP tidak ditemukan. Gunakan terminal Laragon atau tambahkan PHP ke PATH.');
  if (result.status !== 0) {
    const output = result.stdout + result.stderr;
    if (output.includes('could not find driver')) fail('Aktifkan ekstensi pdo_mysql di PHP Laragon.');
    if (output.includes('1045')) fail('Cek DB_USERNAME dan DB_PASSWORD di flipplay-api/.env.');
    if (output.includes('1049')) fail('Database belum ditemukan. Cek DB_DATABASE di flipplay-api/.env.');
    if (output.includes('2002') || output.includes('2003')) {
      fail('MySQL tidak terhubung. Nyalakan MySQL di Laragon, cek DB_HOST dan DB_PORT, lalu jalankan lagi node demo.mjs.');
    }
    fail(`Perintah php artisan ${args.join(' ')} gagal. Jalankan di folder flipplay-api untuk melihat detailnya.`);
  }
  return result.stdout;
}

for (const port of [8000, 5173]) {
  await new Promise((resolve) => {
    const server = createServer();
    server.on('error', () => fail(`Port ${port} sedang digunakan. Hentikan server lama dengan Ctrl+C lalu jalankan lagi.`));
    server.listen(port, '127.0.0.1', () => server.close(resolve));
  });
}

if (!existsSync(join(backend, 'vendor/autoload.php')) || !existsSync(join(frontend, 'node_modules/vite/bin/vite.js'))) {
  fail('Instal dependensi sesuai langkah di README.md terlebih dulu.');
}
if (!existsSync(join(backend, '.env'))) fail('Siapkan flipplay-api/.env sesuai README.md terlebih dulu.');
if (existsSync(join(backend, 'bootstrap/cache/config.php'))) {
  fail('Jalankan php artisan config:clear di flipplay-api agar pengaturan demo terbaca.');
}

if (!/\bmysql\s*$/i.test(artisan('config:show', 'database.default'))) {
  fail('Gunakan DB_CONNECTION=mysql di flipplay-api/.env untuk memakai MySQL Laragon.');
}
if (/\bPending\b/i.test(artisan('migrate:status'))) {
  fail('Ada migrasi yang belum dijalankan. Cek database, lalu jalankan php artisan migrate di flipplay-api.');
}
if (!existsSync(join(backend, 'public/storage'))) artisan('storage:link');
console.log('Terhubung ke MySQL sesuai flipplay-api/.env. Tekan Ctrl+C untuk menghentikan API dan frontend.');

const api = spawn('php', ['-S', '127.0.0.1:8000', '../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php'],
  { cwd: join(backend, 'public'), stdio: 'inherit', windowsHide: true });
const web = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'],
  { cwd: frontend, stdio: 'inherit', windowsHide: true });
function stop() {
  if (api.exitCode === null && !api.killed) api.kill();
  if (web.exitCode === null && !web.killed) web.kill();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
for (const server of [api, web]) {
  server.on('exit', (code) => {
    if (code) process.exitCode = code;
    stop();
  });
}
