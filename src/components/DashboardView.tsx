import { Database } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { RukemCollections } from '../hooks/useRukemData';
import { ROLE_LABELS, type ModuleKey } from '../types/rukem';
import { formatRupiah, formatTanggal } from '../utils/format';

export function DashboardView({
  data,
  onNavigate,
  onSeedSample,
}: {
  data: RukemCollections;
  onNavigate: (module: ModuleKey) => void;
  onSeedSample: () => Promise<void>;
}) {
  const { profile, activeRole, canReadModule } = useAuth();
  const [seeding, setSeeding] = useState(false);

  const anggotaAktif = data.anggota.filter((a) => a.status === 'Aktif').length;
  const pengurusAktif = data.pengurus.filter((p) => p.status === 'Aktif').length;

  const kasMasuk = data.kas
    .filter((k) => k.jenis === 'Masuk')
    .reduce((acc, k) => acc + (k.nominal || 0), 0);
  const kasKeluar = data.kas
    .filter((k) => k.jenis === 'Keluar')
    .reduce((acc, k) => acc + (k.nominal || 0), 0);
  const saldoKas = kasMasuk - kasKeluar;

  const iuranLunas = data.iuran.filter((i) => i.status === 'Lunas');
  const totalIuran = iuranLunas.reduce((acc, i) => acc + (i.nominal || 0), 0);

  const totalKotakKeliling = data.kotakKeliling.reduce(
    (acc, k) => acc + (k.nominal || 0),
    0
  );
  const dana17Masuk = data.dana17
    .filter((d) => d.jenis === 'Masuk')
    .reduce((acc, d) => acc + (d.nominal || 0), 0);
  const dana17Keluar = data.dana17
    .filter((d) => d.jenis === 'Keluar')
    .reduce((acc, d) => acc + (d.nominal || 0), 0);
  const saldoDana17 = dana17Masuk - dana17Keluar;

  const totalTuanRumah = data.danaTuanRumah.reduce(
    (acc, t) => acc + (t.nominal || 0),
    0
  );
  const tuanRumahBelumSerah = data.danaTuanRumah
    .filter((t) => t.statusSerah === 'Belum Diserahkan')
    .reduce((acc, t) => acc + (t.nominal || 0), 0);

  const isEmptyAll =
    data.anggota.length === 0 &&
    data.pengurus.length === 0 &&
    data.iuran.length === 0 &&
    data.kas.length === 0;

  const upcomingPengajian = data.jadwalPengajian
    .filter((j) => j.status === 'Terjadwal')
    .slice(0, 4);

  const activePengumuman = data.pengumuman.filter((p) => p.aktif).slice(0, 4);

  const isLimitedMember = activeRole === 'anggota';
  const myIuranCount = profile
    ? iuranLunas.filter(
        (i) =>
          i.namaAnggota.toLowerCase().includes(profile.nama.toLowerCase()) ||
          profile.nama.toLowerCase().includes(i.namaAnggota.toLowerCase())
      ).length
    : 0;

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedSample();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[#203040] m-0">
            Selamat Datang, {profile?.nama || 'Pengurus'}
          </h1>
          <p className="text-[#6b7b88] m-0 mt-1">
            Ringkasan operasional RUKEM RW 02 Singowignyo · Peran aktif:{' '}
            <span className="font-semibold text-[#203040]">
              {activeRole ? ROLE_LABELS[activeRole] : '-'}
            </span>
          </p>
        </div>

        {!isLimitedMember && isEmptyAll && (
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeed()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] bg-[#246b8f] hover:bg-[#1c5978] disabled:opacity-60 text-white text-[13px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <Database className="w-4 h-4" />
            {seeding ? 'Mengisi Contoh Data...' : 'Muat Data Contoh RW 02'}
          </button>
        )}
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {isLimitedMember ? (
          <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] p-[18px]">
            <span className="block text-[#6b7b88] text-[13px] font-semibold">
              Akses Anggota RUKEM
            </span>
            <b className="block text-[20px] font-bold text-[#203040] my-2.5">
              Mode Baca Terbatas
            </b>
            <small className="text-[#6b7b88] text-[12px] tabular-nums">
              {myIuranCount > 0
                ? `${myIuranCount} iuran lunas sesuai nama Anda`
                : 'Akses transparansi kas, jadwal & info'}
            </small>
          </div>
        ) : (
          <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] p-[18px]">
            <span className="block text-[#6b7b88] text-[13px] font-semibold">
              Anggota Aktif
            </span>
            <b className="block text-[25px] font-bold text-[#203040] my-2 font-numeric">
              {anggotaAktif}
            </b>
            <small className="text-[#6b7b88] text-[12px] tabular-nums">
              Total terdaftar: {data.anggota.length} warga
            </small>
          </div>
        )}

        <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] p-[18px]">
          <span className="block text-[#6b7b88] text-[13px] font-semibold">
            Pengurus Aktif
          </span>
          <b className="block text-[25px] font-bold text-[#203040] my-2 font-numeric">
            {pengurusAktif}
          </b>
          <small className="text-[#6b7b88] text-[12px] tabular-nums">
            Total tercatat: {data.pengurus.length} pengurus
          </small>
        </div>

        <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] p-[18px]">
          <span className="block text-[#6b7b88] text-[13px] font-semibold">
            Saldo Kas RUKEM
          </span>
          <b className="block text-[25px] font-bold text-[#203040] my-2 font-numeric">
            {formatRupiah(saldoKas)}
          </b>
          <small className="text-[#6b7b88] text-[12px] tabular-nums">
            {data.kas.length} mutasi kas tercatat
          </small>
        </div>

        <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] p-[18px]">
          <span className="block text-[#6b7b88] text-[13px] font-semibold">
            Total Iuran Lunas
          </span>
          <b className="block text-[25px] font-bold text-[#203040] my-2 font-numeric">
            {formatRupiah(totalIuran)}
          </b>
          <small className="text-[#6b7b88] text-[12px] tabular-nums">
            {iuranLunas.length} transaksi lunas
          </small>
        </div>
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#e3eaf0] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold text-[#203040] m-0">
                Ringkasan Keuangan RUKEM
              </h2>
              <p className="text-[12px] text-[#6b7b88] m-0 mt-0.5">
                Rekap saldo seluruh pos keuangan aktif
              </p>
            </div>
            {canReadModule('laporan') && (
              <button
                type="button"
                onClick={() => onNavigate('laporan')}
                className="px-3 py-1.5 rounded-[8px] bg-[#eaf2f6] hover:bg-[#dce9f0] text-[#15324b] text-[12px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                Buka Laporan
              </button>
            )}
          </div>

          <div className="px-5 py-2">
            <div className="flex justify-between items-center py-3 border-b border-[#edf1f4]">
              <div>
                <div className="font-semibold text-[#203040]">Total Kas Masuk</div>
                <small className="text-[#6b7b88]">Akumulasi pemasukan buku kas</small>
              </div>
              <span className="font-numeric font-semibold text-[#16a34a]">
                {formatRupiah(kasMasuk)}
              </span>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-[#edf1f4]">
              <div>
                <div className="font-semibold text-[#203040]">Total Kas Keluar</div>
                <small className="text-[#6b7b88]">Santunan dan biaya operasional</small>
              </div>
              <span className="font-numeric font-semibold text-[#c64b4b]">
                {formatRupiah(kasKeluar)}
              </span>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-[#edf1f4]">
              <div>
                <div className="font-semibold text-[#203040]">Saldo Bersih Kas RUKEM</div>
                <small className="text-[#6b7b88]">Kas masuk dikurangi kas keluar</small>
              </div>
              <span className="font-numeric font-bold text-[#203040]">
                {formatRupiah(saldoKas)}
              </span>
            </div>

            {canReadModule('kotak_keliling') && (
              <div className="flex justify-between items-center py-3 border-b border-[#edf1f4]">
                <div>
                  <div className="font-semibold text-[#203040]">Perolehan Kotak Keliling</div>
                  <small className="text-[#6b7b88] tabular-nums">
                    {data.kotakKeliling.length} kegiatan tercatat
                  </small>
                </div>
                <span className="font-numeric font-semibold text-[#203040]">
                  {formatRupiah(totalKotakKeliling)}
                </span>
              </div>
            )}

            <div
              className={`flex justify-between items-center py-3 ${
                canReadModule('dana_tuan_rumah') ? 'border-b border-[#edf1f4]' : ''
              }`}
            >
              <div>
                <div className="font-semibold text-[#203040]">Saldo Dana 17 Agustus</div>
                <small className="text-[#6b7b88] tabular-nums">
                  Masuk {formatRupiah(dana17Masuk)} · Keluar {formatRupiah(dana17Keluar)}
                </small>
              </div>
              <span className="font-numeric font-bold text-[#246b8f]">
                {formatRupiah(saldoDana17)}
              </span>
            </div>

            {canReadModule('dana_tuan_rumah') && (
              <div className="flex justify-between items-center py-3">
                <div>
                  <div className="font-semibold text-[#203040]">Dana Tuan Rumah Pengajian</div>
                  <small className="text-[#6b7b88] tabular-nums">
                    Belum diserahkan: {formatRupiah(tuanRumahBelumSerah)}
                  </small>
                </div>
                <span className="font-numeric font-bold text-[#203040]">
                  {formatRupiah(totalTuanRumah)}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#e3eaf0] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold text-[#203040] m-0">
                Agenda &amp; Pengumuman
              </h2>
              <p className="text-[12px] text-[#6b7b88] m-0 mt-0.5">
                Jadwal pengajian dan informasi terbaru
              </p>
            </div>
            {canReadModule('pengumuman') && (
              <button
                type="button"
                onClick={() => onNavigate('pengumuman')}
                className="px-3 py-1.5 rounded-[8px] bg-[#eaf2f6] hover:bg-[#dce9f0] text-[#15324b] text-[12px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                Lihat Semua
              </button>
            )}
          </div>

          <div className="px-5 py-3 space-y-4">
            <div>
              <div className="text-[12px] font-bold text-[#526270] mb-2">
                Jadwal Pengajian Mendatang
              </div>
              {upcomingPengajian.length === 0 ? (
                <p className="text-[13px] text-[#6b7b88] m-0">
                  Belum ada jadwal pengajian terjadwal.
                </p>
              ) : (
                <div className="divide-y divide-[#edf1f4]">
                  {upcomingPengajian.map((j) => (
                    <div key={j.id} className="py-2 first:pt-0 last:pb-0">
                      <div className="font-semibold text-[#203040] text-[13px]">
                        {j.tuanRumah}
                      </div>
                      <div className="text-[12px] text-[#6b7b88] tabular-nums">
                        {formatTanggal(j.tanggal)} · {j.waktu} · {j.rt}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#edf1f4]">
              <div className="text-[12px] font-bold text-[#526270] mb-2">
                Pengumuman Aktif
              </div>
              {activePengumuman.length === 0 ? (
                <p className="text-[13px] text-[#6b7b88] m-0">
                  Belum ada pengumuman aktif.
                </p>
              ) : (
                <div className="divide-y divide-[#edf1f4]">
                  {activePengumuman.map((p) => (
                    <div key={p.id} className="py-2 first:pt-0 last:pb-0">
                      <div className="font-semibold text-[#203040] text-[13px]">
                        {p.judul}
                      </div>
                      <div className="text-[12px] text-[#6b7b88] tabular-nums">
                        {p.kategori} · {formatTanggal(p.tanggal)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-[11px] bg-[#eef6f8] text-[#31586b] text-[13px]">
        <strong>Pembagian Otomatis Iuran Rp25.000:</strong> Setiap pencatatan Iuran berstatus Lunas (kelipatan Rp25.000) secara otomatis langsung memecah dana menjadi <strong>Rp3.000 ke Kas RUKEM</strong>, <strong>Rp2.000 ke Dana 17 Agustus</strong>, dan <strong>Rp20.000 ke Dana Tuan Rumah Pengajian</strong>.
      </div>
    </div>
  );
}
