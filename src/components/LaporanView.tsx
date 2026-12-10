import { Download, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { RukemCollections } from '../hooks/useRukemData';
import type { ModuleKey } from '../types/rukem';
import { downloadCsv, formatRupiah, todayISO } from '../utils/format';

export function LaporanView({ data }: { data: RukemCollections }) {
  const { canReadModule } = useAuth();

  const kasMasuk = data.kas
    .filter((k) => k.jenis === 'Masuk')
    .reduce((acc, k) => acc + k.nominal, 0);
  const kasKeluar = data.kas
    .filter((k) => k.jenis === 'Keluar')
    .reduce((acc, k) => acc + k.nominal, 0);
  const saldoKas = kasMasuk - kasKeluar;

  const totalIuran = data.iuran
    .filter((i) => i.status === 'Lunas')
    .reduce((acc, i) => acc + i.nominal, 0);
  const totalKotak = data.kotakKeliling.reduce((acc, k) => acc + k.nominal, 0);
  const saldoDana17 =
    data.dana17.filter((d) => d.jenis === 'Masuk').reduce((a, d) => a + d.nominal, 0) -
    data.dana17.filter((d) => d.jenis === 'Keluar').reduce((a, d) => a + d.nominal, 0);
  const totalTuanRumah = data.danaTuanRumah.reduce((acc, t) => acc + t.nominal, 0);

  const stamp = todayISO();

  const exportItems: {
    key: ModuleKey;
    title: string;
    desc: string;
    count: number;
    onExport: () => void;
  }[] = [
    {
      key: 'anggota',
      title: 'Data Anggota RUKEM',
      desc: 'Daftar warga anggota RW 02 Singowignyo beserta RT dan status keanggotaan',
      count: data.anggota.length,
      onExport: () =>
        downloadCsv(
          `rukem_anggota_${stamp}.csv`,
          ['No Anggota', 'Nama', 'RT', 'Alamat', 'Telepon', 'Status', 'Tanggal Daftar', 'Keterangan'],
          data.anggota.map((a) => [
            a.noAnggota,
            a.nama,
            a.rt,
            a.alamat,
            a.telepon,
            a.status,
            a.tanggalDaftar,
            a.keterangan,
          ])
        ),
    },
    {
      key: 'pengurus',
      title: 'Data Pengurus RUKEM',
      desc: 'Susunan pengurus, jabatan, RT, dan periode tugas',
      count: data.pengurus.length,
      onExport: () =>
        downloadCsv(
          `rukem_pengurus_${stamp}.csv`,
          ['Nama', 'Jabatan', 'RT', 'Telepon', 'Periode', 'Status', 'Keterangan'],
          data.pengurus.map((p) => [
            p.nama,
            p.jabatan,
            p.rt,
            p.telepon,
            p.periode,
            p.status,
            p.keterangan,
          ])
        ),
    },
    {
      key: 'iuran',
      title: 'Laporan Iuran Anggota',
      desc: 'Rekap pembayaran iuran per bulan, metode, dan status lunas',
      count: data.iuran.length,
      onExport: () =>
        downloadCsv(
          `rukem_iuran_${stamp}.csv`,
          ['Tanggal', 'Nama Anggota', 'RT', 'Bulan', 'Nominal', 'Metode', 'Status', 'Keterangan'],
          data.iuran.map((i) => [
            i.tanggal,
            i.namaAnggota,
            i.rt,
            i.bulan,
            i.nominal,
            i.metode,
            i.status,
            i.keterangan,
          ])
        ),
    },
    {
      key: 'kas',
      title: 'Buku Kas RUKEM',
      desc: 'Seluruh transaksi kas masuk dan kas keluar beserta penanggung jawab',
      count: data.kas.length,
      onExport: () =>
        downloadCsv(
          `rukem_kas_${stamp}.csv`,
          ['Tanggal', 'Jenis', 'Kategori', 'Uraian', 'Nominal', 'Penanggung Jawab', 'Keterangan'],
          data.kas.map((k) => [
            k.tanggal,
            k.jenis,
            k.kategori,
            k.uraian,
            k.nominal,
            k.penanggungJawab,
            k.keterangan,
          ])
        ),
    },
    {
      key: 'kotak_keliling',
      title: 'Laporan Kotak Keliling',
      desc: 'Perolehan kotak keliling kegiatan dan status penyetoran ke kas',
      count: data.kotakKeliling.length,
      onExport: () =>
        downloadCsv(
          `rukem_kotak_keliling_${stamp}.csv`,
          ['Tanggal', 'Lokasi / Acara', 'Petugas', 'Nominal', 'Status Setor', 'Keterangan'],
          data.kotakKeliling.map((k) => [
            k.tanggal,
            k.lokasi,
            k.petugas,
            k.nominal,
            k.statusSetor,
            k.keterangan,
          ])
        ),
    },
    {
      key: 'dana_17',
      title: 'Laporan Dana 17 Agustus',
      desc: 'Pemasukan dan pengeluaran dana peringatan HUT RI RW 02',
      count: data.dana17.length,
      onExport: () =>
        downloadCsv(
          `rukem_dana_17_agustus_${stamp}.csv`,
          ['Tanggal', 'Jenis', 'Uraian', 'Nominal', 'Penanggung Jawab', 'Keterangan'],
          data.dana17.map((d) => [
            d.tanggal,
            d.jenis,
            d.uraian,
            d.nominal,
            d.penanggungJawab,
            d.keterangan,
          ])
        ),
    },
    {
      key: 'dana_tuan_rumah',
      title: 'Laporan Dana Tuan Rumah Pengajian',
      desc: 'Alokasi Rp20.000 per iuran untuk tuan rumah pengajian beserta status penyerahan',
      count: data.danaTuanRumah.length,
      onExport: () =>
        downloadCsv(
          `rukem_dana_tuan_rumah_${stamp}.csv`,
          ['Tanggal', 'Bulan', 'Tuan Rumah', 'Dari Anggota', 'Nominal', 'Status Penyerahan', 'Keterangan'],
          data.danaTuanRumah.map((t) => [
            t.tanggal,
            t.bulan,
            t.tuanRumah,
            t.namaAnggota,
            t.nominal,
            t.statusSerah,
            t.keterangan,
          ])
        ),
    },
    {
      key: 'inventaris',
      title: 'Daftar Inventaris RUKEM',
      desc: 'Kode barang, jumlah, kondisi fisik, dan lokasi penyimpanan',
      count: data.inventaris.length,
      onExport: () =>
        downloadCsv(
          `rukem_inventaris_${stamp}.csv`,
          ['Kode Barang', 'Nama Barang', 'Jumlah', 'Satuan', 'Kondisi', 'Lokasi', 'Tanggal Perolehan', 'Keterangan'],
          data.inventaris.map((inv) => [
            inv.kodeBarang,
            inv.namaBarang,
            inv.jumlah,
            inv.satuan,
            inv.kondisi,
            inv.lokasi,
            inv.tanggalPerolehan,
            inv.keterangan,
          ])
        ),
    },
    {
      key: 'jadwal_pengajian',
      title: 'Jadwal Pengajian Warga',
      desc: 'Agenda tuan rumah, penceramah, dan status pelaksanaan',
      count: data.jadwalPengajian.length,
      onExport: () =>
        downloadCsv(
          `rukem_jadwal_pengajian_${stamp}.csv`,
          ['Tanggal', 'Waktu', 'Tuan Rumah', 'RT', 'Alamat', 'Penceramah', 'Topik', 'Status', 'Keterangan'],
          data.jadwalPengajian.map((j) => [
            j.tanggal,
            j.waktu,
            j.tuanRumah,
            j.rt,
            j.alamat,
            j.penceramah,
            j.topik,
            j.status,
            j.keterangan,
          ])
        ),
    },
    {
      key: 'pengumuman',
      title: 'Arsip Pengumuman',
      desc: 'Daftar pengumuman dan informasi organisasi RW 02 Singowignyo',
      count: data.pengumuman.length,
      onExport: () =>
        downloadCsv(
          `rukem_pengumuman_${stamp}.csv`,
          ['Tanggal', 'Judul', 'Kategori', 'Isi', 'Penulis', 'Status'],
          data.pengumuman.map((p) => [
            p.tanggal,
            p.judul,
            p.kategori,
            p.isi,
            p.penulis,
            p.aktif ? 'Aktif' : 'Arsip',
          ])
        ),
    },
  ];

  const allowedExports = exportItems.filter((item) => canReadModule(item.key));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[#203040] m-0">
            Laporan &amp; Ekspor Data CSV
          </h1>
          <p className="text-[#6b7b88] m-0 mt-1">
            Format CSV UTF-8 BOM dapat langsung dibuka rapi di Microsoft Excel atau LibreOffice Calc.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-4 py-2 rounded-[9px] bg-[#eaf2f6] hover:bg-[#dce9f0] text-[#15324b] text-[13px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <Printer className="w-4 h-4" />
          Cetak Ringkasan
        </button>
      </div>

      {/* Ringkasan Eksekutif untuk Cetak */}
      <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e3eaf0]">
          <h2 className="text-[16px] font-bold text-[#203040] m-0">
            Ringkasan Posisi Keuangan &amp; Keanggotaan
          </h2>
          <p className="text-[12px] text-[#6b7b88] m-0 mt-0.5 tabular-nums">
            Per tanggal {stamp}
          </p>
        </div>
        <div className="px-5 py-2">
          <div className="flex justify-between py-2.5 border-b border-[#edf1f4]">
            <span className="text-[#526270]">Total Anggota Terdaftar</span>
            <span className="font-numeric font-semibold text-[#203040]">
              {data.anggota.length} warga
            </span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-[#edf1f4]">
            <span className="text-[#526270]">Total Iuran Lunas</span>
            <span className="font-numeric font-semibold text-[#203040]">
              {formatRupiah(totalIuran)}
            </span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-[#edf1f4]">
            <span className="text-[#526270]">Saldo Kas RUKEM</span>
            <span className="font-numeric font-bold text-[#203040]">
              {formatRupiah(saldoKas)}
            </span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-[#edf1f4]">
            <span className="text-[#526270]">Total Kotak Keliling</span>
            <span className="font-numeric font-semibold text-[#203040]">
              {formatRupiah(totalKotak)}
            </span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-[#edf1f4]">
            <span className="text-[#526270]">Saldo Dana 17 Agustus</span>
            <span className="font-numeric font-semibold text-[#246b8f]">
              {formatRupiah(saldoDana17)}
            </span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-[#526270]">Total Dana Tuan Rumah Pengajian</span>
            <span className="font-numeric font-semibold text-[#203040]">
              {formatRupiah(totalTuanRumah)}
            </span>
          </div>
        </div>
      </div>

      {/* Daftar Ekspor CSV */}
      <div className="no-print bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e3eaf0]">
          <h2 className="text-[16px] font-bold text-[#203040] m-0">
            Unduh Modul per File CSV
          </h2>
          <p className="text-[12px] text-[#6b7b88] m-0 mt-0.5">
            Daftar modul yang tersedia sesuai hak akses peran Anda
          </p>
        </div>

        <div className="px-5 py-2 divide-y divide-[#edf1f4]">
          {allowedExports.map((item) => (
            <div
              key={item.key}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="font-semibold text-[#203040] text-[14px]">
                  {item.title}
                </div>
                <div className="text-[12px] text-[#6b7b88] tabular-nums">
                  {item.desc} · {item.count} baris data
                </div>
              </div>

              <button
                type="button"
                onClick={item.onExport}
                disabled={item.count === 0}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-[#246b8f] hover:bg-[#1c5978] disabled:opacity-45 text-white text-[12px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor CSV
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
