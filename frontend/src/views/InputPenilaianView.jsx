import React, { useState, useEffect } from 'react';
import {
  ClipboardEdit,
  Save,
  CheckCircle2,
  Calendar,
  Sparkles,
  RotateCcw,
  Check,
  X,
  Filter,
  Users,
  Award,
  Smartphone,
  Table as TableIcon,
  Share2
} from 'lucide-react';

export default function InputPenilaianView({
  santriList,
  setSantriList,
  parameters,
  setActiveView,
  selectedTanggal: propTanggal,
  setSelectedTanggal: setPropTanggal
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const activeTanggal = propTanggal || todayStr;
  const setSelectedTanggal = setPropTanggal || (() => {});

  const [selectedKelas, setSelectedKelas] = useState('Semua');
  const [filterKamar, setFilterKamar] = useState('Semua');
  const [jenisSesi, setJenisSesi] = useState('Posttest');
  const [viewMode, setViewMode] = useState('card'); // 'card' (Mobile/Thumb) | 'table' (Desktop Matriks)
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 5 Karakter Ring Time indicators — BAHASA ASRAMA RAMAH MANUSIA (Bukan kode LRT kaku)
  const CHAR_KEYS = [
    { key: 'LRT1', hewan: '🦁 Singa', label: 'Ibadah & Fisik', desc: 'Tertib shalat & kebugaran' },
    { key: 'LRT2', hewan: '🦅 Elang', label: 'Fokus Belajar', desc: 'Konsentrasi KBM & tugas' },
    { key: 'LRT3', hewan: '🐂 Sapi', label: '5R & Tanggung Jawab', desc: 'Kamar bersih & hemat' },
    { key: 'LRT4', hewan: '🐔 Ayam', label: 'Disiplin Waktu', desc: 'Tepat waktu ke masjid & bangun' },
    { key: 'LRT5', hewan: '🦎 Bunglon', label: 'Adab Santun', desc: 'Sopan santun & musyawarah' }
  ];

  // Store matrix state: { [santriId]: { LRT1: bool, LRT2: bool, LRT3: bool, LRT4: bool, LRT5: bool, catatan: string } }
  const [checklistState, setChecklistState] = useState(() => {
    const cached = localStorage.getItem(`smartmahad_penilaian_${jenisSesi}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
    }

    const init = {};
    santriList.forEach(s => {
      const srcScores = jenisSesi === 'Pretest' ? s.scoresPre : s.scoresPost;
      init[s.id] = {
        LRT1: (srcScores?.LRT1 ?? 0) >= 3,
        LRT2: (srcScores?.LRT2 ?? 0) >= 3,
        LRT3: (srcScores?.LRT3 ?? 0) >= 3,
        LRT4: (srcScores?.LRT4 ?? 0) >= 3,
        LRT5: (srcScores?.LRT5 ?? 0) >= 3,
        catatan: s.catatan || ''
      };
    });
    return init;
  });

  useEffect(() => {
    const cached = localStorage.getItem(`smartmahad_penilaian_${jenisSesi}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          setChecklistState(parsed);
          return;
        }
      } catch (e) {}
    }

    const base = {};
    santriList.forEach(s => {
      const srcScores = jenisSesi === 'Pretest' ? s.scoresPre : s.scoresPost;
      base[s.id] = {
        LRT1: (srcScores?.LRT1 ?? 0) >= 3,
        LRT2: (srcScores?.LRT2 ?? 0) >= 3,
        LRT3: (srcScores?.LRT3 ?? 0) >= 3,
        LRT4: (srcScores?.LRT4 ?? 0) >= 3,
        LRT5: (srcScores?.LRT5 ?? 0) >= 3,
        catatan: s.catatan || ''
      };
    });
    setChecklistState(base);
  }, [jenisSesi, santriList.length]);

  const displayedSantri = santriList.filter(s => {
    const matchKelas = selectedKelas === 'Semua' || s.kelas === selectedKelas;
    const matchKamar = filterKamar === 'Semua' || s.kamar === filterKamar;
    const matchSearch = !searchTerm || s.nama.toLowerCase().includes(searchTerm.toLowerCase()) || (s.absen || '').includes(searchTerm);
    return matchKelas && matchKamar && matchSearch;
  });

  const toggleCheck = (santriId, key) => {
    setChecklistState(prev => ({
      ...prev,
      [santriId]: {
        ...prev[santriId],
        [key]: !prev[santriId]?.[key]
      }
    }));
  };

  const updateCatatan = (santriId, val) => {
    setChecklistState(prev => ({
      ...prev,
      [santriId]: {
        ...prev[santriId],
        catatan: val
      }
    }));
  };

  // PARADIGMA ASRAMA: Set Semua Mandiri / Mumtaz 100%
  const handleCheckAll = () => {
    setChecklistState(prev => {
      const updated = { ...prev };
      displayedSantri.forEach(s => {
        updated[s.id] = {
          LRT1: true,
          LRT2: true,
          LRT3: true,
          LRT4: true,
          LRT5: true,
          catatan: updated[s.id]?.catatan || ''
        };
      });
      return updated;
    });
    window.showToast?.("✨ Seluruh santri diset Mumtaz (5/5) Mandiri! Anda tinggal mengetuk santri yang butuh bimbingan.", "success");
  };

  const handleResetZero = () => {
    setChecklistState(prev => {
      const updated = { ...prev };
      displayedSantri.forEach(s => {
        updated[s.id] = {
          LRT1: false,
          LRT2: false,
          LRT3: false,
          LRT4: false,
          LRT5: false,
          catatan: updated[s.id]?.catatan || ''
        };
      });
      return updated;
    });
    window.showToast?.("✗ Seluruh penilaian karakter dikosongkan ke 0.", "info");
  };

  const handleSetSantriFull = (santriId, targetState) => {
    setChecklistState(prev => ({
      ...prev,
      [santriId]: {
        LRT1: targetState,
        LRT2: targetState,
        LRT3: targetState,
        LRT4: targetState,
        LRT5: targetState,
        catatan: prev[santriId]?.catatan || ''
      }
    }));
  };

  const getSantriScoreInfo = (santriId) => {
    const st = checklistState[santriId] || {};
    const checkedCount = [st.LRT1, st.LRT2, st.LRT3, st.LRT4, st.LRT5].filter(Boolean).length;
    
    let score = 0;
    let predikat = 'Belum Ada Ceklis';
    let badgeColor = 'bg-slate-100 text-slate-700 border-slate-300';

    if (checkedCount === 5) {
      score = 4.0;
      predikat = 'Mumtaz (5/5)';
      badgeColor = 'bg-emerald-100 text-emerald-900 border-emerald-400 font-black';
    } else if (checkedCount === 4) {
      score = 3.5;
      predikat = 'Jayyid Jiddan (4/5)';
      badgeColor = 'bg-teal-100 text-teal-900 border-teal-300 font-bold';
    } else if (checkedCount === 3) {
      score = 3.0;
      predikat = 'Jayyid (3/5)';
      badgeColor = 'bg-blue-100 text-blue-900 border-blue-300 font-bold';
    } else if (checkedCount === 2) {
      score = 2.5;
      predikat = 'Maqbul (2/5)';
      badgeColor = 'bg-amber-100 text-amber-900 border-amber-300 font-bold';
    } else if (checkedCount === 1) {
      score = 2.0;
      predikat = 'Perlu Bimbingan (1/5)';
      badgeColor = 'bg-rose-100 text-rose-900 border-rose-300 font-bold';
    } else {
      score = 0.0;
      predikat = 'Mulai dari 0 (0/5)';
      badgeColor = 'bg-slate-100 text-slate-500 border-slate-200';
    }

    return { checkedCount, score, predikat, badgeColor };
  };

  const handleSaveAll = () => {
    setSantriList(prevList => prevList.map(s => {
      const st = checklistState[s.id];
      if (!st) return s;

      const numScores = {
        LRT1: st.LRT1 ? 4.0 : 2.0,
        LRT2: st.LRT2 ? 4.0 : 2.0,
        LRT3: st.LRT3 ? 4.0 : 2.0,
        LRT4: st.LRT4 ? 4.0 : 2.0,
        LRT5: st.LRT5 ? 4.0 : 2.0
      };

      const checkedCount = [st.LRT1, st.LRT2, st.LRT3, st.LRT4, st.LRT5].filter(Boolean).length;
      const avg = checkedCount === 0 ? 2.0 : Number((Object.values(numScores).reduce((a, b) => a + b, 0) / 5).toFixed(2));

      let newKlaster = 'Kuning';
      let newStatus = 'Pasif / Cukup';
      if (avg >= 3.5) {
        newKlaster = 'Hijau';
        newStatus = 'Mandiri / Siap';
      } else if (avg < 2.5) {
        newKlaster = 'Merah';
        newStatus = 'Butuh Intervensi';
      }

      const targetField = jenisSesi === 'Pretest' ? 'scoresPre' : 'scoresPost';
      const preAvg = Object.values(s.scoresPre || { LRT1: 2, LRT2: 2, LRT3: 2, LRT4: 2, LRT5: 2 }).reduce((a, b) => a + b, 0) / 5;
      const postAvg = jenisSesi === 'Posttest' ? avg : (Object.values(s.scoresPost || {}).reduce((a, b) => a + b, 0) / 5 || avg);
      const nGainCalculated = Number(((postAvg - preAvg) / (4.0 - preAvg)).toFixed(3)) || 0.40;

      return {
        ...s,
        [targetField]: numScores,
        scores: numScores,
        klaster: newKlaster,
        statusText: newStatus,
        nGain: Math.max(0, Math.min(1, nGainCalculated))
      };
    }));

    localStorage.setItem(`smartmahad_penilaian_${jenisSesi}`, JSON.stringify(checklistState));
    setSavedSuccess(true);
    window.showToast?.(`✅ Penilaian karakter ${displayedSantri.length} santri (${activeTanggal}) berhasil disimpan!`, 'success');
    setTimeout(() => setSavedSuccess(false), 4000);

    // Persist klaster to backend SQLite in background
    displayedSantri.forEach(async (s) => {
      const st = checklistState[s.id];
      if (!st) return;
      const checkedCount = [st.LRT1, st.LRT2, st.LRT3, st.LRT4, st.LRT5].filter(Boolean).length;
      let k = 'kuning';
      if (checkedCount >= 4) k = 'hijau';
      else if (checkedCount <= 1) k = 'merah';
      try {
        await fetch('/api/santri/klaster', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kode_santri: s.kode_santri, klaster: k })
        });
      } catch (err) {}
    });
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <ClipboardEdit className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg text-slate-950">Input Penilaian Karakter Santri</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Observasi 5 karakter asrama (Singa, Elang, Sapi, Ayam, Bunglon). Cukup klik ceklis (✓ / -) tanpa perlu input angka manual.
          </p>
        </div>

        {/* View Mode Switcher & Date */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-300">
            <button
              onClick={() => setViewMode('card')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                viewMode === 'card' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
              }`}
              title="Tampilan Kartu Santri Vertikal (Bebas geser layar HP)"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mode HP (Kartu)</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                viewMode === 'table' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
              }`}
              title="Tampilan Matriks Tabel (Cocok untuk Laptop/PC)"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Mode Matriks</span>
            </button>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border-2 border-amber-400 rounded-xl shadow-xs">
            <Calendar className="w-4 h-4 text-amber-700" />
            <span className="font-mono text-xs font-black text-slate-950">{activeTanggal}</span>
          </div>
        </div>
      </div>

      {/* Action Controller: Paradigma Ceklis Semua & Simpan */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-5 rounded-2xl text-white border-2 border-amber-500/40 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase tracking-wider">
              {jenisSesi.toUpperCase()} — PENGUKURAN KARAKTER
            </span>
            <span className="text-xs text-slate-300 font-bold">5 Karakter Binatang Asrama</span>
          </div>
          <p className="text-xs text-slate-300 font-medium">
            Tinggal ketuk tombol karakter untuk menandai santri yang sudah memenuhi indikator kemandirian.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleCheckAll}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
            title="Centang semua santri menjadi Mumtaz (5/5)"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>✨ Set Semua Mumtaz (5/5)</span>
          </button>

          <button
            onClick={handleResetZero}
            className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 border border-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5"
            title="Kosongkan seluruh ceklis ke 0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 0</span>
          </button>

          <button
            onClick={handleSaveAll}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Semua ({displayedSantri.length} Santri)</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Sesi Evaluasi:</label>
            <select
              value={jenisSesi}
              onChange={(e) => setJenisSesi(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border-2 border-slate-300 rounded-xl font-black text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            >
              <option value="Posttest">Posttest (Evaluasi Akhir)</option>
              <option value="Pretest">Pretest (Awal Periode)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Filter Kelas:</label>
            <select
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            >
              <option value="Semua">Semua Kelas ({santriList.length})</option>
              <option value="Kelas 7">Kelas 7 SMP ({santriList.filter(s => s.kelas === 'Kelas 7').length})</option>
              <option value="Kelas 8">Kelas 8 SMP ({santriList.filter(s => s.kelas === 'Kelas 8').length})</option>
              <option value="Kelas 9">Kelas 9 SMP ({santriList.filter(s => s.kelas === 'Kelas 9').length})</option>
              <option value="Kelas 10">Kelas 10 SMA ({santriList.filter(s => s.kelas === 'Kelas 10').length})</option>
              <option value="Kelas 11">Kelas 11 SMA ({santriList.filter(s => s.kelas === 'Kelas 11').length})</option>
              <option value="Kelas 12">Kelas 12 SMA ({santriList.filter(s => s.kelas === 'Kelas 12').length})</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Filter Kamar:</label>
            <select
              value={filterKamar}
              onChange={(e) => setFilterKamar(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            >
              <option value="Semua">Semua Kamar (1-10)</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                <option key={n} value={`Kamar ${n}`}>
                  Kamar {n} ({santriList.filter(s => s.kamar === `Kamar ${n}` || s.kamar === `Asrama ${n}`).length})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Cari Santri:</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ketik nama atau nomor absen..."
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-500">
            Total Tampil: <strong className="text-slate-950 font-black">{displayedSantri.length} Santri</strong>
          </span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAMPILAN 1: MODE KARTU SANTRI (MOBILE / THUMB FRIENDLY) */}
      {/* ======================================================== */}
      {viewMode === 'card' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold px-1">
            <span>📱 Mode Kartu HP: 5 Karakter Ramah Sentuhan Jempol</span>
            <span>{displayedSantri.length} Kartu Aktif</span>
          </div>

          {displayedSantri.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border-2 border-slate-300 text-center text-slate-400 font-bold">
              Tidak ada santri ditemukan pada filter ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedSantri.map((s, idx) => {
                const st = checklistState[s.id] || { LRT1: false, LRT2: false, LRT3: false, LRT4: false, LRT5: false, catatan: '' };
                const scoreInfo = getSantriScoreInfo(s.id);

                return (
                  <div
                    key={s.id}
                    className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm p-4 space-y-4 hover:shadow-md transition-shadow"
                  >
                    {/* Header Kartu */}
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-white font-mono font-black text-xs">
                          {s.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h4 className="font-black text-slate-950 text-sm">{s.nama}</h4>
                          <p className="text-[11px] text-slate-500 font-semibold">
                            {s.kelas} • <strong className="text-emerald-700">{s.kamar?.replace('Asrama', 'Kamar')}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className={`px-2.5 py-1 rounded-xl text-xs border ${scoreInfo.badgeColor} inline-block`}>
                          {scoreInfo.predikat}
                        </span>
                        <span className="block text-[10px] text-slate-500 font-mono mt-0.5">
                          Skor: <strong>{scoreInfo.score.toFixed(1)}</strong> / 4.0
                        </span>
                      </div>
                    </div>

                    {/* 5 Tombol Karakter Ramah Jempol */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                        Ceklis 5 Karakter Santri:
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {CHAR_KEYS.map(c => {
                          const isChecked = !!st[c.key];

                          return (
                            <button
                              key={c.key}
                              type="button"
                              onClick={() => toggleCheck(s.id, c.key)}
                              className={`p-2.5 rounded-xl border-2 transition-all flex items-center justify-between text-left active:scale-98 cursor-pointer ${
                                isChecked
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-300 shadow-xs'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <span className="font-black text-xs block">{c.hewan}</span>
                                <span className="text-[10px] text-slate-500 font-semibold block">{c.label}</span>
                              </div>

                              <div
                                className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
                                  isChecked
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-slate-200 text-slate-400'
                                }`}
                              >
                                {isChecked ? <Check className="w-4 h-4 stroke-[3]" /> : '-'}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Catatan Inline */}
                    <div className="pt-1">
                      <input
                        type="text"
                        value={st.catatan || ''}
                        onChange={(e) => updateCatatan(s.id, e.target.value)}
                        placeholder="Catatan perkembangan khusus santri ini..."
                        className="w-full px-3 py-2 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAMPILAN 2: MODE MATRIKS TABEL DESKTOP                   */}
      {/* ======================================================== */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-black text-slate-950 text-xs uppercase tracking-wider">
                Tabel Matriks Ceklis Karakter 5 Hewan — {jenisSesi.toUpperCase()} (Tanggal: {activeTanggal})
              </h3>
              <p className="text-[11px] text-slate-600 font-medium">
                Klik kotak: <span className="font-bold text-emerald-700">✓ Hijau = Terpenuhi / Mandiri</span> | <span className="font-bold text-slate-400">- Abu = Belum</span>
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-black text-[10px]">✓ = Tercapai</span>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold text-[10px]">- = Belum</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 border-collapse">
              <thead className="bg-slate-100 text-slate-900 font-black uppercase tracking-wider border-b-2 border-slate-300 text-[11px]">
                <tr>
                  <th className="py-3 px-3 w-12 text-center">No</th>
                  <th className="py-3 px-3 w-16 text-center">Absen</th>
                  <th className="py-3 px-4 min-w-[170px]">Nama Santri & Kamar</th>
                  {CHAR_KEYS.map(c => (
                    <th key={c.key} className="py-3 px-2 text-center w-28" title={`${c.hewan}: ${c.desc}`}>
                      <div className="font-black text-slate-950 text-xs">{c.hewan}</div>
                      <div className="text-[10px] text-slate-500 font-semibold">{c.label}</div>
                    </th>
                  ))}
                  <th className="py-3 px-3 text-center min-w-[130px]">Capaian / Predikat</th>
                  <th className="py-3 px-3 min-w-[180px]">Catatan Musyrif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {displayedSantri.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400 font-semibold">
                      Tidak ada santri ditemukan pada filter ini.
                    </td>
                  </tr>
                ) : (
                  displayedSantri.map((s, idx) => {
                    const st = checklistState[s.id] || { LRT1: false, LRT2: false, LRT3: false, LRT4: false, LRT5: false, catatan: '' };
                    const scoreInfo = getSantriScoreInfo(s.id);

                    return (
                      <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-3 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-3.5 px-3 text-center font-mono font-black text-slate-900">
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md border border-slate-300">
                            {s.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-extrabold text-slate-950">
                          <div className="text-sm">{s.nama}</div>
                          <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                            {s.kelas} • <span className="text-emerald-700 font-bold">{s.kamar?.replace('Asrama', 'Kamar')}</span>
                          </div>
                        </td>

                        {/* 5 Checklist Columns */}
                        {CHAR_KEYS.map(c => {
                          const isChecked = !!st[c.key];

                          return (
                            <td key={c.key} className="py-3 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => toggleCheck(s.id, c.key)}
                                className={`w-11 h-11 mx-auto rounded-xl flex items-center justify-center font-black text-base transition-all transform active:scale-95 cursor-pointer shadow-xs ${
                                  isChecked
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 border-2 border-emerald-500 ring-2 ring-emerald-300'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-400 border border-slate-300'
                                }`}
                                title={`${s.nama} - ${c.hewan} (${c.label}): ${isChecked ? 'Tercapai (✓)' : 'Belum (-)'}`}
                              >
                                {isChecked ? <Check className="w-5 h-5 stroke-[3]" /> : '–'}
                              </button>
                            </td>
                          );
                        })}

                        {/* Capaian / Predikat Badge */}
                        <td className="py-3.5 px-3 text-center">
                          <div className={`px-2.5 py-1 rounded-xl text-xs border ${scoreInfo.badgeColor} inline-block`}>
                            {scoreInfo.predikat}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                            Skor: <strong>{scoreInfo.score.toFixed(1)}</strong> / 4.0
                          </div>
                        </td>

                        {/* Catatan Inline Input */}
                        <td className="py-3 px-3">
                          <input
                            type="text"
                            value={st.catatan || ''}
                            onChange={(e) => updateCatatan(s.id, e.target.value)}
                            placeholder="Catatan perkembangan..."
                            className="w-full px-2.5 py-1.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bottom Save Action Bar */}
      <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-slate-600 font-semibold">
          Hasil evaluasi karakter otomatis diintegrasikan ke radar spider chart & perhitungan N-Gain rapor resmi.
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCheckAll}
            className="px-3.5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-colors"
          >
            Ceklis Semua
          </button>
          <button
            onClick={handleSaveAll}
            className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Semua ({displayedSantri.length} Santri)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
