import React, { useState } from 'react';
import {
  Users,
  Boxes,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Activity,
  Database,
  UserPlus,
  BookOpen,
  AlertTriangle,
  Clock,
  Calendar,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function DashboardView({ santriList, parameters, setActiveView, onLoadSampleData, currentUser }) {
  const [filterKelas, setFilterKelas] = useState('Semua');
  const [filterKamar, setFilterKamar] = useState('Semua');
  const [filterHalaqah, setFilterHalaqah] = useState('Semua');

  const displayedSantri = santriList.filter(s => {
    const matchKelas = filterKelas === 'Semua' || s.kelas === filterKelas;
    const matchGuru = filterHalaqah === 'Semua' || s.guru_id === filterHalaqah || s.nama_guru === filterHalaqah;
    const matchKamar = filterKamar === 'Semua' || s.kamar === filterKamar;
    return matchKelas && matchGuru && matchKamar;
  });

  const totalSantri = displayedSantri.length;
  const modulAktif = 2;
  const avgNGain = totalSantri > 0 ? (displayedSantri.reduce((acc, s) => acc + (s.nGain || 0.40), 0) / totalSantri).toFixed(3) : "0.000";

  const klasterMerah = displayedSantri.filter(s => s.klaster === 'Merah').length;
  const klasterKuning = displayedSantri.filter(s => s.klaster === 'Kuning').length;
  const klasterHijau = displayedSantri.filter(s => s.klaster === 'Hijau').length;

  const radarData = parameters.map(p => ({
    subject: `${p.hewan} (${p.kode})`,
    A: totalSantri > 0 ? Number((displayedSantri.reduce((acc, s) => acc + (s.scoresPost?.[p.kode] ?? 3.2), 0) / totalSantri).toFixed(1)) : 0,
    fullMark: 4
  }));

  const barData = displayedSantri.map(s => ({
    nama: s.nama.split(' ')[0],
    nGain: s.nGain || 0.40
  }));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Running Text Hadits Hari Ini Banner */}
      <div className="bg-slate-950 text-white rounded-2xl p-3 border-2 border-slate-800 shadow-md overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-xl bg-emerald-700 text-white text-xs font-black whitespace-nowrap shadow-sm flex items-center gap-1.5 border border-emerald-500 shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
            <span>HADITS HARI INI</span>
          </div>
          <div className="overflow-hidden relative w-full py-0.5">
            <div className="animate-running-text text-sm font-bold text-emerald-300 font-serif tracking-wide">
              <span>"خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ" — Sebaik-baik kalian adalah orang yang mempelajari Al-Qur'an dan mengajarkannya (HR. Bukhari) &nbsp;&nbsp;•&nbsp;&nbsp; Pesantren Insan Mandiri Cibubur — Mahad Modern Islamic Boarding School.&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
              <span>"خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ" — Sebaik-baik kalian adalah orang yang mempelajari Al-Qur'an dan mengajarkannya (HR. Bukhari) &nbsp;&nbsp;•&nbsp;&nbsp; Pesantren Insan Mandiri Cibubur — Mahad Modern Islamic Boarding School.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Teacher or Supervisor Scoped Banner */}
      {!currentUser?.is_supervisor ? (
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-xl shadow-sm">
                🕌
              </div>
              <div>
                <h4 className="text-base font-black text-slate-950">
                  Dashboard Dewan Asrama: {currentUser?.nama}
                </h4>
                <p className="text-xs text-slate-600 font-semibold">
                  Menampilkan khusus data dan analisis capaian {totalSantri} santri kelompok binaan Anda.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-700 font-bold whitespace-nowrap">Kelas:</span>
                <select
                  value={filterKelas}
                  onChange={(e) => setFilterKelas(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-700 font-bold whitespace-nowrap">Kamar:</span>
                <select
                  value={filterKamar}
                  onChange={(e) => setFilterKamar(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Semua">Semua Kamar (1-10)</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                    <option key={n} value={`Kamar ${n}`}>
                      Kamar {n} ({santriList.filter(s => s.kamar === `Kamar ${n}` || s.kamar === `Asrama ${n}`).length} Santri)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Kotak Pengingat Status Terakhir Isi Presensi (Per Ustadz) */}
          <div className="pt-3 border-t border-emerald-200/90 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs bg-white/70 p-3 rounded-xl border border-emerald-200">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-emerald-950 flex items-center gap-1.5 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-300">
                <Clock className="w-4 h-4 text-emerald-700" />
                <span>Terakhir Mengisi Presensi:</span>
                <strong className="text-emerald-950 font-black font-mono text-xs">
                  {currentUser?.terakhir_isi_saya?.terakhir_isi || 'Belum Ada Data'}
                </strong>
              </span>

              <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 font-bold border border-slate-200">
                Total <strong>{currentUser?.terakhir_isi_saya?.total_hari_terisi || 0} Hari</strong> Terisi Bulan Ini
              </span>

              {currentUser?.terakhir_isi_saya?.hari_ini_terisi ? (
                <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-black border border-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  <span>✓ Hari Ini Sudah Diisi</span>
                </span>
              ) : (
                <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-bold border border-amber-300 flex items-center gap-1">
                  <span>⏳ Hari Ini Belum Diisi</span>
                </span>
              )}

              {/* Tanggal terisi shortcut chips */}
              {currentUser?.terakhir_isi_saya?.tanggal_terisi?.length > 0 && (
                <div className="hidden lg:flex items-center gap-1 text-[11px] text-slate-600 ml-1">
                  <span className="font-bold">Tanggal terisi:</span>
                  {currentUser.terakhir_isi_saya.tanggal_terisi.slice(0, 5).map(t => (
                    <span key={t} className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold">
                      {t.slice(8)} Okt
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveView('presensi-ibadah')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs transition-colors self-start md:self-auto flex items-center gap-1 shadow-xs cursor-pointer shrink-0"
            >
              <span>Buka Presensi Hari Ini →</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-900 border-2 border-slate-700 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-lg shadow-sm">
                👑
              </div>
              <div>
                <h4 className="text-sm font-black text-white">
                  Mode Supervisor / Kepala Asrama (Admin IMC)
                </h4>
                <p className="text-xs text-slate-300 font-medium">
                  Memantau seluruh kelompok asrama. Gunakan filter di samping untuk melihat per halaqah, per kelas, atau per asrama.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveView('admin-owner')}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                title="Buka Monitoring 8 Musyrif & Draf Laporan"
              >
                <span>📊 Monitoring Musyrif & Draf</span>
              </button>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-300 font-bold whitespace-nowrap">Kelas:</span>
                <select
                  value={filterKelas}
                  onChange={(e) => setFilterKelas(e.target.value)}
                  className="px-3 py-1.5 bg-slate-800 border border-slate-600 rounded-xl text-xs font-bold text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-300 font-bold whitespace-nowrap">Kamar:</span>
                <select
                  value={filterKamar}
                  onChange={(e) => setFilterKamar(e.target.value)}
                  className="px-3 py-1.5 bg-slate-800 border border-slate-600 rounded-xl text-xs font-bold text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Semua">Semua Kamar (1-10)</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                    <option key={n} value={`Kamar ${n}`}>
                      Kamar {n} ({santriList.filter(s => s.kamar === `Kamar ${n}` || s.kamar === `Asrama ${n}`).length} Santri)
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-300 font-bold whitespace-nowrap">Halaqah:</span>
                <select
                  value={filterHalaqah}
                  onChange={(e) => setFilterHalaqah(e.target.value)}
                  className="px-3 py-1.5 bg-slate-800 border border-slate-600 rounded-xl text-xs font-bold text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
            </div>
          </div>

          {/* Tabel Ringkas Status Terakhir Isi 8 Musyrif (Khusus Supervisor / Admin) */}
          {currentUser?.status_pengisian_musyrif?.length > 0 && (
            <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-700" />
                  <h3 className="font-black text-slate-950 text-xs sm:text-sm">
                    Status Tanggal Terakhir Mengisi Presensi 8 Musyrif Asrama
                  </h3>
                </div>
                <button
                  onClick={() => setActiveView('admin-owner')}
                  className="text-xs font-black text-emerald-800 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
                >
                  <span>Buka Panel Audit Lengkap</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {currentUser.status_pengisian_musyrif.map((u) => {
                  const hasFilledToday = u.hari_ini_terisi;
                  return (
                    <div
                      key={u.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-300 transition-colors space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <div className="font-extrabold text-slate-900 text-xs line-clamp-1">{u.nama}</div>
                          <div className="text-[10px] text-slate-500 font-semibold">{u.kelas} • {u.kamar}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                          hasFilledToday
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : 'bg-amber-100 text-amber-900 border border-amber-300'
                        }`}>
                          {hasFilledToday ? 'Hari Ini ✓' : 'Belum'}
                        </span>
                      </div>

                      <div className="pt-1 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 font-bold">Terakhir Isi:</span>
                        <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                          {u.terakhir_isi}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span>Total Terisi:</span>
                        <span className="font-bold text-emerald-800">{u.total_hari_terisi} Hari ({u.total_santri} santri)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Welcome Banner */}
      <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-md border-2 border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/60 text-emerald-300 text-xs font-bold border border-emerald-500/40">
              <span>SmartMahad</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Sistem Informasi & Manajemen Pesantren Insan Mandiri
            </h1>
            <p className="text-slate-300 text-xs leading-relaxed font-medium">
              Platform terpadu monitoring ibadah harian santri, evaluasi habituasi 5 pilar karakter (Singa, Elang, Sapi, Ayam, Bunglon), serta analisis N-Gain.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveView('data-santri')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition-colors shadow-md flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Tambah Santri Baru</span>
            </button>
          </div>
        </div>
      </div>

      {/* Header Metrik Utama (6 Cards High Contrast) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Santri */}
        <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Total Santri</span>
            <div className="p-2 rounded-xl bg-blue-100 text-blue-900 border border-blue-300">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-950">{totalSantri}</div>
            <p className="text-xs font-bold text-slate-600 mt-0.5">Santri Terdaftar</p>
          </div>
        </div>

        {/* Modul Aktif */}
        <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Modul Aktif</span>
            <div className="p-2 rounded-xl bg-indigo-100 text-indigo-900 border border-indigo-300">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-950">{modulAktif}</div>
            <p className="text-xs font-bold text-slate-600 mt-0.5">Ring Time & Shalat</p>
          </div>
        </div>

        {/* Rata-rata N-Gain */}
        <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Rata-rata N-Gain</span>
            <div className="p-2 rounded-xl bg-teal-100 text-teal-900 border border-teal-300">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-950">{avgNGain}</div>
            <p className="text-xs font-bold text-teal-800 mt-0.5">Indeks Peningkatan</p>
          </div>
        </div>

        {/* Klaster Merah */}
        <div className="bg-white p-4 rounded-2xl border-2 border-rose-300 shadow-sm bg-rose-50/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-rose-900 uppercase tracking-wider">Klaster Merah</span>
            <div className="p-2 rounded-xl bg-rose-200 text-rose-900 border border-rose-300">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-rose-950">{klasterMerah}</div>
            <p className="text-xs font-bold text-rose-900 mt-0.5">Butuh Intervensi</p>
          </div>
        </div>

        {/* Klaster Kuning */}
        <div className="bg-white p-4 rounded-2xl border-2 border-amber-300 shadow-sm bg-amber-50/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-900 uppercase tracking-wider">Klaster Kuning</span>
            <div className="p-2 rounded-xl bg-amber-200 text-amber-900 border border-amber-300">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-amber-950">{klasterKuning}</div>
            <p className="text-xs font-bold text-amber-900 mt-0.5">Pasif / Cukup</p>
          </div>
        </div>

        {/* Klaster Hijau */}
        <div className="bg-white p-4 rounded-2xl border-2 border-emerald-300 shadow-sm bg-emerald-50/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-emerald-900 uppercase tracking-wider">Klaster Hijau</span>
            <div className="p-2 rounded-xl bg-emerald-200 text-emerald-900 border border-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-emerald-950">{klasterHijau}</div>
            <p className="text-xs font-bold text-emerald-900 mt-0.5">Mandiri / Siap</p>
          </div>
        </div>
      </div>

      {/* Box Empty State or Normal Status Banner */}
      {totalSantri === 0 ? (
        <div className="p-5 rounded-2xl bg-amber-100/90 border-2 border-amber-400 text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center font-black text-lg shadow-sm">
              !
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-amber-950">Belum Ada Data Santri Terdaftar</h3>
              <p className="text-xs font-semibold text-amber-900">
                Sistem siap digunakan. Tambahkan santri baru secara manual atau klik tombol muat data sampel untuk menguji fitur.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 whitespace-nowrap">
            <button
              onClick={() => setActiveView('data-santri')}
              className="px-4 py-2 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-extrabold transition-colors shadow-sm"
            >
              + Tambah Santri
            </button>
            <button
              onClick={onLoadSampleData}
              className="px-4 py-2 rounded-xl bg-amber-700 text-white hover:bg-amber-800 text-xs font-extrabold transition-colors shadow-sm"
            >
              Muat Data Sampel
            </button>
          </div>
        </div>
      ) : klasterMerah > 0 ? (
        <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-rose-950">Status Peringatan Visual Intervensi Santri</h3>
              <p className="text-xs font-semibold text-rose-900">
                Perhatian: Terdapat <strong>{klasterMerah} santri di klaster merah</strong> yang memerlukan pendampingan & pembinaan intensif musyrif asrama. Total {totalSantri} santri aktif dalam sistem.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveView('data-santri')}
            className="px-3.5 py-2 rounded-xl bg-rose-700 text-white hover:bg-rose-800 text-xs font-extrabold transition-colors hidden sm:block shadow-sm"
          >
            Tinjau Santri ({klasterMerah})
          </button>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-100/90 border-2 border-emerald-400 text-emerald-950 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-emerald-950">Status Peringatan Visual Intervensi Santri</h3>
              <p className="text-xs font-semibold text-emerald-900">
                Alhamdulillah, tidak ada santri di klaster merah saat ini. Total {totalSantri} santri aktif dalam kondisi aman & mandiri.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveView('data-santri')}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-extrabold transition-colors hidden sm:block shadow-sm"
          >
            Kelola Santri
          </button>
        </div>
      )}

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Profile Karakter */}
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-950 text-sm">Profil 5 Pilar Karakter</h3>
              <p className="text-xs font-semibold text-slate-600">Skor Indikator Karakter Santri (Skala 0 - 4)</p>
            </div>
            <span className="text-xs px-3 py-1 bg-slate-200 rounded-full font-bold text-slate-800 border border-slate-300">Model Ring Time</span>
          </div>

          {totalSantri === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs space-y-2 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50">
              <Boxes className="w-8 h-8 text-slate-400" />
              <p className="font-bold text-slate-700">Grafik radar akan tampil setelah data skor santri diisi.</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                  <PolarGrid stroke="#cbd5e1" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#0f172a', fontSize: 11, fontWeight: 700 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 4]} />
                  <Radar name="Rata-rata Skor" dataKey="A" stroke="#047857" fill="#10b981" fillOpacity={0.45} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* N-Gain Per Santri Chart */}
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-950 text-sm">Distribusi N-Gain Santri</h3>
              <p className="text-xs font-semibold text-slate-600">Indeks Peningkatan Pembelajaran</p>
            </div>
            <button
              onClick={() => setActiveView('grafik-analisis')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              Detail Grafik &rarr;
            </button>
          </div>

          {totalSantri === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs space-y-2 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50">
              <TrendingUp className="w-8 h-8 text-slate-400" />
              <p className="font-bold text-slate-700">Grafik N-Gain akan tampil setelah data santri diisi.</p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" />
                  <XAxis dataKey="nama" tick={{ fill: '#0f172a', fontSize: 11, fontWeight: 700 }} />
                  <YAxis domain={[0, 1]} tick={{ fill: '#0f172a', fontSize: 11, fontWeight: 700 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Bar dataKey="nGain" fill="#0d9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Table Santri Summary */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
        <div className="p-4 border-b-2 border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h3 className="font-black text-slate-950 text-sm">Daftar Santri Terdaftar</h3>
            <p className="text-xs font-semibold text-slate-600">Status Klaster & Capaian Santri</p>
          </div>
          <button
            onClick={() => setActiveView('data-santri')}
            className="text-xs font-extrabold text-emerald-800 bg-emerald-50 border-2 border-emerald-300 px-3.5 py-1.5 rounded-xl hover:bg-emerald-100 transition-colors"
          >
            Kelola Santri
          </button>
        </div>

        {totalSantri === 0 ? (
          <div className="p-10 text-center text-xs text-slate-600 space-y-3 bg-white">
            <Users className="w-12 h-12 text-slate-400 mx-auto" />
            <p className="font-extrabold text-slate-900 text-sm">
              {filterKamar !== 'Semua' 
                ? `Belum Ada Santri di ${filterKamar}` 
                : (filterKelas !== 'Semua' ? `Belum Ada Santri di ${filterKelas}` : 'Belum Ada Santri Dalam Sistem')}
            </p>
            <p className="text-slate-600 max-w-sm mx-auto font-medium">
              {filterKamar !== 'Semua' || filterKelas !== 'Semua'
                ? `Jumlah santri aktif untuk filter ini adalah 0.` 
                : 'Klik "+ Tambah Santri Baru" untuk mendaftarkan santri pertama anda.'}
            </p>
            <button
              onClick={() => setActiveView('data-santri')}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-extrabold text-xs shadow-md hover:bg-emerald-800 transition-colors inline-flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Tambah Santri Baru</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-900">
              <thead className="bg-slate-200 text-slate-950 font-black uppercase tracking-wider border-b-2 border-slate-300">
                <tr>
                  <th className="py-3.5 px-4">No. Absen</th>
                  <th className="py-3.5 px-4">Nama Lengkap</th>
                  <th className="py-3.5 px-4">Kamar</th>
                  <th className="py-3.5 px-4">Klaster</th>
                  <th className="py-3.5 px-4">N-Gain</th>
                  <th className="py-3.5 px-4">Mutqin</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium">
                {displayedSantri.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-100/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-950">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-950 font-black">
                        No. {s.absen || s.nis?.slice(-2)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-950">{s.nama}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-semibold">{s.kamar?.replace('Asrama', 'Kamar')}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-3 py-1 rounded-full bg-amber-200 text-amber-950 border border-amber-400 text-[11px] font-extrabold flex items-center gap-1.5 w-max">
                        <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                        {s.klaster} ({s.statusText})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-teal-800 text-sm">{s.nGain}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-semibold">{s.mutqinJuz}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setActiveView('rapor-cetak')}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-900 hover:text-emerald-900 font-bold text-xs border border-slate-300 transition-colors"
                      >
                        Buka Rapor
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
