import { Download, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  MODULE_CONFIGS,
  type OperationalModuleKey,
} from '../config/moduleSchemas';
import { useAuth } from '../context/AuthContext';
import type { RukemCollections } from '../hooks/useRukemData';
import type { IuranItem } from '../types/rukem';
import { downloadCsv, formatRupiah, todayISO } from '../utils/format';

export function CrudModuleView({
  moduleKey,
  data,
  loading,
  onCreate,
  onUpdate,
  onDelete,
  onCreateIuran,
}: {
  moduleKey: OperationalModuleKey;
  data: RukemCollections;
  loading: boolean;
  onCreate: (col: string, payload: Record<string, unknown>) => Promise<void>;
  onUpdate: (
    col: string,
    id: string,
    payload: Record<string, unknown>
  ) => Promise<void>;
  onDelete: (col: string, id: string) => Promise<void>;
  onCreateIuran: (
    payload: Omit<IuranItem, 'id' | 'createdBy'>,
    autoSplit: boolean,
    tuanRumahName?: string
  ) => Promise<void>;
}) {
  const { profile, activeRole, canWriteModule } = useAuth();
  const config = MODULE_CONFIGS[moduleKey];
  const canWrite = canWriteModule(moduleKey);

  const [search, setSearch] = useState('');
  const [filterValue, setFilterValue] = useState('ALL');
  const [editingRow, setEditingRow] = useState<Record<string, unknown> | null>(
    null
  );
  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [autoSplitIuran, setAutoSplitIuran] = useState(true);
  const [tuanRumahTarget, setTuanRumahTarget] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setSearch('');
    setFilterValue('ALL');
    setFormOpen(false);
    setEditingRow(null);
    setDeleteTarget(null);
    setFormError(null);
  }, [moduleKey]);

  const rawRows: Record<string, unknown>[] = useMemo(() => {
    switch (moduleKey) {
      case 'anggota':
        return data.anggota as unknown as Record<string, unknown>[];
      case 'pengurus':
        return data.pengurus as unknown as Record<string, unknown>[];
      case 'iuran':
        return data.iuran as unknown as Record<string, unknown>[];
      case 'kas':
        return data.kas as unknown as Record<string, unknown>[];
      case 'kotak_keliling':
        return data.kotakKeliling as unknown as Record<string, unknown>[];
      case 'dana_17':
        return data.dana17 as unknown as Record<string, unknown>[];
      case 'dana_tuan_rumah':
        return data.danaTuanRumah as unknown as Record<string, unknown>[];
      case 'inventaris':
        return data.inventaris as unknown as Record<string, unknown>[];
      case 'jadwal_pengajian':
        return data.jadwalPengajian as unknown as Record<string, unknown>[];
      case 'pengumuman':
        return data.pengumuman as unknown as Record<string, unknown>[];
    }
  }, [data, moduleKey]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rawRows.filter((row) => {
      if (config.filterField && filterValue !== 'ALL') {
        if (String(row[config.filterField] || '') !== filterValue) {
          return false;
        }
      }
      if (!q) return true;
      return Object.entries(row).some(([k, v]) => {
        if (k === 'id' || k === 'createdBy' || k === 'createdAt' || k === 'updatedAt') {
          return false;
        }
        return String(v ?? '')
          .toLowerCase()
          .includes(q);
      });
    });
  }, [rawRows, search, filterValue, config.filterField]);

  const financialSummary = useMemo(() => {
    if (moduleKey === 'kas' || moduleKey === 'dana_17') {
      const masuk = filteredRows
        .filter((r) => r.jenis === 'Masuk')
        .reduce((a, r) => a + Number(r.nominal || 0), 0);
      const keluar = filteredRows
        .filter((r) => r.jenis === 'Keluar')
        .reduce((a, r) => a + Number(r.nominal || 0), 0);
      return [
        { label: 'Total Masuk', value: formatRupiah(masuk), tone: 'text-[#16a34a]' },
        { label: 'Total Keluar', value: formatRupiah(keluar), tone: 'text-[#c64b4b]' },
        { label: 'Saldo', value: formatRupiah(masuk - keluar), tone: 'text-[#203040]' },
      ];
    }
    if (moduleKey === 'iuran') {
      const totalLunas = filteredRows
        .filter((r) => r.status === 'Lunas')
        .reduce((a, r) => a + Number(r.nominal || 0), 0);
      const countLunas = filteredRows.filter((r) => r.status === 'Lunas').length;
      return [
        { label: 'Total Iuran Lunas', value: formatRupiah(totalLunas), tone: 'text-[#246b8f]' },
        { label: 'Transaksi Lunas', value: `${countLunas} dari ${filteredRows.length}`, tone: 'text-[#203040]' },
      ];
    }
    if (moduleKey === 'kotak_keliling') {
      const total = filteredRows.reduce((a, r) => a + Number(r.nominal || 0), 0);
      const belumSetor = filteredRows
        .filter((r) => r.statusSetor === 'Belum Disetor')
        .reduce((a, r) => a + Number(r.nominal || 0), 0);
      return [
        { label: 'Total Perolehan', value: formatRupiah(total), tone: 'text-[#246b8f]' },
        { label: 'Belum Disetor', value: formatRupiah(belumSetor), tone: 'text-[#d97706]' },
      ];
    }
    if (moduleKey === 'dana_tuan_rumah') {
      const total = filteredRows.reduce((a, r) => a + Number(r.nominal || 0), 0);
      const sudahSerah = filteredRows
        .filter((r) => r.statusSerah === 'Sudah Diserahkan')
        .reduce((a, r) => a + Number(r.nominal || 0), 0);
      const belumSerah = filteredRows
        .filter((r) => r.statusSerah === 'Belum Diserahkan')
        .reduce((a, r) => a + Number(r.nominal || 0), 0);
      return [
        { label: 'Total Alokasi Tuan Rumah', value: formatRupiah(total), tone: 'text-[#246b8f]' },
        { label: 'Sudah Diserahkan', value: formatRupiah(sudahSerah), tone: 'text-[#16a34a]' },
        { label: 'Belum Diserahkan', value: formatRupiah(belumSerah), tone: 'text-[#d97706]' },
      ];
    }
    return null;
  }, [filteredRows, moduleKey]);

  const openCreateForm = () => {
    setEditingRow(null);
    setFormValues(config.getDefaultValues(profile?.nama || 'Pengurus'));
    setAutoSplitIuran(true);
    const jadwalAktif = data.jadwalPengajian.find((j) => j.status === 'Terjadwal');
    setTuanRumahTarget(jadwalAktif ? jadwalAktif.tuanRumah : '');
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (row: Record<string, unknown>) => {
    setEditingRow(row);
    const initial: Record<string, unknown> = {};
    for (const f of config.fields) {
      initial[f.name] = row[f.name] ?? '';
    }
    setFormValues(initial);
    setAutoSplitIuran(false);
    setTuanRumahTarget('');
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    for (const f of config.fields) {
      if (f.required && f.type !== 'checkbox') {
        const val = formValues[f.name];
        if (val === undefined || val === null || String(val).trim() === '') {
          setFormError(`Kolom "${f.label}" wajib diisi.`);
          return;
        }
      }
    }

    const sanitized = config.sanitizePayload(formValues);
    setSaving(true);
    try {
      if (editingRow && typeof editingRow.id === 'string') {
        await onUpdate(config.collectionName, editingRow.id, sanitized);
      } else if (moduleKey === 'iuran') {
        await onCreateIuran(
          sanitized as Omit<IuranItem, 'id' | 'createdBy'>,
          autoSplitIuran,
          tuanRumahTarget
        );
      } else {
        await onCreate(config.collectionName, sanitized);
      }
      setFormOpen(false);
      setEditingRow(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan data.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || typeof deleteTarget.id !== 'string') return;
    setDeleting(true);
    try {
      await onDelete(config.collectionName, deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `${config.csvFilename}_${todayISO()}.csv`,
      config.csvHeaders,
      filteredRows.map((r) => config.toCsvRow(r))
    );
  };

  if (formOpen) {
    return (
      <div className="max-w-[850px] mx-auto">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-[22px] font-bold text-[#203040] m-0">
              {editingRow ? `Edit ${config.title}` : config.addLabel}
            </h1>
            <p className="text-[13px] text-[#6b7b88] m-0 mt-0.5">
              Lengkapi formulir di bawah ini lalu simpan perubahan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFormOpen(false)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[9px] bg-[#eaf2f6] hover:bg-[#dce9f0] text-[#15324b] text-[13px] font-semibold border-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
            Batal
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] p-6"
        >
          {formError && (
            <div className="p-3 rounded-[9px] bg-[#fff0f0] text-[#a43d3d] text-[13px] mb-4">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.fields.map((field) => {
              const value = formValues[field.name];
              const colSpan = field.fullWidth ? 'md:col-span-2' : '';

              if (field.type === 'checkbox') {
                return (
                  <div key={field.name} className={`flex items-center pt-5 ${colSpan}`}>
                    <label className="inline-flex items-center gap-2.5 text-[13px] font-semibold text-[#203040] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            [field.name]: e.target.checked,
                          }))
                        }
                      />
                      <span>{field.label}</span>
                    </label>
                  </div>
                );
              }

              return (
                <div key={field.name} className={colSpan}>
                  <label className="block text-[12px] font-bold text-[#526270] mb-1.5">
                    {field.label}
                    {field.required ? ' *' : ''}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      value={String(value ?? '')}
                      required={field.required}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          [field.name]: e.target.value,
                        }))
                      }
                      className="w-full border border-[#e3eaf0] rounded-[9px] px-3 py-2.5 text-[13.5px] bg-white text-[#203040]"
                    >
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      value={String(value ?? '')}
                      required={field.required}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          [field.name]: e.target.value,
                        }))
                      }
                      className="w-full min-h-[100px] border border-[#e3eaf0] rounded-[9px] px-3 py-2.5 text-[13.5px] bg-white text-[#203040] resize-y"
                    />
                  ) : (
                    <>
                      <input
                        type={field.type}
                        value={
                          field.type === 'number'
                            ? Number(value ?? 0)
                            : String(value ?? '')
                        }
                        required={field.required}
                        maxLength={field.maxLength}
                        min={field.type === 'number' ? 0 : undefined}
                        list={
                          moduleKey === 'iuran' && field.name === 'namaAnggota'
                            ? 'anggota-suggestions'
                            : undefined
                        }
                        placeholder={field.placeholder}
                        onChange={(e) => {
                          const nextVal =
                            field.type === 'number'
                              ? Number(e.target.value)
                              : e.target.value;
                          setFormValues((prev) => {
                            const updated = { ...prev, [field.name]: nextVal };
                            if (
                              moduleKey === 'iuran' &&
                              field.name === 'namaAnggota'
                            ) {
                              const match = data.anggota.find(
                                (a) =>
                                  a.nama.toLowerCase() ===
                                  String(nextVal).trim().toLowerCase()
                              );
                              if (match) {
                                updated.rt = match.rt;
                              }
                            }
                            return updated;
                          });
                        }}
                        className="w-full border border-[#e3eaf0] rounded-[9px] px-3 py-2.5 text-[13.5px] bg-white text-[#203040]"
                      />
                      {moduleKey === 'iuran' && field.name === 'namaAnggota' && (
                        <datalist id="anggota-suggestions">
                          {data.anggota.map((a) => (
                            <option key={a.id} value={a.nama} />
                          ))}
                        </datalist>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {moduleKey === 'iuran' && !editingRow && (() => {
            const nominalVal = Number(formValues.nominal || 0);
            const statusVal = String(formValues.status || 'Lunas');
            const isEligible = statusVal === 'Lunas' && nominalVal >= 25000;
            const kelipatan =
              nominalVal >= 25000 && nominalVal % 25000 === 0
                ? Math.floor(nominalVal / 25000)
                : 1;

            return (
              <div className="mt-5 p-4 rounded-[10px] bg-[#eef6f8] text-[#31586b] text-[13px] space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSplitIuran}
                    onChange={(e) => setAutoSplitIuran(e.target.checked)}
                    className="mt-1"
                  />
                  <span>
                    <strong>Pembagian Otomatis Iuran Rp25.000 (Aktif):</strong>{' '}
                    Saat disimpan dengan status Lunas, sistem otomatis mencatat
                    alokasi ke Kas RUKEM, Dana 17 Agustus, dan Dana Tuan Rumah
                    Pengajian.
                  </span>
                </label>

                {autoSplitIuran && (
                  <div className="pt-2 border-t border-[#d6e7ee] space-y-3">
                    <div>
                      <label className="block text-[12px] font-bold text-[#15324b] mb-1">
                        Nama Tuan Rumah Pengajian Penerima (Rp20.000)
                      </label>
                      <input
                        type="text"
                        list="tuan-rumah-suggestions"
                        value={tuanRumahTarget}
                        onChange={(e) => setTuanRumahTarget(e.target.value)}
                        placeholder="Kosongkan untuk otomatis pakai bulan pengajian, atau ketik nama tuan rumah"
                        className="w-full border border-[#d6e7ee] rounded-[9px] px-3 py-2 text-[13px] bg-white text-[#203040]"
                      />
                      <datalist id="tuan-rumah-suggestions">
                        {data.jadwalPengajian.map((j) => (
                          <option key={j.id} value={j.tuanRumah} />
                        ))}
                      </datalist>
                    </div>

                    {isEligible ? (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[12.5px]">
                        <div className="bg-white/80 rounded-[8px] px-3 py-2 flex justify-between">
                          <span>Kas RUKEM</span>
                          <strong className="font-numeric text-[#203040]">
                            {formatRupiah(3000 * kelipatan)}
                          </strong>
                        </div>
                        <div className="bg-white/80 rounded-[8px] px-3 py-2 flex justify-between">
                          <span>Dana 17 Agustus</span>
                          <strong className="font-numeric text-[#203040]">
                            {formatRupiah(2000 * kelipatan)}
                          </strong>
                        </div>
                        <div className="bg-white/80 rounded-[8px] px-3 py-2 flex justify-between">
                          <span>Tuan Rumah</span>
                          <strong className="font-numeric text-[#203040]">
                            {formatRupiah(20000 * kelipatan)}
                          </strong>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[12px] text-[#526270]">
                        Pembagian otomatis berjalan jika status <strong>Lunas</strong> dan nominal minimal <strong>Rp25.000</strong>.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="flex justify-end gap-2.5 mt-6 pt-4 border-t border-[#edf1f4]">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-[9px] bg-[#eaf2f6] hover:bg-[#dce9f0] text-[#15324b] text-[13px] font-semibold border-0 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-[9px] bg-[#246b8f] hover:bg-[#1c5978] disabled:opacity-60 text-white text-[13px] font-semibold border-0 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Data'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-[#203040] m-0">
            {config.title}
          </h1>
          <p className="text-[#6b7b88] m-0 mt-1">{config.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6b7b88] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={config.searchPlaceholder}
              className="border border-[#e3eaf0] rounded-[9px] pl-9 pr-3 py-2 text-[13px] bg-white w-[220px] sm:w-[250px]"
            />
          </div>

          {config.filterOptions && (
            <select
              aria-label="Filter data"
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              className="border border-[#e3eaf0] rounded-[9px] px-3 py-2 text-[13px] bg-white text-[#203040]"
            >
              <option value="ALL">Semua</option>
              {config.filterOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}

          {activeRole !== 'anggota' && (
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRows.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-[#eaf2f6] hover:bg-[#dce9f0] disabled:opacity-45 text-[#15324b] text-[13px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-4 h-4" />
              Ekspor CSV
            </button>
          )}

          {canWrite && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-[#246b8f] hover:bg-[#1c5978] text-white text-[13px] font-semibold border-0 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {config.addLabel}
            </button>
          )}
        </div>
      </div>

      {financialSummary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {financialSummary.map((item) => (
            <div
              key={item.label}
              className="bg-white border border-[#e3eaf0] rounded-[12px] px-4 py-3 flex items-center justify-between"
            >
              <span className="text-[12.5px] font-semibold text-[#6b7b88]">
                {item.label}
              </span>
              <span className={`font-numeric font-bold text-[15px] ${item.tone}`}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {!canWrite && (
        <div className="px-4 py-2.5 rounded-[9px] bg-[#eef6f8] text-[#31586b] text-[12.5px]">
          Mode baca: peran Anda dapat melihat dan mengekspor data pada modul ini.
        </div>
      )}

      {/* Tabel Data */}
      <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[700px]">
            <thead>
              <tr>
                {config.columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3.5 py-3 text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4] ${
                      col.numeric ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
                {canWrite && (
                  <th className="px-3.5 py-3 text-right text-[11px] uppercase tracking-[0.5px] text-[#71818e] bg-[#fafcfd] border-b border-[#edf1f4]">
                    Aksi
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading && filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={config.columns.length + (canWrite ? 1 : 0)}
                    className="text-center text-[#6b7b88] py-10"
                  >
                    Memuat data {config.title}...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={config.columns.length + (canWrite ? 1 : 0)}
                    className="text-center text-[#6b7b88] py-10"
                  >
                    <div className="mb-3">
                      {search || filterValue !== 'ALL'
                        ? 'Tidak ada data yang cocok dengan pencarian atau filter.'
                        : `Belum ada data pada ${config.title}.`}
                    </div>
                    {canWrite && !search && filterValue === 'ALL' && (
                      <button
                        type="button"
                        onClick={openCreateForm}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] bg-[#246b8f] hover:bg-[#1c5978] text-white text-[12.5px] font-semibold border-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {config.addLabel}
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={String(row.id)}
                    className="border-b border-[#edf1f4] last:border-0 hover:bg-[#fafcfd] transition-colors"
                  >
                    {config.columns.map((col) => {
                      const displayVal = col.render
                        ? col.render(row)
                        : String(row[col.key] ?? '-');
                      return (
                        <td
                          key={col.key}
                          className={`px-3.5 py-3 text-[13px] text-[#203040] align-top ${
                            col.numeric ? 'text-right font-numeric' : 'text-left'
                          }`}
                        >
                          {displayVal || '-'}
                        </td>
                      );
                    })}
                    {canWrite && (
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditForm(row)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[7px] bg-[#eaf2f6] hover:bg-[#dce9f0] text-[#15324b] text-[12px] font-semibold border-0 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[7px] bg-[#fff0f0] hover:bg-[#ffe2e2] text-[#c64b4b] text-[12px] font-semibold border-0 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Hapus
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#061b2d]/45 grid place-items-center p-4"
        >
          <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_20px_60px_#061b2d55] max-w-md w-full p-6">
            <h2 className="text-[17px] font-bold text-[#203040] m-0">
              Konfirmasi Hapus Data
            </h2>
            <p className="text-[13.5px] text-[#526270] mt-2 mb-5">
              Apakah Anda yakin ingin menghapus data ini dari{' '}
              <strong>{config.title}</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-[9px] bg-[#eaf2f6] hover:bg-[#dce9f0] text-[#15324b] text-[13px] font-semibold border-0 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="px-4 py-2 rounded-[9px] bg-[#c64b4b] hover:bg-[#a43d3d] disabled:opacity-60 text-white text-[13px] font-semibold border-0 cursor-pointer"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
