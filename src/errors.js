// Galat aplikasi: satu kelas, tiga jenis kode, agar penanganan galat seragam (prinsip DRY).
export class AppError extends Error {
  constructor(kode, pesan) {
    super(pesan);
    this.name = 'AppError';
    this.kode = kode;
  }
}

export const galat = {
  validasi: (pesan) => new AppError('VALIDASI', pesan),
  akses: (pesan) => new AppError('AKSES', pesan),
  tidakAda: (pesan) => new AppError('TIDAK_ADA', pesan),
};
