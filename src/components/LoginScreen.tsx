import { Building2, LogIn, RefreshCw, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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

  return (
    <div className="min-h-screen grid place-items-center p-6 bg-[linear-gradient(135deg,#15324b,#246b8f)]">
      <div className="bg-white w-full max-w-[440px] p-8 rounded-[18px] shadow-[0_20px_60px_#061b2d55]">
        <div className="w-12 h-12 rounded-[13px] bg-[#eaf2f6] text-[#15324b] grid place-items-center mb-4">
          <Building2 className="w-6 h-6" />
        </div>

        <h1 className="text-[22px] font-bold text-[#203040] m-0 leading-tight">
          SI RUKEM RW 02 Singowignyo
        </h1>
        <p className="text-[14px] text-[#6b7b88] mt-1.5 mb-6">
          Sistem Informasi Administrasi Rukun Kematian &amp; Kegiatan Warga RW 02 Singowignyo.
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
              Email <span className="font-semibold text-[#203040]">{firebaseUser.email}</span> belum didaftarkan oleh Administrator. Silakan hubungi Admin RW 02 Singowignyo untuk menambahkan email Anda pada menu Pengguna Sistem.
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

        <div className="mt-6 pt-4 border-t border-[#edf1f4] text-[12px] text-[#6b7b88] space-y-1">
          <div className="font-semibold text-[#526270]">Hak Akses Peran Sistem:</div>
          <div>Admin · Ketua · Bendahara · Sekretaris</div>
        </div>
      </div>
    </div>
  );
}
