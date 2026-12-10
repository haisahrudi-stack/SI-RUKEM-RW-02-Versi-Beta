import {
  BookOpen,
  Building2,
  Calendar,
  FileSpreadsheet,
  Flag,
  Home,
  LayoutDashboard,
  Megaphone,
  Package,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
  Coins,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { useAuth } from '../context/AuthContext';
import type { ModuleKey } from '../types/rukem';

interface NavItem {
  key: ModuleKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

interface NavGroup {
  caption: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    caption: 'Utama',
    items: [{ key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    caption: 'Organisasi',
    items: [
      { key: 'anggota', label: 'Anggota', icon: Users },
      { key: 'pengurus', label: 'Pengurus', icon: UserCheck },
    ],
  },
  {
    caption: 'Keuangan',
    items: [
      { key: 'iuran', label: 'Iuran', icon: Coins },
      { key: 'kas', label: 'Kas RUKEM', icon: Wallet },
      { key: 'kotak_keliling', label: 'Kotak Keliling', icon: BookOpen },
      { key: 'dana_17', label: 'Dana 17 Agustus', icon: Flag },
      { key: 'dana_tuan_rumah', label: 'Tuan Rumah', icon: Home },
    ],
  },
  {
    caption: 'Kegiatan & Aset',
    items: [
      { key: 'inventaris', label: 'Inventaris', icon: Package },
      { key: 'jadwal_pengajian', label: 'Jadwal Pengajian', icon: Calendar },
      { key: 'pengumuman', label: 'Pengumuman', icon: Megaphone },
    ],
  },
  {
    caption: 'Laporan & Sistem',
    items: [
      { key: 'laporan', label: 'Laporan & CSV', icon: FileSpreadsheet },
      { key: 'pengguna', label: 'Pengguna Sistem', icon: ShieldCheck },
    ],
  },
];

export const MODULE_TITLES: Record<ModuleKey, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Ringkasan anggota, pengurus, kas, dan iuran RW 02 Singowignyo',
  },
  anggota: {
    title: 'Data Anggota',
    subtitle: 'Pengelolaan daftar anggota RUKEM RW 02 Singowignyo',
  },
  pengurus: {
    title: 'Data Pengurus',
    subtitle: 'Struktur dan periode kepengurusan RUKEM',
  },
  iuran: {
    title: 'Iuran Anggota',
    subtitle: 'Pencatatan pembayaran iuran bulanan warga',
  },
  kas: {
    title: 'Kas RUKEM',
    subtitle: 'Buku kas masuk dan pengeluaran operasional RUKEM',
  },
  kotak_keliling: {
    title: 'Kotak Keliling',
    subtitle: 'Catatan perolehan kotak keliling kegiatan warga',
  },
  dana_17: {
    title: 'Dana 17 Agustus',
    subtitle: 'Pencatatan pemasukan dan pengeluaran Dana 17 Agustus',
  },
  dana_tuan_rumah: {
    title: 'Dana Tuan Rumah Pengajian',
    subtitle: 'Alokasi Rp20.000 per iuran Rp25.000 untuk tuan rumah pengajian',
  },
  inventaris: {
    title: 'Inventaris Perlengkapan',
    subtitle: 'Daftar barang, jumlah, kondisi, dan lokasi penyimpanan',
  },
  jadwal_pengajian: {
    title: 'Jadwal Pengajian',
    subtitle: 'Agenda pengajian rutin warga RW 02 Singowignyo',
  },
  pengumuman: {
    title: 'Pengumuman',
    subtitle: 'Informasi resmi untuk pengurus dan warga RW 02',
  },
  laporan: {
    title: 'Laporan & Ekspor CSV',
    subtitle: 'Unduh rekap data dalam format CSV kompatibel Microsoft Excel',
  },
  pengguna: {
    title: 'Pengguna Sistem',
    subtitle: 'Pengaturan undangan email dan hak akses peran pengurus',
  },
};

export function Sidebar({
  activeModule,
  onSelectModule,
}: {
  activeModule: ModuleKey;
  onSelectModule: (key: ModuleKey) => void;
}) {
  const { canReadModule } = useAuth();

  return (
    <aside className="no-print bg-[#15324b] text-white px-4 py-5 flex flex-col gap-4 lg:min-h-screen">
      <div className="flex items-center gap-3 px-2 pb-4 border-b border-white/15 shrink-0">
        <div className="w-[42px] h-[42px] rounded-[13px] bg-white/12 grid place-items-center shrink-0">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0">
          <b className="block text-[15px] font-bold leading-tight truncate">
            SI RUKEM
          </b>
          <small className="block text-[12px] text-[#c3d4df] truncate">
            RW 02 Singowignyo
          </small>
        </div>
      </div>

      <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) =>
            canReadModule(item.key)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.caption} className="flex lg:flex-col gap-1 shrink-0">
              <div className="hidden lg:block text-[#a9c0ce] text-[10px] font-extrabold tracking-[1.2px] uppercase px-2.5 pt-2 pb-1">
                {group.caption}
              </div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onSelectModule(item.key)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[9px] text-[13.5px] font-medium border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors text-left ${
                      isActive
                        ? 'bg-white/15 text-white font-semibold'
                        : 'bg-transparent text-[#dce8ee] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="hidden lg:block mt-auto px-2.5 pt-3 border-t border-white/15 text-[11px] text-[#a9c0ce]">
        Administrasi Internal RW 02 Singowignyo
      </div>
    </aside>
  );
}
