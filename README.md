# SiPustaka

Frontend React + Vite untuk API Laravel SiPustaka.

## Menjalankan aplikasi lokal

Pastikan MySQL berjalan di XAMPP dan database `db_sipustaka` tersedia (buat
lewat phpMyAdmin jika belum ada). Migrasi backend saat ini sudah terpasang.
Untuk instalasi baru, jalankan `php artisan migrate` dari folder backend sebelum
menyalakan server API.

Terminal 1 — API Laravel:

```powershell
cd C:\xampp\htdocs\PABW\sipustaka_api_707012500058
php artisan serve --host=127.0.0.1 --port=8001
```

Terminal 2 — frontend React:

```powershell
cd C:\xampp\htdocs\PABW\sipustaka_web_707012500058
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya <http://localhost:5173>). Frontend
menggunakan API di `http://127.0.0.1:8001/api`, sesuai `.env`. Buat akun lewat
menu Registrasi, lalu login untuk menambah buku dan mencatat peminjaman.

Jika muncul pesan bahwa port Vite sudah dipakai, hentikan server Vite lama
dengan `Ctrl+C`, lalu jalankan lagi `npm run dev` agar konfigurasi `.env` terbaru
terbaca.
