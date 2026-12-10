import { UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { RukemCollections } from '../hooks/useRukemData';
import {
  FIELD_LIMITS,
  ROLE_LABELS,
  type UserRole,
} from '../types/rukem';

export function PenggunaView({
  data,
  onSaveInvite,
  onDeleteInvite,
  onUpdateUser,
}: {
  data: RukemCollections;
  onSaveInvite: (
    email: string,
    nama: string,
    role: UserRole,
    aktif: boolean
  ) => Promise<void>;
  onDeleteInvite: (id: string) => Promise<void>;
  onUpdateUser: (
    uid: string,
    nama: string,
    role: UserRole,
    aktif: boolean
  ) => Promise<void>;
}) {
  const { profile } = useAuth();
  const [email, setEmail] = useState('');
  const [nama, setNama] = useState('');
  const [role, setRole] = useState<UserRole>('bendahara');
  const [aktif, setAktif] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !nama.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      await onSaveInvite(email, nama, role, aktif);
      setEmail('');
      setNama('');
      setRole('bendahara');
      setAktif(true);
      setFeedback('Undangan akses pengguna berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-bold text-[#203040] m-0">
          Pengguna Sistem &amp; Hak Akses
        </h1>
        <p className="text-[#6b7b88] m-0 mt-1">
          Daftarkan email Google untuk Ketua, Bendahara, Sekretaris, atau Administrator agar otomatis mendapat peran saat masuk.
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-[9px] bg-[#eaf7f0] text-[#246647] text-[13px]">
          {feedback}
        </div>
      )}

      {/* Form Tambah / Perbarui Undangan */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] p-5"
      >
        <h2 className="text-[16px] font-bold text-[#203040] m-0 mb-4">
          Daftarkan Email Pengurus
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[12px] font-bold text-[#526270] mb-1.5">
              Email Google
            </label>
            <input
              type="email"
              required
              maxLength={FIELD_LIMITS.email}
              placeholder="nama@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#e3eaf0] rounded-[9px] px-3 py-2 text-[13px] bg-white"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#526270] mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.userNama}
              placeholder="Contoh: Ibu Sri Wahyuni"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full border border-[#e3eaf0] rounded-[9px] px-3 py-2 text-[13px] bg-white"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#526270] mb-1.5">
              Peran Sistem
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full border border-[#e3eaf0] rounded-[9px] px-3 py-2 text-[13px] bg-white"
            >
              <option value="ketua">Ketua</option>
              <option value="bendahara">Bendahara</option>
              <option value="sekretaris">Sekretaris</option>
              <option value="anggota">Anggota RUKEM (Akses Terbatas)</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <div className="flex items-end gap-3">
            <label className="flex items-center gap-2 text-[13px] text-[#203040] py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={aktif}
                onChange={(e) => setAktif(e.target.checked)}
              />
              <span>Aktif</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#246b8f] hover:bg-[#1c5978] disabled:opacity-60 text-white text-[13px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan Akses'}
            </button>
          </div>
        </div>
      </form>

      {/* Tabel Pengguna Aktif */}
      <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e3eaf0]">
          <h2 className="text-[16px] font-bold text-[#203040] m-0">
            Akun Terdaftar ({data.users.length})
          </h2>
          <p className="text-[12px] text-[#6b7b88] m-0 mt-0.5">
            Pengguna yang sudah login dan memiliki profil aktif
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[680px]">
            <thead>
              <tr>
                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Nama
                </th>
                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Email
                </th>
                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Peran
                </th>
                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {data.users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-[#6b7b88] py-8">
                    Belum ada pengguna terdaftar.
                  </td>
                </tr>
              ) : (
                data.users.map((u) => {
                  const isSelf = u.uid === profile?.uid;
                  return (
                    <tr key={u.id} className="border-b border-[#edf1f4] last:border-0">
                      <td className="px-4 py-3 text-[13px] font-semibold text-[#203040]">
                        {u.nama} {isSelf ? '(Anda)' : ''}
                      </td>
                      <td className="px-4 py-3 text-[13px] text-[#526270]">{u.email}</td>
                      <td className="px-4 py-3 text-[13px]">
                        <select
                          aria-label={`Ubah peran ${u.nama}`}
                          disabled={isSelf}
                          value={u.role}
                          onChange={(e) =>
                            void onUpdateUser(
                              u.uid,
                              u.nama,
                              e.target.value as UserRole,
                              u.aktif
                            )
                          }
                          className="border border-[#e3eaf0] rounded-[8px] px-2.5 py-1.5 text-[12px] bg-white disabled:opacity-60"
                        >
                          <option value="admin">Administrator</option>
                          <option value="ketua">Ketua</option>
                          <option value="bendahara">Bendahara</option>
                          <option value="sekretaris">Sekretaris</option>
                          <option value="anggota">Anggota RUKEM (Terbatas)</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-[13px]">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() =>
                            void onUpdateUser(u.uid, u.nama, u.role, !u.aktif)
                          }
                          className={`px-2.5 py-1 rounded-[7px] text-[12px] font-semibold border-0 cursor-pointer disabled:opacity-50 ${
                            u.aktif
                              ? 'bg-[#eaf7f0] text-[#246647]'
                              : 'bg-[#fff0f0] text-[#a43d3d]'
                          }`}
                        >
                          {u.aktif ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Undangan Email */}
      <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e3eaf0]">
          <h2 className="text-[16px] font-bold text-[#203040] m-0">
            Daftar Undangan Email ({data.invites.length})
          </h2>
          <p className="text-[12px] text-[#6b7b88] m-0 mt-0.5">
            Email yang sudah diberikan izin akses sebelum atau sesudah login
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[680px]">
            <thead>
              <tr>
                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Nama
                </th>
                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Email
                </th>
                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Peran
                </th>
                <th className="text-left px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Status
                </th>
                <th className="text-right px-4 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {data.invites.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-[#6b7b88] py-8">
                    Belum ada undangan email terdaftar.
                  </td>
                </tr>
              ) : (
                data.invites.map((inv) => (
                  <tr key={inv.id} className="border-b border-[#edf1f4] last:border-0">
                    <td className="px-4 py-3 text-[13px] font-semibold text-[#203040]">
                      {inv.nama}
                    </td>
                    <td className="px-4 py-3 text-[13px] text-[#526270]">{inv.email}</td>
                    <td className="px-4 py-3 text-[13px] text-[#203040]">
                      {ROLE_LABELS[inv.role]}
                    </td>
                    <td className="px-4 py-3 text-[13px]">
                      <span
                        className={
                          inv.aktif ? 'text-[#246647] font-semibold' : 'text-[#a43d3d]'
                        }
                      >
                        {inv.aktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void onDeleteInvite(inv.id)}
                        className="px-2.5 py-1 rounded-[7px] bg-[#fff0f0] hover:bg-[#ffe2e2] text-[#c64b4b] text-[12px] font-semibold border-0 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
