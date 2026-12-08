// Demo alur lengkap: sama dengan skenario Object Diagram (Tugas 6) dan Sequence Diagram (Tugas 4).
import { buatAplikasi, buatAdminAwal } from './app.js';
import { PERAN } from './models/User.js';

const app = buatAplikasi();
const admin = buatAdminAwal(app);
const garis = (t) => console.log(`\n=== ${t}`);

garis('1. Registrasi masyarakat dan penambahan petugas wilayah 2 oleh admin');
const rina = app.auth.register({ nama: 'Rina Putri', email: 'rina@mail.com', noTelepon: '08123456789', password: 'rahasia1' });
const budi = app.auth.tambahPengguna(admin, { nama: 'Budi Santoso', email: 'budi@lapor.id', password: 'petugas1', role: PERAN.PETUGAS, idWilayah: 2 });
console.log(`Pelapor: ${rina.nama} | Petugas: ${budi.nama} (wilayah ${budi.idWilayah})`);

garis('2. Login');
const masuk = app.auth.login('rina@mail.com', 'rahasia1');
console.log(`Login berhasil: ${masuk.nama} sebagai ${masuk.role}`);

garis('3. Membuat laporan (Sequence Diagram: Membuat Laporan)');
const laporan = app.laporan.buatLaporan(rina, {
  judul: 'Tumpukan sampah di tepi kali', deskripsi: 'Sampah rumah tangga menumpuk sejak seminggu.',
  idKategori: 3, idWilayah: 2, latitude: -6.2923, longitude: 106.8203,
  fotoLaporan: 'sampah-kali.jpg', ukuranFoto: 2 * 1024 * 1024 });
console.log(`Laporan #${laporan.id} tersimpan, status: ${laporan.status}`);
console.log(`Notifikasi untuk petugas: ${app.notifikasi.daftarUntuk(budi.id).map((n) => n.pesan)}`);

garis('4. Petugas memverifikasi, menangani, lalu menyelesaikan laporan');
app.laporan.verifikasiLaporan(budi, laporan.id);
app.laporan.mulaiPenanganan(budi, laporan.id);
try {
  app.laporan.selesaikanLaporan(budi, laporan.id, {});
} catch (e) {
  console.log(`Ditolak sistem (NFR-21): ${e.message}`);
}
app.laporan.selesaikanLaporan(budi, laporan.id, { fotoBukti: 'bukti_101.jpg', keterangan: 'Sampah sudah diangkut' });
console.log(`Status akhir laporan: ${laporan.status}`);

garis('5. Riwayat status dan notifikasi pelapor');
app.laporan.riwayatLaporan(laporan.id).forEach((r) => console.log(`  ${r.statusLama} -> ${r.statusBaru} (${r.catatan})`));
app.notifikasi.daftarUntuk(rina.id).forEach((n) => console.log(`  [notifikasi] ${n.pesan}`));
