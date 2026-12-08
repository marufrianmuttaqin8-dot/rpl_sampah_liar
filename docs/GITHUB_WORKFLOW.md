# Alur Kerja GitHub Tim (Tugas 11)

## Prinsip

- Branch `main` hanya berisi kode yang sudah diperiksa. Tidak ada yang mengubah `main` secara langsung.
- Setiap anggota bekerja pada branch modulnya sendiri.
- Perubahan masuk ke `main` melalui **Pull Request** yang ditinjau minimal satu anggota lain.

## Pembagian Branch

| Anggota | Branch | Berkas yang dikerjakan |
|---|---|---|
| Maruf Rian Muttaqin | `feature/auth-user` | `src/models/User.js`, `src/controllers/AuthController.js`, tes bagian Autentikasi |
| Sulistio Pratama | `feature/laporan-pelapor` | `src/models/Laporan.js`, `buatLaporan`, `ubahLaporan`, `batalkanLaporan`, `cariLaporan` |
| Andika Arya S | `feature/penanganan-petugas` | `src/constants/status.js`, `verifikasiLaporan`, `tolakLaporan`, `mulaiPenanganan`, `selesaikanLaporan` |
| Dimas Fikri W | `feature/notifikasi-admin` | `src/services/NotifikasiService.js`, `hapusLaporan`, `db/schema.sql`, `docs/` |

Pembagian ini boleh diubah sesuai kesepakatan tim.

## Langkah Awal (ketua kelompok)

1. Buat repositori di GitHub bernama `rpl-sampah-liar` dengan opsi **Add a README file**.
2. Buka **Settings**, **Collaborators**, **Add people**, lalu masukkan username GitHub ketiga anggota lain. Jika repositori Private, tambahkan juga dosen.
3. Unggah berkas dasar proyek (isi folder ini) ke branch `main`, dengan pesan commit `Menambahkan struktur awal proyek`.

## Alur Kerja Tiap Anggota

```bash
# 1. Salin repositori ke komputer sendiri (sekali saja)
git clone https://github.com/<username>/rpl-sampah-liar.git
cd rpl-sampah-liar

# 2. Buat dan pindah ke branch modul sendiri
git checkout -b feature/auth-user

# 3. Kerjakan kode, lalu cek perubahan
git status

# 4. Simpan perubahan dengan pesan yang jelas
git add .
git commit -m "Menambahkan registrasi dan login dengan hash kata sandi"

# 5. Kirim branch ke GitHub
git push origin feature/auth-user
```

Setelah push, buka GitHub, klik **Compare & pull request**, isi templat yang tersedia, lalu minta anggota lain meninjau.

## Menggabungkan ke main

1. Peninjau membuka tab **Files changed**, memberi komentar, lalu klik **Approve**.
2. Setelah disetujui, klik **Merge pull request**.
3. Semua anggota memperbarui salinan lokal: `git checkout main` lalu `git pull`.

## Pesan Commit

| Kurang baik | Lebih baik |
|---|---|
| `update` | `Menambahkan validasi foto laporan maksimal 5 MB` |
| `fix bug` | `Memperbaiki notifikasi yang terkirim ke petugas wilayah lain` |
| `asdsad` | `Menolak status Selesai jika foto bukti belum diunggah` |

## Jika Terjadi Merge Conflict

1. Buka berkas yang bertanda `<<<<<<<`, `=======`, dan `>>>>>>>`.
2. Diskusikan versi yang benar dengan anggota terkait.
3. Hapus ketiga tanda tersebut, simpan, lalu `git add .` dan `git commit`.

## Bukti Pengerjaan (untuk dikumpulkan)

- Tautan repositori GitHub.
- Tangkapan layar tab **Code** yang menampilkan struktur folder dan README.
- Tangkapan layar daftar **branch** (empat branch modul).
- Tangkapan layar minimal satu **Pull Request** yang sudah di-merge beserta komentar peninjau.
- Tangkapan layar **Commits** yang memperlihatkan commit dari keempat anggota.
