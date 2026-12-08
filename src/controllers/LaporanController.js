import { Laporan } from '../models/Laporan.js';
import { RiwayatStatus, BuktiPenanganan } from '../models/Pendukung.js';
import { PERAN } from '../models/User.js';
import { STATUS } from '../constants/status.js';
import { galat } from '../errors.js';

// Sequence Diagram Membuat Laporan, Memverifikasi, dan Menangani Laporan (Tugas 4).
export class LaporanController {
  constructor({ laporanRepo, riwayatRepo, buktiRepo, notifikasiService }) {
    this.laporanRepo = laporanRepo;
    this.riwayatRepo = riwayatRepo;
    this.buktiRepo = buktiRepo;
    this.notifikasi = notifikasiService;
  }

  // ---------------------------------------------------------- Masyarakat

  // Pesan 7 sampai 11 pada Sequence Diagram Membuat Laporan.
  buatLaporan(pelapor, data) {
    Laporan.validasi(data);                                                  // 7. validasiData(data)
    const laporan = this.laporanRepo.simpan(new Laporan({ ...data, idUser: pelapor.id })); // 8. createLaporan(data)
    this.#catatRiwayat(laporan, STATUS.DRAFT, 'Laporan dikirim pelapor');
    this.notifikasi.kirimKePetugasWilayah(                                   // 10. notifikasi()
      laporan.idWilayah, laporan.id, `Laporan baru: ${laporan.judul}`);
    return laporan;                                                          // 11. tampilkanDashboard()
  }

  // FR-11 dan FR-12: daftar laporan milik pelapor dengan pencarian dan filter status.
  cariLaporan(pelapor, { kataKunci = '', status = null } = {}) {
    const kunci = kataKunci.trim().toLowerCase();
    return this.laporanRepo.filter((l) =>
      l.idUser === pelapor.id
      && (!kunci || l.judul.toLowerCase().includes(kunci))
      && (!status || l.status === status));
  }

  ubahLaporan(pelapor, idLaporan, dataBaru) {
    const laporan = this.#ambilMilikPelapor(pelapor, idLaporan);
    laporan.ubahLaporan(dataBaru);
    return laporan;
  }

  batalkanLaporan(pelapor, idLaporan) {
    const laporan = this.#ambilMilikPelapor(pelapor, idLaporan);
    if (!laporan.bolehDiubahPelapor()) {
      throw galat.validasi('Laporan hanya dapat dibatalkan saat status Menunggu Verifikasi.');
    }
    this.#pindahStatus(laporan, STATUS.DIBATALKAN, 'Dibatalkan oleh pelapor');
    return laporan;
  }

  // ---------------------------------------------------------- Petugas

  // Sequence Diagram Memverifikasi Laporan, cabang [Verifikasi].
  verifikasiLaporan(petugas, idLaporan) {
    const laporan = this.#ambilUntukPetugas(petugas, idLaporan);
    laporan.idPetugas = petugas.id;
    this.#pindahStatus(laporan, STATUS.DIVERIFIKASI, 'Laporan diverifikasi petugas');
    return laporan;
  }

  // Cabang [Tolak]; FR-17: alasan penolakan wajib diisi (guard pada State Machine Diagram).
  tolakLaporan(petugas, idLaporan, alasan) {
    if (!alasan?.trim()) throw galat.validasi('Alasan penolakan wajib diisi.');
    const laporan = this.#ambilUntukPetugas(petugas, idLaporan);
    laporan.idPetugas = petugas.id;
    this.#pindahStatus(laporan, STATUS.DITOLAK, alasan, { alasan });
    return laporan;
  }

  // Sequence Diagram Menangani Laporan, pesan 6 sampai 9.
  mulaiPenanganan(petugas, idLaporan) {
    const laporan = this.#ambilUntukPetugas(petugas, idLaporan);
    this.#pindahStatus(laporan, STATUS.DIPROSES, 'Penanganan dimulai');
    return laporan;
  }

  // Pesan 10 sampai 16: NFR-21, laporan baru boleh Selesai setelah foto bukti diunggah.
  selesaikanLaporan(petugas, idLaporan, { fotoBukti, keterangan = '' } = {}) {
    if (!fotoBukti) throw galat.validasi('Foto bukti penanganan wajib diunggah sebelum laporan diselesaikan.');  // 12. validasiFoto
    const laporan = this.#ambilUntukPetugas(petugas, idLaporan);
    this.#pindahStatus(laporan, STATUS.SELESAI, 'Penanganan selesai');       // 13. update(selesai)
    this.buktiRepo.simpan(new BuktiPenanganan({ idLaporan: laporan.id, fotoBukti, keterangan }));
    return laporan;
  }

  // ---------------------------------------------------------- Admin

  // FR-26: admin menghapus laporan yang tidak pantas atau duplikat.
  hapusLaporan(admin, idLaporan) {
    if (!admin.punyaPeran(PERAN.ADMIN)) throw galat.akses('Hanya admin yang boleh menghapus laporan.');
    this.#ambilLaporan(idLaporan);
    return this.laporanRepo.hapus(idLaporan);
  }

  riwayatLaporan(idLaporan) {
    return this.riwayatRepo.filter((r) => r.idLaporan === idLaporan);
  }

  // ---------------------------------------------------------- Pembantu (private)

  #ambilLaporan(idLaporan) {
    const laporan = this.laporanRepo.cariById(idLaporan);
    if (!laporan) throw galat.tidakAda('Laporan tidak ditemukan.');
    return laporan;
  }

  #ambilMilikPelapor(pelapor, idLaporan) {
    const laporan = this.#ambilLaporan(idLaporan);
    if (laporan.idUser !== pelapor.id) throw galat.akses('Laporan ini bukan milik Anda.');
    return laporan;
  }

  // NFR-20: petugas hanya boleh memproses laporan pada wilayah kerjanya.
  #ambilUntukPetugas(petugas, idLaporan) {
    if (!petugas.punyaPeran(PERAN.PETUGAS)) throw galat.akses('Hanya petugas yang boleh memproses laporan.');
    const laporan = this.#ambilLaporan(idLaporan);
    if (laporan.idWilayah !== petugas.idWilayah) throw galat.akses('Laporan berada di luar wilayah kerja Anda.');
    return laporan;
  }

  // Satu pintu untuk semua perubahan status: validasi transisi, catat riwayat, kabari pelapor.
  #pindahStatus(laporan, statusBaru, catatan, opsi = {}) {
    const statusLama = laporan.ubahStatus(statusBaru, opsi);
    this.#catatRiwayat(laporan, statusLama, catatan);
    this.notifikasi.kirim(laporan.idUser, laporan.id, `Status laporan "${laporan.judul}" kini: ${statusBaru}`);
  }

  #catatRiwayat(laporan, statusLama, catatan) {
    this.riwayatRepo.simpan(new RiwayatStatus({
      idLaporan: laporan.id, statusLama, statusBaru: laporan.status, catatan }));
  }
}
