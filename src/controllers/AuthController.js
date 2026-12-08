import { User, PERAN } from '../models/User.js';
import { galat } from '../errors.js';

// Sequence Diagram Login (Tugas 4): LoginUI -> AuthController -> User.
export class AuthController {
  constructor(userRepo) {
    this.userRepo = userRepo;
  }

  // FR-01: registrasi akun masyarakat.
  register({ nama, email, noTelepon, password }) {
    if (!nama?.trim() || !email?.includes('@') || !password || password.length < 6) {
      throw galat.validasi('Nama, email yang valid, dan kata sandi minimal 6 karakter wajib diisi.');
    }
    return this.#buatAkun({ nama, email, noTelepon, password, role: PERAN.MASYARAKAT });
  }

  // FR-23 dan FR-24: admin menambah akun petugas atau admin beserta wilayah kerjanya.
  tambahPengguna(admin, { nama, email, noTelepon, password, role, idWilayah = null }) {
    if (!admin.punyaPeran(PERAN.ADMIN)) throw galat.akses('Hanya admin yang boleh menambah pengguna.');
    return this.#buatAkun({ nama, email, noTelepon, password, role, idWilayah });
  }

  // FR-02, FR-03: pesan 5 sampai 10 pada Sequence Diagram Login.
  login(email, password) {
    const pengguna = this.userRepo.filter((u) => u.email === email)[0];
    if (!pengguna || !pengguna.cocokPassword(password)) throw galat.validasi('Email atau kata sandi salah.');
    if (!pengguna.statusAktif) throw galat.akses('Akun tidak aktif.');
    return pengguna;
  }

  logout() {
    return true; // sesi dikelola oleh lapisan web; di sini hanya penanda FR-04
  }

  #buatAkun({ nama, email, noTelepon, password, role, idWilayah = null }) {
    if (this.userRepo.filter((u) => u.email === email).length > 0) throw galat.validasi('Email sudah terdaftar.');
    const user = new User({ nama, email, noTelepon, passwordHash: User.buatHash(password), role, idWilayah });
    return this.userRepo.simpan(user);
  }
}
