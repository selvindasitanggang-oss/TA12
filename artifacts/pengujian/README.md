# Bukti Pengujian SiPustaka

Pengujian dilakukan di browser Chrome pada aplikasi React dan API Laravel lokal.
Data buku dan akun uji dihapus setelah pengujian; buku yang sudah ada sebelumnya
tetap dipertahankan.

| No. | Skenario | Hasil | Bukti |
| --- | --- | --- | --- |
| 1 | Login dengan kata sandi salah | Gagal login dan pesan kesalahan tampil | ![Login gagal](./01-login-gagal.png) |
| 2 | Kata sandi registrasi kurang dari 8 karakter | Validasi Laravel menolak permintaan dengan HTTP 422 | ![Validasi 422](./02-validasi-422.png) |
| 3 | Unggah sampul PNG yang valid | Buku tersimpan dan kembali tampil pada daftar | ![Unggah berhasil](./03-upload-sampul-berhasil.png) |
| 4 | Unggah sampul lebih dari 2 MB | API menolak unggahan dengan HTTP 422 | ![Sampul terlalu besar](./04-upload-terlalu-besar.png) |
| 5 | Unggah berkas teks sebagai sampul | API menolak format dengan HTTP 422 | ![Format sampul salah](./05-upload-format-salah.png) |
| 6 | Akun kedua mengubah peminjaman akun pertama | API menolak akses dengan HTTP 403 | ![Hak akses 403](./06-hak-akses-403.png) |
| 7 | Logout | Sesi dihapus dan halaman login tampil | ![Logout](./07-logout.png) |
| 8 | API dimatikan ketika halaman daftar buku dibuka | React menampilkan pesan bahwa API tidak terhubung | ![Server mati](./08-server-mati.png) |

Skenario 1–7 dijalankan melalui alur browser. Skenario 6 memanggil endpoint
peminjaman dari browser menggunakan token akun kedua. Skenario 8 mengambil
tangkapan layar setelah server API dihentikan sementara, lalu server dijalankan
kembali.
