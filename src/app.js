import { MemoryRepository } from './repositories/MemoryRepository.js';
import { NotifikasiService } from './services/NotifikasiService.js';
import { AuthController } from './controllers/AuthController.js';
import { LaporanController } from './controllers/LaporanController.js';
import { User, PERAN } from './models/User.js';

// Merakit seluruh komponen. Satu tempat untuk dependensi, jadi mudah diganti saat memakai database.
export function buatAplikasi() {
  const repo = {
    user: new MemoryRepository(),
    laporan: new MemoryRepository(),
    riwayat: new MemoryRepository(),
    bukti: new MemoryRepository(),
    notifikasi: new MemoryRepository(),
  };
  const notifikasi = new NotifikasiService(repo.notifikasi, repo.user);
  const auth = new AuthController(repo.user);
  const laporan = new LaporanController({
    laporanRepo: repo.laporan, riwayatRepo: repo.riwayat, buktiRepo: repo.bukti, notifikasiService: notifikasi });
  return { repo, notifikasi, auth, laporan };
}

// Akun admin awal (seed), karena admin tidak bisa mendaftar sendiri.
export function buatAdminAwal(app, { nama = 'Admin Sistem', email = 'admin@lapor.id', password = 'admin123' } = {}) {
  return app.repo.user.simpan(new User({ nama, email, passwordHash: User.buatHash(password), role: PERAN.ADMIN }));
}
