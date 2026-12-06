import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Calendar,
  Filter,
  Check,
  X,
  Sparkles,
  Save,
  Moon,
  Bed,
  Sun,
  Flame,
  BookOpen,
  Award,
  Layers,
  Smartphone,
  Table as TableIcon,
  BarChart3,
  Share2,
  CheckCheck,
  RotateCcw,
  UserCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

export default function PresensiIbadahView({
  santriList,
  setActiveView,
  currentUser,
  selectedTanggal: propTanggal,
  setSelectedTanggal: setPropTanggal
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const selectedTanggal = propTanggal || todayStr;
  const setSelectedTanggal = setPropTanggal || (() => {});
  const [selectedKelas, setSelectedKelas] = useState('Semua');
  const [filterKamar, setFilterKamar] = useState('Semua');
  const [filterGuru, setFilterGuru] = useState('Semua');
  const [activeCategory, setActiveCategory] = useState('all');
  const [viewMode, setViewMode] = useState('card'); // 'card' (Mobile/Thumb friendly) | 'table' (Desktop Matrix) | 'pekanan' (Total Pekanan) | 'grafik' (Grafik Analisis)
  const [selectedSantriGrafikId, setSelectedSantriGrafikId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Total Pekanan State (Weekly Aggregates)
  const [weeklyData, setWeeklyData] = useState({});
  const [weeklyPekanLabel, setWeeklyPekanLabel] = useState('');
  const [loadingWeekly, setLoadingWeekly] = useState(false);

  const loadWeeklyData = async (targetDate) => {
    try {
      setLoadingWeekly(true);
      const res = await fetch(`/api/presensi/pekanan?tanggal=${targetDate}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok && json.data) {
          setWeeklyData(json.data);
          setWeeklyPekanLabel(json.pekan_label || '');
        }
      }
    } catch (e) {
      console.error('Error loading weekly data:', e);
    } finally {
      setLoadingWeekly(false);
    }
  };

  const displayedSantri = (santriList || []).filter(s => {
    const matchKelas = selectedKelas === 'Semua' || s.kelas === selectedKelas;
    const matchGuru = filterGuru === 'Semua' || s.guru_id === filterGuru || s.nama_guru === filterGuru;
    const matchKamar = filterKamar === 'Semua' || s.kamar === filterKamar;
    return matchKelas && matchGuru && matchKamar;
  });

  useEffect(() => {
    if (displayedSantri.length > 0 && (!selectedSantriGrafikId || !displayedSantri.some(s => s.id === Number(selectedSantriGrafikId)))) {
      setSelectedSantriGrafikId(displayedSantri[0].id);
    }
  }, [displayedSantri.length, selectedSantriGrafikId]);

  // Build CLEAN (all false/0) attendance
  const buildCleanAttendance = () => {
    const init = {};
    santriList.forEach(s => {
      init[s.id] = {
        subuh: false, maghrib: false, isya: false,
        qobliyahSubuh: false, badiyahMaghrib: false, badiyahIsya: false,
        tahajud: false, tidurMalam: false,
        puasaSunnah: false,
        kajianHusain: false, kajianHamza: false,
        hsFiqih: false, hsRingtime: false, hsArab: false, hsHadist: false,
        jumti: false, apelPagi: false,
        r5: false,
        status: 'hadir',
        catatan: ''
      };
    });
    return init;
  };

  const [attendance, setAttendance] = useState(buildCleanAttendance);
  const [dbSavedCount, setDbSavedCount] = useState(0);

  // Load saved presensi for the selected date from DB or localStorage cache
  const loadPresensiForDate = async (targetDate) => {
    const cached = localStorage.getItem(`smartmahad_presensi_${targetDate}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          setAttendance(parsed);
        }
      } catch (e) {}
    }

    try {
      const res = await fetch(`/api/presensi?tanggal=${targetDate}`);
      const data = await res.json();
      if (data && Array.isArray(data) && data.length > 0) {
        setDbSavedCount(data.length);
        const mapped = {};
        santriList.forEach(s => {
          const row = data.find(d => d.kode_santri === s.kode_santri || d.nama === s.nama);
          if (row) {
            mapped[s.id] = {
              subuh: row.shalat_subuh === 1,
              maghrib: row.shalat_maghrib === 1,
              isya: row.shalat_isya === 1,
              qobliyahSubuh: row.rawatib_qobliyah_subuh === 1,
              badiyahMaghrib: row.rawatib_badiyah_maghrib === 1,
              badiyahIsya: row.rawatib_badiyah_isya === 1,
              tahajud: row.shalat_tahajud === 1,
              tidurMalam: row.tidur_malam === 1,
              puasaSunnah: row.puasa_sunnah === 1,
              kajianHusain: row.kajian_selasa === 1,
              kajianHamza: row.kajian_kamis === 1,
              hsFiqih: row.hard_skill_senin_fiqih === 1,
              hsRingtime: row.hard_skill_selasa_ringtime === 1,
              hsArab: row.hard_skill_rabu_arab === 1,
              hsHadist: row.hard_skill_jumat_hadist === 1,
              jumti: row.jumti_ratib_maulid === 1,
              apelPagi: row.apel_pagi === 1,
              r5: Number(row.kebersihan_5r) >= 3.0,
              status: row.status_kehadiran || 'hadir',
              catatan: row.catatan || ''
            };
          } else {
            mapped[s.id] = cached ? (JSON.parse(cached)[s.id] || buildCleanAttendance()[s.id]) : buildCleanAttendance()[s.id];
          }
        });
        setAttendance(mapped);
        localStorage.setItem(`smartmahad_presensi_${targetDate}`, JSON.stringify(mapped));
      } else {
        setDbSavedCount(0);
        if (!cached) {
          setAttendance(buildCleanAttendance());
        }
      }
    } catch (err) {
      setDbSavedCount(0);
      if (!cached) {
        setAttendance(buildCleanAttendance());
      }
    }
  };

  useEffect(() => {
    loadPresensiForDate(selectedTanggal);
    loadWeeklyData(selectedTanggal);
    setSaveSuccess(false);
  }, [selectedTanggal, santriList.length]);

  const handleTanggalChange = (newDate) => {
    setSelectedTanggal(newDate);
    loadPresensiForDate(newDate);
    loadWeeklyData(newDate);
    setSaveSuccess(false);
  };

  // PARADIGMA ASRAMA: 95% Santri Hadir. Sekali klik -> semua hadir!
  const handleSetSemuaHadir = () => {
    const updated = { ...attendance };
    displayedSantri.forEach(s => {
      updated[s.id] = {
        subuh: true, maghrib: true, isya: true,
        qobliyahSubuh: true, badiyahMaghrib: true, badiyahIsya: true,
        tahajud: true, tidurMalam: true, puasaSunnah: true,
        kajianHusain: true, kajianHamza: true,
        hsFiqih: true, hsRingtime: true, hsArab: true, hsHadist: true,
        jumti: true, apelPagi: true, r5: true,
        status: 'hadir',
        catatan: ''
      };
    });
    setAttendance(updated);
    window.showToast?.("✨ Seluruh santri diset Hadir & Tertib 100%! Anda tinggal mengetuk santri yang izin/sakit.", "success");
  };

  const handleResetZero = () => {
    const updated = { ...attendance };
    displayedSantri.forEach(s => {
      updated[s.id] = {
        subuh: false, maghrib: false, isya: false,
        qobliyahSubuh: false, badiyahMaghrib: false, badiyahIsya: false,
        tahajud: false, tidurMalam: false, puasaSunnah: false,
        kajianHusain: false, kajianHamza: false,
        hsFiqih: false, hsRingtime: false, hsArab: false, hsHadist: false,
        jumti: false, apelPagi: false, r5: false,
        status: 'hadir',
        catatan: ''
      };
    });
    setAttendance(updated);
    window.showToast?.("✗ Seluruh ceklis dikosongkan ke nol.", "info");
  };

  // Status Kehadiran Handlers (Hadir, Sakit, Izin Pulang, Terlambat, Alpha)
  const handleSetStatus = (santriId, newStatus) => {
    setAttendance(prev => {
      const current = prev[santriId] || buildCleanAttendance()[santriId];
      if (newStatus === 'sakit' || newStatus === 'izin' || newStatus === 'alpha') {
        return {
          ...prev,
          [santriId]: {
            ...current,
            status: newStatus,
            subuh: false, maghrib: false, isya: false,
            qobliyahSubuh: false, badiyahMaghrib: false, badiyahIsya: false,
            tahajud: false, tidurMalam: false, puasaSunnah: false,
            kajianHusain: false, kajianHamza: false,
            hsFiqih: false, hsRingtime: false, hsArab: false, hsHadist: false,
            jumti: false, apelPagi: false, r5: false
          }
        };
      }
      return {
        ...prev,
        [santriId]: {
          ...current,
          status: newStatus
        }
      };
    });
  };

  const handleSetCatatan = (santriId, newCatatan) => {
    setAttendance(prev => ({
      ...prev,
      [santriId]: {
        ...(prev[santriId] || buildCleanAttendance()[santriId]),
        catatan: newCatatan
      }
    }));
  };

  // Toggle single santri full presence
  const handleToggleSantriFull = (santriId, targetState) => {
    setAttendance(prev => ({
      ...prev,
      [santriId]: {
        subuh: targetState, maghrib: targetState, isya: targetState,
        qobliyahSubuh: targetState, badiyahMaghrib: targetState, badiyahIsya: targetState,
        tahajud: targetState, tidurMalam: targetState, puasaSunnah: targetState,
        kajianHusain: targetState, kajianHamza: targetState,
        hsFiqih: targetState, hsRingtime: targetState, hsArab: targetState, hsHadist: targetState,
        jumti: targetState, apelPagi: targetState, r5: targetState,
        status: targetState ? 'hadir' : (prev[santriId]?.status || 'hadir'),
        catatan: targetState ? '' : (prev[santriId]?.catatan || '')
      }
    }));
  };

  const toggleCheck = (id, key) => {
    setAttendance(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        [key]: !prev[id]?.[key]
      }
    }));
  };

  // BONUS FITUR: Salin Laporan Format WhatsApp Otomatis
  const handleCopyWhatsAppReport = () => {
    let text = `*LAPORAN PRESENSI & 5R KAMAR — INSAN MANDIRI*\n`;
    text += `📅 Tanggal: ${selectedTanggal}\n`;
    text += `👤 Pembina: ${currentUser?.nama || 'Musyrif'}\n`;
    text += `🏢 Kamar: ${filterKamar === 'Semua' ? 'Seluruh Binaan' : filterKamar}\n\n`;

    displayedSantri.forEach((s, idx) => {
      const att = attendance[s.id] || {};
      const status = att.status || 'hadir';
      let statusIcon = '🟢 Hadir';
      if (status === 'sakit') statusIcon = `🟡 Sakit (${att.catatan || 'Uzur Istirahat'})`;
      else if (status === 'izin') statusIcon = `🔵 Izin Pulang (${att.catatan || 'Uzur Keluarga'})`;
      else if (status === 'terlambat') statusIcon = `🟠 Terlambat (${att.catatan || 'Masbuk'})`;
      else if (status === 'alpha') statusIcon = `🔴 Alpha / Belum Hadir`;

      const subuh = att.subuh ? '✓' : '✗';
      const maghrib = att.maghrib ? '✓' : '✗';
      const isya = att.isya ? '✓' : '✗';
      const tahajud = att.tahajud ? '✓' : '✗';
      const tidur = att.tidurMalam ? '✓' : '✗';
      const r5 = att.r5 ? '✓ Bersih' : '✗ Belum Rapi';
      text += `${idx + 1}. *${s.nama}* (Absen ${s.absen || s.nis?.slice(-2)}) — ${statusIcon}\n`;
      if (status === 'hadir' || status === 'terlambat') {
        text += `   • Fardhu: [Subuh:${subuh} | Maghrib:${maghrib} | Isya:${isya}]\n`;
        text += `   • Malam: [Tahajud:${tahajud} | Tidur 22.00:${tidur}]\n`;
        text += `   • Kamar: [5R:${r5}]\n\n`;
      } else {
        text += `   • Keterangan: Santri berhalangan hadir sah (uzur).\n\n`;
      }
    });

    text += `_Laporan otomatis via SmartMahad 5.0 (smartmahad.com)_`;

    navigator.clipboard.writeText(text).then(() => {
      window.showToast?.("📲 Laporan WhatsApp berhasil disalin! Tinggal paste/kirim di grup WA.", "success");
    });
  };

  const handleCopyWeeklyReport = () => {
    let text = `*REKAP TOTAL PEKANAN IBADAH ASRAMA — INSAN MANDIRI*\n`;
    text += `📅 Periode Pekan: ${weeklyPekanLabel || selectedTanggal}\n`;
    text += `👤 Pembina: ${currentUser?.nama || 'Musyrif'}\n`;
    text += `🏢 Kamar: ${filterKamar === 'Semua' ? 'Seluruh Binaan' : filterKamar}\n\n`;

    displayedSantri.forEach((s, idx) => {
      const w = weeklyData[s.kode_santri] || {};
      text += `${idx + 1}. *${s.nama}* (Absen ${s.absen || s.nis?.slice(-2)}):\n`;
      text += `   • 🌙 Tahajud: ${w.tahajud ?? 0}x tercatat\n`;
      text += `   • 🕌 Shalat Fardhu: ${w.fardhu ?? 0}x hadir\n`;
      text += `   • ✨ Rawatib: ${w.rawatib ?? 0}x | 🌿 Puasa: ${w.puasa ?? 0}x\n`;
      text += `   • 🛏️ Tidur 22:00: ${w.tidur ?? 0}x | 🧹 5R: ${w.r5 ?? 0}x\n`;
      if ((w.sakit ?? 0) > 0 || (w.izin ?? 0) > 0) {
        text += `   • ⚠️ Keterangan: ${w.sakit ? `${w.sakit}x Sakit ` : ''}${w.izin ? `${w.izin}x Izin` : ''}\n`;
      }
      text += `\n`;
    });

    text += `_Rekap otomatis via SmartMahad 5.0 (smartmahad.com)_`;

    navigator.clipboard.writeText(text).then(() => {
      window.showToast?.("📲 Rekap total pekanan WhatsApp berhasil disalin!", "success");
    });
  };

  const handleSavePresensi = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    const items = displayedSantri.map(s => {
      const att = attendance[s.id] || {};
      const status = att.status || 'hadir';
      return {
        kode_santri: s.kode_santri,
        tanggal: selectedTanggal,
        status_kehadiran: status,
        shalat_subuh: att.subuh ? 1 : 0,
        shalat_dzuhur: status === 'sakit' || status === 'izin' || status === 'alpha' ? 0 : 1,
        shalat_ashar: status === 'sakit' || status === 'izin' || status === 'alpha' ? 0 : 1,
        shalat_maghrib: att.maghrib ? 1 : 0,
        shalat_isya: att.isya ? 1 : 0,
        rawatib_qobliyah_subuh: att.qobliyahSubuh ? 1 : 0,
        rawatib_badiyah_maghrib: att.badiyahMaghrib ? 1 : 0,
        rawatib_badiyah_isya: att.badiyahIsya ? 1 : 0,
        shalat_tahajud: att.tahajud ? 1 : 0,
        tidur_malam: att.tidurMalam ? 1 : 0,
        puasa_sunnah: att.puasaSunnah ? 1 : 0,
        kajian_selasa: att.kajianHusain ? 1 : 0,
        kajian_kamis: att.kajianHamza ? 1 : 0,
        hard_skill_senin_fiqih: att.hsFiqih ? 1 : 0,
        hard_skill_selasa_ringtime: att.hsRingtime ? 1 : 0,
        hard_skill_rabu_arab: att.hsArab ? 1 : 0,
        hard_skill_jumat_hadist: att.hsHadist ? 1 : 0,
        jumti_ratib_maulid: att.jumti ? 1 : 0,
        apel_pagi: att.apelPagi ? 1 : 0,
        kebersihan_5r: att.r5 ? 4.0 : 0.0,
        catatan: att.catatan || (status !== 'hadir' ? `${status.toUpperCase()}: ${currentUser?.nama || 'Musyrif'}` : `Input oleh ${currentUser?.nama || 'Musyrif'}`)
      };
    });

    try {
      const res = await fetch('/api/presensi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      const data = await res.json();
      if (data.ok) {
        localStorage.setItem(`smartmahad_presensi_${selectedTanggal}`, JSON.stringify(attendance));
        loadWeeklyData(selectedTanggal);
        setSaveSuccess(true);
        window.showToast?.(`✅ Presensi ibadah & 5R (${selectedTanggal}) berhasil disimpan!`, 'success');
        setTimeout(() => setSaveSuccess(false), 4000);
      } else {
        window.showToast?.(`Gagal menyimpan: ${data.error || 'Terjadi kesalahan'}`, 'error');
      }
    } catch (err) {
      window.showToast?.(`Error koneksi: ${err.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const allColumns = [
    { key: 'subuh', label: 'Subuh', cat: 'shalat', tooltip: 'Shalat Subuh Berjamaah' },
    { key: 'maghrib', label: 'Maghrib', cat: 'shalat', tooltip: 'Shalat Maghrib Berjamaah' },
    { key: 'isya', label: 'Isya', cat: 'shalat', tooltip: 'Shalat Isya Berjamaah' },
    { key: 'qobliyahSubuh', label: 'Q. Subuh', cat: 'shalat', tooltip: 'Rawatib Qobliyah Subuh' },
    { key: 'badiyahMaghrib', label: 'B. Maghrib', cat: 'shalat', tooltip: 'Rawatib Ba\'diyah Maghrib' },
    { key: 'badiyahIsya', label: 'B. Isya', cat: 'shalat', tooltip: 'Rawatib Ba\'diyah Isya' },
    { key: 'tahajud', label: 'Tahajud', cat: 'shalat', tooltip: 'Qiyamul Lail / Shalat Tahajud (Tambahan)' },
    { key: 'tidurMalam', label: 'Tidur 22:00', cat: 'habituasi', tooltip: 'Presensi Tertib Tidur Malam (Tambahan)' },
    { key: 'puasaSunnah', label: 'Puasa S/K', cat: 'habituasi', tooltip: 'Puasa Sunnah Senin - Kamis' },
    { key: 'kajianHusain', label: 'Kajian (Sel)', cat: 'kajian', tooltip: 'Kajian Ust. Husain (Selasa)' },
    { key: 'kajianHamza', label: 'Kajian (Kam)', cat: 'kajian', tooltip: 'Kajian Ust. Hamza (Kamis)' },
    { key: 'hsFiqih', label: 'HS: Fiqih', cat: 'kajian', tooltip: 'Hard Skill Senin: Fiqih' },
    { key: 'hsRingtime', label: 'HS: Ringtime', cat: 'kajian', tooltip: 'Hard Skill Selasa: Ring Time' },
    { key: 'hsArab', label: 'HS: B. Arab', cat: 'kajian', tooltip: 'Hard Skill Rabu: Bahasa Arab' },
    { key: 'hsHadist', label: 'HS: Hadist', cat: 'kajian', tooltip: 'Hard Skill Jumat: Hadist' },
    { key: 'jumti', label: 'Jumti Ratib', cat: 'habituasi', tooltip: 'Maulid / Ratib Malam Jumat' },
    { key: 'apelPagi', label: 'Apel 06:15', cat: 'habituasi', tooltip: 'Apel Kedisiplinan Pagi' },
    { key: 'r5', label: '5R Kamar', cat: 'habituasi', tooltip: 'Ceklis Kebersihan & Kerapian Kamar 5R' },
  ];

  const visibleColumns = activeCategory === 'all'
    ? allColumns
    : allColumns.filter(c => c.cat === activeCategory);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <CalendarCheck className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg text-slate-950">Presensi Ibadah, Habituasi & 5R Kamar</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Mencatat 13 indikator ibadah 24 jam santri binaan. Dilengkapi Mode Kartu HP ramah jempol & satu klik Set Semua Hadir.
          </p>
        </div>

        {/* Global Controls & Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Switch Mode Kartu HP vs Tabel vs Grafik */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-300">
            <button
              onClick={() => setViewMode('card')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                viewMode === 'card' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
              }`}
              title="Tampilan Kartu Santri Vertikal (Sangat cocok untuk HP)"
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
            <button
              onClick={() => setViewMode('pekanan')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                viewMode === 'pekanan' ? 'bg-indigo-700 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
              }`}
              title="Rekap Total Pekanan Santri (Jumlah Tahajud, Fardhu, Puasa, dll.)"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Total Pekanan</span>
            </button>
            <button
              onClick={() => setViewMode('grafik')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 ${
                viewMode === 'grafik' ? 'bg-indigo-700 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
              }`}
              title="Grafik Capaian Ibadah (Shalat Jamaah, Rawatib, Tahajud, Puasa)"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Mode Grafik Ibadah</span>
            </button>
          </div>

          {viewMode === 'pekanan' ? (
            <button
              onClick={handleCopyWeeklyReport}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-extrabold text-xs border border-indigo-300 transition-colors flex items-center gap-1.5 shadow-xs"
              title="Salin rekap total pekanan siap kirim WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-700" />
              <span>Salin Pekanan WA</span>
            </button>
          ) : (
            <button
              onClick={handleCopyWhatsAppReport}
              className="px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-extrabold text-xs border border-teal-300 transition-colors flex items-center gap-1.5 shadow-xs"
              title="Salin rekap harian siap paste di WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden sm:inline">Salin WA</span>
            </button>
          )}
        </div>
      </div>

      {/* Control Action Bar: Paradigma Hadir Semua & Tanggal */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 p-4 sm:p-5 rounded-2xl text-white border-2 border-emerald-500/40 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-wider">
              PARADIGMA ASRAMA PRAKTIS
            </span>

            {/* Quick in-page date selector */}
            <div className="flex items-center gap-1.5 bg-slate-900/90 px-2.5 py-1 rounded-xl border border-slate-700">
              <span className="text-xs">📅</span>
              <input
                type="date"
                value={selectedTanggal}
                onChange={(e) => handleTanggalChange(e.target.value)}
                className="bg-transparent text-white font-mono text-xs font-black focus:outline-none cursor-pointer"
              />
            </div>

            {/* Database status indicator */}
            {dbSavedCount > 0 ? (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ✓ {dbSavedCount} Santri Tersimpan di Database
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                ○ Belum Ada Data (Klik Set Semua Hadir lalu Simpan)
              </span>
            )}
          </div>

          {/* Quick Date Switcher Shortcuts & Last Filled Info */}
          <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
            <span className="text-[11px] text-emerald-300 font-bold flex items-center gap-1 bg-slate-900/90 px-2 py-0.5 rounded-lg border border-slate-700">
              <span>🕒 Terakhir Isi:</span>
              <strong className="text-white font-mono">{currentUser?.terakhir_isi_saya?.terakhir_isi || '-'}</strong>
            </span>

            <span className="text-[11px] text-slate-400 font-bold ml-1">Pilih Cepat:</span>

            {/* Dynamic chips from user's actual filled dates */}
            {currentUser?.terakhir_isi_saya?.tanggal_terisi?.slice(0, 4).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTanggalChange(t)}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                  selectedTanggal === t
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'bg-slate-800 text-emerald-300 hover:bg-slate-700 border border-slate-700'
                }`}
                title={`Buka data tanggal ${t}`}
              >
                <span>{t.slice(8)} Okt</span>
                <span className="text-[8px] opacity-75">✓</span>
              </button>
            ))}

            {/* Today Button */}
            <button
              type="button"
              onClick={() => handleTanggalChange(todayStr)}
              className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                selectedTanggal === todayStr
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-slate-800 text-amber-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              Hari Ini
            </button>
          </div>

          <p className="text-xs text-slate-300 font-medium">
            95% santri hadir shalat tepat waktu. Tekan <strong>"Set Semua Hadir"</strong>, lalu Anda cukup mengetuk 1-2 santri yang sakit atau belum tertib!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleSetSemuaHadir}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
            title="Satu klik mencentang semua hadir 100%"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>✨ Set Semua Hadir (Default)</span>
          </button>

          <button
            onClick={handleResetZero}
            className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 border border-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5"
            title="Kosongkan semua nilai ke 0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 0</span>
          </button>

          <button
            onClick={handleSavePresensi}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Presensi'}</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Filter Kelas:</label>
            <select
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Filter Kamar:</label>
            <select
              value={filterKamar}
              onChange={(e) => setFilterKamar(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="Semua">Semua Kamar (1-10)</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                <option key={n} value={`Kamar ${n}`}>
                  Kamar {n} ({santriList.filter(s => s.kamar === `Kamar ${n}` || s.kamar === `Asrama ${n}`).length} Santri)
                </option>
              ))}
            </select>
          </div>

          {currentUser?.is_supervisor && (
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Filter Pembina:</label>
              <select
                value={filterGuru}
                onChange={(e) => setFilterGuru(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-500">
            Tampil: <strong className="text-slate-950 font-black">{displayedSantri.length} Santri</strong>
          </span>
        </div>
      </div>

      {/* KPI Highlights: Live count */}
      {(() => {
        const ids = displayedSantri.map(s => s.id);
        const total = ids.length || 1;
        const cntSubuh = ids.filter(id => attendance[id]?.subuh).length;
        const cntMaghrib = ids.filter(id => attendance[id]?.maghrib).length;
        const cntIsya = ids.filter(id => attendance[id]?.isya).length;
        const avgShalat = total > 0 ? Math.round(((cntSubuh + cntMaghrib + cntIsya) / (total * 3)) * 100) : 0;
        const cntTahajud = ids.filter(id => attendance[id]?.tahajud).length;
        const cntTidur = ids.filter(id => attendance[id]?.tidurMalam).length;
        const cntPuasa = ids.filter(id => attendance[id]?.puasaSunnah).length;
        const cnt5R = ids.filter(id => attendance[id]?.r5).length;

        return (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Shalat Fardhu Masjid</span>
              <p className="font-extrabold text-slate-900 text-base mt-0.5">{avgShalat}% Hadir</p>
              <span className="text-[10px] text-emerald-600 font-semibold">{cntSubuh + cntMaghrib + cntIsya}/{total * 3} waktu terceklis</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <Moon className="w-3 h-3 text-indigo-500" /> Shalat Tahajud
              </span>
              <p className="font-extrabold text-indigo-600 text-base mt-0.5">{cntTahajud} dari {total} Santri</p>
              <span className="text-[10px] text-slate-500 font-semibold">Qiyamul Lail Kamar</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <Bed className="w-3 h-3 text-amber-500" /> Tidur Malam 22:00
              </span>
              <p className="font-extrabold text-amber-600 text-base mt-0.5">{cntTidur} dari {total} Santri</p>
              <span className="text-[10px] text-slate-500 font-semibold">Disiplin Jam Istirahat</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Puasa Sunnah S/K</span>
              <p className="font-extrabold text-emerald-600 text-base mt-0.5">{cntPuasa} dari {total} Santri</p>
              <span className="text-[10px] text-slate-500 font-semibold">Istiqamah Senin-Kamis</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Checklist 5R Kamar</span>
              <p className="font-extrabold text-emerald-700 text-base mt-0.5">{cnt5R} dari {total} Santri</p>
              <span className="text-[10px] text-slate-500 font-semibold">Standar Kerapian 5R</span>
            </div>
          </div>
        );
      })()}

      {/* ======================================================== */}
      {/* TAMPILAN 1: MODE KARTU SANTRI (MOBILE / THUMB FRIENDLY) */}
      {/* BEBAS DARI HORIZONTAL SCROLL NERAKA!                    */}
      {/* ======================================================== */}
      {viewMode === 'card' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold px-1">
            <span>📱 Tampilan Kartu Santri Vertikal (Bebas Geser Layar HP)</span>
            <span>{displayedSantri.length} Kartu Aktif</span>
          </div>

          {displayedSantri.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border-2 border-slate-300 text-center text-slate-400 font-bold">
              Tidak ada santri ditemukan pada filter ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedSantri.map((s, idx) => {
                const att = attendance[s.id] || {};
                const checkedCount = [
                  att.subuh, att.maghrib, att.isya,
                  att.qobliyahSubuh, att.badiyahMaghrib, att.badiyahIsya,
                  att.tahajud, att.tidurMalam, att.puasaSunnah,
                  att.kajianHusain, att.kajianHamza,
                  att.hsFiqih, att.hsRingtime, att.hsArab, att.hsHadist,
                  att.jumti, att.apelPagi, att.r5
                ].filter(Boolean).length;

                const isAllDone = checkedCount >= 13;

                return (
                  <div
                    key={s.id}
                    className={`bg-white rounded-2xl border-2 transition-all p-4 space-y-4 shadow-sm hover:shadow-md ${
                      isAllDone ? 'border-emerald-400/80 bg-emerald-50/20' : 'border-slate-300'
                    }`}
                  >
                    {/* Header Kartu Santri */}
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-white font-mono font-black text-xs shadow-xs">
                          {s.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h4 className="font-black text-slate-950 text-sm">{s.nama}</h4>
                          <p className="text-[11px] text-slate-500 font-semibold">
                            {s.kelas} • <strong className="text-emerald-700">{s.kamar?.replace('Asrama', 'Kamar')}</strong>
                          </p>
                        </div>
                      </div>

                      {/* Quick Card Controls */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleSantriFull(s.id, true)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-black text-[10px] border border-emerald-300 transition-colors"
                          title="Set santri ini hadir semua"
                        >
                          ✓ Hadir Semua
                        </button>
                        <button
                          onClick={() => handleToggleSantriFull(s.id, false)}
                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[10px] border border-slate-300 transition-colors"
                          title="Reset santri ini"
                        >
                          Reset
                        </button>
                      </div>
                    </div>

                    {/* Status Kehadiran Selector (Hadir, Sakit, Izin Pulang, Terlambat, Alpha) */}
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Status Kehadiran:</span>
                        <div className="flex flex-wrap items-center gap-1">
                          {[
                            { id: 'hadir', label: '✓ Hadir', activeCls: 'bg-emerald-600 text-white border-emerald-700 shadow-xs' },
                            { id: 'sakit', label: '🟡 Sakit', activeCls: 'bg-amber-500 text-slate-950 font-black border-amber-600 shadow-xs' },
                            { id: 'izin', label: '🔵 Izin Pulang', activeCls: 'bg-blue-600 text-white font-black border-blue-700 shadow-xs' },
                            { id: 'terlambat', label: '🟠 Terlambat', activeCls: 'bg-orange-500 text-white font-black border-orange-600 shadow-xs' },
                            { id: 'alpha', label: '🔴 Alpha', activeCls: 'bg-rose-600 text-white font-black border-rose-700 shadow-xs' },
                          ].map(st => {
                            const isSelected = (att.status || 'hadir') === st.id;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => handleSetStatus(s.id, st.id)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                  isSelected ? st.activeCls : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {st.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {att.status && att.status !== 'hadir' && (
                        <div className="pt-1 flex items-center gap-1.5">
                          <input
                            type="text"
                            placeholder={
                              att.status === 'sakit' ? 'Catatan Sakit (cth: Demam flu di UKS)...' :
                              att.status === 'izin' ? 'Alasan Izin Pulang (cth: Acara keluarga di rumah)...' :
                              att.status === 'terlambat' ? 'Keterangan Terlambat (cth: Masbuk shalat)...' :
                              'Keterangan uzur / alasan...'
                            }
                            value={att.catatan || ''}
                            onChange={(e) => handleSetCatatan(s.id, e.target.value)}
                            className="w-full text-xs px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                          />
                        </div>
                      )}
                    </div>

                    {/* Total Pekanan Si A */}
                    {(() => {
                      const w = weeklyData[s.kode_santri] || {};
                      const wTahajud = w.tahajud ?? 0;
                      const wFardhu = w.fardhu ?? 0;
                      const wRawatib = w.rawatib ?? 0;
                      const wPuasa = w.puasa ?? 0;
                      const wTidur = w.tidur ?? 0;
                      const w5r = w.r5 ?? 0;
                      const wHari = w.hari_terisi ?? 0;

                      return (
                        <div className="bg-indigo-50/70 border border-indigo-200/90 rounded-xl p-2.5 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-950 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-indigo-700" />
                              <span>Total Pekan Ini ({weeklyPekanLabel || 'Senin - Ahad'}):</span>
                            </span>
                            <span className="text-[10px] font-bold text-indigo-900 bg-white px-2 py-0.5 rounded-full border border-indigo-200 font-mono">
                              {wHari}/7 Hari Terisi
                            </span>
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center font-mono">
                            <div className="bg-white p-1 rounded-lg border border-indigo-200 shadow-xs">
                              <span className="text-[9px] text-slate-500 font-sans block">Tahajud</span>
                              <strong className="text-xs font-black text-indigo-950">{wTahajud}x</strong>
                            </div>
                            <div className="bg-white p-1 rounded-lg border border-indigo-100 shadow-xs">
                              <span className="text-[9px] text-slate-500 font-sans block">Fardhu</span>
                              <strong className="text-xs font-black text-slate-900">{wFardhu}x</strong>
                            </div>
                            <div className="bg-white p-1 rounded-lg border border-indigo-100 shadow-xs">
                              <span className="text-[9px] text-slate-500 font-sans block">Rawatib</span>
                              <strong className="text-xs font-black text-slate-800">{wRawatib}x</strong>
                            </div>
                            <div className="bg-white p-1 rounded-lg border border-indigo-100 shadow-xs">
                              <span className="text-[9px] text-slate-500 font-sans block">Puasa</span>
                              <strong className="text-xs font-black text-emerald-800">{wPuasa}x</strong>
                            </div>
                            <div className="bg-white p-1 rounded-lg border border-indigo-100 shadow-xs">
                              <span className="text-[9px] text-slate-500 font-sans block">Tidur 22</span>
                              <strong className="text-xs font-black text-amber-900">{wTidur}x</strong>
                            </div>
                            <div className="bg-white p-1 rounded-lg border border-indigo-100 shadow-xs">
                              <span className="text-[9px] text-slate-500 font-sans block">5R Kamar</span>
                              <strong className="text-xs font-black text-teal-900">{w5r}x</strong>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Sesi 1: Shalat Wajib & Sunnah */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                        🕌 Shalat Berjamaah & Rawatib
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { key: 'subuh', label: 'Subuh' },
                          { key: 'maghrib', label: 'Maghrib' },
                          { key: 'isya', label: 'Isya' },
                        ].map(col => {
                          const isChecked = !!att[col.key];
                          return (
                            <button
                              key={col.key}
                              type="button"
                              onClick={() => toggleCheck(s.id, col.key)}
                              className={`py-2 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 border ${
                                isChecked
                                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs ring-1 ring-emerald-300'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <span>{isChecked ? '✓' : '-'}</span>
                              <span>{col.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {[
                          { key: 'qobliyahSubuh', label: 'Q. Subuh' },
                          { key: 'badiyahMaghrib', label: 'B. Maghrib' },
                          { key: 'badiyahIsya', label: 'B. Isya' },
                        ].map(col => {
                          const isChecked = !!att[col.key];
                          return (
                            <button
                              key={col.key}
                              type="button"
                              onClick={() => toggleCheck(s.id, col.key)}
                              className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1 border ${
                                isChecked
                                  ? 'bg-teal-700 text-white border-teal-600'
                                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <span>{isChecked ? '✓' : '-'}</span>
                              <span>{col.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sesi 2: Malam, Istirahat & 5R Kamar */}
                    <div className="space-y-1.5 pt-1 border-t border-slate-100">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-900 block">
                        🌙 Malam, 5R Kamar & Istirahat 22:00
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCheck(s.id, 'tahajud')}
                          className={`py-2 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 border ${
                            att.tahajud
                              ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>{att.tahajud ? '✓' : '-'}</span>
                          <span>Tahajud</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleCheck(s.id, 'tidurMalam')}
                          className={`py-2 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 border ${
                            att.tidurMalam
                              ? 'bg-amber-600 text-white border-amber-500 shadow-xs'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>{att.tidurMalam ? '✓' : '-'}</span>
                          <span>Tidur 22:00</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleCheck(s.id, 'r5')}
                          className={`py-2 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 border ${
                            att.r5
                              ? 'bg-emerald-700 text-white border-emerald-600 shadow-xs'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>{att.r5 ? '✓' : '-'}</span>
                          <span>5R Kamar</span>
                        </button>
                      </div>
                    </div>

                    {/* Sesi 3: Sunnah, Kajian & Kedisiplinan */}
                    <div className="space-y-1.5 pt-1 border-t border-slate-100">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                        ✨ Puasa, Kajian & Pembinaan
                      </span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { key: 'puasaSunnah', label: 'Puasa S/K' },
                          { key: 'apelPagi', label: 'Apel 06:15' },
                          { key: 'kajianHusain', label: 'Kajian' },
                          { key: 'jumti', label: 'Jumti' },
                        ].map(col => {
                          const isChecked = !!att[col.key];
                          return (
                            <button
                              key={col.key}
                              type="button"
                              onClick={() => toggleCheck(s.id, col.key)}
                              className={`py-1.5 px-1 rounded-lg text-[10px] font-bold transition-all text-center border ${
                                isChecked
                                  ? 'bg-slate-900 text-white border-slate-800'
                                  : 'bg-slate-50 text-slate-500 border-slate-200'
                              }`}
                            >
                              <span>{isChecked ? '✓ ' : ''}{col.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAMPILAN 2: MODE MATRIKS TABEL DESKTOP (JIKA USER INGIN) */}
      {/* ======================================================== */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                Matriks Checklist Ibadah {displayedSantri.length} Santri (Tanggal: {selectedTanggal})
              </h3>
              <span className="text-[11px] text-slate-500 font-semibold">
                Klik tombol kotak untuk mencentang (✓ = Melaksanakan, - = Tidak)
              </span>
            </div>

            {/* Filter Kategori Kolom */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              {[
                { id: 'all', label: 'Semua 13 Indikator' },
                { id: 'shalat', label: 'Shalat & Tahajud' },
                { id: 'habituasi', label: 'Tidur & 5R' },
                { id: 'kajian', label: 'Kajian & HS' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors ${
                    activeCategory === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-100 text-slate-800 font-extrabold uppercase tracking-wider border-b border-slate-300">
                <tr>
                  <th className="py-3.5 px-3 sticky left-0 bg-slate-100 z-10 border-r border-slate-200 shadow-xs">
                    Nama Santri
                  </th>
                  <th className="py-3.5 px-3 text-center whitespace-nowrap">
                    Status
                  </th>
                  {visibleColumns.map((col) => (
                    <th key={col.key} className="py-3.5 px-2 text-center whitespace-nowrap" title={col.tooltip}>
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedSantri.length === 0 ? (
                  <tr>
                    <td colSpan={visibleColumns.length + 2} className="py-12 text-center text-xs text-slate-400 font-bold">
                      Tidak ada santri ditemukan pada filter ini.
                    </td>
                  </tr>
                ) : (
                  displayedSantri.map((s) => {
                    const att = attendance[s.id] || {};
                    const curStatus = att.status || 'hadir';
                    return (
                      <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3 font-bold text-slate-950 whitespace-nowrap sticky left-0 bg-white hover:bg-slate-50 z-10 border-r border-slate-200 shadow-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-950 font-black text-[10px]">
                              {s.absen || s.nis?.slice(-2)}
                            </span>
                            <span>{s.nama}</span>
                          </div>
                          <span className="block text-[10px] text-slate-500 font-mono font-normal">{s.kamar?.replace('Asrama', 'Kamar')}</span>
                        </td>

                        <td className="py-2.5 px-2 text-center whitespace-nowrap">
                          <select
                            value={curStatus}
                            onChange={(e) => handleSetStatus(s.id, e.target.value)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-black border focus:outline-none cursor-pointer ${
                              curStatus === 'sakit' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                              curStatus === 'izin' ? 'bg-blue-100 text-blue-900 border-blue-300' :
                              curStatus === 'terlambat' ? 'bg-orange-100 text-orange-900 border-orange-300' :
                              curStatus === 'alpha' ? 'bg-rose-100 text-rose-900 border-rose-300' :
                              'bg-emerald-50 text-emerald-900 border-emerald-300'
                            }`}
                          >
                            <option value="hadir">🟢 Hadir</option>
                            <option value="sakit">🟡 Sakit</option>
                            <option value="izin">🔵 Izin</option>
                            <option value="terlambat">🟠 Terlambat</option>
                            <option value="alpha">🔴 Alpha</option>
                          </select>
                        </td>

                        {visibleColumns.map((col) => {
                          const isChecked = !!att[col.key];
                          return (
                            <td key={col.key} className="py-3 px-2 text-center">
                              <button
                                onClick={() => toggleCheck(s.id, col.key)}
                                title={`${col.tooltip}: ${isChecked ? 'Hadir/Melaksanakan' : 'Tidak'}`}
                                className={`w-7 h-7 rounded-lg font-black text-xs transition-all mx-auto flex items-center justify-center ${
                                  isChecked
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                }`}
                              >
                                {isChecked ? '✓' : '-'}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAMPILAN PEKANAN: REKAPITULASI TOTAL PEKANAN SANTRI     */}
      {/* ======================================================== */}
      {viewMode === 'pekanan' && (
        <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden space-y-0">
          <div className="p-4 bg-indigo-950 text-white border-b border-indigo-900 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" />
                <h3 className="font-black text-sm uppercase tracking-wide">
                  Rekapitulasi Total Pekanan Santri ({weeklyPekanLabel || 'Pekan Ini'})
                </h3>
              </div>
              <p className="text-xs text-indigo-200 mt-0.5">
                Akumulasi frekuensi ibadah santri sepekan (Senin s/d Ahad). Menampilkan total shalat tahajud, fardhu, rawatib, puasa sunnah, tidur 22:00, dan 5R kamar.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyWeeklyReport}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
                title="Salin rekap total pekanan untuk dibagikan di WhatsApp"
              >
                <Share2 className="w-3.5 h-3.5 text-slate-950" />
                <span>Salin Rekap Pekanan WA</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[550px]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 text-slate-800 font-extrabold uppercase text-[11px] border-b border-slate-300 sticky top-0 z-10">
                <tr>
                  <th className="py-3 px-3 text-center w-10">No</th>
                  <th className="py-3 px-4">Nama Santri & Kelas</th>
                  <th className="py-3 px-3">Pembina Kamar</th>
                  <th className="py-3 px-2 text-center">Hari Terisi</th>
                  <th className="py-3 px-3 text-center bg-indigo-50/80 text-indigo-950">🌙 Tahajud</th>
                  <th className="py-3 px-3 text-center">🕌 Shalat Fardhu</th>
                  <th className="py-3 px-3 text-center">✨ Rawatib</th>
                  <th className="py-3 px-3 text-center">🌿 Puasa S/K</th>
                  <th className="py-3 px-3 text-center">🛏️ Tidur 22:00</th>
                  <th className="py-3 px-3 text-center">🧹 5R Kamar</th>
                  <th className="py-3 px-3 text-center">Status Kehadiran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {displayedSantri.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-12 text-center text-xs text-slate-400 font-bold">
                      Tidak ada santri ditemukan pada filter ini.
                    </td>
                  </tr>
                ) : (
                  displayedSantri.map((s, idx) => {
                    const w = weeklyData[s.kode_santri] || {};
                    const wTahajud = w.tahajud ?? 0;
                    const wFardhu = w.fardhu ?? 0;
                    const wRawatib = w.rawatib ?? 0;
                    const wPuasa = w.puasa ?? 0;
                    const wTidur = w.tidur ?? 0;
                    const w5r = w.r5 ?? 0;
                    const wHari = w.hari_terisi ?? 0;
                    const wSakit = w.sakit ?? 0;
                    const wIzin = w.izin ?? 0;

                    return (
                      <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 px-4">
                          <div className="font-bold text-slate-900 text-xs">{s.nama}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            No. {s.nis} • {s.kelas} ({s.kamar?.replace('Asrama', 'Kamar')})
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[11px] font-semibold text-slate-600">{s.nama_guru || '-'}</td>
                        <td className="py-2.5 px-2 text-center font-bold text-slate-900 font-mono">
                          {wHari} <span className="text-[10px] text-slate-400 font-normal">/ 7 hari</span>
                        </td>
                        <td className="py-2.5 px-3 text-center bg-indigo-50/50">
                          <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-950 font-black text-xs font-mono border border-indigo-200">
                            {wTahajud}x
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900 text-xs">
                          {wFardhu}x
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-slate-700 text-xs">
                          {wRawatib}x
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-xs font-bold text-emerald-800">
                          {wPuasa}x
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-xs font-bold text-amber-900">
                          {wTidur}x
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-xs font-bold text-teal-900">
                          {w5r}x
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {wSakit > 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              {wSakit}x Sakit
                            </span>
                          ) : wIzin > 0 ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300">
                              {wIzin}x Izin
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                              Tertib Hadir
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
      )}

      {/* ======================================================== */}
      {/* TAMPILAN 3: MODE GRAFIK ANALISIS IBADAH (RECHARTS)      */}
      {/* Shalat Jamaah, Sunnah Rawatib, Tahajud, Puasa Sunnah, 5R */}
      {/* ======================================================== */}
      {viewMode === 'grafik' && (() => {
        const targetSantri = displayedSantri.find(s => s.id === Number(selectedSantriGrafikId)) || displayedSantri[0];
        const targetAtt = targetSantri ? (attendance[targetSantri.id] || {}) : {};

        const cntFardhu = (targetAtt.subuh ? 1 : 0) + (targetAtt.maghrib ? 1 : 0) + (targetAtt.isya ? 1 : 0);
        const shalatPct = Math.round((cntFardhu / 3) * 100);
        const cntRawatib = (targetAtt.qobliyahSubuh ? 1 : 0) + (targetAtt.badiyahMaghrib ? 1 : 0) + (targetAtt.badiyahIsya ? 1 : 0);
        const rawatibPct = Math.round((cntRawatib / 3) * 100);
        const tahajudPct = targetAtt.tahajud ? 100 : 0;
        const puasaPct = targetAtt.puasaSunnah ? 100 : 0;
        const r5Pct = Math.round((((targetAtt.r5 ? 1 : 0) + (targetAtt.tidurMalam ? 1 : 0)) / 2) * 100);

        const ibadahBarData = [
          { pilar: 'Shalat Berjamaah', Capaian: shalatPct, detail: `${cntFardhu}/3 Waktu` },
          { pilar: 'Sunnah Rawatib', Capaian: rawatibPct, detail: `${cntRawatib}/3 Rawatib` },
          { pilar: 'Shalat Tahajud', Capaian: tahajudPct, detail: targetAtt.tahajud ? 'Melaksanakan' : 'Tidak' },
          { pilar: 'Puasa Sunnah', Capaian: puasaPct, detail: targetAtt.puasaSunnah ? 'Berpuasa' : 'Tidak' },
          { pilar: '5R & Tidur 22:00', Capaian: r5Pct, detail: `${(targetAtt.r5?1:0)+(targetAtt.tidurMalam?1:0)}/2 Terlaksana` },
        ];

        const ibadahRadarData = [
          { subject: 'Shalat Berjamaah', Score: Number((shalatPct / 25).toFixed(1)), fullMark: 4 },
          { subject: 'Sunnah Rawatib', Score: Number((rawatibPct / 25).toFixed(1)), fullMark: 4 },
          { subject: 'Shalat Tahajud', Score: Number((tahajudPct / 25).toFixed(1)), fullMark: 4 },
          { subject: 'Puasa Sunnah', Score: Number((puasaPct / 25).toFixed(1)), fullMark: 4 },
          { subject: '5R & Tidur', Score: Number((r5Pct / 25).toFixed(1)), fullMark: 4 },
        ];

        const komparasiSantriData = displayedSantri.slice(0, 15).map(s => {
          const a = attendance[s.id] || {};
          const f = (a.subuh ? 1 : 0) + (a.maghrib ? 1 : 0) + (a.isya ? 1 : 0);
          const r = (a.qobliyahSubuh ? 1 : 0) + (a.badiyahMaghrib ? 1 : 0) + (a.badiyahIsya ? 1 : 0);
          const score = Math.round(
            (f * 25 / 3) +
            (r * 25 / 3) +
            (a.tahajud ? 25 : 0) +
            (a.puasaSunnah ? 25 : 0)
          );
          return {
            nama: s.nama.length > 13 ? s.nama.slice(0, 12) + '..' : s.nama,
            namaLengkap: s.nama,
            absen: s.absen || s.nis?.slice(-2),
            kamar: s.kamar,
            Skor: score
          };
        });

        return (
          <div className="space-y-6">
            {/* Santri Selector Bar */}
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-black text-slate-950 text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  <span>Grafik Analisis Capaian Ibadah Santri (Tanggal: {selectedTanggal})</span>
                </h3>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">
                  Visualisasi grafik capaian Shalat Berjamaah, Sunnah Rawatib, Tahajud, dan Puasa Sunnah (Skala 0–100% & Radar 0–4).
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700 whitespace-nowrap">Pilih Santri:</span>
                <select
                  value={selectedSantriGrafikId || targetSantri?.id}
                  onChange={(e) => setSelectedSantriGrafikId(e.target.value)}
                  className="px-3 py-2 bg-indigo-50 border-2 border-indigo-300 rounded-xl text-xs font-bold text-indigo-950 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {displayedSantri.map(s => (
                    <option key={s.id} value={s.id}>
                      Absen {s.absen || s.nis?.slice(-2)} - {s.nama} ({s.kamar})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Profil Santri Aktif */}
            {targetSantri && (
              <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4 shadow-sm border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-sm">
                    {targetSantri.nama[0]}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-white text-base">{targetSantri.nama}</h4>
                    <p className="text-xs text-slate-300">
                      No. Absen: <span className="font-mono text-emerald-400 font-bold">{targetSantri.absen || targetSantri.nis?.slice(-2)}</span> | {targetSantri.kelas} ({targetSantri.kamar?.replace('Asrama', 'Kamar')}) • Pembina: {targetSantri.nama_guru || 'Musyrif'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400 uppercase font-semibold">Skor Ibadah Hari Ini</span>
                    <span className="font-mono font-bold text-emerald-400 text-base">
                      {Math.round((shalatPct + rawatibPct + tahajudPct + puasaPct) / 4)}%
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Grid 2 Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Grafik 1: Bar Chart Pilar Ibadah */}
              <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
                <div className="border-b border-slate-200 pb-3">
                  <h4 className="font-black text-slate-900 text-sm">Grafik 1: Capaian 4 Pilar Ibadah Harian (%)</h4>
                  <p className="text-xs text-slate-500">Shalat Jamaah, Sunnah Rawatib, Tahajud, Puasa Sunnah & 5R</p>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ibadahBarData} margin={{ top: 20, right: 20, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="pilar" interval={0} tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Bar dataKey="Capaian" fill="#047857" radius={[4, 4, 0, 0]} name="Capaian (%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Grafik 2: Radar Chart Spider Ibadah */}
              <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
                <div className="border-b border-slate-200 pb-3">
                  <h4 className="font-black text-slate-900 text-sm">Grafik 2: Radar Keseimbangan Ibadah 24 Jam</h4>
                  <p className="text-xs text-slate-500">Diagram Spider 5 Aspek Ibadah (Skala 0 - 4)</p>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={ibadahRadarData}>
                      <PolarGrid stroke="#cbd5e1" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#334155', fontSize: 10, fontWeight: 700 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 4]} />
                      <Radar name={targetSantri?.nama || "Santri"} dataKey="Score" stroke="#047857" fill="#10b981" fillOpacity={0.4} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Grafik 3: Komparasi Antar Santri */}
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h4 className="font-black text-slate-900 text-sm">Grafik 3: Komparasi Keistiqamahan Ibadah Santri Binaan ({displayedSantri.length} Santri)</h4>
                  <p className="text-xs text-slate-500">Skor Gabungan (Shalat Jamaah 25% + Rawatib 25% + Tahajud 25% + Puasa 25%)</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={komparasiSantriData} margin={{ top: 10, right: 20, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="nama" tick={{ fill: '#475569', fontSize: 10, fontWeight: 600 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                    <Bar dataKey="Skor" fill="#4338ca" radius={[4, 4, 0, 0]} name="Skor Ibadah (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Floating Save Action Footer */}
      <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-slate-500 font-semibold">
          Data presensi tanggal <strong>{selectedTanggal}</strong> akan tersimpan aman ke database SQLite STB & browser.
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyWhatsAppReport}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 transition-colors flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5 text-teal-600" />
            <span>Salin WA</span>
          </button>

          <button
            onClick={handleSavePresensi}
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Menyimpan...' : `Simpan Presensi (${selectedTanggal})`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
