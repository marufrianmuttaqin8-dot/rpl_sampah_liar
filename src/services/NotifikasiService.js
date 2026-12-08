import { Notifikasi } from '../models/Pendukung.js';
import { PERAN } from '../models/User.js';

// FR-30 dan FR-31: notifikasi dalam aplikasi untuk pelapor dan petugas.
export class NotifikasiService {
  constructor(notifikasiRepo, userRepo) {
    this.notifikasiRepo = notifikasiRepo;
    this.userRepo = userRepo;
  }

  kirim(idUser, idLaporan, pesan) {
    return this.notifikasiRepo.simpan(new Notifikasi({ idUser, idLaporan, pesan }));
  }

  kirimKePetugasWilayah(idWilayah, idLaporan, pesan) {
    return this.userRepo
      .filter((u) => u.role === PERAN.PETUGAS && u.idWilayah === idWilayah && u.statusAktif)
      .map((petugas) => this.kirim(petugas.id, idLaporan, pesan));
  }

  daftarUntuk(idUser) {
    return this.notifikasiRepo.filter((n) => n.idUser === idUser);
  }
}
