import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Filter,
  User,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Award,
  Save,
  Search,
  BookMarked,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';

export default function TrackingHafalanView({
  santriList = [],
  setSantriList,
  selectedTanggal: propTanggal,
  setSelectedTanggal: setPropTanggal
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const selectedTanggal = propTanggal || todayStr;
  const setSelectedTanggal = setPropTanggal || (() => {});

  const [filterKelas, setFilterKelas] = useState('Semua');
  const [filterKamar, setFilterKamar] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Opsi Juz 0 s/d 30
  const JUZ_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
    value: i,
    label: i === 0 ? '0 Juz (Belum Ada)' : `${i} Juz`
  }));

  // Initial state tracking map per student
  const [trackingState, setTrackingState] = useState(() => {
    const cached = localStorage.getItem('smartmahad_tracking_hafalan');
    let cachedMap = {};
    if (cached) {
      try { cachedMap = JSON.parse(cached); } catch (e) {}
    }

    const map = {};
    santriList.forEach(s => {
      const c = cachedMap[s.id] || {};
      map[s.id] = {
        capaianTerakhir: c.capaianTerakhir ?? s.hafalanTerakhir ?? 'QS. Al-Baqarah: 1-50 (Hal 1-8)',
        jumlahJuzHafal: Number(c.jumlahJuzHafal ?? s.totalJuz ?? 3),
        jumlahJuzMutqin: Number(c.jumlahJuzMutqin ?? (s.mutqinJuz ? parseInt(s.mutqinJuz.replace(/\D/g, '')) || 1 : 1)),
        isEdited: false
      };
    });
    return map;
  });

  // Re-sync when santriList changes
  useEffect(() => {
    if (santriList.length > 0) {
      setTrackingState(prev => {
        const next = { ...prev };
        santriList.forEach(s => {
          if (!next[s.id]) {
            next[s.id] = {
              capaianTerakhir: s.hafalanTerakhir || 'QS. Al-Baqarah: 1-50 (Hal 1-8)',
              jumlahJuzHafal: Number(s.totalJuz ?? 3),
              jumlahJuzMutqin: Number(s.mutqinJuz ? parseInt(s.mutqinJuz.replace(/\D/g, '')) || 1 : 1),
              isEdited: false
            };
          }
        });
        return next;
      });
    }
  }, [santriList]);

  const updateStudentData = (santriId, field, val) => {
    setTrackingState(prev => {
      const current = prev[santriId] || {};
      const updated = {
        ...current,
        [field]: val,
        isEdited: true
      };
      const newState = { ...prev, [santriId]: updated };
      localStorage.setItem('smartmahad_tracking_hafalan', JSON.stringify(newState));
      return newState;
    });
  };

  const filteredSantri = santriList.filter(s => {
    const matchSearch = s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (s.nis || '').includes(searchTerm) ||
                        (s.kamar || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchKelas = filterKelas === 'Semua' || s.kelas === filterKelas;
    const matchKamar = filterKamar === 'Semua' || s.kamar === filterKamar || s.kamar === `Asrama ${filterKamar.replace('Kamar ', '')}`;
    return matchSearch && matchKelas && matchKamar;
  });

  const handleSaveAll = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      for (const s of filteredSantri) {
        const state = trackingState[s.id] || {};
        await fetch('/api/capaian_quran', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kode_santri: s.kode_santri,
            tanggal: selectedTanggal,
            tahfiz_total_juz: state.jumlahJuzHafal ?? 0,
            tahfiz_juz_hafalan: `${state.jumlahJuzMutqin ?? 0} Juz Mutqin`,
            tahfiz_ayat_halaman: state.capaianTerakhir || 'QS. Al-Baqarah: 1-50 (Hal 1-8)',
            tahfiz_lokasi: 'Halaqah Asrama Insan Mandiri',
            catatan: `Tracking: Total ${state.jumlahJuzHafal} Juz, Mutqin ${state.jumlahJuzMutqin} Juz`
          })
        });
      }

      // Update in local santriList
      if (setSantriList) {
        setSantriList(prev => prev.map(s => {
          const st = trackingState[s.id];
          if (!st) return s;
          return {
            ...s,
            totalJuz: st.jumlahJuzHafal,
            mutqinJuz: `${st.jumlahJuzMutqin} Juz Mutqin`,
            hafalanTerakhir: st.capaianTerakhir
          };
        }));
      }

      setSaveSuccess(true);
      window.showToast?.(`✅ Progres capaian hafalan ${filteredSantri.length} santri berhasil disimpan ke database!`, 'success');
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (e) {
      window.showToast?.(`Gagal menyimpan: ${e.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Quick stats
  const totalSantriFiltered = filteredSantri.length;
  const avgJuzHafal = totalSantriFiltered > 0
    ? (filteredSantri.reduce((acc, s) => acc + (trackingState[s.id]?.jumlahJuzHafal || 0), 0) / totalSantriFiltered).toFixed(1)
    : 0;
  const avgJuzMutqin = totalSantriFiltered > 0
    ? (filteredSantri.reduce((acc, s) => acc + (trackingState[s.id]?.jumlahJuzMutqin || 0), 0) / totalSantriFiltered).toFixed(1)
    : 0;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <CheckSquare className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg text-slate-950">Tracking Capaian Hafalan Al-Qur'an</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Format indikator terpadu: Capaian Hafalan Terakhir, Jumlah Juz Dihafal (1–30), dan Jumlah Juz Mutqin (1–30).
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saveSuccess && (
            <span className="text-xs font-bold text-emerald-900 bg-emerald-100 border border-emerald-300 px-3 py-1.5 rounded-xl animate-pulse">
              ✓ Berhasil Disimpan ke SQLite
            </span>
          )}
          <button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Semua Perubahan'}</span>
          </button>
        </div>
      </div>

      {/* KPI Ringkasan Metrik */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Santri Tampil</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-900 font-mono">{totalSantriFiltered}</span>
            <span className="text-xs font-bold text-slate-500">Santri</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Sesuai filter kelas & kamar</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-700 uppercase block">Rata-rata Juz Dihafal</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-emerald-700 font-mono">{avgJuzHafal}</span>
            <span className="text-xs font-bold text-slate-500">Juz / Santri</span>
          </div>
          <span className="text-[10px] text-emerald-600 mt-0.5 block">Total hafalan bertahap</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-xs">
          <span className="text-[10px] font-bold text-teal-700 uppercase block">Rata-rata Juz Mutqin</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-teal-700 font-mono">{avgJuzMutqin}</span>
            <span className="text-xs font-bold text-slate-500">Juz / Santri</span>
          </div>
          <span className="text-[10px] text-teal-600 mt-0.5 block">Lulus ujian tasmi'</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-xs">
          <span className="text-[10px] font-bold text-amber-700 uppercase block">Target Program 30 Juz</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-amber-800 font-mono">1–30</span>
            <span className="text-xs font-bold text-slate-500">Pilihan Opsi</span>
          </div>
          <span className="text-[10px] text-amber-700 mt-0.5 block">Standar Pesantren IMC</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[220px]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama santri, no. absen, atau kamar..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-800 font-bold">
            <Filter className="w-4 h-4 text-slate-600" />
            <span>Kelas:</span>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            >
              <option value="Semua">Semua Kelas ({santriList.length})</option>
              <option value="Kelas 7">Kelas 7 SMP ({santriList.filter(s => s.kelas === 'Kelas 7').length} Santri)</option>
              <option value="Kelas 8">Kelas 8 SMP ({santriList.filter(s => s.kelas === 'Kelas 8').length} Santri)</option>
              <option value="Kelas 9">Kelas 9 SMP ({santriList.filter(s => s.kelas === 'Kelas 9').length} Santri)</option>
              <option value="Kelas 10">Kelas 10 SMA ({santriList.filter(s => s.kelas === 'Kelas 10').length} Santri)</option>
              <option value="Kelas 11">Kelas 11 SMA ({santriList.filter(s => s.kelas === 'Kelas 11').length} Santri)</option>
              <option value="Kelas 12">Kelas 12 SMA ({santriList.filter(s => s.kelas === 'Kelas 12').length} Santri)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-800 font-bold">
            <span>Kamar:</span>
            <select
              value={filterKamar}
              onChange={(e) => setFilterKamar(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            >
              <option value="Semua">Semua Kamar (1-10)</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                <option key={n} value={`Kamar ${n}`}>Kamar {n}</option>
              ))}
            </select>
          </div>

          <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-3 py-1.5 rounded-xl border border-slate-300">
            Total: {filteredSantri.length} Santri
          </span>
        </div>
      </div>

      {/* Tabel Matriks 5 Indikator Bersih Sesuai Permintaan */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b-2 border-slate-200 flex items-center justify-between">
          <h3 className="font-black text-slate-950 text-xs uppercase tracking-wider flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-emerald-700" />
            <span>Matriks Capaian Hafalan Al-Qur'an Seluruh Siswa</span>
          </h3>
          <span className="text-[11px] text-emerald-950 font-bold bg-emerald-100 border border-emerald-300 px-3 py-0.5 rounded-full">
            {filteredSantri.length} Santri Terdaftar
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-900">
            <thead className="bg-slate-200 text-slate-950 font-black uppercase tracking-wider border-b-2 border-slate-300">
              <tr>
                <th className="py-3.5 px-3 w-16 text-center">No</th>
                <th className="py-3.5 px-4 w-64">Nama & Kamar</th>
                <th className="py-3.5 px-4 min-w-[280px]">Capaian Hafalan Terakhir</th>
                <th className="py-3.5 px-4 w-52 text-center">Jumlah Juz yg sudah di Hafal</th>
                <th className="py-3.5 px-4 w-52 text-center">Jumlah Juz yg Mutqin</th>
                <th className="py-3.5 px-3 text-center w-24">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-semibold">
              {filteredSantri.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs">
                    <p className="font-black text-slate-900 text-sm">Tidak Ada Santri Ditemukan</p>
                    <p className="text-slate-500 font-semibold mt-1">Silakan sesuaikan filter kelas atau kamar Anda.</p>
                  </td>
                </tr>
              ) : (
                filteredSantri.map((s, idx) => {
                  const state = trackingState[s.id] || {
                    capaianTerakhir: s.hafalanTerakhir || 'QS. Al-Baqarah: 1-50 (Hal 1-8)',
                    jumlahJuzHafal: s.totalJuz || 1,
                    jumlahJuzMutqin: 1
                  };

                  return (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                      {/* 1. No / Absen */}
                      <td className="py-3.5 px-3 text-center font-mono font-black text-slate-700">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-950 font-black text-xs inline-block">
                          {s.absen || String(idx + 1).padStart(2, '0')}
                        </span>
                      </td>

                      {/* 2. Nama & Kamar */}
                      <td className="py-3.5 px-4">
                        <strong className="text-slate-950 text-xs block">{s.nama}</strong>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold mt-0.5">
                          <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold">
                            {s.kelas}
                          </span>
                          <span>&bull;</span>
                          <span className="text-slate-600">{s.kamar?.replace('Asrama', 'Kamar')}</span>
                          <span>&bull;</span>
                          <span className="text-slate-500">{s.nama_guru || 'Musyrif'}</span>
                        </div>
                      </td>

                      {/* 3. Capaian Hafalan Terakhir */}
                      <td className="py-3.5 px-4">
                        <input
                          type="text"
                          value={state.capaianTerakhir}
                          onChange={(e) => updateStudentData(s.id, 'capaianTerakhir', e.target.value)}
                          placeholder="Contoh: QS. Al-Baqarah: 1-50 (Hal 1-8)"
                          className="w-full px-3 py-1.5 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-emerald-950 font-mono focus:ring-2 focus:ring-emerald-600 focus:outline-none placeholder:text-slate-400"
                        />
                      </td>

                      {/* 4. Jumlah Juz yg sudah di Hafal (Dropdown 1-30) */}
                      <td className="py-3.5 px-4 text-center">
                        <select
                          value={state.jumlahJuzHafal}
                          onChange={(e) => updateStudentData(s.id, 'jumlahJuzHafal', Number(e.target.value))}
                          className="w-full px-3 py-1.5 bg-emerald-50 border-2 border-emerald-400 rounded-xl text-xs font-black text-emerald-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                        >
                          {JUZ_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* 5. Jumlah Juz yg Mutqin (Dropdown 1-30) */}
                      <td className="py-3.5 px-4 text-center">
                        <select
                          value={state.jumlahJuzMutqin}
                          onChange={(e) => updateStudentData(s.id, 'jumlahJuzMutqin', Number(e.target.value))}
                          className="w-full px-3 py-1.5 bg-teal-50 border-2 border-teal-400 rounded-xl text-xs font-black text-teal-950 focus:ring-2 focus:ring-teal-600 focus:outline-none"
                        >
                          {JUZ_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Status / Aksi Cepat */}
                      <td className="py-3.5 px-3 text-center">
                        {state.isEdited ? (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full inline-block">
                            Diubah
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full inline-block">
                            ✓ Rapi
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
