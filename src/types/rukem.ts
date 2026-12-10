export type UserRole = 'admin' | 'ketua' | 'bendahara' | 'sekretaris' | 'anggota';

export type ModuleKey =
  | 'dashboard'
  | 'anggota'
  | 'pengurus'
  | 'iuran'
  | 'kas'
  | 'kotak_keliling'
  | 'dana_17'
  | 'dana_tuan_rumah'
  | 'inventaris'
  | 'jadwal_pengajian'
  | 'pengumuman'
  | 'laporan'
  | 'pengguna';

export interface UserProfile {
  id: string;
  uid: string;
  email: string;
  nama: string;
  role: UserRole;
  aktif: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserInvite {
  id: string;
  email: string;
  nama: string;
  role: UserRole;
  aktif: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AnggotaItem {
  id: string;
  nama: string;
  noAnggota: string;
  rt: string;
  alamat: string;
  telepon: string;
  status: 'Aktif' | 'Nonaktif' | 'Pindah' | 'Meninggal';
  tanggalDaftar: string;
  keterangan: string;
  createdBy: string;
}

export interface PengurusItem {
  id: string;
  nama: string;
  jabatan: string;
  rt: string;
  telepon: string;
  periode: string;
  status: 'Aktif' | 'Nonaktif';
  keterangan: string;
  createdBy: string;
}

export interface IuranItem {
  id: string;
  tanggal: string;
  namaAnggota: string;
  rt: string;
  bulan: string;
  nominal: number;
  metode: 'Tunai' | 'Transfer';
  status: 'Lunas' | 'Belum Lunas';
  keterangan: string;
  createdBy: string;
}

export interface KasItem {
  id: string;
  tanggal: string;
  jenis: 'Masuk' | 'Keluar';
  kategori: string;
  uraian: string;
  nominal: number;
  penanggungJawab: string;
  keterangan: string;
  createdBy: string;
}

export interface KotakKelilingItem {
  id: string;
  tanggal: string;
  lokasi: string;
  petugas: string;
  nominal: number;
  statusSetor: 'Sudah Disetor' | 'Belum Disetor';
  keterangan: string;
  createdBy: string;
}

export interface Dana17Item {
  id: string;
  tanggal: string;
  jenis: 'Masuk' | 'Keluar';
  uraian: string;
  nominal: number;
  penanggungJawab: string;
  keterangan: string;
  createdBy: string;
}

export interface InventarisItem {
  id: string;
  kodeBarang: string;
  namaBarang: string;
  jumlah: number;
  satuan: string;
  kondisi: 'Baik' | 'Rusak Ringan' | 'Rusak Berat';
  lokasi: string;
  tanggalPerolehan: string;
  keterangan: string;
  createdBy: string;
}

export interface JadwalPengajianItem {
  id: string;
  tanggal: string;
  waktu: string;
  tuanRumah: string;
  rt: string;
  alamat: string;
  penceramah: string;
  topik: string;
  status: 'Terjadwal' | 'Selesai' | 'Ditunda';
  keterangan: string;
  createdBy: string;
}

export interface PengumumanItem {
  id: string;
  tanggal: string;
  judul: string;
  kategori: 'Umum' | 'Pengajian' | 'Berita Duka' | 'Keuangan' | 'Kegiatan 17 Agustus';
  isi: string;
  penulis: string;
  aktif: boolean;
  createdBy: string;
}

export interface DanaTuanRumahItem {
  id: string;
  tanggal: string;
  bulan: string;
  namaAnggota: string;
  tuanRumah: string;
  nominal: number;
  statusSerah: 'Belum Diserahkan' | 'Sudah Diserahkan';
  keterangan: string;
  createdBy: string;
}

export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  nama: 120,
  noAnggota: 40,
  rt: 20,
  alamat: 240,
  telepon: 30,
  tanggal: 20,
  keterangan: 500,
  jabatan: 80,
  periode: 40,
  bulan: 30,
  kategori: 80,
  uraian: 240,
  penanggungJawab: 100,
  lokasi: 160,
  petugas: 100,
  kodeBarang: 40,
  namaBarang: 140,
  satuan: 30,
  waktu: 30,
  penceramah: 120,
  topik: 180,
  judul: 160,
  isi: 2000,
  penulis: 100,
  email: 120,
  userNama: 100,
} as const;

export function sanitizeStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function sanitizeNum(val: number | string, max = 1000000000): number {
  const num = typeof val === 'number' ? val : Number(String(val).replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(Math.round(num), max);
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  ketua: 'Ketua RUKEM',
  bendahara: 'Bendahara',
  sekretaris: 'Sekretaris',
  anggota: 'Anggota RUKEM (Terbatas)',
};

export const ROLE_PERMISSIONS: Record<
  UserRole,
  {
    readModules: ModuleKey[];
    writeModules: ModuleKey[];
  }
> = {
  admin: {
    readModules: [
      'dashboard',
      'anggota',
      'pengurus',
      'iuran',
      'kas',
      'kotak_keliling',
      'dana_17',
      'dana_tuan_rumah',
      'inventaris',
      'jadwal_pengajian',
      'pengumuman',
      'laporan',
      'pengguna',
    ],
    writeModules: [
      'anggota',
      'pengurus',
      'iuran',
      'kas',
      'kotak_keliling',
      'dana_17',
      'dana_tuan_rumah',
      'inventaris',
      'jadwal_pengajian',
      'pengumuman',
      'pengguna',
    ],
  },
  ketua: {
    readModules: [
      'dashboard',
      'anggota',
      'pengurus',
      'iuran',
      'kas',
      'kotak_keliling',
      'dana_17',
      'dana_tuan_rumah',
      'inventaris',
      'jadwal_pengajian',
      'pengumuman',
      'laporan',
    ],
    writeModules: [
      'anggota',
      'pengurus',
      'iuran',
      'kas',
      'kotak_keliling',
      'dana_17',
      'dana_tuan_rumah',
      'inventaris',
      'jadwal_pengajian',
      'pengumuman',
    ],
  },
  bendahara: {
    readModules: [
      'dashboard',
      'iuran',
      'kas',
      'kotak_keliling',
      'dana_17',
      'dana_tuan_rumah',
      'laporan',
    ],
    writeModules: ['iuran', 'kas', 'kotak_keliling', 'dana_17', 'dana_tuan_rumah'],
  },
  sekretaris: {
    readModules: [
      'dashboard',
      'anggota',
      'pengurus',
      'inventaris',
      'jadwal_pengajian',
      'pengumuman',
      'laporan',
    ],
    writeModules: ['anggota', 'pengurus', 'inventaris', 'jadwal_pengajian', 'pengumuman'],
  },
  anggota: {
    readModules: [
      'dashboard',
      'pengurus',
      'iuran',
      'kas',
      'dana_17',
      'inventaris',
      'jadwal_pengajian',
      'pengumuman',
    ],
    writeModules: [],
  },
};
