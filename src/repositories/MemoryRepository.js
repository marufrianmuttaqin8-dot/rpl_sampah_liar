// Penyimpanan data sementara di memori. Satu kelas generik dipakai semua entity (prinsip DRY).
// Pada versi dengan database (MySQL), kelas ini diganti tanpa mengubah controller.
export class MemoryRepository {
  #data = new Map();
  #idBerikut = 1;

  simpan(objek) {
    if (objek.id === null || objek.id === undefined) objek.id = this.#idBerikut++;
    this.#data.set(objek.id, objek);
    return objek;
  }

  cariById(id) {
    return this.#data.get(id) ?? null;
  }

  semua() {
    return [...this.#data.values()];
  }

  filter(kondisi) {
    return this.semua().filter(kondisi);
  }

  hapus(id) {
    return this.#data.delete(id);
  }
}
