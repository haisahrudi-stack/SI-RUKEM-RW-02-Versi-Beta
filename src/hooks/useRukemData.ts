import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../context/AuthContext';
import {
  FIELD_LIMITS,
  ROLE_PERMISSIONS,
  sanitizeNum,
  sanitizeStr,
  type AnggotaItem,
  type Dana17Item,
  type DanaTuanRumahItem,
  type InventarisItem,
  type IuranItem,
  type JadwalPengajianItem,
  type KasItem,
  type KotakKelilingItem,
  type ModuleKey,
  type PengumumanItem,
  type PengurusItem,
  type UserInvite,
  type UserProfile,
  type UserRole,
} from '../types/rukem';
import { emailToInviteId, todayISO } from '../utils/format';

export interface RukemCollections {
  anggota: AnggotaItem[];
  pengurus: PengurusItem[];
  iuran: IuranItem[];
  kas: KasItem[];
  kotakKeliling: KotakKelilingItem[];
  dana17: Dana17Item[];
  danaTuanRumah: DanaTuanRumahItem[];
  inventaris: InventarisItem[];
  jadwalPengajian: JadwalPengajianItem[];
  pengumuman: PengumumanItem[];
  users: UserProfile[];
  invites: UserInvite[];
}

const EMPTY_DATA: RukemCollections = {
  anggota: [],
  pengurus: [],
  iuran: [],
  kas: [],
  kotakKeliling: [],
  dana17: [],
  danaTuanRumah: [],
  inventaris: [],
  jadwalPengajian: [],
  pengumuman: [],
  users: [],
  invites: [],
};

async function fetchCollection<T>(
  path: string,
  orderField: string,
  direction: 'asc' | 'desc' = 'desc'
): Promise<T[]> {
  try {
    const q = query(
      collection(db, path),
      orderBy(orderField, direction),
      limit(500)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function useRukemData() {
  const { authReady, profile } = useAuth();
  const [data, setData] = useState<RukemCollections>(EMPTY_DATA);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    if (!authReady || !profile) {
      setData(EMPTY_DATA);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const canRead = (key: ModuleKey) =>
        ROLE_PERMISSIONS[profile.role].readModules.includes(key);

      const [
        anggota,
        pengurus,
        iuran,
        kas,
        kotakKeliling,
        dana17,
        danaTuanRumah,
        inventaris,
        jadwalPengajian,
        pengumuman,
      ] = await Promise.all([
        canRead('anggota')
          ? fetchCollection<AnggotaItem>('anggota', 'nama', 'asc')
          : Promise.resolve([]),
        canRead('pengurus')
          ? fetchCollection<PengurusItem>('pengurus', 'nama', 'asc')
          : Promise.resolve([]),
        canRead('iuran')
          ? fetchCollection<IuranItem>('iuran', 'tanggal', 'desc')
          : Promise.resolve([]),
        canRead('kas')
          ? fetchCollection<KasItem>('kas', 'tanggal', 'desc')
          : Promise.resolve([]),
        canRead('kotak_keliling')
          ? fetchCollection<KotakKelilingItem>('kotak_keliling', 'tanggal', 'desc')
          : Promise.resolve([]),
        canRead('dana_17')
          ? fetchCollection<Dana17Item>('dana_17', 'tanggal', 'desc')
          : Promise.resolve([]),
        canRead('dana_tuan_rumah')
          ? fetchCollection<DanaTuanRumahItem>('dana_tuan_rumah', 'tanggal', 'desc')
          : Promise.resolve([]),
        canRead('inventaris')
          ? fetchCollection<InventarisItem>('inventaris', 'kodeBarang', 'asc')
          : Promise.resolve([]),
        canRead('jadwal_pengajian')
          ? fetchCollection<JadwalPengajianItem>('jadwal_pengajian', 'tanggal', 'desc')
          : Promise.resolve([]),
        canRead('pengumuman')
          ? fetchCollection<PengumumanItem>('pengumuman', 'tanggal', 'desc')
          : Promise.resolve([]),
      ]);

      let users: UserProfile[] = [];
      let invites: UserInvite[] = [];
      if (profile.role === 'admin') {
        [users, invites] = await Promise.all([
          fetchCollection<UserProfile>('users', 'nama', 'asc'),
          fetchCollection<UserInvite>('user_invites', 'email', 'asc'),
        ]);
      }

      setData({
        anggota,
        pengurus,
        iuran,
        kas,
        kotakKeliling,
        dana17,
        danaTuanRumah,
        inventaris,
        jadwalPengajian,
        pengumuman,
        users,
        invites,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }, [authReady, profile]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const createItem = async (
    collectionName: string,
    payload: Record<string, unknown>
  ) => {
    if (!profile) return;
    try {
      await addDoc(collection(db, collectionName), {
        ...payload,
        createdBy: profile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await refreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, collectionName);
    }
  };

  const updateItem = async (
    collectionName: string,
    id: string,
    payload: Record<string, unknown>
  ) => {
    try {
      await updateDoc(doc(db, collectionName, id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      await refreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${collectionName}/${id}`);
    }
  };

  const deleteItem = async (collectionName: string, id: string) => {
    try {
      await deleteDoc(doc(db, collectionName, id));
      await refreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${collectionName}/${id}`);
    }
  };

  const createIuranEntry = async (
    payload: Omit<IuranItem, 'id' | 'createdBy'>,
    autoSplitJurnal: boolean,
    tuanRumahName?: string
  ) => {
    if (!profile) return;
    try {
      const batch = writeBatch(db);
      const iuranRef = doc(collection(db, 'iuran'));
      batch.set(iuranRef, {
        ...payload,
        createdBy: profile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (autoSplitJurnal && payload.status === 'Lunas' && payload.nominal >= 25000) {
        const kelipatan =
          payload.nominal % 25000 === 0 ? Math.floor(payload.nominal / 25000) : 1;
        const kasNominal = 3000 * kelipatan;
        const dana17Nominal = 2000 * kelipatan;
        const tuanRumahNominal = 20000 * kelipatan;

        const kasRef = doc(collection(db, 'kas'));
        batch.set(kasRef, {
          tanggal: payload.tanggal,
          jenis: 'Masuk',
          kategori: 'Alokasi Iuran RUKEM',
          uraian: sanitizeStr(
            `Kas RUKEM dari iuran ${payload.namaAnggota} (${payload.bulan})`,
            FIELD_LIMITS.uraian
          ),
          nominal: kasNominal,
          penanggungJawab: sanitizeStr(profile.nama, FIELD_LIMITS.penanggungJawab),
          keterangan: `Pembagian otomatis Rp3.000 x ${kelipatan} dari iuran Rp${payload.nominal.toLocaleString('id-ID')}`,
          createdBy: profile.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const dana17Ref = doc(collection(db, 'dana_17'));
        batch.set(dana17Ref, {
          tanggal: payload.tanggal,
          jenis: 'Masuk',
          uraian: sanitizeStr(
            `Dana 17 Agustus dari iuran ${payload.namaAnggota} (${payload.bulan})`,
            FIELD_LIMITS.uraian
          ),
          nominal: dana17Nominal,
          penanggungJawab: sanitizeStr(profile.nama, FIELD_LIMITS.penanggungJawab),
          keterangan: `Pembagian otomatis Rp2.000 x ${kelipatan} dari iuran Rp${payload.nominal.toLocaleString('id-ID')}`,
          createdBy: profile.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const tuanRumahLabel = sanitizeStr(
          tuanRumahName?.trim() || `Tuan Rumah Pengajian (${payload.bulan})`,
          FIELD_LIMITS.nama
        );
        const tuanRumahRef = doc(collection(db, 'dana_tuan_rumah'));
        batch.set(tuanRumahRef, {
          tanggal: payload.tanggal,
          bulan: payload.bulan,
          namaAnggota: payload.namaAnggota,
          tuanRumah: tuanRumahLabel,
          nominal: tuanRumahNominal,
          statusSerah: 'Belum Diserahkan',
          keterangan: `Pembagian otomatis Rp20.000 x ${kelipatan} dari iuran Rp${payload.nominal.toLocaleString('id-ID')}`,
          createdBy: profile.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      await refreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'iuran');
    }
  };

  const saveUserInvite = async (email: string, nama: string, role: UserRole, aktif: boolean) => {
    if (!profile) return;
    const normalizedEmail = sanitizeStr(email.toLowerCase(), FIELD_LIMITS.email);
    const inviteId = emailToInviteId(normalizedEmail);
    try {
      const existing = data.invites.find((i) => i.id === inviteId);
      if (existing) {
        await updateDoc(doc(db, 'user_invites', inviteId), {
          email: normalizedEmail,
          nama: sanitizeStr(nama, FIELD_LIMITS.userNama),
          role,
          aktif,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'user_invites', inviteId), {
          email: normalizedEmail,
          nama: sanitizeStr(nama, FIELD_LIMITS.userNama),
          role,
          aktif,
          createdBy: profile.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await refreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `user_invites/${inviteId}`);
    }
  };

  const updateUserAccount = async (
    uid: string,
    nama: string,
    role: UserRole,
    aktif: boolean
  ) => {
    try {
      await updateDoc(doc(db, 'users', uid), {
        nama: sanitizeStr(nama, FIELD_LIMITS.userNama),
        role,
        aktif,
        updatedAt: serverTimestamp(),
      });
      await refreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const seedInitialSamples = async () => {
    if (!profile) return;
    const today = todayISO();
    const month = today.slice(0, 7);
    const batch = writeBatch(db);

    const addSample = (col: string, docData: Record<string, unknown>) => {
      const ref = doc(collection(db, col));
      batch.set(ref, {
        ...docData,
        createdBy: profile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    };

    if (profile.role === 'admin' || profile.role === 'ketua' || profile.role === 'sekretaris') {
      addSample('anggota', {
        nama: 'Bapak Ahmad Suryanto',
        noAnggota: 'RKM-001',
        rt: 'RT 01',
        alamat: 'Jl. Singowignyo No. 12, RW 02',
        telepon: '081234567890',
        status: 'Aktif',
        tanggalDaftar: today,
        keterangan: 'Anggota aktif RW 02',
      });
      addSample('anggota', {
        nama: 'Ibu Siti Aminah',
        noAnggota: 'RKM-002',
        rt: 'RT 02',
        alamat: 'Jl. Singowignyo Gang II No. 5',
        telepon: '081345678901',
        status: 'Aktif',
        tanggalDaftar: today,
        keterangan: 'Anggota aktif RW 02',
      });
      addSample('pengurus', {
        nama: 'H. Bambang Wijaya',
        jabatan: 'Ketua RUKEM',
        rt: 'RT 01',
        telepon: '081298765432',
        periode: '2025-2028',
        status: 'Aktif',
        keterangan: 'Koordinator umum RUKEM RW 02',
      });
      addSample('inventaris', {
        kodeBarang: 'INV-001',
        namaBarang: 'Keranda Jenazah Stainless',
        jumlah: sanitizeNum(2),
        satuan: 'Unit',
        kondisi: 'Baik',
        lokasi: 'Gudang Balai RW 02',
        tanggalPerolehan: '2025-01-15',
        keterangan: 'Siap pakai, perawatan rutin tiap bulan',
      });
      addSample('jadwal_pengajian', {
        tanggal: today,
        waktu: '19:30 WIB',
        tuanRumah: 'Bapak Ahmad Suryanto',
        rt: 'RT 01',
        alamat: 'Jl. Singowignyo No. 12',
        penceramah: 'Ustadz Abdul Karim',
        topik: 'Pengajian Rutin Malam Jumat & Doa Bersama',
        status: 'Terjadwal',
        keterangan: 'Mohon kehadiran bapak/ibu warga RW 02',
      });
      addSample('pengumuman', {
        tanggal: today,
        judul: 'Pengajian Rutin & Pembayaran Iuran Bulanan RW 02',
        kategori: 'Umum',
        isi: 'Diberitahukan kepada seluruh anggota RUKEM RW 02 Singowignyo bahwa pengajian rutin tetap dilaksanakan pukul 19.30 WIB sekaligus pencatatan iuran bulanan.',
        penulis: sanitizeStr(profile.nama, FIELD_LIMITS.penulis),
        aktif: true,
      });
    }

    if (profile.role === 'admin' || profile.role === 'ketua' || profile.role === 'bendahara') {
      addSample('iuran', {
        tanggal: today,
        namaAnggota: 'Bapak Ahmad Suryanto',
        rt: 'RT 01',
        bulan: month,
        nominal: 25000,
        metode: 'Tunai',
        status: 'Lunas',
        keterangan: 'Iuran rutin bulanan',
      });
      addSample('kas', {
        tanggal: today,
        jenis: 'Masuk',
        kategori: 'Saldo Awal / Kas RUKEM',
        uraian: 'Saldo kas operasional RUKEM RW 02 Singowignyo',
        nominal: 1500000,
        penanggungJawab: sanitizeStr(profile.nama, FIELD_LIMITS.penanggungJawab),
        keterangan: 'Pencatatan saldo kas awal periode berjalan',
      });
      addSample('kotak_keliling', {
        tanggal: today,
        lokasi: 'Pengajian Rutin RT 01',
        petugas: 'Seksi Kerohanian',
        nominal: 185000,
        statusSetor: 'Sudah Disetor',
        keterangan: 'Diserahkan langsung ke bendahara',
      });
      addSample('dana_17', {
        tanggal: today,
        jenis: 'Masuk',
        uraian: 'Akumulasi Dana Peringatan 17 Agustus RW 02',
        nominal: 350000,
        penanggungJawab: sanitizeStr(profile.nama, FIELD_LIMITS.penanggungJawab),
        keterangan: 'Kas khusus kegiatan HUT RI RW 02',
      });
    }

    try {
      await batch.commit();
      await refreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seed_batch');
    }
  };

  return {
    data,
    loading,
    error,
    refreshAll,
    createItem,
    updateItem,
    deleteItem,
    createIuranEntry,
    saveUserInvite,
    updateUserAccount,
    seedInitialSamples,
  };
}
