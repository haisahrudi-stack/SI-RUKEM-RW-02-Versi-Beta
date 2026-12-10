import { LogOut, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS, type ModuleKey, type UserRole } from '../types/rukem';
import { MODULE_TITLES } from './Sidebar';

export function Topbar({
  activeModule,
  loading,
  onRefresh,
}: {
  activeModule: ModuleKey;
  loading: boolean;
  onRefresh: () => void;
}) {
  const { profile, previewRole, setPreviewRole, signOutUser } = useAuth();
  const meta = MODULE_TITLES[activeModule];

  return (
    <header className="no-print min-h-[72px] bg-white border-b border-[#e3eaf0] px-4 lg:px-7 py-3 flex items-center justify-between gap-4 sticky top-0 z-10">
      <div className="min-w-0">
        <b className="block text-[17px] lg:text-[18px] font-bold text-[#203040] truncate">
          {meta.title}
        </b>
        <small className="block text-[12px] text-[#6b7b88] truncate">
          {meta.subtitle}
        </small>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {profile?.role === 'admin' && (
          <label className="hidden sm:flex items-center gap-1.5 text-[12px] text-[#526270]">
            <span className="whitespace-nowrap">Pratinjau Peran:</span>
            <select
              aria-label="Pratinjau Peran"
              value={previewRole || 'admin'}
              onChange={(e) => {
                const val = e.target.value as UserRole;
                setPreviewRole(val === 'admin' ? null : val);
              }}
              className="border border-[#e3eaf0] rounded-[8px] px-2.5 py-1.5 text-[12px] bg-white text-[#203040]"
            >
              <option value="admin">Administrator</option>
              <option value="ketua">Ketua</option>
              <option value="bendahara">Bendahara</option>
              <option value="sekretaris">Sekretaris</option>
              <option value="anggota">Anggota RUKEM (Terbatas)</option>
            </select>
          </label>
        )}

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          title="Muat ulang data"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[9px] bg-[#eaf2f6] hover:bg-[#dce9f0] text-[#15324b] text-[12px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Segarkan</span>
        </button>

        {profile && (
          <div className="hidden md:flex items-center gap-2 text-[13px] text-[#203040] border-l border-[#edf1f4] pl-3">
            <span className="font-semibold max-w-[160px] truncate">{profile.nama}</span>
            <span aria-hidden="true" className="text-[#6b7b88]">·</span>
            <span className="text-[#6b7b88] whitespace-nowrap">
              {ROLE_LABELS[profile.role]}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => void signOutUser()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[9px] bg-[#fff0f0] hover:bg-[#ffe2e2] text-[#c64b4b] text-[12px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </header>
  );
}
