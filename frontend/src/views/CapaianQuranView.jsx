import React, { useState, useEffect } from 'react';
import {
  BookMarked,
  Save,
  CheckCircle2,
  Award,
  Sparkles,
  Edit2,
  Trash2,
  BookOpen,
  CheckSquare,
  Home,
  School,
  FileText,
  UserCheck,
  Calendar,
  Plus,
  RotateCcw,
  Search,
  Filter,
  History,
  Users,
  ArrowRightLeft
} from 'lucide-react';

export default function CapaianQuranView({
  santriList = [],
  setSantriList,
  setActiveView,
  selectedTanggal: propTanggal,
  setSelectedTanggal: setPropTanggal
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const activeTanggal = propTanggal || todayStr;
  const setSelectedTanggal = setPropTanggal || (() => {});

  // 3 Pilar Kategori: 'tahfidz' | 'tahsin' | 'takhasus'
  const [activeCategory, setActiveCategory] = useState('tahfidz');

  // Filter santri strictly by category
  const getCategoryStudents = (cat) => {
    if (cat === 'tahsin') {
      return santriList.filter(s => s.kategori_quran === 'Tahsin');
    } else if (cat === 'takhasus') {
      return santriList.filter(s => s.kategori_quran === 'Takhasus');
    } else {
      // 'tahfidz' is default
      return santriList.filter(s => (s.kategori_quran || 'Tahfidz') === 'Tahfidz');
    }
  };

  const categoryStudents = getCategoryStudents(activeCategory);

  const [selectedSantriId, setSelectedSantriId] = useState('');
  const activeSantri = categoryStudents.find(s => s.id === Number(selectedSantriId)) || categoryStudents[0] || santriList[0];

  // Auto-switch selected santri when category tab changes
  useEffect(() => {
    const valid = categoryStudents.some(s => s.id === Number(selectedSantriId));
    if (!valid && categoryStudents.length > 0) {
      setSelectedSantriId(categoryStudents[0].id);
    }
  }, [activeCategory, categoryStudents.length]);

  // Mode Edit vs Mode Tambah Baru
  const [editingId, setEditingId] = useState(null);
  const [inputTanggal, setInputTanggal] = useState(activeTanggal);

  // Form State
  const [formData, setFormData] = useState({
    // Tahsin
    tahsin: 'Mumtaz',
    tahsinJilid: 'Al-Qur\'an Standar Tajwid',
    tahsinMakhraj: 'Fasih & Presisi',
    tahsinTajwid: 'Mad & Ghunnah Tertib',
    tahsinNilai: 92,

    // Tahfidz
    mutqinJuz: '3 Juz Mutqin',
    totalJuz: 3,
    hafalanTerakhir: 'QS. Al-Baqarah: 1-50 (Hal 1-8)',
    hafalanDalamKamar: 'Murojaah Mandiri Ba\'da Subuh di Kamar',
    hafalanLuarKamar: 'Ziyadah Hal 1-8 (KBM Tahfiz Pagi Sekolah)',

    // Takhasus
    takhasus: 'Tahfiz Intensif 30 Juz',
    takhasusTarget: 'Khatam 10 Juz Mutqin Semester Ini',
    takhasusPenguji: 'Ust. Nabil Az-Zubaidi, Lc. M.Pd',
    tasmiStatus: 'Lulus Ujian Tasmi\' 5 Juz Sekali Duduk',
    catatanMusyrif: 'Istiqamah dalam ziyadah dan murojaah.'
  });

  const [riwayatList, setRiwayatList] = useState([]);
  const [filterRiwayatTanggal, setFilterRiwayatTanggal] = useState('semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Dropdown Opsi Juz 1 s/d 30
  const JUZ_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
    value: i,
    label: i === 0 ? '0 Juz (Belum Ada)' : `${i} Juz`
  }));

  // Sync inputTanggal when global date changes
  useEffect(() => {
    if (!editingId) {
      setInputTanggal(activeTanggal);
    }
  }, [activeTanggal, editingId]);

  // Load all records from backend SQLite
  const loadRiwayatCapaian = async () => {
    try {
      const res = await fetch('/api/capaian_quran');
      const data = await res.json();
      if (Array.isArray(data)) {
        setRiwayatList(data);
        localStorage.setItem('smartmahad_cq_cache', JSON.stringify(data));
      }
    } catch (err) {
      const cached = localStorage.getItem('smartmahad_cq_cache');
      if (cached) {
        try { setRiwayatList(JSON.parse(cached)); } catch (e) {}
      }
    }
  };

  useEffect(() => {
    loadRiwayatCapaian();
  }, [santriList.length]);

  const handleSantriSelect = (id) => {
    setSelectedSantriId(id);
    const s = santriList.find(x => x.id === Number(id));
    if (s && !editingId) {
      setFormData(prev => ({
        ...prev,
        tahsin: s.tahsin || 'Mumtaz',
        tahsinJilid: s.tahsinJilid || 'Al-Qur\'an Standar Tajwid',
        tahsinNilai: s.tahsinNilai || 90,
        mutqinJuz: s.mutqinJuz || '1 Juz Mutqin',
        totalJuz: s.totalJuz || 1,
        hafalanTerakhir: s.hafalanTerakhir || 'QS. Al-Baqarah: 1-50 (Hal 1-8)',
        takhasus: s.takhasus || 'Tahfiz Intensif 30 Juz',
        takhasusTarget: s.takhasusTarget || 'Tasmi\' 5 Juz Mutqin'
      }));
    }
  };

  // Start edit mode
  const handleEditRecord = (row) => {
    setEditingId(row.id);
    setInputTanggal(row.tanggal || todayStr);

    const foundS = santriList.find(s => s.kode_santri === row.kode_santri || s.nama === row.nama);
    if (foundS) {
      // Switch category if needed
      if (foundS.kategori_quran === 'Tahsin') setActiveCategory('tahsin');
      else if (foundS.kategori_quran === 'Takhasus') setActiveCategory('takhasus');
      else setActiveCategory('tahfidz');

      setSelectedSantriId(foundS.id);
    }

    setFormData({
      tahsin: row.tahsin_predikat || 'Mumtaz',
      tahsinJilid: row.tahsin_jilid_surah || 'Al-Qur\'an Standar Tajwid',
      tahsinMakhraj: row.tahsin_makhraj || 'Fasih & Presisi',
      tahsinTajwid: row.tahsin_tajwid || 'Mad & Ghunnah Tertib',
      tahsinNilai: Number(row.tahsin_nilai) || 90,
      mutqinJuz: row.tahfiz_juz_hafalan || '1 Juz Mutqin',
      totalJuz: Number(row.tahfiz_total_juz) || 1,
      hafalanTerakhir: row.tahfiz_ayat_halaman || '',
      hafalanDalamKamar: row.tahfiz_lokasi || 'Murojaah Mandiri di Kamar',
      hafalanLuarKamar: 'KBM Tahfiz Pagi Sekolah',
      takhasus: row.takhasus_program || 'Tahfiz Intensif 30 Juz',
      takhasusTarget: row.takhasus_capaian || '',
      takhasusPenguji: 'Ust. Pembina Kamar',
      tasmiStatus: row.takhasus_capaian || 'Lulus Ujian Tasmi\'',
      catatanMusyrif: row.catatan || ''
    });

    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setInputTanggal(activeTanggal);
    if (activeSantri) {
      handleSantriSelect(activeSantri.id);
    }
  };

  const handleDeleteRecord = async (id) => {
    if (!confirm("Hapus catatan setoran Al-Qur'an ini secara permanen dari database?")) return;
    try {
      const res = await fetch('/api/capaian_quran/hapus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.ok) {
        setRiwayatList(prev => prev.filter(r => r.id !== id));
        if (editingId === id) handleCancelEdit();
        window.showToast?.("✅ Catatan setoran Al-Qur'an berhasil dihapus!", "success");
      }
    } catch (err) {
      window.showToast?.("Gagal menghapus: " + err.message, "error");
    }
  };

  // Change student category dynamically
  const handleChangeCategory = async (newCat) => {
    if (!activeSantri?.kode_santri) return;
    try {
      const res = await fetch('/api/santri/kategori', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode_santri: activeSantri.kode_santri,
          kategori_quran: newCat
        })
      });
      const data = await res.json();
      if (data.ok) {
        if (setSantriList) {
          setSantriList(prev => prev.map(s => s.id === activeSantri.id ? { ...s, kategori_quran: newCat } : s));
        }
        window.showToast?.(`✅ Santri ${activeSantri.nama} berhasil dipindahkan ke kategori ${newCat}!`, 'success');
        // Switch tab to the new category
        setActiveCategory(newCat.toLowerCase());
      }
    } catch (err) {
      window.showToast?.(`Gagal mengubah kategori: ${err.message}`, 'error');
    }
  };

  // Save (Create new or Update existing)
  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    const targetSantri = activeSantri;
    if (!targetSantri?.kode_santri) {
      window.showToast?.("Santri belum dipilih!", "error");
      setIsSaving(false);
      return;
    }

    const payload = {
      id: editingId || undefined,
      kode_santri: targetSantri.kode_santri,
      tanggal: inputTanggal,
      tahsin_jilid_surah: formData.tahsinJilid,
      tahsin_predikat: formData.tahsin,
      tahsin_makhraj: formData.tahsinMakhraj,
      tahsin_tajwid: formData.tahsinTajwid,
      tahsin_nilai: Number(formData.tahsinNilai) || 90,
      tahfiz_juz_hafalan: typeof formData.mutqinJuz === 'number' ? `${formData.mutqinJuz} Juz Mutqin` : formData.mutqinJuz,
      tahfiz_total_juz: Number(formData.totalJuz) || 0,
      tahfiz_ayat_halaman: formData.hafalanTerakhir,
      tahfiz_lokasi: formData.hafalanDalamKamar,
      takhasus_program: formData.takhasus,
      takhasus_capaian: `${formData.tasmiStatus} (Target: ${formData.takhasusTarget})`,
      catatan: formData.catatanMusyrif
    };

    try {
      const res = await fetch('/api/capaian_quran', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.ok) {
        setSuccessMsg(editingId ? "✅ Perubahan data setoran berhasil diperbarui!" : "✅ Setoran Al-Qur'an baru berhasil dicatat!");
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3500);

        if (setSantriList) {
          setSantriList(prev => prev.map(s => s.id === Number(selectedSantriId) ? { ...s, ...formData } : s));
        }

        setEditingId(null);
        await loadRiwayatCapaian();
      } else {
        window.showToast?.("Gagal menyimpan: " + (data.error || 'Terjadi kesalahan'), "error");
      }
    } catch (err) {
      window.showToast?.("Koneksi gagal: " + err.message, "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Filter history
  const filteredRiwayat = riwayatList.filter(row => {
    const matchTgl = filterRiwayatTanggal === 'semua' || row.tanggal === activeTanggal;
    const matchSearch = !searchTerm || (row.nama || '').toLowerCase().includes(searchTerm.toLowerCase()) || (row.tahfiz_ayat_halaman || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchTgl && matchSearch;
  });

  const countTahfidz = santriList.filter(s => (s.kategori_quran || 'Tahfidz') === 'Tahfidz').length;
  const countTahsin = santriList.filter(s => s.kategori_quran === 'Tahsin').length;
  const countTakhasus = santriList.filter(s => s.kategori_quran === 'Takhasus').length;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <BookMarked className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg text-slate-950">3 Pilar Al-Qur'an: Tahsin, Tahfidz & Takhasus</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Pemisahan modul berbasis kategori: Santri muncul khusus sesuai program yang diikuti (Tahfidz, Tahsin, atau Takhasus).
          </p>
        </div>

        {/* Global Date Indicator & Quick Controls */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border-2 border-amber-400 rounded-xl shadow-xs">
            <Calendar className="w-4 h-4 text-amber-700" />
            <div>
              <span className="block text-[9px] font-bold text-slate-500 uppercase">Tanggal Aktif:</span>
              <span className="font-mono text-xs font-black text-slate-950">{activeTanggal}</span>
            </div>
          </div>

          {editingId ? (
            <button
              onClick={handleCancelEdit}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs border border-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
              <span>Batal Edit (ID #{editingId})</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setEditingId(null);
                setInputTanggal(activeTanggal);
              }}
              className="px-3 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-black text-xs border border-emerald-300 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-emerald-700" />
              <span>+ Input Setoran Baru</span>
            </button>
          )}
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-400 text-emerald-950 rounded-2xl flex items-center justify-between text-xs font-bold animate-fadeIn shadow-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <span className="text-[11px] bg-emerald-200 text-emerald-950 px-2.5 py-1 rounded-lg">Tersimpan</span>
        </div>
      )}

      {/* 3 TAB KATEGORI PILAR UTAMA */}
      <div className="bg-slate-100 p-1.5 rounded-2xl border-2 border-slate-300 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory('tahfidz')}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeCategory === 'tahfidz'
              ? 'bg-emerald-700 text-white shadow-md ring-2 ring-emerald-500'
              : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>1. Program Tahfidz</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            activeCategory === 'tahfidz' ? 'bg-emerald-900 text-emerald-200' : 'bg-slate-200 text-slate-700'
          }`}>
            {countTahfidz} Santri
          </span>
        </button>

        <button
          onClick={() => setActiveCategory('tahsin')}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeCategory === 'tahsin'
              ? 'bg-slate-950 text-white shadow-md ring-2 ring-slate-700'
              : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>2. Program Tahsin</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            activeCategory === 'tahsin' ? 'bg-slate-800 text-slate-200' : 'bg-slate-200 text-slate-700'
          }`}>
            {countTahsin} Santri
          </span>
        </button>

        <button
          onClick={() => setActiveCategory('takhasus')}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeCategory === 'takhasus'
              ? 'bg-amber-600 text-white shadow-md ring-2 ring-amber-400'
              : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>3. Program Takhasus</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            activeCategory === 'takhasus' ? 'bg-amber-800 text-amber-200' : 'bg-slate-200 text-slate-700'
          }`}>
            {countTakhasus} Santri
          </span>
        </button>
      </div>

      {/* Main Form Card */}
      <div className="bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider text-white ${
              activeCategory === 'tahfidz' ? 'bg-emerald-700' : (activeCategory === 'tahsin' ? 'bg-slate-950' : 'bg-amber-600')
            }`}>
              Formulir Khusus {activeCategory.toUpperCase()}
            </span>
            <span className="text-xs font-bold text-slate-500">
              Menampilkan {categoryStudents.length} santri yang terdaftar di kategori ini
            </span>
          </div>

          {editingId ? (
            <span className="px-3 py-1 bg-amber-100 text-amber-900 border border-amber-400 rounded-lg text-xs font-black">
              ✏️ Sedang Mengedit Log ID #{editingId}
            </span>
          ) : (
            <span className="px-3 py-1 bg-emerald-100 text-emerald-900 border border-emerald-400 rounded-lg text-xs font-black">
              ✨ Mode Input Setoran ({inputTanggal})
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Header Seleksi Santri & Tanggal Setoran */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-300 text-xs">
            <div>
              <label className="block font-bold text-slate-900 mb-1">
                Pilih Santri ({activeCategory.toUpperCase()})
              </label>
              <select
                value={selectedSantriId || activeSantri?.id}
                onChange={(e) => handleSantriSelect(e.target.value)}
                className="w-full px-3 py-2 bg-white border-2 border-slate-300 rounded-xl font-bold text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              >
                {categoryStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    Absen {s.absen || s.nis?.slice(-2)} - {s.nama} ({s.kelas} • {s.kamar})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Tanggal Setoran / Evaluasi</label>
              <input
                type="date"
                required
                value={inputTanggal}
                onChange={(e) => setInputTanggal(e.target.value)}
                className="w-full px-3 py-2 bg-amber-50 border-2 border-amber-400 rounded-xl font-mono font-bold text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Kamar & Pembina</label>
              <div className="px-3 py-2 bg-white border-2 border-slate-300 rounded-xl font-bold text-slate-700 flex items-center justify-between">
                <span>{activeSantri?.kamar || 'Kamar 5'}</span>
                <span className="text-[10px] text-slate-500">{activeSantri?.nama_guru || 'Ust. Pembina'}</span>
              </div>
            </div>
          </div>

          {/* Quick Roster Chips of Category Students */}
          <div className="bg-slate-50 p-3.5 rounded-xl border-2 border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-700" />
                <span>Santri Khusus {activeCategory.toUpperCase()} ({categoryStudents.length} Anak):</span>
              </span>
              <span className="text-[10px] text-slate-500 font-semibold">Klik nama santri untuk langsung mengisi</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
              {categoryStudents.map(s => {
                const isSelected = (activeSantri?.id === s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSantriSelect(s.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      isSelected
                        ? 'bg-emerald-700 text-white shadow-xs ring-2 ring-emerald-400'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-300'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-75">#{s.absen || s.nis?.slice(-2)}</span>
                    <span className="truncate max-w-[150px]">{s.nama}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Category Switcher for Active Student */}
          {activeSantri && (
            <div className="p-3 bg-slate-100 rounded-xl border border-slate-300 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-slate-600" />
                <span className="font-bold text-slate-800">
                  Status Program Santri: <strong>{activeSantri.nama}</strong> saat ini terdaftar di <span className="underline font-black text-emerald-800">{activeSantri.kategori_quran || 'Tahfidz'}</span>.
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Pindahkan ke:</span>
                {['Tahfidz', 'Tahsin', 'Takhasus'].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    disabled={activeSantri.kategori_quran === cat}
                    onClick={() => handleChangeCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-[10px] transition-all cursor-pointer ${
                      activeSantri.kategori_quran === cat
                        ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                        : 'bg-white text-slate-800 hover:bg-slate-200 border border-slate-300 shadow-xs'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 1. KHUSUS FORM TAHFIDZ                                   */}
          {/* ======================================================== */}
          {activeCategory === 'tahfidz' && (
            <div className="space-y-4">
              <h3 className="font-black text-emerald-950 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <BookOpen className="w-4 h-4 text-emerald-700" />
                <span>Pencatatan Hafalan Tahfidz: Ayat, Halaman & Status Mutqin</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Capaian Ayat & Halaman Terakhir</label>
                  <input
                    type="text"
                    required
                    value={formData.hafalanTerakhir}
                    onChange={(e) => setFormData({ ...formData, hafalanTerakhir: e.target.value })}
                    placeholder="Contoh: QS. Al-An'am: 1-40 (Hal 128-133)"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-bold text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">Format: Nama Surah: Ayat (Halaman Mushaf)</span>
                </div>

                <div>
                  <label className="block font-bold text-slate-900 mb-1">Jumlah Juz yang Sudah Dihafal</label>
                  <select
                    value={formData.totalJuz}
                    onChange={(e) => setFormData({ ...formData, totalJuz: Number(e.target.value) })}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-bold text-slate-950 bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    {JUZ_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-900 mb-1">Jumlah Juz yang Mutqin (Tasmi')</label>
                  <select
                    value={typeof formData.mutqinJuz === 'number' ? formData.mutqinJuz : (parseInt(formData.mutqinJuz?.replace(/\D/g, '')) || 1)}
                    onChange={(e) => setFormData({ ...formData, mutqinJuz: Number(e.target.value) })}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-bold text-slate-950 bg-white focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    {JUZ_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pemisahan Dalam vs Luar Kamar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-300 rounded-xl space-y-1.5">
                  <label className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Hafalan di Dalam Kamar (Agenda Asrama)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.hafalanDalamKamar}
                    onChange={(e) => setFormData({ ...formData, hafalanDalamKamar: e.target.value })}
                    placeholder="Contoh: Murojaah Mandiri Ba'da Subuh di Kamar"
                    className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="p-3.5 bg-blue-50/70 border border-blue-300 rounded-xl space-y-1.5">
                  <label className="font-extrabold text-blue-950 flex items-center gap-1.5">
                    <School className="w-3.5 h-3.5 text-blue-700" />
                    <span>Hafalan di Luar Kamar (Agenda Sekolah)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.hafalanLuarKamar}
                    onChange={(e) => setFormData({ ...formData, hafalanLuarKamar: e.target.value })}
                    placeholder="Contoh: Ziyadah KBM Tahfiz Pagi Sekolah & Simaan"
                    className="w-full px-3 py-2 bg-white border border-blue-300 rounded-lg text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 2. KHUSUS FORM TAHSIN                                    */}
          {/* ======================================================== */}
          {activeCategory === 'tahsin' && (
            <div className="space-y-4">
              <h3 className="font-black text-slate-950 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <CheckSquare className="w-4 h-4 text-slate-700" />
                <span>Bimbingan & Munaqosyah Tahsin (Makharijul Huruf & Kaidah Tajwid)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Predikat Evaluasi Tahsin</label>
                  <select
                    value={formData.tahsin}
                    onChange={(e) => setFormData({ ...formData, tahsin: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-black text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option value="Mumtaz">Mumtaz (90–100 / Sangat Baik)</option>
                    <option value="Jayyid Jiddan">Jayyid Jiddan (80–89 / Baik Sekali)</option>
                    <option value="Jayyid">Jayyid (70–79 / Baik)</option>
                    <option value="Maqbul">Maqbul (60–69 / Cukup / Perlu Bimbingan)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-900 mb-1">Buku / Jilid Rujukan</label>
                  <input
                    type="text"
                    value={formData.tahsinJilid}
                    onChange={(e) => setFormData({ ...formData, tahsinJilid: e.target.value })}
                    placeholder="Contoh: Al-Qur'an Standar Tajwid / Jilid 4"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-semibold text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-900 mb-1">Nilai Munaqosyah (0–100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.tahsinNilai}
                    onChange={(e) => setFormData({ ...formData, tahsinNilai: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-bold text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Evaluasi Makharijul Huruf</label>
                  <input
                    type="text"
                    value={formData.tahsinMakhraj}
                    onChange={(e) => setFormData({ ...formData, tahsinMakhraj: e.target.value })}
                    placeholder="Fasih, presisi, makhraj huruf hijaiyah tertib"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-900 mb-1">Penerapan Kaidah Tajwid</label>
                  <input
                    type="text"
                    value={formData.tahsinTajwid}
                    onChange={(e) => setFormData({ ...formData, tahsinTajwid: e.target.value })}
                    placeholder="Mad, ghunnah, ikhfa, dan waqaf tertib"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 3. KHUSUS FORM TAKHASUS                                  */}
          {/* ======================================================== */}
          {activeCategory === 'takhasus' && (
            <div className="space-y-4">
              <h3 className="font-black text-amber-950 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <Award className="w-4 h-4 text-amber-600" />
                <span>Pengujian Program Takhasus & Sertifikasi Al-Qur'an</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Pilihan Spesialisasi Takhasus</label>
                  <select
                    value={formData.takhasus}
                    onChange={(e) => setFormData({ ...formData, takhasus: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="Tahfiz Intensif 30 Juz">Tahfiz Intensif 30 Juz Mutqin</option>
                    <option value="Takhasus Hadits Arbain & 30 Juz">Takhasus Hadits Arbain & 30 Juz</option>
                    <option value="Qira'at Sab'ah & Matan Jazariyah">Qira'at Sab'ah & Matan Jazariyah</option>
                    <option value="Project Based Qur'an (PBQ)">Project Based Qur'an (PBQ)</option>
                    <option value="Leadership & Da'wah Al-Qur'an">Leadership & Da'wah Al-Qur'an</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-900 mb-1">Target Capaian Semester Ini</label>
                  <input
                    type="text"
                    value={formData.takhasusTarget}
                    onChange={(e) => setFormData({ ...formData, takhasusTarget: e.target.value })}
                    placeholder="Contoh: Khatam 10 Juz Mutqin Semester Ini"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-semibold text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Dewan Penguji / Pembina</label>
                  <input
                    type="text"
                    value={formData.takhasusPenguji}
                    onChange={(e) => setFormData({ ...formData, takhasusPenguji: e.target.value })}
                    placeholder="Ust. Nabil Az-Zubaidi, Lc. M.Pd"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-900 mb-1">Status Ujian Tasmi' / Sertifikasi</label>
                  <input
                    type="text"
                    value={formData.tasmiStatus}
                    onChange={(e) => setFormData({ ...formData, tasmiStatus: e.target.value })}
                    placeholder="Lulus Ujian Tasmi' 5 Juz Sekali Duduk"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-bold text-slate-950 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Catatan Musyrif */}
          <div className="text-xs">
            <label className="block font-bold text-slate-900 mb-1">Catatan Evaluasi Musyrif:</label>
            <textarea
              rows="2"
              value={formData.catatanMusyrif}
              onChange={(e) => setFormData({ ...formData, catatanMusyrif: e.target.value })}
              placeholder="Berikan catatan bimbingan, adab, atau rekomendasi perbaikan..."
              className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t-2 border-slate-200">
            <div className="text-xs text-slate-500 font-semibold">
              {editingId ? (
                <span>Mengubah log rekaman ID <strong>#{editingId}</strong>.</span>
              ) : (
                <span>Mencatat setoran untuk <strong>{activeSantri?.nama}</strong> ({activeCategory.toUpperCase()}) pada tanggal <strong>{inputTanggal}</strong>.</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
                >
                  Batal Edit
                </button>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className={`px-6 py-2.5 rounded-xl text-white font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer ${
                  editingId ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-700 hover:bg-emerald-800'
                }`}
              >
                <Save className="w-4 h-4" />
                <span>
                  {isSaving ? 'Menyimpan...' : (editingId ? `Simpan Perubahan (ID #${editingId})` : `+ Simpan Setoran (${inputTanggal})`)}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ROSTER SANTRI DI KATEGORI INI */}
      <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b pb-2">
          <h4 className="font-black text-slate-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-700" />
            <span>Daftar Santri Terdaftar di Program {activeCategory.toUpperCase()} ({categoryStudents.length} Santri)</span>
          </h4>
          <span className="text-[11px] font-bold text-slate-500">Klik santri untuk langsung mengisi setoran</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-56 overflow-y-auto pr-1">
          {categoryStudents.map((s) => {
            const isSelected = (activeSantri?.id === s.id);
            return (
              <div
                key={s.id}
                onClick={() => handleSantriSelect(s.id)}
                className={`p-2.5 rounded-xl border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-400 shadow-xs'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-black px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-950">
                    No. {s.absen || s.nis?.slice(-2)}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400">{s.kelas}</span>
                </div>
                <h5 className="font-bold text-xs text-slate-900 mt-1 truncate" title={s.nama}>
                  {s.nama}
                </h5>
                <span className="text-[10px] text-slate-500 block">{s.kamar?.replace('Asrama', 'Kamar')}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIWAYAT LOG SETORAN 3 PILAR AL-QUR'AN */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden space-y-0">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-700" />
            <div>
              <h3 className="font-black text-slate-950 text-xs uppercase tracking-wider">
                Riwayat Log Setoran 3 Pilar Al-Qur'an ({filteredRiwayat.length} Rekaman)
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Daftar rekaman setoran santri yang tersimpan di SQLite. Bisa diedit atau dihapus jika ada salah input.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500 text-[11px]">Filter Tanggal:</span>
              <select
                value={filterRiwayatTanggal}
                onChange={(e) => setFilterRiwayatTanggal(e.target.value)}
                className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-800"
              >
                <option value="semua">Semua Tanggal</option>
                <option value="hari_ini">Tanggal Aktif Saja ({activeTanggal})</option>
              </select>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari santri / surah..."
                className="pl-8 pr-3 py-1 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 border-collapse">
            <thead className="bg-slate-100 text-slate-900 font-black uppercase tracking-wider border-b-2 border-slate-300 text-[11px]">
              <tr>
                <th className="py-3 px-3 w-12 text-center">ID</th>
                <th className="py-3 px-3 w-28">Tanggal</th>
                <th className="py-3 px-4 min-w-[170px]">Nama Santri & Kamar</th>
                <th className="py-3 px-4 min-w-[200px]">Pilar Tahfiz (Ayat & Juz)</th>
                <th className="py-3 px-3 min-w-[130px]">Pilar Tahsin</th>
                <th className="py-3 px-4 min-w-[180px]">Pilar Takhasus</th>
                <th className="py-3 px-2 text-center w-24">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRiwayat.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                    Belum ada rekaman setoran pada filter ini. Silakan input setoran di atas.
                  </td>
                </tr>
              ) : (
                filteredRiwayat.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 text-center font-mono font-bold text-slate-400">
                      #{row.id}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-slate-600 whitespace-nowrap">
                      {row.tanggal}
                    </td>
                    <td className="py-3 px-4">
                      <strong className="text-slate-900 text-xs block">{row.nama}</strong>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {row.kelas} &bull; {row.kamar?.replace('Asrama', 'Kamar')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-emerald-950 font-mono text-[11px]">
                        {row.tahfiz_ayat_halaman || '-'}
                      </div>
                      <span className="text-[10px] text-slate-500 font-medium block">
                        Mutqin: {row.tahfiz_juz_hafalan || 'Juz 30'} ({row.tahfiz_total_juz || 0} Juz)
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[10px]">
                        {row.tahsin_predikat || 'Mumtaz'}
                      </span>
                      <span className="block text-[10px] text-slate-600 font-semibold mt-0.5">
                        Nilai: {row.tahsin_nilai || 90}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-amber-900 text-[11px] block">
                        {row.takhasus_program || 'Reguler'}
                      </span>
                      <span className="text-[10px] text-slate-500 block truncate max-w-xs">
                        {row.takhasus_capaian || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleEditRecord(row)}
                          title="Edit Catatan Setoran Ini"
                          className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-amber-700" />
                        </button>
                        <button
                          onClick={() => handleDeleteRecord(row.id)}
                          title="Hapus Catatan Setoran Ini"
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        </button>
                      </div>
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
