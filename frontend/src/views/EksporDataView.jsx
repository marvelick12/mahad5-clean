import React, { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileCheck,
  Sparkles,
  CheckCircle2,
  Copy,
  Table,
  Check,
  Calendar,
  Clock,
  Layers,
  Moon,
  RefreshCw
} from 'lucide-react';

export default function EksporDataView({ santriList = [] }) {
  const [copiedTSV, setCopiedTSV] = useState(false);
  const [isExportingPresensi, setIsExportingPresensi] = useState(false);

  // Date Range State for Exports (Default: 14 hari terakhir)
  const todayStr = new Date().toISOString().split('T')[0];
  const d14Ago = new Date(Date.now() - 14 * 86400000).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(d14Ago);
  const [endDate, setEndDate] = useState(todayStr);
  const [activePreset, setActivePreset] = useState('14d');
  const [filterKelas, setFilterKelas] = useState('Semua');

  const handleSetPreset = (preset) => {
    setActivePreset(preset);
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

  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 1. Export N-Gain CSV
  const handleExportNGain = () => {
    let csv = 'No_Absen,Nama_Santri,Kelas,Kamar,Pembina_Kamar,Klaster,Pretest_Avg,Posttest_Avg,NGain_Score\n';
    const target = filterKelas === 'Semua' ? santriList : santriList.filter(s => s.kelas === filterKelas);
    target.forEach((s, idx) => {
      const preAvg = (Object.values(s.scoresPre || { LRT1: 2, LRT2: 2, LRT3: 2, LRT4: 2, LRT5: 2 }).reduce((a, b) => a + b, 0) / 5).toFixed(2);
      const postAvg = (Object.values(s.scoresPost || { LRT1: 3.2, LRT2: 3.2, LRT3: 3.2, LRT4: 3.2, LRT5: 3.2 }).reduce((a, b) => a + b, 0) / 5).toFixed(2);
      const absen = s.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0');
      csv += `"${absen}","${s.nama}","${s.kelas}","${s.kamar?.replace('Asrama', 'Kamar')}","${s.nama_guru || '-'}","${s.klaster}",${preAvg},${postAvg},${s.nGain || 0.40}\n`;
    });
    downloadCSV(csv, `N-Gain_Report_SmartMahad_${new Date().toISOString().split('T')[0]}.csv`);
    window.showToast?.("✅ Laporan N-Gain CSV berhasil diunduh!", "success");
  };

  // 2. Export Semua Skor Karakter CSV
  const handleExportSemuaSkor = () => {
    let csv = 'No_Absen,Nama_Santri,Kelas,Kamar,Pembina_Kamar,Singa_LRT1,Elang_LRT2,Sapi_LRT3,Ayam_LRT4,Bunglon_LRT5,NGain,Tahsin,MutqinJuz\n';
    const target = filterKelas === 'Semua' ? santriList : santriList.filter(s => s.kelas === filterKelas);
    target.forEach((s, idx) => {
      const absen = s.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0');
      csv += `"${absen}","${s.nama}","${s.kelas}","${s.kamar?.replace('Asrama', 'Kamar')}","${s.nama_guru || '-'}",${s.scores?.LRT1 || 3.0},${s.scores?.LRT2 || 3.0},${s.scores?.LRT3 || 3.0},${s.scores?.LRT4 || 3.0},${s.scores?.LRT5 || 3.0},${s.nGain || 0.40},"${s.tahsin || 'Mumtaz'}","${s.mutqinJuz || 'Juz 30'}"\n`;
    });
    downloadCSV(csv, `Semua_Skor_Karakter_InsanMandiri_${new Date().toISOString().split('T')[0]}.csv`);
    window.showToast?.("✅ Berkas CSV seluruh skor karakter berhasil diunduh!", "success");
  };

  // 3. Export Habituasi Ibadah Berdasarkan Rentang Waktu
  const handleExportHabituasiRange = async () => {
    try {
      setIsExportingPresensi(true);
      const params = new URLSearchParams({
        start: startDate,
        end: endDate,
        kelas: filterKelas
      });
      const res = await fetch(`/api/laporan/grafik?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        const details = json.details || [];
        let csv = 'No,No_Absen,Nama_Santri,Kelas,Kamar,Pembina,Hari_Terisi,Fardhu_Hadir,Fardhu_Pct,Rawatib_Hadir,Rawatib_Pct,Tahajud_Hadir,Tahajud_Pct,Tidur_Malam_Pct,Puasa_Sunnah_Total,Skor_5R_RataRata,Status_Kepatuhan\n';
        details.forEach((s, idx) => {
          csv += `${idx + 1},"${s.nis}","${s.nama}","${s.kelas}","${s.kamar}","${s.nama_guru}",${s.hari_terisi},${s.shalat_fardhu_count},${s.shalat_fardhu_pct}%,${s.rawatib_count},${s.rawatib_pct}%,${s.tahajud_count},${s.tahajud_pct}%,${s.tidur_pct}%,${s.puasa_count},${s.r5_avg},"${s.status_kepatuhan}"\n`;
        });
        downloadCSV(csv, `Rekap_Habituasi_Ibadah_SmartMahad_${startDate}_sd_${endDate}.csv`);
        window.showToast?.(`✅ Laporan presensi & habituasi (${startDate} s/d ${endDate}) berhasil diunduh!`, "success");
      }
    } catch (e) {
      console.error(e);
      window.showToast?.("Gagal mengunduh data habituasi rentang waktu", "error");
    } finally {
      setIsExportingPresensi(false);
    }
  };

  // 4. Salin TSV Google Sheets
  const handleCopyTSVForGoogleSheets = () => {
    let tsv = 'NO_ABSEN\tNAMA SANTRI\tKELAS\tKAMAR\tPEMBINA KAMAR\tKLASTER\tN-GAIN\tTAHFIZ MUTQIN\tSTATUS\n';
    const target = filterKelas === 'Semua' ? santriList : santriList.filter(s => s.kelas === filterKelas);
    target.forEach((s, idx) => {
      const absen = s.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0');
      tsv += `${absen}\t${s.nama}\t${s.kelas}\t${s.kamar?.replace('Asrama', 'Kamar')}\t${s.nama_guru || '-'}\t${s.klaster}\t${s.nGain || 0.40}\t${s.mutqinJuz || '-'}\t${s.statusText || 'Aktif'}\n`;
    });

    navigator.clipboard.writeText(tsv).then(() => {
      setCopiedTSV(true);
      window.showToast?.("✅ Blok data berhasil disalin! Silakan paste (Ctrl+V di A1) pada Google Spreadsheet.", "success");
      setTimeout(() => setCopiedTSV(false), 4000);
    });
  };

  const displayedList = filterKelas === 'Semua' ? santriList : santriList.filter(s => s.kelas === filterKelas);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <Download className="w-6 h-6 text-emerald-700" />
            <h2 className="text-lg text-slate-950">Ekspor Data & Sinkronisasi Google Sheets</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600 mt-1">
            Unduh seluruh berkas rekaman ibadah, skor karakter, dan N-Gain dalam format CSV/Excel dengan filter rentang waktu.
          </p>
        </div>

        {/* 1-Click Copy to Sheets Button */}
        <button
          onClick={handleCopyTSVForGoogleSheets}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-2 shrink-0 border border-amber-600 cursor-pointer"
        >
          {copiedTSV ? (
            <>
              <Check className="w-4 h-4 text-slate-950" />
              <span>✓ Tersalin! Tinggal Ctrl+V di Sheets</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-slate-950" />
              <span>📋 Salin Blok Data (Ctrl+V ke Sheets)</span>
            </>
          )}
        </button>
      </div>

      {/* RENTANG WAKTU CONTROLLER */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white border-2 border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 text-emerald-400" />
              RENTANG WAKTU EKSPOR DATA
            </span>
            <span className="text-xs font-mono text-slate-400">
              {startDate} s/d {endDate}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={() => handleSetPreset('7d')}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activePreset === '7d' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              7 Hari Terakhir
            </button>
            <button
              onClick={() => handleSetPreset('14d')}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activePreset === '14d' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              14 Hari Terakhir
            </button>
            <button
              onClick={() => handleSetPreset('30d')}
              className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                activePreset === '30d' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              30 Hari / Bulan Ini
            </button>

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
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-bold whitespace-nowrap">Filter Kelas:</span>
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-700 text-white rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="Semua">Semua Kelas ({santriList.length})</option>
            <option value="Kelas 7">Kelas 7 SMP</option>
            <option value="Kelas 8">Kelas 8 SMP</option>
            <option value="Kelas 9">Kelas 9 SMP</option>
            <option value="Kelas 10">Kelas 10 SMA</option>
            <option value="Kelas 11">Kelas 11 SMA</option>
            <option value="Kelas 12">Kelas 12 SMA</option>
          </select>
        </div>
      </div>

      {/* Guide Banner: Cara Pindah ke Google Sheets */}
      <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">💡 Cara Paling Cepat Masukin Data Baru ke Google Sheets:</span>
          <p className="text-xs text-slate-800 font-semibold leading-relaxed">
            1. Klik tombol emas <strong>"Salin Blok Data"</strong> di kanan atas.<br/>
            2. Buka file Google Spreadsheet Anda di browser.<br/>
            3. Klik di sel <strong>A1</strong> lalu tekan <strong>Ctrl + V</strong> (Paste). Semua data langsung rapi masuk ke kolomnya masing-masing!
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2 shrink-0">
          <a
            href="https://smartmahad.com/SmartMahad_Semua_Template_Excel_Musyrif.zip"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black shrink-0 flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Paket Template Excel Musyrif (.zip)</span>
          </a>
        </div>
      </div>

      {/* 3 Utama Buttons Hub */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Tombol 1: Ekspor Habituasi Ibadah Rentang Waktu (BARU!) */}
        <div className="bg-white p-5 rounded-2xl border-2 border-emerald-400 shadow-sm space-y-4 hover:shadow-md transition-shadow relative bg-emerald-50/20">
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[9px] uppercase border border-emerald-300">
            Rentang Waktu
          </span>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Rekap Habituasi Ibadah</h3>
              <p className="text-[11px] text-slate-500 font-semibold">Akumulasi presensi ({startDate} s/d {endDate}).</p>
            </div>
          </div>

          <div className="p-2.5 bg-white rounded-xl text-[11px] text-slate-700 space-y-0.5 font-mono border border-slate-200">
            <p className="font-bold text-slate-900">Kolom Data:</p>
            <p>No, Absen, Nama, Kelas, Kamar, Fardhu (%), Rawatib, Tahajud, Tidur 22:00, Puasa, 5R, Kepatuhan</p>
          </div>

          <button
            onClick={handleExportHabituasiRange}
            disabled={isExportingPresensi}
            className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isExportingPresensi ? 'Memproses...' : 'Unduh Habituasi CSV'}</span>
          </button>
        </div>

        {/* Tombol 2: Ekspor N-Gain CSV */}
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <FileSpreadsheet className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Laporan N-Gain CSV</h3>
              <p className="text-[11px] text-slate-500 font-semibold">Efektivitas karakter pretest vs posttest.</p>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl text-[11px] text-slate-700 space-y-0.5 font-mono border border-slate-200">
            <p className="font-bold text-slate-900">Kolom Data:</p>
            <p>No. Absen, Nama Santri, Kelas, Kamar, Pembina, Klaster, Pretest, Posttest, Skor N-Gain</p>
          </div>

          <button
            onClick={handleExportNGain}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh N-Gain (.csv)</span>
          </button>
        </div>

        {/* Tombol 3: Ekspor Semua Skor Karakter */}
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Semua Skor Karakter</h3>
              <p className="text-[11px] text-slate-500 font-semibold">Lengkap 5 pilar Ring Time & hafalan.</p>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-xl text-[11px] text-slate-700 space-y-0.5 font-mono border border-slate-200">
            <p className="font-bold text-slate-900">Kolom Data:</p>
            <p>No. Absen, Nama, Singa, Elang, Sapi, Ayam, Bunglon, N-Gain, Tahsin, Mutqin Juz</p>
          </div>

          <button
            onClick={handleExportSemuaSkor}
            className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Skor Karakter (.csv)</span>
          </button>
        </div>
      </div>

      {/* Preview Table */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
            Preview Ringkas Data Santri ({displayedList.length} Santri Terpilih)
          </h3>
          <span className="text-[11px] text-slate-500 font-semibold">Data diambil real-time dari database</span>
        </div>

        <div className="overflow-x-auto max-h-[400px]">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="bg-slate-100 text-slate-900 font-black uppercase border-b border-slate-300 sticky top-0 z-10">
              <tr>
                <th className="py-3 px-3">Absen</th>
                <th className="py-3 px-4">Nama Santri</th>
                <th className="py-3 px-3">Kelas & Kamar</th>
                <th className="py-3 px-4">Pembina Kamar</th>
                <th className="py-3 px-4 text-center">Singa</th>
                <th className="py-3 px-4 text-center">Elang</th>
                <th className="py-3 px-4 text-center">Sapi</th>
                <th className="py-3 px-4 text-center">Ayam</th>
                <th className="py-3 px-4 text-center">Bunglon</th>
                <th className="py-3 px-4 text-center">N-Gain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-semibold">
              {displayedList.map((s, idx) => (
                <tr key={s.id || idx} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-950">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-950 font-black">
                      {s.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0')}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-extrabold text-slate-950">{s.nama}</td>
                  <td className="py-2.5 px-3 text-slate-800 font-semibold">{s.kelas} ({s.kamar?.replace('Asrama', 'Kamar')})</td>
                  <td className="py-2.5 px-4 text-slate-700 text-xs">{s.nama_guru || '-'}</td>
                  <td className="py-2.5 px-4 text-center font-mono">{s.scores?.LRT1 || 3.0}</td>
                  <td className="py-2.5 px-4 text-center font-mono">{s.scores?.LRT2 || 3.0}</td>
                  <td className="py-2.5 px-4 text-center font-mono">{s.scores?.LRT3 || 3.0}</td>
                  <td className="py-2.5 px-4 text-center font-mono">{s.scores?.LRT4 || 3.0}</td>
                  <td className="py-2.5 px-4 text-center font-mono">{s.scores?.LRT5 || 3.0}</td>
                  <td className="py-2.5 px-4 text-center font-bold text-emerald-800 font-mono">{s.nGain || 0.40}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
