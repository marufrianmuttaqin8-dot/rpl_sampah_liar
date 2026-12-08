-- Skema database MySQL, diterjemahkan dari Class Diagram (Tugas 6).
CREATE DATABASE IF NOT EXISTS db_sampah_liar CHARACTER SET utf8mb4;
USE db_sampah_liar;

CREATE TABLE wilayah (
  id_wilayah    INT AUTO_INCREMENT PRIMARY KEY,
  nama_wilayah  VARCHAR(100) NOT NULL,
  kecamatan     VARCHAR(100)
);

CREATE TABLE kategori (
  id_kategori    INT AUTO_INCREMENT PRIMARY KEY,
  nama_kategori  VARCHAR(100) NOT NULL UNIQUE,
  deskripsi      TEXT
);

CREATE TABLE user (
  id_user        INT AUTO_INCREMENT PRIMARY KEY,
  nama           VARCHAR(100) NOT NULL,
  email          VARCHAR(120) NOT NULL UNIQUE,
  no_telepon     VARCHAR(20),
  password       VARCHAR(255) NOT NULL,                 -- disimpan sebagai hash (NFR-08)
  role           ENUM('Masyarakat','Petugas','Admin') NOT NULL DEFAULT 'Masyarakat',
  status_aktif   BOOLEAN NOT NULL DEFAULT TRUE,
  id_wilayah     INT NULL,                              -- wilayah kerja petugas
  FOREIGN KEY (id_wilayah) REFERENCES wilayah(id_wilayah)
);

CREATE TABLE laporan (
  id_laporan        INT AUTO_INCREMENT PRIMARY KEY,
  id_user           INT NOT NULL,                       -- pelapor
  id_kategori       INT NOT NULL,
  id_wilayah        INT NOT NULL,
  id_petugas        INT NULL,                           -- petugas yang menangani
  judul             VARCHAR(150) NOT NULL,
  deskripsi         TEXT NOT NULL,
  latitude          DOUBLE NOT NULL,
  longitude         DOUBLE NOT NULL,
  foto_laporan      VARCHAR(255) NOT NULL,
  status            ENUM('Menunggu Verifikasi','Diverifikasi','Dalam Penanganan','Selesai','Ditolak','Dibatalkan')
                    NOT NULL DEFAULT 'Menunggu Verifikasi',
  alasan_penolakan  TEXT NULL,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user)     REFERENCES user(id_user),
  FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori),
  FOREIGN KEY (id_wilayah)  REFERENCES wilayah(id_wilayah),
  FOREIGN KEY (id_petugas)  REFERENCES user(id_user)
);

CREATE TABLE riwayat_status (
  id_riwayat    INT AUTO_INCREMENT PRIMARY KEY,
  id_laporan    INT NOT NULL,
  status_lama   VARCHAR(30) NOT NULL,
  status_baru   VARCHAR(30) NOT NULL,
  catatan       TEXT,
  waktu         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE
);

CREATE TABLE bukti_penanganan (
  id_bukti        INT AUTO_INCREMENT PRIMARY KEY,
  id_laporan      INT NOT NULL,
  foto_bukti      VARCHAR(255) NOT NULL,
  keterangan      TEXT,
  tanggal_unggah  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE
);

CREATE TABLE notifikasi (
  id_notifikasi  INT AUTO_INCREMENT PRIMARY KEY,
  id_user        INT NOT NULL,
  id_laporan     INT NOT NULL,
  pesan          VARCHAR(255) NOT NULL,
  sudah_dibaca   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user)    REFERENCES user(id_user),
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE
);
