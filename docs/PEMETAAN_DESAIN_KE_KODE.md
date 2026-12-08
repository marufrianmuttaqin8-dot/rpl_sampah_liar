# Pemetaan Desain ke Kode (Tugas 10)

Dokumen ini menunjukkan bagaimana hasil analisis dan perancangan (Tugas 2 sampai 9) diterjemahkan menjadi kode program.

## 1. Class Diagram ke kelas

| Pada Class Diagram | Pada kode |
|---|---|
| Kelas `User` | `src/models/User.js`, class `User` |
| Kelas `Laporan` | `src/models/Laporan.js`, class `Laporan` |
| Kelas `Kategori`, `Wilayah`, `RiwayatStatus`, `BuktiPenanganan`, `Notifikasi` | `src/models/Pendukung.js` |
| Atribut (`judul`, `status`, dan seterusnya) | properti pada constructor kelas |
| Metode (`ubahLaporan()`, `nonaktifkan()`, dan seterusnya) | method pada kelas yang sama |
| Relasi (misalnya User membuat Laporan) | atribut kunci seperti `idUser` pada `Laporan` |
| Tabel database | `db/schema.sql` |

## 2. Sequence Diagram ke urutan pemanggilan

Contoh Sequence Diagram **Membuat Laporan** pada `LaporanController.buatLaporan()`:

| Pesan di diagram | Baris pada kode |
|---|---|
| 7. validasiData(data) | `Laporan.validasi(data)` |
| 8. createLaporan(data) | `this.laporanRepo.simpan(new Laporan(...))` |
| 10. notifikasi() | `this.notifikasi.kirimKePetugasWilayah(...)` |
| 11. tampilkanDashboard() | `return laporan` |

Sequence Diagram **Login** berada pada `AuthController.login()`, sedangkan **Memverifikasi** dan **Menangani Laporan** berada pada `verifikasiLaporan()`, `tolakLaporan()`, `mulaiPenanganan()`, dan `selesaikanLaporan()`.

## 3. State Machine Diagram ke aturan status

`src/constants/status.js` memuat daftar status dan tabel `TRANSISI`. Method `Laporan.ubahStatus()` menolak perpindahan yang tidak ada pada diagram, misalnya dari Menunggu Verifikasi langsung ke Selesai. Guard pada diagram menjadi pemeriksaan di controller:

| Guard | Pemeriksaan |
|---|---|
| [data lengkap] | `Laporan.validasi()` |
| [alasan diisi] | `tolakLaporan()` menolak alasan kosong |
| [foto bukti ada] | `selesaikanLaporan()` menolak jika `fotoBukti` kosong |

## 4. Wireframe ke kode

Struktur layar pada wireframe (`docs/ui/wireframe-prototype.png`) akan menjadi komponen antarmuka web pada tahap berikutnya. Spesifikasi warna dan ukuran diambil dari Figma (Dev Mode).

## 5. Standar kode yang diterapkan

| Prinsip | Penerapan |
|---|---|
| Penamaan | `PascalCase` untuk kelas (`LaporanController`), `camelCase` untuk method dan variabel (`buatLaporan`, `idWilayah`), `UPPER_CASE` untuk konstanta (`STATUS`) |
| Nama deskriptif | `selesaikanLaporan(petugas, idLaporan, ...)`, bukan `proses(a, b)` |
| Komentar | Setiap kelas dan aturan penting diberi komentar yang menyebut FR, NFR, atau pesan diagram terkait |
| Satu fungsi satu tugas | `#ambilMilikPelapor()`, `#ambilUntukPetugas()`, `#catatRiwayat()` masing-masing hanya mengerjakan satu hal |
| DRY | `MemoryRepository` dipakai semua entity, `#pindahStatus()` menjadi satu pintu perubahan status, `galat` menyeragamkan pembuatan galat |
| KISS | Penyimpanan di memori lebih dulu, tanpa kerangka kerja tambahan |
| Keamanan | Kata sandi di-hash dengan scrypt dan garam (NFR-08), akses dibatasi berdasarkan peran dan wilayah (NFR-09, NFR-20) |
