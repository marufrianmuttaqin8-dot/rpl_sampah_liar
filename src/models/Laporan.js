import { STATUS, bolehBerpindah } from '../constants/status.js';
import { galat } from '../errors.js';

const EKSTENSI_FOTO = ['.jpg', '.jpeg', '.png'];
const BATAS_FOTO_BYTE = 5 * 1024 * 1024; // 5 MB (SRS bagian 2.5)

// Class Laporan pada Class Diagram (Tugas 6).
export class Laporan {
  constructor({ id = null, idUser, idKategori, idWilayah, idPetugas = null, judul, deskripsi, latitude, longitude, fotoLaporan, status = STATUS.MENUNGGU, alasanPenolakan = null, createdAt = new Date() }) {
    Object.assign(this, { id, idUser, idKategori, idWilayah, idPetugas, judul, deskripsi, latitude, longitude, fotoLaporan, status, alasanPenolakan, createdAt });
  }

  // Validasi data laporan: FR-08 dan NFR-19 (wajib ada foto dan titik lokasi).
  static validasi(data) {
    const { judul, deskripsi, idKategori, idWilayah, latitude, longitude, fotoLaporan, ukuranFoto = 0 } = data;
    if (!judul?.trim()) throw galat.validasi('Judul laporan wajib diisi.');
    if (!deskripsi?.trim()) throw galat.validasi('Deskripsi laporan wajib diisi.');
    if (!idKategori) throw galat.validasi('Kategori sampah wajib dipilih.');
    if (!idWilayah) throw galat.validasi('Wilayah wajib dipilih.');
    const lokasiValid = Number.isFinite(latitude) && Number.isFinite(longitude)
      && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
    if (!lokasiValid) throw galat.validasi('Titik lokasi wajib ditentukan dengan benar.');
    if (!fotoLaporan) throw galat.validasi('Foto sampah wajib diunggah.');
    const akhiran = fotoLaporan.slice(fotoLaporan.lastIndexOf('.')).toLowerCase();
    if (!EKSTENSI_FOTO.includes(akhiran)) throw galat.validasi('Format foto harus JPG atau PNG.');
    if (ukuranFoto > BATAS_FOTO_BYTE) throw galat.validasi('Ukuran foto maksimal 5 MB.');
  }

  // FR-10: pelapor hanya boleh mengubah atau membatalkan selama status masih Menunggu Verifikasi.
  bolehDiubahPelapor() {
    return this.status === STATUS.MENUNGGU;
  }

  ubahLaporan(dataBaru) {
    if (!this.bolehDiubahPelapor()) throw galat.validasi('Laporan hanya dapat diubah saat status Menunggu Verifikasi.');
    Laporan.validasi({ ...this, ...dataBaru });
    Object.assign(this, dataBaru);
  }

  // Perpindahan status wajib mengikuti State Machine Diagram. Mengembalikan status lama.
  ubahStatus(statusBaru, { alasan = null } = {}) {
    if (!bolehBerpindah(this.status, statusBaru)) {
      throw galat.validasi(`Status tidak boleh berpindah dari "${this.status}" ke "${statusBaru}".`);
    }
    const statusLama = this.status;
    this.status = statusBaru;
    if (alasan) this.alasanPenolakan = alasan;
    return statusLama;
  }
}
