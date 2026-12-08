import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { buatAplikasi, buatAdminAwal } from '../src/app.js';
import { PERAN } from '../src/models/User.js';
import { STATUS } from '../src/constants/status.js';

const MB = 1024 * 1024;
const dataLaporan = (ubah = {}) => ({
  judul: 'Tumpukan sampah di tepi kali', deskripsi: 'Menumpuk sejak seminggu.', idKategori: 3, idWilayah: 2,
  latitude: -6.2923, longitude: 106.8203, fotoLaporan: 'sampah.jpg', ukuranFoto: 2 * MB, ...ubah });

// Menyiapkan aplikasi dengan satu admin, satu pelapor, dan dua petugas di wilayah berbeda.
function siapkan() {
  const app = buatAplikasi();
  const admin = buatAdminAwal(app);
  const rina = app.auth.register({ nama: 'Rina', email: 'rina@mail.com', password: 'rahasia1' });
  const budi = app.auth.tambahPengguna(admin, { nama: 'Budi', email: 'budi@lapor.id', password: 'petugas1', role: PERAN.PETUGAS, idWilayah: 2 });
  const sari = app.auth.tambahPengguna(admin, { nama: 'Sari', email: 'sari@lapor.id', password: 'petugas2', role: PERAN.PETUGAS, idWilayah: 5 });
  return { app, admin, rina, budi, sari };
}

describe('Autentikasi (UC-01, UC-02)', () => {
  test('registrasi dan login dengan data benar', () => {
    const { app } = siapkan();
    assert.equal(app.auth.login('rina@mail.com', 'rahasia1').nama, 'Rina');
  });
  test('kata sandi disimpan sebagai hash, bukan teks biasa (NFR-08)', () => {
    const { rina } = siapkan();
    assert.notEqual(rina.passwordHash, 'rahasia1');
    assert.match(rina.passwordHash, /^[0-9a-f]+:[0-9a-f]+$/);
  });
  test('login ditolak jika kata sandi salah (FR-03)', () => {
    const { app } = siapkan();
    assert.throws(() => app.auth.login('rina@mail.com', 'salah'), { kode: 'VALIDASI' });
  });
  test('login ditolak jika akun dinonaktifkan', () => {
    const { app, rina } = siapkan();
    rina.nonaktifkan();
    assert.throws(() => app.auth.login('rina@mail.com', 'rahasia1'), { kode: 'AKSES' });
  });
  test('email yang sama tidak boleh terdaftar dua kali', () => {
    const { app } = siapkan();
    assert.throws(() => app.auth.register({ nama: 'Lain', email: 'rina@mail.com', password: 'abcdef' }), { kode: 'VALIDASI' });
  });
  test('hanya admin yang boleh menambah petugas', () => {
    const { app, rina } = siapkan();
    assert.throws(() => app.auth.tambahPengguna(rina, { nama: 'X', email: 'x@y.id', password: 'abcdef', role: PERAN.PETUGAS }), { kode: 'AKSES' });
  });
});

describe('Membuat laporan (UC-03)', () => {
  test('laporan valid tersimpan dengan status Menunggu Verifikasi dan petugas wilayah diberi notifikasi', () => {
    const { app, rina, budi, sari } = siapkan();
    const laporan = app.laporan.buatLaporan(rina, dataLaporan());
    assert.equal(laporan.status, STATUS.MENUNGGU);
    assert.equal(app.notifikasi.daftarUntuk(budi.id).length, 1);
    assert.equal(app.notifikasi.daftarUntuk(sari.id).length, 0); // wilayah lain tidak diberi tahu
  });
  test('laporan tanpa foto ditolak (NFR-19)', () => {
    const { app, rina } = siapkan();
    assert.throws(() => app.laporan.buatLaporan(rina, dataLaporan({ fotoLaporan: '' })), { kode: 'VALIDASI' });
  });
  test('laporan tanpa titik lokasi ditolak (NFR-19)', () => {
    const { app, rina } = siapkan();
    assert.throws(() => app.laporan.buatLaporan(rina, dataLaporan({ latitude: undefined })), { kode: 'VALIDASI' });
  });
  test('format foto selain JPG atau PNG ditolak', () => {
    const { app, rina } = siapkan();
    assert.throws(() => app.laporan.buatLaporan(rina, dataLaporan({ fotoLaporan: 'dokumen.pdf' })), /JPG atau PNG/);
  });
  test('foto lebih dari 5 MB ditolak', () => {
    const { app, rina } = siapkan();
    assert.throws(() => app.laporan.buatLaporan(rina, dataLaporan({ ukuranFoto: 6 * MB })), /5 MB/);
  });
});

describe('Alur status laporan (UC-07, UC-08, State Machine)', () => {
  test('alur lengkap: Menunggu, Diverifikasi, Dalam Penanganan, Selesai', () => {
    const { app, rina, budi } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    app.laporan.verifikasiLaporan(budi, l.id);
    app.laporan.mulaiPenanganan(budi, l.id);
    app.laporan.selesaikanLaporan(budi, l.id, { fotoBukti: 'bukti.jpg' });
    assert.equal(l.status, STATUS.SELESAI);
    assert.equal(app.laporan.riwayatLaporan(l.id).length, 4);
    assert.equal(app.repo.bukti.semua().length, 1);
  });
  test('tidak boleh Selesai tanpa foto bukti (NFR-21)', () => {
    const { app, rina, budi } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    app.laporan.verifikasiLaporan(budi, l.id);
    app.laporan.mulaiPenanganan(budi, l.id);
    assert.throws(() => app.laporan.selesaikanLaporan(budi, l.id, {}), /Foto bukti/);
    assert.equal(l.status, STATUS.DIPROSES);
  });
  test('tidak boleh melompati status, misalnya Menunggu langsung ke Dalam Penanganan', () => {
    const { app, rina, budi } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    assert.throws(() => app.laporan.mulaiPenanganan(budi, l.id), /tidak boleh berpindah/);
  });
  test('menolak laporan wajib menyertakan alasan (FR-17)', () => {
    const { app, rina, budi } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    assert.throws(() => app.laporan.tolakLaporan(budi, l.id, ' '), /Alasan/);
    app.laporan.tolakLaporan(budi, l.id, 'Laporan duplikat');
    assert.equal(l.status, STATUS.DITOLAK);
    assert.equal(l.alasanPenolakan, 'Laporan duplikat');
  });
  test('laporan yang sudah Ditolak atau Selesai tidak bisa berubah lagi', () => {
    const { app, rina, budi } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    app.laporan.tolakLaporan(budi, l.id, 'Tidak valid');
    assert.throws(() => app.laporan.verifikasiLaporan(budi, l.id), { kode: 'VALIDASI' });
  });
  test('petugas wilayah lain tidak boleh memproses laporan (NFR-20)', () => {
    const { app, rina, sari } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    assert.throws(() => app.laporan.verifikasiLaporan(sari, l.id), { kode: 'AKSES' });
  });
  test('pelapor diberi notifikasi setiap status berubah (FR-30)', () => {
    const { app, rina, budi } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    app.laporan.verifikasiLaporan(budi, l.id);
    assert.equal(app.notifikasi.daftarUntuk(rina.id).length, 1);
  });
});

describe('Ubah, batalkan, cari, dan hapus (UC-04, UC-05, UC-12)', () => {
  test('pelapor boleh mengubah dan membatalkan selama Menunggu Verifikasi', () => {
    const { app, rina } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    app.laporan.ubahLaporan(rina, l.id, { judul: 'Judul baru' });
    assert.equal(l.judul, 'Judul baru');
    app.laporan.batalkanLaporan(rina, l.id);
    assert.equal(l.status, STATUS.DIBATALKAN);
  });
  test('tidak boleh mengubah atau membatalkan setelah diverifikasi (FR-10)', () => {
    const { app, rina, budi } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    app.laporan.verifikasiLaporan(budi, l.id);
    assert.throws(() => app.laporan.ubahLaporan(rina, l.id, { judul: 'X' }), { kode: 'VALIDASI' });
    assert.throws(() => app.laporan.batalkanLaporan(rina, l.id), { kode: 'VALIDASI' });
  });
  test('pelapor tidak boleh mengubah laporan milik orang lain', () => {
    const { app, rina } = siapkan();
    const orangLain = app.auth.register({ nama: 'Tono', email: 'tono@mail.com', password: 'abcdef' });
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    assert.throws(() => app.laporan.ubahLaporan(orangLain, l.id, { judul: 'X' }), { kode: 'AKSES' });
  });
  test('pencarian berdasarkan kata kunci dan filter status (FR-12)', () => {
    const { app, rina, budi } = siapkan();
    const a = app.laporan.buatLaporan(rina, dataLaporan({ judul: 'Sampah di kali' }));
    app.laporan.buatLaporan(rina, dataLaporan({ judul: 'Sampah di jalan raya' }));
    app.laporan.verifikasiLaporan(budi, a.id);
    assert.equal(app.laporan.cariLaporan(rina, { kataKunci: 'jalan' }).length, 1);
    assert.equal(app.laporan.cariLaporan(rina, { status: STATUS.DIVERIFIKASI }).length, 1);
    assert.equal(app.laporan.cariLaporan(rina, {}).length, 2);
  });
  test('hanya admin yang boleh menghapus laporan (FR-26)', () => {
    const { app, admin, rina } = siapkan();
    const l = app.laporan.buatLaporan(rina, dataLaporan());
    assert.throws(() => app.laporan.hapusLaporan(rina, l.id), { kode: 'AKSES' });
    assert.equal(app.laporan.hapusLaporan(admin, l.id), true);
    assert.equal(app.repo.laporan.cariById(l.id), null);
  });
});
