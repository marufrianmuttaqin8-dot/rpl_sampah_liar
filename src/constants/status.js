// Diterjemahkan dari State Machine Diagram objek Laporan (Tugas 5).
export const STATUS = Object.freeze({
  DRAFT: 'Draft',
  MENUNGGU: 'Menunggu Verifikasi',
  DIVERIFIKASI: 'Diverifikasi',
  DIPROSES: 'Dalam Penanganan',
  SELESAI: 'Selesai',
  DITOLAK: 'Ditolak',
  DIBATALKAN: 'Dibatalkan',
});

// Setiap state hanya boleh berpindah ke state yang terdaftar di sini.
// MENUNGGU ke MENUNGGU adalah transisi "Ubah laporan" (self-transition).
const TRANSISI = Object.freeze({
  [STATUS.DRAFT]: [STATUS.MENUNGGU],
  [STATUS.MENUNGGU]: [STATUS.MENUNGGU, STATUS.DIVERIFIKASI, STATUS.DITOLAK, STATUS.DIBATALKAN],
  [STATUS.DIVERIFIKASI]: [STATUS.DIPROSES],
  [STATUS.DIPROSES]: [STATUS.SELESAI],
  [STATUS.SELESAI]: [],
  [STATUS.DITOLAK]: [],
  [STATUS.DIBATALKAN]: [],
});

export function bolehBerpindah(dari, ke) {
  return (TRANSISI[dari] ?? []).includes(ke);
}
