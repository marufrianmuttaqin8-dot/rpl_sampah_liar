# Sistem Pelaporan dan Pemantauan Sampah Liar Berbasis Web

Aplikasi untuk melaporkan tumpukan sampah liar (foto dan titik lokasi), memverifikasi dan menangani laporan oleh petugas, serta memantau status penanganannya secara transparan.

Proyek tugas besar mata kuliah **Rekayasa Perangkat Lunak**, kelas **R7H**, Universitas Indraprasta PGRI, 2026.

## Anggota Tim

| Nama | NPM | Branch | Modul |
|---|---|---|---|
| Maruf Rian Muttaqin | 202343500698 | `feature/auth-user` | Registrasi, login, model User |
| Sulistio Pratama | 202343502360 | `feature/laporan-pelapor` | Membuat, mengubah, membatalkan, dan mencari laporan |
| Andika Arya S | 202343500651 | `feature/penanganan-petugas` | Verifikasi, penanganan, bukti, dan riwayat status |
| Dimas Fikri W | 202343500710 | `feature/notifikasi-admin` | Notifikasi, hapus laporan, skema database, dokumentasi |

## Isi Repositori

```
src/
  constants/status.js        Status laporan dan aturan perpindahan (State Machine Diagram)
  models/                    Class dari Class Diagram (User, Laporan, dan kelas pendukung)
  controllers/               Logika alur dari Sequence Diagram
  services/NotifikasiService.js
  repositories/MemoryRepository.js
  app.js                     Perakitan komponen
  demo.js                    Contoh alur lengkap
tests/laporan.test.js        23 tes otomatis
db/schema.sql                Skema database MySQL (dari Class Diagram)
docs/                        Pemetaan desain ke kode, alur kerja GitHub, wireframe, dan diagram
```

## Cara Menjalankan

Kebutuhan: Node.js versi 18 atau lebih baru. Tidak ada dependensi tambahan.

```bash
git clone <url-repositori>
cd rpl-sampah-liar
npm test        # menjalankan 23 tes otomatis
npm run demo    # menjalankan contoh alur: lapor, verifikasi, tangani, selesai
```

## Dokumentasi

- [Pemetaan desain ke kode](docs/PEMETAAN_DESAIN_KE_KODE.md)
- [Alur kerja GitHub tim](docs/GITHUB_WORKFLOW.md)
- Wireframe dan prototipe: `docs/ui/wireframe-prototype.png`
- Diagram UML (Use Case, Activity, Sequence, State Machine, Class, Object, Deployment): folder `docs/diagram/`

## Catatan

Versi ini berisi logika inti (domain) dengan penyimpanan di memori agar mudah diuji. Antarmuka web dan koneksi ke MySQL (`db/schema.sql`) merupakan tahap pengembangan berikutnya.
Status : Repositori aktif
- Modul penanganan petugas (verifikasi, bukti, riwayat status) sudah dicek.

Modul notifikasi, hapus laporan, dan skema database sudah dicek.
