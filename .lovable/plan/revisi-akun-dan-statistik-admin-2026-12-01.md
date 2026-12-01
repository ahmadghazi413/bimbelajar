# Revisi Akun dan Statistik Admin

## Yang akan dibuat
- Halaman Akun dapat menampilkan, mengganti, dan menghapus foto profil secara privat.
- Pengguna dapat mengganti password di halaman Akun dengan verifikasi password lama dan konfirmasi password baru.
- Panel Admin mendapat tab Statistik dengan jumlah tampilan halaman, kunjungan, halaman populer, sumber kunjungan, dan grafik harian 30 hari.
- Statistik mulai terkumpul setelah perubahan dipasang; tidak ada riwayat lama. Pengunjung dihitung sebagai sesi anonim, bukan identitas orang.

## Cara penerapan
- Gunakan bucket privat dan kebijakan akses per pemilik untuk foto profil.
- Tambahkan kolom foto profil serta tabel kunjungan anonim; hanya admin dapat membaca statistik.
- Catat jalur halaman tanpa query pribadi, alamat perujuk secara terbatas, dan kategori perangkat; hindari nama, email, nomor telepon, serta alamat IP.
- Gunakan komponen dan warna situs yang sudah ada, lalu uji formulir, akses, dan grafik.

## Rincian teknis
- Simpan jalur foto di `profiles.avatar_path`; unggahan dibatasi ke gambar umum hingga 3 MB.
- Penggantian password memakai verifikasi terisolasi yang sudah digunakan oleh alur ganti password, sehingga sesi masuk tidak terganggu.
- Tabel kunjungan menyimpan ID sesi acak sementara, jalur halaman, domain perujuk, kategori perangkat, dan waktu; akses baca dibatasi untuk admin.
- Statistik hanya memproses 30 hari terakhir dan tidak menghitung alamat pratinjau.