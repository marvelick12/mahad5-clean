import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Plus,
  FileSpreadsheet,
  Search,
  Filter,
  Edit2,
  Trash2,
  FileText,
  RefreshCw,
  X,
  Database,
  Upload
} from 'lucide-react';

export default function DataSantriView({
  santriList,
  setSantriList,
  setActiveView,
  onLoadSampleData,
  currentUser,
  showAddModal: externalShowModal,
  setShowAddModal: externalSetShowModal
}) {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKelas, setFilterKelas] = useState('Semua');
  const [filterGuru, setFilterGuru] = useState('Semua');
  const [internalShowModal, setInternalShowModal] = useState(false);
  const showAddModal = externalShowModal !== undefined ? externalShowModal : internalShowModal;
  const setShowAddModal = externalSetShowModal || setInternalShowModal;
  const [showSheetModal, setShowSheetModal] = useState(false);
  const [syncingSheet, setSyncingSheet] = useState(false);
  const [editingSantri, setEditingSantri] = useState(null);
  const [filterKamar, setFilterKamar] = useState('Semua');

  const getDefaultsForUser = (userObj) => {
    const u = (userObj?.user || '').toLowerCase();
    let defGuru = userObj?.user || 'admin-imc';
    let defKelas = 'Kelas 12';
    let defKamar = 'Kamar 5';

    if (u.includes('johar')) {
      defGuru = 'johar.m';
      defKelas = 'Kelas 8';
      defKamar = 'Kamar 1';
    } else if (u.includes('abdullah')) {
      defGuru = 'abdullah';
      defKelas = 'Kelas 8';
      defKamar = 'Kamar 3';
    } else if (u.includes('khafidz') || u.includes('muhammad.kh')) {
      defGuru = 'muhammad.kh';
      defKelas = 'Kelas 7';
      defKamar = 'Kamar 1';
    } else if (u.includes('nurul') || u.includes('qomar')) {
      defGuru = 'nurul.q';
      defKelas = 'Kelas 7';
      defKamar = 'Kamar 3';
    } else if (u.includes('deni')) {
      defGuru = 'deni.s';
      defKelas = 'Kelas 9';
      defKamar = 'Kamar 1';
    } else if (u.includes('nabil')) {
      defGuru = 'nabil.a';
      defKelas = 'Kelas 10';
      defKamar = 'Kamar 5';
    } else if (u.includes('ilham')) {
      defGuru = 'ilham.f';
      defKelas = 'Kelas 11';
      defKamar = 'Kamar 5';
    } else if (u.includes('khoir') || u.includes('muhammad.k')) {
      defGuru = 'muhammad.k';
      defKelas = 'Kelas 12';
      defKamar = 'Kamar 5';
    }

    return { defGuru, defKelas, defKamar };
  };

  const [formData, setFormData] = useState({
    nis: '',
    nama: '',
    kelas: 'Kelas 8',
    kamar: 'Kamar 1',
    klaster: 'Kuning',
    statusText: 'Pasif / Cukup',
    wali: '',
    telepon: '',
    guru_id: currentUser?.user || 'admin-imc'
  });

  useEffect(() => {
    if (externalShowModal && !editingSantri) {
      const { defGuru, defKelas, defKamar } = getDefaultsForUser(currentUser);
      const existingInScope = santriList.filter(s => s.kelas === defKelas);
      const nextAbsen = String(existingInScope.length + 1).padStart(2, '0');
      setFormData(prev => ({
        ...prev,
        nis: prev.nis || nextAbsen,
        kelas: prev.kelas || defKelas,
        kamar: prev.kamar || defKamar,
        guru_id: currentUser?.is_supervisor ? (prev.guru_id || 'admin-imc') : defGuru
      }));
    }
  }, [externalShowModal, currentUser]);

  const handleOpenAddModal = () => {
    setEditingSantri(null);
    const { defGuru, defKelas, defKamar } = getDefaultsForUser(currentUser);
    const existingInScope = santriList.filter(s => s.kelas === defKelas);
    const nextAbsen = String(existingInScope.length + 1).padStart(2, '0');

    setFormData({
      nis: nextAbsen,
      nama: '',
      kelas: defKelas,
      kamar: defKamar,
      klaster: 'Kuning',
      statusText: 'Pasif / Cukup',
      wali: '',
      telepon: '',
      guru_id: defGuru
    });
    setShowAddModal(true);
  };

  const filteredSantri = santriList.filter(s => {
    const matchSearch = s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        s.nis.includes(searchTerm) ||
                        s.kamar.toLowerCase().includes(searchTerm.toLowerCase());
    const matchKelas = filterKelas === 'Semua' || s.kelas === filterKelas;
    const matchGuru = filterGuru === 'Semua' || s.guru_id === filterGuru || s.nama_guru === filterGuru;
    const matchKamar = filterKamar === 'Semua' || s.kamar === filterKamar;
    return matchSearch && matchKelas && matchGuru && matchKamar;
  });

  const handleExcelUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const base64Data = evt.target.result;
        const res = await fetch('/api/upload_excel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, data: base64Data })
        });
        const json = await res.json();
        if (json.ok) {
          window.showToast?.(`✅ ${json.message}. Data santri, presensi, dan Qur'an langsung masuk ke akun Anda.`, 'success');
          const sRes = await fetch('/api/santri');
          const sData = await sRes.json();
          if (Array.isArray(sData)) {
            setSantriList(sData.map((s, idx) => ({
              ...s,
              id: idx + 1,
              absen: s.nis || String(idx + 1).padStart(2, '0'),
              klaster: s.klaster ? s.klaster.charAt(0).toUpperCase() + s.klaster.slice(1) : 'Kuning'
            })));
          }
        } else {
          window.showToast?.(`❌ Gagal: ${json.error || 'Terjadi kesalahan saat memproses file'}`, 'error');
        }
      } catch (err) {
        window.showToast?.(`❌ Error koneksi: ${err.message}`, 'error');
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const guruNameMap = {
      'admin-imc': 'Admin IMC (Supervisor)',
      'muhammad.kh': 'Ust. Muhammad Khafidzin, S.Ag',
      'nurul.q': 'Ust. Nurul Qomarudin, S.Ag',
      'johar.m': 'Ust. Johar Maknun, S.Ag',
      'abdullah': 'Ust. Abdullah, S.Pd',
      'deni.s': 'Ust. Deni Supriatna, S.Ag',
      'nabil.a': 'Ust. Nabil Az-Zubaidi, Lc. M.Pd',
      'ilham.f': 'Ust. Ilham Fauzi Nurfalah, S.Ag',
      'muhammad.k': 'Ust. Muhammad Khoirudin, S.Pd',
      'istiqlal.w': 'Ust. Istiqlal Wirasarjana, S.Kom',
      'pandi.a': 'Ust. Pandi Ahmad, Lc.',
      'muhammad.d': 'Ust. Muhammad Dahlan, S.Ag'
    };
    const assignedGuruId = formData.guru_id || currentUser?.user || 'admin-imc';
    const assignedNamaGuru = guruNameMap[assignedGuruId] || currentUser?.nama || 'Ust. Pembina';

    const payload = {
      nama: formData.nama,
      nis: formData.nis,
      kelas: formData.kelas,
      kamar: formData.kamar,
      klaster: formData.klaster.toLowerCase(),
      no_wa_ortu: formData.telepon,
      guru_id: assignedGuruId
    };

    if (editingSantri) {
      payload.kode_santri = editingSantri.kode_santri;
      try {
        await fetch('/api/santri/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {}
      setSantriList(santriList.map(s => s.id === editingSantri.id ? { 
        ...s, 
        ...formData,
        guru_id: assignedGuruId,
        nama_guru: assignedNamaGuru
      } : s));
    } else {
      let assignedKode = `S-${Date.now()}`;
      try {
        const res = await fetch('/api/santri', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const resData = await res.json();
        if (resData.kode_santri) assignedKode = resData.kode_santri;
      } catch (err) {}

      const newId = santriList.length > 0 ? Math.max(...santriList.map(s => s.id), 0) + 1 : 1;
      setSantriList([...santriList, {
        id: newId,
        kode_santri: assignedKode,
        ...formData,
        guru_id: assignedGuruId,
        nama_guru: assignedNamaGuru,
        scores: { LRT1: 3.0, LRT2: 3.0, LRT3: 3.0, LRT4: 3.0, LRT5: 3.0 },
        scoresPre: { LRT1: 2.0, LRT2: 2.0, LRT3: 2.0, LRT4: 2.0, LRT5: 2.0 },
        scoresPost: { LRT1: 3.2, LRT2: 3.2, LRT3: 3.2, LRT4: 3.2, LRT5: 3.2 },
        nGain: 0.40,
        tahsin: "Jayyid Jiddan",
        mutqinJuz: "Juz 30",
        totalJuz: 3,
        takhasus: "Tahfiz Intensif",
        tasmiStatus: "Proses Ujian",
        catatanMusyrif: "Santri binaan terdaftar di sistem."
      }]);
    }
    setShowAddModal(false);
    setEditingSantri(null);
  };

  const handleEdit = (santri) => {
    setEditingSantri(santri);
    setFormData({
      nis: santri.nis,
      nama: santri.nama,
      kelas: santri.kelas,
      kamar: santri.kamar,
      klaster: santri.klaster,
      statusText: santri.statusText,
      wali: santri.wali || '',
      telepon: santri.telepon || santri.no_wa_ortu || '',
      guru_id: santri.guru_id || (currentUser?.is_supervisor ? 'admin-imc' : currentUser?.user)
    });
    setShowAddModal(true);
  };

  const handleDelete = async (id, nama, kode_santri) => {
    if (confirm(`Hapus santri ${nama} dari database?`)) {
      if (kode_santri) {
        try {
          await fetch('/api/santri/hapus', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kode_santri })
          });
        } catch (err) {}
      }
      setSantriList(santriList.filter(s => s.id !== id));
    }
  };

  const [selectedSheetId, setSelectedSheetId] = useState('1zlwkSYXzXoI9M_7fPVnfRxm_3BriQd9s');

  const SPREADSHEET_OPTIONS = [
    { id: '1zlwkSYXzXoI9M_7fPVnfRxm_3BriQd9s', label: '🌟 Spreadsheet 1 (Master Seluruh Santri - Semua Kelas)', desc: 'Dokumen Pusat: Menarik seluruh santri Kelas 7 s/d 12' },
    { id: '1NR7WGpXomz4NYLjHSplU9cIUYEUozX-q', label: '🏫 Spreadsheet Kelas 7 SMP (Lantai 1 - Kamar 1..4)', desc: 'Kamar 1 & 2 (Ust. Khafidzin) | Kamar 3 & 4 (Ust. Qomar)' },
    { id: '1fxme33Ocidl_X5T_wdhqdkMhJ7RjBJ8J', label: '🏫 Spreadsheet Kelas 8 SMP (Lantai 2 - Kamar 1..4)', desc: 'Kamar 1 & 2 (Ust. Jo) | Kamar 3 & 4 (Ust. Abdullah)' },
    { id: '1cgL6eWU1jDWBidqGf6A7dIrrAfha-TD6', label: '🏫 Spreadsheet Kelas 9 SMP (Lantai 3 - Kamar 1..4)', desc: 'Kamar 1, 2, 3, 4 (Ust. Deni Supriatna)' },
    { id: '17BOBxx61PVBKEPqdOKjZyatTIh_Br-xL', label: '🏫 Spreadsheet Kelas 10 SMA (Lantai 1 - Kamar 5..7)', desc: 'Kamar 5, 6, 7 (Ust. Nabil Az-Zubaidi)' },
    { id: '1Huzt5y1i5weLEx3nhTc-T5VbycNC1e85', label: '🏫 Spreadsheet Kelas 11 SMA (Lantai 2 - Kamar 5..7)', desc: 'Kamar 5, 6, 7 (Ust. Ilham Fauzi Nurfalah)' },
    { id: '12r3SKxkZefc62OzrCOqO25K14xDQvQKG', label: '🏫 Spreadsheet Kelas 12 SMA (Lantai 3 - Kamar 5..6)', desc: 'Kamar 5 & 6 (Ust. Muhammad Khoirudin - 10 Santri Riil)' },
  ];

  const handleSyncGoogleSheet = async () => {
    setSyncingSheet(true);
    try {
      const res = await fetch('/api/santri/sync_sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheet_id: selectedSheetId })
      });
      const json = await res.json();
      if (json.ok) {
        window.showToast?.(`✅ Berhasil menarik data! ${json.imported} santri baru ditambahkan, ${json.updated} diperbarui.`, 'success');
        const sRes = await fetch('/api/santri');
        const sData = await sRes.json();
        if (Array.isArray(sData)) {
          setSantriList(sData.map((s, idx) => ({
            ...s,
            id: idx + 1,
            absen: s.nis || String(idx + 1).padStart(2, '0'),
            klaster: s.klaster ? s.klaster.charAt(0).toUpperCase() + s.klaster.slice(1) : 'Kuning'
          })));
        }
        setShowSheetModal(false);
      } else {
        window.showToast?.(`Gagal menarik data: ${json.error || 'Terjadi kesalahan'}`, 'error');
      }
    } catch (err) {
      window.showToast?.(`Koneksi gagal: ${err.message}`, 'error');
    } finally {
      setSyncingSheet(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header Controls */}
      <div className="bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-950 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" />
            <span>Manajemen Data Santri</span>
          </h2>
          <p className="text-xs font-semibold text-slate-600">
            Kelola data santri, nomor absen, kelas, kamar, dan status klaster kemandirian.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleExcelUpload}
            accept=".xlsx,.xls"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 font-extrabold text-xs border-2 border-blue-300 transition-all flex items-center gap-2 shadow-xs"
          >
            <Upload className="w-4 h-4 text-blue-700" />
            <span>{isUploading ? 'Mengunggah...' : 'Upload Excel Musyrif'}</span>
          </button>

          <button
            onClick={() => setShowSheetModal(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-extrabold text-xs border-2 border-emerald-300 transition-all flex items-center gap-2 shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Tarik dari Google Sheets</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs transition-all shadow-md flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tambah Santri Baru</span>
          </button>
        </div>
      </div>

      {/* Teacher Mode Banner */}
      {!currentUser?.is_supervisor && (
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-lg shadow-sm">
              🕌
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-950">
                Halaqah & Asrama Binaan: {currentUser?.nama}
              </h4>
              <p className="text-xs text-slate-600 font-semibold">
                Khusus mengelola santri kamar & halaqah binaan Anda ({filteredSantri.length} santri aktif).
              </p>
            </div>
          </div>
          <span className="px-3 py-1 bg-emerald-200 text-emerald-950 text-xs font-black rounded-lg border border-emerald-400 w-max">
            Akses Guru Mandiri
          </span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama santri, nomor absen, atau kamar..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 text-xs text-slate-800 font-bold">
            <Filter className="w-4 h-4 text-slate-600" />
            <span>Filter Kelas:</span>
          </div>
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          >
            <option value="Semua">Semua Kelas ({santriList.length})</option>
            <option value="Kelas 7">Kelas 7 SMP ({santriList.filter(s => s.kelas === 'Kelas 7').length} Santri)</option>
            <option value="Kelas 8">Kelas 8 SMP ({santriList.filter(s => s.kelas === 'Kelas 8').length} Santri)</option>
            <option value="Kelas 9">Kelas 9 SMP ({santriList.filter(s => s.kelas === 'Kelas 9').length} Santri)</option>
            <option value="Kelas 10">Kelas 10 SMA ({santriList.filter(s => s.kelas === 'Kelas 10').length} Santri)</option>
            <option value="Kelas 11">Kelas 11 SMA ({santriList.filter(s => s.kelas === 'Kelas 11').length} Santri)</option>
            <option value="Kelas 12">Kelas 12 SMA ({santriList.filter(s => s.kelas === 'Kelas 12').length} Santri)</option>
          </select>

          <select
            value={filterKamar}
            onChange={(e) => setFilterKamar(e.target.value)}
            className="px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
          >
            <option value="Semua">Semua Kamar (1-10)</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
              <option key={n} value={`Kamar ${n}`}>
                Kamar {n} ({santriList.filter(s => s.kamar === `Kamar ${n}` || s.kamar === `Asrama ${n}`).length} Santri)
              </option>
            ))}
          </select>

          {currentUser?.is_supervisor && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-800 font-bold">Halaqah:</span>
              <select
                value={filterGuru}
                onChange={(e) => setFilterGuru(e.target.value)}
                className="px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              >
                <option value="Semua">Semua Pembina Kamar</option>
                <option value="muhammad.kh">Ust. Muhammad Khafidzin, S.Ag</option>
                <option value="nurul.q">Ust. Nurul Qomarudin, S.Ag</option>
                <option value="johar.m">Ust. Johar Maknun, S.Ag</option>
                <option value="abdullah">Ust. Abdullah, S.Pd</option>
                <option value="deni.s">Ust. Deni Supriatna, S.Ag</option>
                <option value="nabil.a">Ust. Nabil Az-Zubaidi, Lc. M.Pd</option>
                <option value="ilham.f">Ust. Ilham Fauzi Nurfalah, S.Ag</option>
                <option value="muhammad.k">Ust. Muhammad Khoirudin, S.Pd</option>
                <option value="istiqlal.w">Ust. Istiqlal Wirasarjana, S.Kom</option>
                <option value="pandi.a">Ust. Pandi Ahmad, Lc.</option>
                <option value="muhammad.d">Ust. Muhammad Dahlan, S.Ag</option>
              </select>
            </div>
          )}

          <span className="text-xs text-slate-800 font-mono font-bold hidden md:inline bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-300">
            Total: {filteredSantri.length} Santri
          </span>
        </div>
      </div>

      {/* Santri Data Table or Empty State */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
        {filteredSantri.length === 0 ? (
          <div className="p-12 text-center text-xs space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto border-2 border-slate-300">
              <Users className="w-7 h-7 text-slate-600" />
            </div>
            <div>
              <h3 className="font-black text-slate-950 text-base">
                {filterKamar !== 'Semua'
                  ? `Belum Ada Data Santri di ${filterKamar}`
                  : (filterKelas !== 'Semua' ? `Belum Ada Data Santri di ${filterKelas}` : 'Belum Ada Data Santri')}
              </h3>
              <p className="text-slate-600 font-semibold mt-1 max-w-sm mx-auto">
                {filterKamar !== 'Semua'
                  ? `Jumlah santri terdaftar di ${filterKamar} saat ini adalah 0. Silakan klik tombol di bawah untuk mendaftarkan santri baru di ${filterKamar}.`
                  : (filterKelas !== 'Semua'
                      ? `Jumlah santri terdaftar di ${filterKelas} saat ini adalah 0. Silakan klik tombol di bawah untuk mendaftarkan santri baru di ${filterKelas}.`
                      : (santriList.length === 0
                          ? "Sistem saat ini belum memiliki data santri. Silakan tambah santri baru atau gunakan opsi tarik dari Google Sheets."
                          : "Tidak ditemukan santri yang sesuai dengan kata kunci pencarian/filter."))}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => {
                  setEditingSantri(null);
                  setFormData({
                    nis: '2025001',
                    nama: '',
                    kelas: 'Kelas 12',
                    kamar: 'Asrama 5',
                    klaster: 'Kuning',
                    statusText: 'Pasif / Cukup',
                    wali: '',
                    telepon: ''
                  });
                  setShowAddModal(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs transition-colors inline-flex items-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>+ Input Santri Pertama</span>
              </button>

              {santriList.length === 0 && (
                <button
                  onClick={onLoadSampleData}
                  className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-950 font-extrabold text-xs transition-colors border border-slate-400 inline-flex items-center gap-2"
                >
                  <Database className="w-4 h-4 text-emerald-800" />
                  <span>Isi Data Sampel (10 Santri)</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-900">
              <thead className="bg-slate-200 text-slate-950 font-black uppercase tracking-wider border-b-2 border-slate-300">
                <tr>
                  <th className="py-3.5 px-4 w-12">No</th>
                  <th className="py-3.5 px-4">No. Absen</th>
                  <th className="py-3.5 px-4">Nama Lengkap</th>
                  <th className="py-3.5 px-4">Kelas</th>
                  <th className="py-3.5 px-4">Kamar</th>
                  <th className="py-3.5 px-4">Pembina Kamar</th>
                  <th className="py-3.5 px-4">Badge Klaster</th>
                  <th className="py-3.5 px-4">Wali Santri</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-semibold">
                {filteredSantri.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-100/80 transition-colors">
                    <td className="py-3.5 px-4 text-slate-600 font-bold font-mono">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-950">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-950 font-black">
                        No. {s.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-950 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-800 border border-slate-300 flex items-center justify-center font-black text-[11px]">
                        {s.nama[0]}
                      </div>
                      <span>{s.nama}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-900 font-bold">{s.kelas}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-semibold">{s.kamar?.replace('Asrama', 'Kamar')}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-semibold text-xs whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-900 font-bold">
                        {s.nama_guru || (s.kamar?.includes('6') ? 'Ust. Nabil Az-Zubaidi' : 'Ust. Deni Supriatna')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {s.klaster === 'Merah' && (
                        <span className="px-3 py-1 rounded-full bg-rose-200 text-rose-950 border border-rose-400 text-[11px] font-black flex items-center gap-1.5 w-max">
                          <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                          Merah (Intervensi)
                        </span>
                      )}
                      {s.klaster === 'Kuning' && (
                        <span className="px-3 py-1 rounded-full bg-amber-200 text-amber-950 border border-amber-400 text-[11px] font-black flex items-center gap-1.5 w-max">
                          <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                          Kuning (Pasif/Cukup)
                        </span>
                      )}
                      {s.klaster === 'Hijau' && (
                        <span className="px-3 py-1 rounded-full bg-emerald-200 text-emerald-950 border border-emerald-400 text-[11px] font-black flex items-center gap-1.5 w-max">
                          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                          Hijau (Mandiri/Siap)
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{s.wali || '-'}</td>
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(s)}
                        className="p-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 transition-colors border border-slate-300"
                        title="Edit Santri"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id, s.nama, s.kode_santri)}
                        className="p-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 transition-colors border border-red-300"
                        title="Hapus Santri"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setActiveView('rapor-cetak')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-bold text-[11px] border border-emerald-300 transition-colors inline-flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Rapor</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Import Google Sheets */}
      {showSheetModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border-2 border-slate-300 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-emerald-900 font-black text-sm">
                <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
                <span>Integrasi Google Sheets Pesantren (7 Dokumen Online)</span>
              </div>
              <button onClick={() => setShowSheetModal(false)} className="text-slate-500 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-800 font-medium">
              <p className="font-bold text-slate-900">
                Pilih Dokumen Spreadsheet untuk Ditarik ke Sistem:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[390px] overflow-y-auto pr-1">
                {SPREADSHEET_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    onClick={() => setSelectedSheetId(opt.id)}
                    className={`block p-2 rounded-xl border-2 transition-all cursor-pointer ${
                      selectedSheetId === opt.id
                        ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300 shadow-xs'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <input
                        type="radio"
                        name="sheet_source"
                        checked={selectedSheetId === opt.id}
                        onChange={() => setSelectedSheetId(opt.id)}
                        className="mt-0.5 text-emerald-600 focus:ring-emerald-500"
                      />
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <span className="font-black text-[11px] text-slate-950 block truncate">{opt.label}</span>
                        <span className="text-[9.5px] text-slate-500 font-semibold block leading-tight">{opt.desc}</span>
                        <code className="text-[8.5px] font-mono text-emerald-800 bg-emerald-100/70 px-1 py-0.2 rounded inline-block truncate max-w-full">
                          ID: {opt.id}
                        </code>
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-300 text-emerald-950 font-semibold text-[11px] flex items-center justify-between">
                <div>
                  <span className="font-black">⚡ Dual-Write Engine Aktif:</span>
                  <span className="ml-1 text-slate-700">Data presensi otomatis ditulis ke Master AND ke Kelas masing-masing lewat n8n.</span>
                </div>
                <span className="bg-emerald-200 text-emerald-950 px-2 py-0.5 rounded font-black text-[10px] shrink-0">
                  7 Sheets Terhubung
                </span>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                onClick={() => setShowSheetModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-slate-900 font-bold text-xs hover:bg-slate-300 border border-slate-300"
              >
                Batal
              </button>
              <button
                onClick={handleSyncGoogleSheet}
                disabled={syncingSheet}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md flex items-center gap-2"
              >
                {syncingSheet ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Menarik Data...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Tarik Data Sekarang</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Add/Edit Santri */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border-2 border-slate-300 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3">
              <h3 className="font-black text-slate-950 text-base">
                {editingSantri ? 'Edit Data Santri' : 'Tambah Santri Baru'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-500 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Nomor Absen</label>
                  <input
                    type="text"
                    required
                    value={formData.nis}
                    onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                    placeholder="Contoh: 01"
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-mono text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    placeholder="Contoh: Ahmad Faryya Ghazi"
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Kelas</label>
                  <select
                    value={formData.kelas}
                    onChange={(e) => setFormData({ ...formData, kelas: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 font-bold focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option value="Kelas 7">Kelas 7 SMP</option>
                    <option value="Kelas 8">Kelas 8 SMP</option>
                    <option value="Kelas 9">Kelas 9 SMP</option>
                    <option value="Kelas 10">Kelas 10 SMA</option>
                    <option value="Kelas 11">Kelas 11 SMA</option>
                    <option value="Kelas 12">Kelas 12 SMA</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Kamar Santri</label>
                  <select
                    value={formData.kamar}
                    onChange={(e) => setFormData({ ...formData, kamar: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 font-bold focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                      <option key={n} value={`Kamar ${n}`}>
                        Kamar {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Status Klaster</label>
                  <select
                    value={formData.klaster}
                    onChange={(e) => {
                      const k = e.target.value;
                      let st = 'Pasif / Cukup';
                      if (k === 'Merah') st = 'Butuh Intervensi';
                      if (k === 'Hijau') st = 'Mandiri / Siap';
                      setFormData({ ...formData, klaster: k, statusText: st });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 font-bold focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option value="Kuning">Kuning (Pasif / Cukup)</option>
                    <option value="Merah">Merah (Butuh Intervensi)</option>
                    <option value="Hijau">Hijau (Mandiri / Siap)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Nama Wali</label>
                  <input
                    type="text"
                    value={formData.wali}
                    onChange={(e) => setFormData({ ...formData, wali: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    placeholder="Nama Orang Tua / Wali"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-900">Pembina Kamar (Ustadz Musyrif)</label>
                  {formData.guru_id === currentUser?.user ? (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-md border border-emerald-300 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                      ✓ Ditandai: Sesuai Akun Anda
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-md border border-slate-300">
                      Bebas Pilih Musyrif
                    </span>
                  )}
                </div>
                <select
                  value={formData.guru_id || currentUser?.user || 'admin-imc'}
                  onChange={(e) => setFormData({ ...formData, guru_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 font-bold focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                >
                  <option value="johar.m">
                    Ust. Johar Maknun, S.Ag {currentUser?.user === 'johar.m' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="abdullah">
                    Ust. Abdullah, S.Pd {currentUser?.user === 'abdullah' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="muhammad.kh">
                    Ust. Muhammad Khafidzin, S.Ag {currentUser?.user === 'muhammad.kh' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="nurul.q">
                    Ust. Nurul Qomarudin, S.Ag {currentUser?.user === 'nurul.q' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="deni.s">
                    Ust. Deni Supriatna, S.Ag {currentUser?.user === 'deni.s' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="nabil.a">
                    Ust. Nabil Az-Zubaidi, Lc. M.Pd {currentUser?.user === 'nabil.a' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="ilham.f">
                    Ust. Ilham Fauzi Nurfalah, S.Ag {currentUser?.user === 'ilham.f' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="muhammad.k">
                    Ust. Muhammad Khoirudin, S.Pd {currentUser?.user === 'muhammad.k' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="istiqlal.w">
                    Ust. Istiqlal Wirasarjana, S.Kom {currentUser?.user === 'istiqlal.w' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="pandi.a">
                    Ust. Pandi Ahmad, Lc. {currentUser?.user === 'pandi.a' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="muhammad.d">
                    Ust. Muhammad Dahlan, S.Ag {currentUser?.user === 'muhammad.d' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                  <option value="admin-imc">
                    Admin IMC (Supervisor) {currentUser?.user === 'admin-imc' ? '★ (Akun Anda Saat Ini)' : ''}
                  </option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  * Otomatis terpasang ke akun Anda, namun dropdown tetap terbuka bebas jika ingin menginputkan atas nama ustadz lain.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-200 text-slate-900 font-bold hover:bg-slate-300 border border-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 text-white font-extrabold hover:bg-emerald-800 shadow-md"
                >
                  Simpan Santri
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
