import {
  Building2,
  Calendar,
  LogIn,
  Megaphone,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import type { JadwalPengajianItem, PengumumanItem } from '../types/rukem';
import { formatTanggal } from '../utils/format';

export function LoginScreen() {
  const {
    firebaseUser,
    pendingAccess,
    deactivated,
    authError,
    signingIn,
    signInWithGoogle,
    signOutUser,
    reloadProfile,
  } = useAuth();

  const [pengumumanList, setPengumumanList] = useState<PengumumanItem[]>([]);
  const [jadwalList, setJadwalList] = useState<JadwalPengajianItem[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPublicBoard() {
      setLoadingPublic(true);
      try {
        const [pengumumanSnap, jadwalSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'pengumuman'),
              where('aktif', '==', true),
              limit(20)
            )
          ),
          getDocs(
            query(
              collection(db, 'jadwal_pengajian'),
              where('status', '==', 'Terjadwal'),
              limit(20)
            )
          ),
        ]);

        if (!active) return;

        const announcements = pengumumanSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<PengumumanItem, 'id'>) }))
          .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
          .slice(0, 6);

        const schedules = jadwalSnap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<JadwalPengajianItem, 'id'>),
          }))
          .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
          .slice(0, 6);

        setPengumumanList(announcements);
        setJadwalList(schedules);
      } catch {
        // Public board stays clean with empty state if rules or network fail
      } finally {
        if (active) setLoadingPublic(false);
      }
    }

    void loadPublicBoard();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#15324b,#246b8f)] p-4 sm:p-6 lg:p-10 flex items-center justify-center">
      <div className="w-full max-w-[1160px] grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Kiri: Papan Pengumuman & Jadwal Pengajian Publik */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Papan Pengumuman */}
          <section className="bg-white rounded-[16px] shadow-[0_20px_60px_#061b2d40] overflow-hidden flex-1">
            <div className="px-6 py-4 border-b border-[#e3eaf0] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[10px] bg-[#eaf2f6] text-[#15324b] grid place-items-center shrink-0">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-[16px] font-bold text-[#203040] m-0">
                    Papan Pengumuman RW 02 Singowignyo
                  </h2>
                  <p className="text-[12px] text-[#6b7b88] m-0">
                    Informasi resmi kegiatan dan pengumuman warga RUKEM
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4">
              {loadingPublic ? (
                <p className="text-[13px] text-[#6b7b88] m-0 py-4">
                  Memuat pengumuman terbaru...
                </p>
              ) : pengumumanList.length === 0 ? (
                <p className="text-[13px] text-[#6b7b88] m-0 py-4">
                  Belum ada pengumuman aktif saat ini.
                </p>
              ) : (
                <div className="divide-y divide-[#edf1f4]">
                  {pengumumanList.map((p) => (
                    <article key={p.id} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="font-bold text-[14px] text-[#203040]">
                        {p.judul}
                      </div>
                      <div className="text-[12px] text-[#6b7b88] mt-0.5 tabular-nums">
                        {p.kategori} · {formatTanggal(p.tanggal)} · {p.penulis}
                      </div>
                      <p className="text-[13px] text-[#526270] mt-1.5 mb-0 whitespace-pre-line leading-relaxed">
                        {p.isi}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Jadwal Pengajian */}
          <section className="bg-white rounded-[16px] shadow-[0_20px_60px_#061b2d40] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e3eaf0] flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[10px] bg-[#eaf2f6] text-[#15324b] grid place-items-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-[16px] font-bold text-[#203040] m-0">
                  Jadwal Pengajian Terjadwal
                </h2>
                <p className="text-[12px] text-[#6b7b88] m-0">
                  Agenda pengajian rutin warga RW 02 Singowignyo
                </p>
              </div>
            </div>

            <div className="px-6 py-4">
              {loadingPublic ? (
                <p className="text-[13px] text-[#6b7b88] m-0 py-3">
                  Memuat jadwal pengajian...
                </p>
              ) : jadwalList.length === 0 ? (
                <p className="text-[13px] text-[#6b7b88] m-0 py-3">
                  Belum ada jadwal pengajian mendatang.
                </p>
              ) : (
                <div className="divide-y divide-[#edf1f4]">
                  {jadwalList.map((j) => (
                    <div
                      key={j.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-[14px] text-[#203040]">
                          {j.tuanRumah}{' '}
                          <span className="font-normal text-[#6b7b88]">
                            ({j.rt})
                          </span>
                        </div>
                        <div className="text-[12.5px] text-[#526270] mt-0.5">
                          {j.alamat}
                          {j.penceramah ? ` · Pemimpin Doa: ${j.penceramah}` : ''}
                        </div>
                        {j.topik && (
                          <div className="text-[12px] text-[#6b7b88] mt-0.5">
                            {j.topik}
                          </div>
                        )}
                      </div>

                      <div className="sm:text-right shrink-0 tabular-nums">
                        <div className="font-numeric font-semibold text-[13px] text-[#246b8f]">
                          {formatTanggal(j.tanggal)}
                        </div>
                        <div className="text-[12px] text-[#6b7b88]">
                          {j.waktu}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Kanan: Kartu Masuk Pengurus & Anggota */}
        <div className="lg:col-span-5 flex items-center">
          <div className="bg-white w-full p-8 rounded-[18px] shadow-[0_20px_60px_#061b2d55]">
            <div className="w-12 h-12 rounded-[13px] bg-[#eaf2f6] text-[#15324b] grid place-items-center mb-4">
              <Building2 className="w-6 h-6" />
            </div>

            <h1 className="text-[22px] font-bold text-[#203040] m-0 leading-tight">
              SI RUKEM RW 02 Singowignyo
            </h1>
            <p className="text-[14px] text-[#6b7b88] mt-1.5 mb-6">
              Masuk untuk mengakses sistem administrasi pengurus atau melihat transparansi iuran, kas, dan agenda bagi anggota Rukun Kematian.
            </p>

            {authError && (
              <div className="p-3.5 rounded-[9px] bg-[#fff0f0] text-[#a43d3d] text-[13px] mb-4">
                {authError}
              </div>
            )}

            {pendingAccess && firebaseUser && (
              <div className="p-4 rounded-[11px] bg-[#eef6f8] text-[#203040] text-[13px] mb-5 space-y-2.5">
                <div className="flex items-start gap-2.5 font-semibold text-[#15324b]">
                  <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>Akun Belum Terdaftar di Pengguna Sistem</span>
                </div>
                <p className="text-[#526270] m-0">
                  Email{' '}
                  <span className="font-semibold text-[#203040]">
                    {firebaseUser.email}
                  </span>{' '}
                  belum didaftarkan oleh Administrator. Hubungi Admin RW 02 Singowignyo agar email Anda ditambahkan sebagai <strong>Anggota RUKEM</strong> atau <strong>Pengurus</strong> di menu Pengguna Sistem.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void reloadProfile()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[9px] bg-[#246b8f] hover:bg-[#1c5978] text-white text-[12px] font-semibold border-0 cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Periksa Ulang Akses
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="px-3 py-2 rounded-[9px] bg-white border border-[#e3eaf0] text-[#203040] text-[12px] font-semibold cursor-pointer hover:bg-[#f3f6f9] transition-colors"
                  >
                    Ganti Akun Google
                  </button>
                </div>
              </div>
            )}

            {deactivated && firebaseUser && (
              <div className="p-4 rounded-[11px] bg-[#fff0f0] text-[#a43d3d] text-[13px] mb-5 space-y-2.5">
                <p className="font-semibold m-0">Akun Dinonaktifkan</p>
                <p className="m-0">
                  Akses untuk {firebaseUser.email} sedang dinonaktifkan oleh Administrator.
                </p>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="px-3 py-2 rounded-[9px] bg-white border border-[#e3eaf0] text-[#203040] text-[12px] font-semibold cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            )}

            {!firebaseUser && (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInWithGoogle()}
                className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-[10px] bg-[#246b8f] hover:bg-[#1c5978] disabled:opacity-60 text-white font-semibold text-[14px] border-0 cursor-pointer transition-colors"
              >
                <LogIn className="w-4 h-4" />
                {signingIn ? 'Memproses Masuk...' : 'Masuk dengan Akun Google'}
              </button>
            )}

            <div className="mt-6 pt-4 border-t border-[#edf1f4] text-[12px] text-[#6b7b88] space-y-1.5">
              <div className="font-semibold text-[#526270]">
                Tingkat Akses Pengguna:
              </div>
              <div>
                Pengurus: Admin · Ketua · Bendahara · Sekretaris
              </div>
              <div>
                Warga: Anggota RUKEM (Akses Baca Terbatas)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
