import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const PERAN = Object.freeze({
  MASYARAKAT: 'Masyarakat',
  PETUGAS: 'Petugas',
  ADMIN: 'Admin',
});

// Class User pada Class Diagram (Tugas 6).
export class User {
  constructor({ id = null, nama, email, noTelepon = '', passwordHash, role = PERAN.MASYARAKAT, statusAktif = true, idWilayah = null }) {
    this.id = id;
    this.nama = nama;
    this.email = email;
    this.noTelepon = noTelepon;
    this.passwordHash = passwordHash;
    this.role = role;
    this.statusAktif = statusAktif;
    this.idWilayah = idWilayah;
  }

  // NFR-08: kata sandi disimpan sebagai hash (scrypt + garam), tidak pernah sebagai teks biasa.
  static buatHash(password) {
    const garam = randomBytes(16).toString('hex');
    const hash = scryptSync(password, garam, 32).toString('hex');
    return `${garam}:${hash}`;
  }

  cocokPassword(password) {
    const [garam, hash] = this.passwordHash.split(':');
    const hasilCek = scryptSync(password, garam, 32);
    return timingSafeEqual(hasilCek, Buffer.from(hash, 'hex'));
  }

  ubahProfil({ nama, noTelepon }) {
    if (nama) this.nama = nama;
    if (noTelepon) this.noTelepon = noTelepon;
  }

  nonaktifkan() {
    this.statusAktif = false;
  }

  punyaPeran(peran) {
    return this.role === peran;
  }
}
