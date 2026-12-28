# FlipPlay

FlipPlay adalah katalog anime, drama, manga, dan light novel. Pengunjung dapat mencari judul, pengguna dapat menyimpan koleksi pribadi, dan kreator dapat mengelola katalog. Antarmuka React 18 menggunakan Vite, React Router, dan `fetch` untuk berkomunikasi dengan REST API Laravel 13. Data disimpan di MySQL dan akses akun menggunakan JWT.

Untuk pemasangan pertama, ikuti [instalasi dan konfigurasi](#instalasi-di-komputer-lain). Jika proyek sudah terpasang, gunakan langkah di bawah.

## Jalankan demo lokal

Aktifkan MySQL di Laragon. Pastikan `flipplay-api/.env` menunjuk ke database `flipplay`. Buka Command Prompt (CMD) dan jalankan perintah berikut. Sesuaikan lokasi folder jika proyek disimpan di tempat lain.

```cmd
cd /d "D:\Pemrograman Web\Praktikum\Demo-FlipPlay"
node demo.mjs
```

Buka [FlipPlay](http://127.0.0.1:5173) di browser. API tersedia di [katalog JSON](http://127.0.0.1:8000/api/media). Biarkan terminal dan MySQL aktif. Tekan Ctrl+C di terminal untuk menghentikan API dan frontend. MySQL tetap dikelola melalui Laragon.

Peluncur memeriksa koneksi MySQL dan status migrasi tanpa mengubah isi database. Jika MySQL dimatikan saat demo berjalan, halaman React yang sudah dimuat dapat tetap terlihat, tetapi permintaan data berikutnya akan gagal. Aktifkan kembali MySQL lalu muat ulang halaman.

| Role    | Email                | Kata sandi |
| ------- | -------------------- | ---------- |
| user    | user@flipplay.com    | user12345  |
| creator | creator@flipplay.com | creator123 |

Akun ini khusus demo lokal. Pendaftaran selalu membuat akun `user`. Seeder melewati email yang sudah ada dan tidak mengganti kata sandinya.

## Fitur dan cara penggunaan

| Fitur | Akses | Cara menggunakan |
| --- | --- | --- |
| Jelajahi katalog | Semua pengunjung | Buka **Jelajahi** dan pilih kartu media untuk melihat detailnya. Gunakan navigasi halaman jika hasil lebih dari 10 judul. |
| Pencarian dan filter | Semua pengunjung | Ketik judul di kolom pencarian. Pilih suasana, jenis media, dan urutan hasil. Hapus kata kunci dan pilih **Semua** serta **Semua jenis** untuk menghilangkan filter. |
| Pendaftaran dan login | Pengunjung | Pilih **Daftar**, isi nama, email baru, dan kata sandi minimal 8 karakter. Setelah pendaftaran berhasil, aplikasi otomatis masuk. Untuk akun yang sudah ada, pilih **Masuk**. |
| Koleksi pribadi | User dan kreator | Klik ikon penanda pada kartu, lalu buka **Koleksi**. Klik kembali ikon yang aktif untuk mengeluarkan judul dari koleksi. Judul tetap tersedia di katalog. |
| Tambah media dan sampul | Kreator | Buka **Creator Studio → Tambah media**. Isi judul unik, jenis, pembuat, skor 0–10, dan jumlah unit minimal 1. Genre dapat dipisahkan dengan koma. Jika perlu, pilih sampul JPG, PNG, atau WebP hingga 2 MB. Kirim formulir dan periksa katalog. |
| Ubah media | Kreator | Di **Creator Studio**, pilih **Ubah** pada judul yang dimaksud, perbarui isian atau sampul, lalu simpan. |
| Hapus media | Kreator | Di **Creator Studio**, pilih **Hapus** lalu **Ya, hapus**. Tindakan ini menghapus media dari katalog dan koleksi seluruh pengguna beserta sampulnya. |
| Logout | User dan kreator | Pilih **Keluar** untuk mengakhiri sesi. Katalog publik tetap dapat dibuka. |

## UAP — Rating pribadi

User dan kreator yang sudah masuk dapat memberi satu rating per media. Buka **Jelajahi**, pilih judul, pilih bintang, lalu tekan **Simpan rating**. Buka **Rating** di navigasi untuk melihat daftar pribadi. Klik **Ubah rating**, pilih bintang lain lalu tekan **Simpan perubahan** atau **Batal**. Untuk menghapus, pilih **Hapus rating → Ya, hapus**. Perubahan juga bisa dilakukan di detail media.

Skala rating adalah 1 (Sangat buruk), 2 (Buruk), 3 (Cukup), 4 (Baik), dan 5 (Sangat baik). Skor katalog tetap terpisah. Seluruh operasi yang diminta sudah diimplementasikan. Fitur ini tidak menghitung rata-rata, statistik, atau peringkat.

Untuk proyek lama, aktifkan MySQL, masuk ke folder `flipplay-api`, lalu jalankan `php artisan migrate` sebelum memulai server. Migrasi membuat satu tabel `personal_ratings` dengan foreign key ke `users` dan `media`, serta indeks unik gabungan `user_id` dan `media_id`. Tabel lama bernama `ratings`, jika ada, tidak dipakai dan tidak diubah.

Semua endpoint berikut memakai JWT. Kirim angka JSON sebagai bilangan bulat. Laravel mengambil pemilik dari sesi terautentikasi. Ganti ID contoh dengan ID dari respons API.

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| GET | `/api/ratings` | JWT | user, creator | Daftar rating pribadi beserta judul media (200). |
| POST | `/api/ratings` | JWT | user, creator | Tambah dengan `{"media_id":1,"rating":4}` (201). |
| PATCH | `/api/ratings/{id}` | JWT | user, creator | Ubah dengan `{"rating":5}` (200). Gunakan ID rating dari POST. |
| DELETE | `/api/ratings/{id}` | JWT | user, creator | Hapus berdasarkan ID rating sendiri (200). |

Impor [koleksi khusus UAP](./UAP-Rating.postman_collection.json) ke Postman. Jalankan 16 request secara berurutan pada server lokal dengan kedua akun demo. Pastikan ada satu media di halaman pertama yang belum dinilai akun user. Request 4 memilihnya otomatis. Jika tidak tersedia, tambahkan media uji dahulu. Request 6 menyimpan ID rating baru. Request 15 menghapus rating uji itu.

Tunjukkan 401 tanpa token, 422 untuk pecahan atau nilai di luar rentang, 409 untuk duplikasi, dan 404 ketika akun kedua mencoba mengubah atau menghapus rating pertama. Daftar akun kedua tidak memuat rating akun pertama. Tes otomatis tersedia di `flipplay-api/tests/Feature/RatingTest.php`.

## Struktur folder

| Lokasi                                     | Fungsi                                                                                          |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `flipplay-api/routes/api.php`              | Mendefinisikan endpoint publik, endpoint yang memerlukan JWT, dan akses khusus kreator.         |
| `flipplay-api/app/Http/`                   | Berisi middleware pemeriksa role, aturan validasi, controller, dan resource untuk respons JSON. |
| `flipplay-api/database/`                   | Memuat migrasi tabel dan seeder untuk akun demo serta media contoh.                             |
| `flipplay-web/src/pages/`                  | Berisi halaman katalog, detail media, koleksi, autentikasi, dan Creator Studio.                 |
| `flipplay-web/src/components/`             | Berisi komponen antarmuka yang dipakai bersama, termasuk navigasi dan pilihan jenis media.      |
| `flipplay-web/src/context/AuthContext.jsx` | Mengelola sesi pengguna dan koleksi pribadi.                                                    |
| `flipplay-web/src/lib/api.js`              | Mengatur alamat API, pengiriman JWT, upload, dan penanganan error HTTP.                         |
| `demo.mjs`                                 | Menjalankan server Laravel dan Vite dari folder utama.                                          |
| `FlipPlay.postman_collection.json`         | Berisi request yang bisa diimpor ke Postman untuk menguji API.                                  |

## Instalasi di komputer lain

Jika proyek dibagikan lewat Git, jalankan `git clone <URL-repositori>` dengan alamat repositori yang diberikan. Jika sudah memiliki salinan proyek, langsung buka folder utama yang berisi `demo.mjs`, `flipplay-api`, dan `flipplay-web`.

Gunakan Laragon dengan MySQL, PHP 8.3 atau lebih baru yang sesuai dengan `composer.lock`, Composer 2, Node.js 22.12+ dan npm. Aktifkan ekstensi PHP standar Laravel, termasuk Fileinfo, mbstring, OpenSSL, PDO dan PDO MySQL. GD diperlukan untuk tes pembuat gambar.

Untuk memasang dependensi, mulai di folder `Demo-FlipPlay`. Jika melanjutkan Modul 5, pertahankan `.env` beserta kunci asli.

```powershell
Set-Location flipplay-api
composer install
if (!(Test-Path .env)) {
    Copy-Item .env.example .env
    php artisan key:generate
    php artisan jwt:secret --force
}
Set-Location ../flipplay-web
npm ci
Set-Location ..
```

Aktifkan MySQL di Laragon dan periksa `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE=flipplay`, `DB_USERNAME`, dan `DB_PASSWORD` di `flipplay-api/.env`. Untuk instalasi baru, buat database kosong `flipplay` terlebih dahulu melalui HeidiSQL atau phpMyAdmin, lalu jalankan langkah berikut **hanya untuk database baru**.

```powershell
Set-Location flipplay-api
php artisan config:clear
php artisan migrate --seed
Set-Location ..
```

Untuk database lama, cek `php artisan migrate:status` di folder `flipplay-api`. Jika semua baris berstatus `Ran`, langsung jalankan `node demo.mjs` di folder utama. Jika ada migrasi tertunda, periksa database tujuan sebelum menjalankan `php artisan migrate`. Data contoh hanya diperlukan untuk instalasi baru. Peluncur membuat tautan `public/storage` bila belum ada.

Jangan ikut mengumpulkan file `.env`, kunci rahasia, database lokal, `vendor`, `node_modules` atau tautan lokal `public/storage`.

### Menjalankan backend dan frontend secara terpisah

Kedua cara menggunakan MySQL dari konfigurasi Laravel yang sama. Hentikan peluncur terlebih dahulu dan biarkan MySQL Laragon aktif.

**Terminal backend** dari folder proyek.

```powershell
Set-Location flipplay-api
if (!(Test-Path public/storage)) { php artisan storage:link }
php artisan serve --host=127.0.0.1 --port=8000
```

**Terminal frontend** dari folder proyek.

```powershell
Set-Location flipplay-web
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev -- --host 127.0.0.1
```

- `flipplay-web/.env.example` menyediakan `VITE_API_BASE_URL=http://127.0.0.1:8000/api`. Seluruh request JSON dan multipart melalui `src/lib/api.js`. Mulai ulang Vite setelah mengganti nilai.
- `flipplay-api/.env.example` menyediakan `APP_URL`, `FRONTEND_URL`, `JWT_SECRET`, dan `JWT_TTL` dalam menit. Di `config/cors.php`, alamat lokal port 5173 diizinkan untuk localhost maupun 127.0.0.1. Untuk alamat berbeda, set `FRONTEND_URL` ke origin frontend tanpa garis miring di akhir, lalu jalankan `php artisan config:clear`.
- Jika gambar gagal dimuat, buka `thumbnail_url` dari respons API dan cek tautan `public/storage`. Pastikan `upload_max_filesize` minimal 2 MB dan `post_max_size` lebih dari 2 MB.

## Urutan demonstrasi

1. Buka **Daftar**, coba kirim isian kosong, lalu daftarkan email baru. Frontend memanggil register, kemudian login otomatis karena respons registrasi belum berisi token.
2. Buka DevTools → Application → Local Storage untuk origin frontend. Tunjukkan `flipplay_token` dan `flipplay_role`. Pastikan menu Creator Studio tersembunyi. Coba simpan judul dan buka **Koleksi**.
3. Ketik [URL Studio](http://127.0.0.1:5173/studio) langsung. Akun biasa dialihkan ke login. Masuk dengan akun kreator. Menu Studio muncul. Gunakan Postman untuk membuktikan bahwa Laravel juga menolak token user dengan 403.
4. Buka **Creator Studio** lalu **Tambah media**. Kirim formulir kosong atau skor 12. Tunjukkan respons 422 dan pesan tiap kolom. Isi judul unik, pilih jenis, isi pembuat, skor 8.5, jumlah 12, dan genre `Drama, Adventure`.
5. Unggah JPG, PNG, atau WebP maksimal 2 MB. Contoh tersedia di `flipplay-api/database/seeders/covers`. Periksa pratinjau, simpan, dan tunjukkan judul baru di urutan pertama. Di Network buka respons POST dan salin `data.thumbnail_url` ke tab baru.
6. Ubah judul melalui detail media. Kembali ke Studio, coba batalkan penghapusan lalu hapus hanya media uji tadi.
7. Saat masih login, hapus `flipplay_token` di DevTools. Tanpa reload, buka **Koleksi** atau klik ikon simpan. Server membalas 401. Aplikasi membersihkan sesi, membuka login, dan menampilkan pesan sesi berakhir.
8. Masuk kembali, klik **Keluar**, lalu cek request logout dan hilangnya kedua kunci. Akses ulang Studio. Jalankan langkah terakhir Postman untuk menunjukkan bahwa token lama ditolak.

## Pengujian

Impor [Postman Collection](./FlipPlay.postman_collection.json) dan jalankan berurutan lewat Collection Runner. Atur working directory Postman ke folder `Demo-FlipPlay` agar file relatif dapat dibaca. Jika perlu, pilih ulang gambar pada request **Tambah media dengan sampul**. Variabel `baseUrl` sudah menunjuk ke API lokal. Login mengisi token otomatis. Setiap putaran membuat satu akun registrasi baru dan menghapus media uji yang dibuatnya. Jalankan hanya pada data lokal.

```powershell
Set-Location flipplay-api
php -d extension=pdo_sqlite vendor/bin/phpunit
Set-Location ../flipplay-web
npm run build
```

Jika PDO SQLite sudah aktif, hilangkan `-d extension=pdo_sqlite`. Hanya PHPUnit yang memakai SQLite di memori agar pengujian tidak mengubah database MySQL Laragon. Daftar seluruh route dapat dilihat lewat `php artisan route:list --path=api`.

## Referensi API

Semua endpoint di bawah relatif terhadap `http://127.0.0.1:8000/api`. Kirim `Accept: application/json`. Untuk baris bertanda JWT, kirim `Authorization: Bearer <token>`. Nilai `{id}` adalah ID media.

| Method | Endpoint             | Auth   | Role          | Deskripsi                                                                          |
| ------ | -------------------- | ------ | ------------- | ---------------------------------------------------------------------------------- |
| POST   | `/auth/register`     | Publik | Semua         | Buat user dari name, email, password minimal 8 karakter. Mengembalikan user (201). |
| POST   | `/auth/login`        | Publik | Semua         | Kirim email dan password. Menerima token dan user beserta role.                    |
| GET    | `/auth/me`           | JWT    | user, creator | Ambil profil untuk memulihkan sesi setelah reload.                                 |
| POST   | `/auth/logout`       | JWT    | user, creator | Batalkan JWT yang sedang dipakai.                                                  |
| GET    | `/media`             | Publik | Semua         | Katalog dengan filter dan pagination, 10 judul per halaman.                        |
| GET    | `/media/{id}`        | Publik | Semua         | Detail media beserta daftar penyimpan.                                             |
| GET    | `/collection`        | JWT    | user, creator | Daftar media milik akun yang login di `data.collection`.                           |
| POST   | `/collection`        | JWT    | user, creator | Simpan media dengan body `{"media_id": 1}` (201).                                  |
| DELETE | `/collection/{id}`   | JWT    | user, creator | Lepaskan media dari koleksi pribadi.                                               |
| GET    | `/studio/media`      | JWT    | creator       | Lihat semua media yang bisa dikelola.                                              |
| GET    | `/studio/media/{id}` | JWT    | creator       | Ambil data awal formulir edit.                                                     |
| POST   | `/studio/media`      | JWT    | creator       | Tambah media termasuk sampul opsional (201).                                       |
| PUT    | `/studio/media/{id}` | JWT    | creator       | Ganti data dengan semua kolom wajib.                                               |
| PATCH  | `/studio/media/{id}` | JWT    | creator       | Ubah kolom tertentu dan, bila ada, ganti sampul.                                   |
| DELETE | `/studio/media/{id}` | JWT    | creator       | Hapus media, file sampul dan relasi koleksi.                                       |

**Pencarian dan pengurutan** berlaku untuk kedua daftar media. Contoh `GET /media?search=Violet&type=anime&aura=melancholy&sort=score&page=1`. Pilihan `aura` mencakup `energy` (Action, Adventure, Sports), `melancholy` (Drama, Romance), dan `binge` (minimal 24 unit). Kosongkan untuk semua. Pilihan `sort` mencakup `latest` (default), `score` dan `title`.

**Data media** menggunakan `title` unik, `type` (`anime`, `drama`, `manga`, `light_novel`), `creator`, `score` (0–10), dan `units` (bilangan bulat minimal 1). Kolom opsional meliputi `genres[]` dan `thumbnail`. Gunakan multipart untuk file. Respons memuat `data.thumbnail_url`. Jika tanpa sampul, frontend membuat tampilan judul dengan CSS.

**Respons yang perlu dikenali saat demo**

| Status | Arti dan penanganan                                                                              |
| ------ | ------------------------------------------------------------------------------------------------ |
| 401    | Login gagal atau token tidak valid. Untuk endpoint terlindungi, hapus sesi dan arahkan ke login. |
| 403    | Token valid tetapi role tidak berhak. Tampilkan pesan tanpa membatalkan sesi.                    |
| 404    | Media atau relasi koleksi tidak ditemukan.                                                       |
| 409    | Media sudah ada di koleksi.                                                                      |
| 422    | Laravel mengembalikan `errors` per kolom. Contoh `errors.title[0]` untuk judul duplikat.         |

## Aset

Sampul contoh berasal dari berkas proyek Modul 5 dan disimpan di `flipplay-api/database/seeders/covers`. Ilustrasi kucing di katalog, halaman masuk, dan pendaftaran memakai [gambar asli dari codelab](./flipplay-web/public/reading-cat.png). Font DM Sans dan Bricolage Grotesque dibundel dari Fontsource, ikon dari Lucide.
