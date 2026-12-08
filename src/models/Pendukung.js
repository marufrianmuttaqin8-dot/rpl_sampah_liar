// Kelas pendukung pada Class Diagram: Kategori, Wilayah, RiwayatStatus, BuktiPenanganan, Notifikasi.
export class Kategori {
  constructor({ id = null, namaKategori, deskripsi = '' }) {
    Object.assign(this, { id, namaKategori, deskripsi });
  }
}

export class Wilayah {
  constructor({ id = null, namaWilayah, kecamatan = '' }) {
    Object.assign(this, { id, namaWilayah, kecamatan });
  }
}

export class RiwayatStatus {
  constructor({ id = null, idLaporan, statusLama, statusBaru, catatan = '', waktu = new Date() }) {
    Object.assign(this, { id, idLaporan, statusLama, statusBaru, catatan, waktu });
  }
}

export class BuktiPenanganan {
  constructor({ id = null, idLaporan, fotoBukti, keterangan = '', tanggalUnggah = new Date() }) {
    Object.assign(this, { id, idLaporan, fotoBukti, keterangan, tanggalUnggah });
  }
}

export class Notifikasi {
  constructor({ id = null, idUser, idLaporan, pesan, sudahDibaca = false, createdAt = new Date() }) {
    Object.assign(this, { id, idUser, idLaporan, pesan, sudahDibaca, createdAt });
  }

  tandaiDibaca() {
    this.sudahDibaca = true;
  }
}
