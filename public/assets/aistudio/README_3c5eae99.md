# SI RUKEM RW 02 Singowignyo — PHP + MySQL

Aplikasi administrasi RUKEM berbasis PHP 8.1+ dan MySQL/MariaDB. Fitur:
- Login dan peran admin, ketua, bendahara, sekretaris.
- Dashboard ringkasan anggota, pengurus, kas, dan iuran.
- CRUD anggota, pengurus, iuran, kas, kotak keliling, Dana 17 Agustus, inventaris, jadwal pengajian, pengumuman.
- Pencarian dan ekspor CSV yang kompatibel dengan Excel.
- Proteksi query menggunakan PDO prepared statements, password hashing, session regeneration, dan CSRF token.

## Instalasi lokal dengan XAMPP
1. Pastikan Apache, PHP 8.1+ dan MySQL/MariaDB aktif.
2. Ekstrak folder `si_rukem_php` ke `C:\xampp\htdocs\` sehingga menjadi `C:\xampp\htdocs\si_rukem_php`.
3. Buka phpMyAdmin (`http://localhost/phpmyadmin`), pilih tab **Import**, lalu impor `database.sql`.
   - File SQL juga membuat database `si_rukem` jika belum ada.
4. Edit `config.php` jika username/password database berbeda.
   - Default XAMPP: host `localhost`, database `si_rukem`, user `root`, password kosong.
5. Buka `http://localhost/si_rukem_php/install.php`.
6. Buat akun admin pertama. Password wajib minimal 10 karakter.
7. **Hapus file `install.php` dari folder aplikasi setelah admin berhasil dibuat.**
8. Buka `http://localhost/si_rukem_php/login.php` dan login.
9. Admin dapat membuat akun Ketua, Bendahara, dan Sekretaris melalui menu **Pengguna Sistem**.

## Hak akses
- Admin: semua modul dan pengelolaan pengguna.
- Ketua: seluruh modul operasional kecuali pengelolaan pengguna.
- Bendahara: iuran, kas, kotak keliling, Dana 17 Agustus, laporan.
- Sekretaris: anggota, pengurus, inventaris, jadwal pengajian, pengumuman, laporan.

## Catatan penting
- Ini adalah starter aplikasi internal. Data disimpan pada database server, sehingga dapat diakses bersama oleh perangkat yang terhubung ke server.
- Untuk penggunaan melalui internet, pasang HTTPS, gunakan password database yang kuat, batasi akses server, aktifkan backup database berkala, dan hapus/larang akses ke file instalasi.
- Ekspor Excel saat ini berupa CSV (dapat dibuka di Excel), bukan `.xlsx`.
- Modul iuran belum otomatis membagi nominal Rp25.000 menjadi Rp20.000 tuan rumah, Rp3.000 kas RUKEM, dan Rp2.000 Dana 17 Agustus. Aturan tersebut sebaiknya dikonfirmasi sebelum dibuat sebagai jurnal otomatis agar pencatatan tidak keliru.
- Belum termasuk cetak PDF, upload foto pengurus, dan reset password mandiri.
