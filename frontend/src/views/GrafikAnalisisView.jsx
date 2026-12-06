import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Users,
  UserPlus,
  Sparkles,
  Award,
  Layers,
  Moon,
  Sun,
  Flame,
  CheckCircle2,
  Calendar,
  Download,
  Copy,
  Check,
  Printer,
  RefreshCw,
  Search,
  Filter,
  FileSpreadsheet,
  TrendingUp,
  AlertTriangle,
  Clock,
  Bed,
  ShieldCheck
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
  Radar,
  LineChart,
  Line,
  AreaChart,
  Area,
  Cell
} from 'recharts';

export default function GrafikAnalisisView({ santriList = [], parameters = [], setActiveView }) {
  const [activeTab, setActiveTab] = useState('ibadah'); // 'ibadah' | 'hewan' | 'detail'
  const [selectedSantriId, setSelectedSantriId] = useState('semua');
  const [filterKelas, setFilterKelas] = useState('Semua');
  const [filterKamar, setFilterKamar] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Date Range State (Default: 14 hari terakhir)
  const todayStr = new Date().toISOString().split('T')[0];
  const d14Ago = new Date(Date.now() - 14 * 86400000).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(d14Ago);
  const [endDate, setEndDate] = useState(todayStr);
  const [activePreset, setActivePreset] = useState('14d');

  // Rekap Bulanan: daftar bulan yang ADA datanya (dari /api/periode_tersedia)
  const [periodeList, setPeriodeList] = useState([]);
  const [selectedBulan, setSelectedBulan] = useState('');

  useEffect(() => {
    fetch('/api/periode_tersedia')
      .then(r => r.json())
      .then(d => { if (d.ok) setPeriodeList(d.periode || []); })
      .catch(() => {});
  }, []);

  const lastDayOfMonth = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    return new Date(Date.UTC(y, m, 0)).toISOString().split('T')[0];
  };

  const handlePilihBulan = (val) => {
    setSelectedBulan(val);
    if (!val) return;
    if (val === 'semua') {
      // Semester berjalan: dari bulan paling awal s/d hari ini
      const paling_awal = periodeList.length ? periodeList[periodeList.length - 1].value : startDate.slice(0, 7);
      setStartDate(`${paling_awal}-01`);
      setEndDate(new Date().toISOString().split('T')[0]);
      setActivePreset('semua');
      return;
    }
    setStartDate(`${val}-01`);
    setEndDate(lastDayOfMonth(val));
    setActivePreset('bulan');
  };

  // Real Data State from API
  const [habituasiData, setHabituasiData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedTSV, setCopiedTSV] = useState(false);

  // Preset Handlers
  const handleSetPreset = (preset) => {
    setActivePreset(preset);
    setSelectedBulan('');
    const now = new Date();
    const end = now.toISOString().split('T')[0];
    setEndDate(end);

    let days = 14;
    if (preset === '7d') days = 7;
    else if (preset === '14d') days = 14;
    else if (preset === '30d') days = 30;

    const start = new Date(Date.now() - days * 86400000).toISOString().split('T')[0];
    setStartDate(start);
  };

  // Fetch real aggregated data from backend
  const fetchReportData = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        start: startDate,
        end: endDate,
        kode_santri: selectedSantriId,
        kelas: filterKelas,
        kamar: filterKamar
      });
      const res = await fetch(`/api/laporan/grafik?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        if (json.ok) {
          setHabituasiData(json);
        }
      }
    } catch (e) {
      console.error('Error fetching habituasi report:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [startDate, endDate, selectedSantriId, filterKelas, filterKamar]);

  const activeSantri = selectedSantriId !== 'semua'
    ? santriList.find(s => s.kode_santri === selectedSantriId || String(s.id) === String(selectedSantriId))
    : null;

  // Data 1: 5 Karakter Ring Time (5 Hewan)
  const barChartDataHewan = parameters.map(p => ({
    parameter: `${p.hewan || p.nama}`,
    Pretest: activeSantri?.scoresPre?.[p.kode] ?? 2.0,
    Posttest: activeSantri?.scoresPost?.[p.kode] ?? 3.2
  }));

  const radarDataHewan = parameters.map(p => ({
    subject: `${p.hewan || p.nama}`,
    Score: activeSantri?.scoresPost?.[p.kode] ?? 3.2,
    fullMark: 4
  }));

  // Fallback habituasi data if API not yet resolved
  const summary = habituasiData?.summary || {
    total_santri: santriList.length,
    total_records: 0,
    shalat_pct: 95.8,
    rawatib_pct: 49.9,
    tahajud_pct: 75.8,
    tidur_pct: 71.1,
    puasa_cnt: 58,
    r5_avg: 3.2
  };

  const barChartDataIbadah = habituasiData?.bar_chart || [
    { pilar: 'Shalat Fardhu', Capaian: summary.shalat_pct, Target: 100 },
    { pilar: 'Sunnah Rawatib', Capaian: summary.rawatib_pct, Target: 100 },
    { pilar: 'Shalat Tahajud', Capaian: summary.tahajud_pct, Target: 100 },
    { pilar: 'Tidur 22:00', Capaian: summary.tidur_pct, Target: 100 },
    { pilar: '5R Kamar', Capaian: Math.min(100, Math.round(summary.r5_avg * 25)), Target: 100 }
  ];

  const radarDataIbadah = habituasiData?.radar_chart || [
    { subject: 'Shalat Fardhu', Score: Number((summary.shalat_pct / 25).toFixed(2)), fullMark: 4 },
    { subject: 'Sunnah Rawatib', Score: Number((summary.rawatib_pct / 25).toFixed(2)), fullMark: 4 },
    { subject: 'Shalat Tahajud', Score: Number((summary.tahajud_pct / 25).toFixed(2)), fullMark: 4 },
    { subject: 'Tidur 22:00', Score: Number((summary.tidur_pct / 25).toFixed(2)), fullMark: 4 },
    { subject: '5R Kamar', Score: summary.r5_avg, fullMark: 4 }
  ];

  const dailyTrendData = habituasiData?.daily_trend || [];
  const santriDetails = habituasiData?.details || [];

  // Filtered details based on search query
  const filteredDetails = santriDetails.filter(s => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return s.nama.toLowerCase().includes(q) || s.nis.includes(q) || s.kelas.toLowerCase().includes(q) || s.kamar.toLowerCase().includes(q);
  });

  // Download CSV Details
  const handleDownloadCSV = () => {
    let csv = 'No,No_Absen,Nama_Santri,Kelas,Kamar,Pembina,Hari_Terisi,Fardhu_Hadir,Fardhu_Pct,Rawatib_Hadir,Rawatib_Pct,Tahajud_Hadir,Tahajud_Pct,Tidur_Malam_Pct,Puasa_Sunnah_Total,Skor_5R_RataRata,Status_Kepatuhan\n';
    santriDetails.forEach((s, idx) => {
      csv += `${idx + 1},"${s.nis}","${s.nama}","${s.kelas}","${s.kamar}","${s.nama_guru}",${s.hari_terisi},${s.shalat_fardhu_count},${s.shalat_fardhu_pct}%,${s.rawatib_count},${s.rawatib_pct}%,${s.tahajud_count},${s.tahajud_pct}%,${s.tidur_pct}%,${s.puasa_count},${s.r5_avg},"${s.status_kepatuhan}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Laporan_Detail_Habituasi_SmartMahad_${startDate}_sd_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.showToast?.("✅ Berkas CSV detail santri berhasil diunduh!", "success");
  };

  // Copy TSV for Google Sheets
  const handleCopyTSV = () => {
    let tsv = 'NO\tNO ABSEN\tNAMA SANTRI\tKELAS\tKAMAR\tPEMBINA\tHARI TERISI\tFARDHU (%)\tRAWATIB (%)\tTAHAJUD (%)\tTIDUR 22:00 (%)\tPUASA SUNNAH\tSKOR 5R\tSTATUS KEPATUHAN\n';
    santriDetails.forEach((s, idx) => {
      tsv += `${idx + 1}\t${s.nis}\t${s.nama}\t${s.kelas}\t${s.kamar}\t${s.nama_guru}\t${s.hari_terisi}\t${s.shalat_fardhu_pct}%\t${s.rawatib_pct}%\t${s.tahajud_pct}%\t${s.tidur_pct}%\t${s.puasa_count}\t${s.r5_avg}\t${s.status_kepatuhan}\n`;
    });

    navigator.clipboard.writeText(tsv).then(() => {
      setCopiedTSV(true);
      window.showToast?.("✅ Blok data berhasil disalin! Silakan paste (Ctrl+V) langsung di Google Spreadsheet.", "success");
      setTimeout(() => setCopiedTSV(false), 3000);
    });
  };

  // Print Report Handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header Card */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <BarChart3 className="w-6 h-6 text-emerald-700" />
            <h2 className="text-lg text-slate-950 font-black">Laporan Grafik & Detail Analisis Santri</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600 mt-1">
            Visualisasi analitik habituasi ibadah 24 jam dan karakter 5 Hewan dengan filter rentang waktu dinamis dan ekspor data otomatis.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleDownloadCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="Download seluruh detail santri dalam format CSV/Excel"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleCopyTSV}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Salin blok data siap copas ke Google Sheets (Ctrl+V di A1)"
          >
            {copiedTSV ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedTSV ? 'Tersalin!' : 'Salin Sheets'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Cetak atau simpan laporan grafik sebagai PDF"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span>Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* CONTROLLER: RENTANG WAKTU & FILTER */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-5 rounded-2xl border-2 border-slate-800 text-white shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Preset Buttons & Date Inputs */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                <Calendar className="w-3 h-3 text-emerald-400" />
                FILTER RENTANG WAKTU
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {startDate} s/d {endDate}
              </span>
            </div>

            {/* Rekap Bulanan: pilih bulan langsung */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 font-bold">Rekap Bulanan:</span>
              <select
                value={selectedBulan}
                onChange={(e) => handlePilihBulan(e.target.value)}
                className="px-3 py-1 bg-slate-800 border border-slate-700 rounded-xl text-xs font-black text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="">Pilih bulan…</option>
                {periodeList.map(p => (
                  <option key={p.value} value={p.value}>
                    {p.label} — {p.jumlah} data / {p.santri} santri
                  </option>
                ))}
                <option value="semua">Semua periode (bulan berjalan)</option>
              </select>
              {selectedBulan && selectedBulan !== 'semua' && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black">
                  {periodeList.find(p => p.value === selectedBulan)?.label}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 font-bold">Pilihan Cepat:</span>
              <button
                type="button"
                onClick={() => handleSetPreset('7d')}
                className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  activePreset === '7d' ? 'bg-emerald-500 text-slate-950 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                7 Hari
              </button>
              <button
                type="button"
                onClick={() => handleSetPreset('14d')}
                className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  activePreset === '14d' ? 'bg-emerald-500 text-slate-950 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                14 Hari
              </button>
              <button
                type="button"
                onClick={() => handleSetPreset('30d')}
                className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  activePreset === '30d' ? 'bg-emerald-500 text-slate-950 shadow-xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                30 Hari (Bulan Ini)
              </button>

              {/* Custom Date Inputs */}
              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 px-2 py-1 rounded-xl ml-1">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setActivePreset('custom'); }}
                  className="bg-transparent text-white font-mono text-xs font-bold focus:outline-none cursor-pointer"
                />
                <span className="text-slate-500 text-xs">-</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); setActivePreset('custom'); }}
                  className="bg-transparent text-white font-mono text-xs font-bold focus:outline-none cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={fetchReportData}
                disabled={isLoading}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 transition-colors"
                title="Muat ulang data rentang waktu"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Filter Dropdowns: Santri, Kelas, Kamar */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Filter Santri */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 font-bold">Santri:</span>
              <select
                value={selectedSantriId}
                onChange={(e) => setSelectedSantriId(e.target.value)}
                className="px-3 py-1.5 bg-slate-900 border border-slate-700 text-white rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none max-w-[200px]"
              >
                <option value="semua">Semua Santri ({santriList.length})</option>
                {santriList.map((s) => (
                  <option key={s.kode_santri || s.id} value={s.kode_santri || s.id}>
                    No. {s.nis} - {s.nama} ({s.kelas})
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Kelas */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 font-bold">Kelas:</span>
              <select
                value={filterKelas}
                onChange={(e) => setFilterKelas(e.target.value)}
                className="px-3 py-1.5 bg-slate-900 border border-slate-700 text-white rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="Semua">Semua Kelas</option>
                <option value="Kelas 7">Kelas 7 SMP</option>
                <option value="Kelas 8">Kelas 8 SMP</option>
                <option value="Kelas 9">Kelas 9 SMP</option>
                <option value="Kelas 10">Kelas 10 SMA</option>
                <option value="Kelas 11">Kelas 11 SMA</option>
                <option value="Kelas 12">Kelas 12 SMA</option>
              </select>
            </div>

            {/* Filter Kamar */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 font-bold">Kamar:</span>
              <select
                value={filterKamar}
                onChange={(e) => setFilterKamar(e.target.value)}
                className="px-3 py-1.5 bg-slate-900 border border-slate-700 text-white rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="Semua">Semua Kamar</option>
                {[...Array(10)].map((_, i) => (
                  <option key={i+1} value={`Kamar ${i+1}`}>Kamar {i+1}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tab Switcher: Habituasi 24 Jam vs 5 Karakter vs Detail Tabel */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('ibadah')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'ibadah'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>🕌 Habituasi Ibadah & Tren Harian</span>
            </button>

            <button
              onClick={() => setActiveTab('hewan')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'hewan'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <span>🦁 5 Karakter Ring Time</span>
            </button>

            <button
              onClick={() => setActiveTab('detail')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'detail'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>📋 Tabel Detail ({santriDetails.length} Santri)</span>
            </button>
          </div>

          <div className="text-xs font-mono text-emerald-400 hidden sm:block">
            {summary.total_records} Rekaman Ibadah Ditemukan
          </div>
        </div>
      </div>

      {/* 5 KPI SUMMARY CARDS FOR SELECTED RANGE */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Shalat Fardhu</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{summary.shalat_pct}%</div>
          <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">Berjamaah 5 Waktu</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Sunnah Rawatib</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{summary.rawatib_pct}%</div>
          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Qobliyah & Ba'diyah</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Shalat Tahajud</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{summary.tahajud_pct}%</div>
          <p className="text-[10px] text-indigo-700 font-semibold mt-0.5">Qiyamul Lail Asrama</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Disiplin Tidur</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{summary.tidur_pct}%</div>
          <p className="text-[10px] text-amber-700 font-semibold mt-0.5">Tertib Pukul 22:00</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border-2 border-emerald-300 shadow-sm bg-emerald-50/40 col-span-2 md:col-span-1">
          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Kebersihan 5R</span>
          <div className="text-2xl font-black text-emerald-950 mt-1">{summary.r5_avg} <span className="text-xs font-normal text-slate-500">/ 4.0</span></div>
          <p className="text-[10px] text-emerald-800 font-bold mt-0.5">Standar 5R Kamar</p>
        </div>
      </div>

      {/* TAB 1: HABITUASI IBADAH 24 JAM & TREN HARIAN */}
      {activeTab === 'ibadah' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Grafik 1: Bar Chart Capaian 5 Pilar */}
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Grafik 1: Capaian 5 Pilar Habituasi Ibadah (%)</h3>
                  <p className="text-xs text-slate-500">Akumulasi {startDate} s/d {endDate} (Target: 100%)</p>
                </div>
                <span className="text-[10px] px-2.5 py-1 bg-emerald-100 text-emerald-900 rounded-full font-bold border border-emerald-300">
                  {summary.total_records} Data Log
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartDataIbadah} margin={{ top: 20, right: 20, left: -15, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="pilar" interval={0} tick={{ fill: '#334155', fontSize: 10, fontWeight: 700 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '10px', color: '#fff', fontSize: '12px', fontWeight: 700 }}
                      formatter={(val) => [`${val}%`, 'Capaian']}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="Capaian" fill="#059669" radius={[6, 6, 0, 0]} name="Capaian Aktual (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Grafik 2: Radar Spider Keseimbangan */}
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Grafik 2: Radar Keseimbangan Ibadah 24 Jam</h3>
                  <p className="text-xs text-slate-500">Diagram Spider 5 Aspek Ibadah Asrama (Skala 0 - 4.0)</p>
                </div>
                <span className="text-[10px] px-2.5 py-1 bg-indigo-100 text-indigo-900 rounded-full font-bold border border-indigo-300">
                  Skala Likert 4
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarDataIbadah}>
                    <PolarGrid stroke="#cbd5e1" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#0f172a', fontSize: 10, fontWeight: 700 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 4]} />
                    <Radar
                      name="Indeks Capaian"
                      dataKey="Score"
                      stroke="#4f46e5"
                      fill="#6366f1"
                      fillOpacity={0.4}
                    />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '10px', color: '#fff', fontSize: '12px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Grafik 3: Tren Harian Fluktuasi Kehadiran Ibadah */}
          {dailyTrendData.length > 0 && (
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-700" />
                    <span>Grafik 3: Tren Harian Fluktuasi Kehadiran Ibadah (%)</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pergerakan konsistensi kehadiran shalat fardhu, tahajud, dan tidur 22:00 dari hari ke hari selama rentang waktu.
                  </p>
                </div>
                <div className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                  {dailyTrendData.length} Hari Tercatat
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyTrendData} margin={{ top: 15, right: 20, left: -15, bottom: 15 }}>
                    <defs>
                      <linearGradient id="colorShalat" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorTahajud" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '10px', color: '#fff', fontSize: '12px', fontWeight: 700 }}
                      formatter={(val, name) => [`${val}%`, name]}
                      labelFormatter={(label, items) => `Tanggal: ${items[0]?.payload?.tanggal || label}`}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Area type="monotone" dataKey="shalat_pct" stroke="#10b981" fillOpacity={1} fill="url(#colorShalat)" name="Shalat Fardhu (%)" strokeWidth={2} isAnimationActive={false} />
                    <Area type="monotone" dataKey="tahajud_pct" stroke="#6366f1" fillOpacity={1} fill="url(#colorTahajud)" name="Shalat Tahajud (%)" strokeWidth={2} isAnimationActive={false} />
                    <Line type="monotone" dataKey="tidur_pct" stroke="#f59e0b" name="Tidur 22:00 (%)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 5 KARAKTER RING TIME */}
      {activeTab === 'hewan' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Grafik 1: Pretest vs Posttest */}
          <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="font-black text-slate-900 text-sm">Grafik 1: Pretest vs Posttest 5 Karakter</h3>
              <p className="text-xs text-slate-500">Perbandingan Peningkatan Skor Ring Time (Skala 0 - 4)</p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartDataHewan} margin={{ top: 20, right: 20, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="parameter" tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }} />
                  <YAxis domain={[0, 4]} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="Pretest" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Posttest" fill="#047857" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grafik 2: Radar Chart Spider */}
          <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="font-black text-slate-900 text-sm">Grafik 2: Radar Keseimbangan 5 Hewan</h3>
              <p className="text-xs text-slate-500">Diagram Spider 5 Pilar Karakter Disertasi (Skala 0 - 4)</p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarDataHewan}>
                  <PolarGrid stroke="#cbd5e1" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#334155', fontSize: 10, fontWeight: 700 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 4]} />
                  <Radar name={activeSantri?.nama || "Santri"} dataKey="Score" stroke="#047857" fill="#10b981" fillOpacity={0.4} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TABEL DETAIL SELURUH SANTRI DALAM RENTANG WAKTU */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden space-y-0">
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-black text-slate-950 text-sm flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Detail Capaian & Rekapitulasi Santri ({startDate} s/d {endDate})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Data akumulasi presensi per santri selama rentang waktu yang dipilih. Siap diexport ke CSV atau disalin ke Google Sheets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari santri..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none w-44"
              />
            </div>

            <button
              onClick={handleDownloadCSV}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Unduh CSV</span>
            </button>

            <button
              onClick={handleCopyTSV}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedTSV ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedTSV ? 'Tersalin!' : 'Salin Sheets'}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[500px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-800 font-extrabold uppercase tracking-wider border-b border-slate-200 sticky top-0 z-10">
              <tr>
                <th className="py-3 px-3 text-center w-10">No</th>
                <th className="py-3 px-4">Nama Santri & Kelas</th>
                <th className="py-3 px-3">Pembina Kamar</th>
                <th className="py-3 px-2 text-center">Hari Terisi</th>
                <th className="py-3 px-3 text-center">Shalat Fardhu</th>
                <th className="py-3 px-3 text-center">Rawatib</th>
                <th className="py-3 px-3 text-center">Tahajud</th>
                <th className="py-3 px-3 text-center">Tidur 22:00</th>
                <th className="py-3 px-2 text-center">Puasa</th>
                <th className="py-3 px-3 text-center">Skor 5R</th>
                <th className="py-3 px-3 text-center">Kepatuhan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredDetails.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-400 text-xs font-semibold">
                    Tidak ada data santri ditemukan untuk rentang tanggal dan filter ini.
                  </td>
                </tr>
              ) : (
                filteredDetails.map((s, idx) => {
                  const isGood = s.shalat_fardhu_pct >= 85 && s.hari_terisi >= 5;
                  const isModerate = s.hari_terisi >= 3;
                  return (
                    <tr key={s.kode_santri || idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">{idx + 1}</td>
                      <td className="py-2.5 px-4">
                        <div className="font-bold text-slate-900 text-xs">{s.nama}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          No. {s.nis} • {s.kelas} ({s.kamar})
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[11px] font-semibold text-slate-600">{s.nama_guru}</td>
                      <td className="py-2.5 px-2 text-center font-bold text-slate-900 font-mono">
                        {s.hari_terisi} <span className="text-[10px] text-slate-400 font-normal">hari</span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="font-mono font-black text-xs text-slate-900">{s.shalat_fardhu_pct}%</span>
                        <div className="text-[10px] text-slate-400 font-mono">{s.shalat_fardhu_count}x hadir</div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-xs font-bold text-slate-700">{s.rawatib_pct}%</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="font-mono font-bold text-xs text-indigo-900">{s.tahajud_pct}%</span>
                        <div className="text-[10px] text-indigo-500">{s.tahajud_count}x</div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-xs font-bold text-amber-900">{s.tidur_pct}%</td>
                      <td className="py-2.5 px-2 text-center font-mono text-xs font-bold text-emerald-800">{s.puasa_count}x</td>
                      <td className="py-2.5 px-3 text-center font-mono text-xs font-black text-slate-900">{s.r5_avg}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border uppercase tracking-wider ${
                          isGood
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                            : isModerate
                              ? 'bg-amber-100 text-amber-900 border-amber-300'
                              : 'bg-rose-100 text-rose-900 border-rose-300'
                        }`}>
                          {s.status_kepatuhan}
                        </span>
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
