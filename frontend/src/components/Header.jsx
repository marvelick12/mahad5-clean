import React, { useState, useEffect } from 'react';
import {
  Tv,
  Plus,
  Calendar,
  Clock,
  Database,
  Building2,
  Crown,
  Menu
} from 'lucide-react';

export default function Header({
  activeView,
  setActiveView,
  santriCount,
  onLoadSampleData,
  onClearData,
  currentUser,
  selectedTanggal,
  onTanggalChange,
  onOpenAddSantri,
  onToggleMobileSidebar
}) {
  const [time, setTime] = useState(new Date());
  const isSuperAdmin = currentUser?.peran === 'super' || currentUser?.is_supervisor || currentUser?.user === 'admin-imc' || currentUser?.peran === 'supervisor';

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getTitle = () => {
    switch (activeView) {
      case 'dashboard': return 'Dashboard Utama';
      case 'admin-owner': return 'Panel Kontrol Owner & Super Admin';
      case 'manajemen-modul': return 'Manajemen Modul & Parameter APD';
      case 'data-santri': return 'Data Santri Pesantren';
      case 'input-penilaian': return 'Input Penilaian Santri';
      case 'pbq': return 'Project Based Qur\'an (PBQ)';
      case 'grafik-analisis': return 'Grafik & Analisis';
      case 'tracking-hafalan': return 'Tahfiz & Tracking Hafalan Santri';
      case 'presensi-ibadah': return 'Presensi Ibadah & Habituasi Kamar';
      case 'capaian-quran': return '3 Pilar: Tahsin, Tahfiz & Takhasus';
      case 'prestasi-kasus': return 'Prestasi & Pelanggaran';
      case 'audit-trail': return 'Catatan Audit Sistem';
      case 'ekspor-data': return 'Ekspor Laporan (CSV)';
      case 'rapor-cetak': return 'Rapor Cetak Santri (A4)';
      case 'laporan-lengkap': return 'Laporan Lengkap & Analisa Mahad';
      case 'display-tv': return 'Display Layar TV Lobi';
      default: return 'SmartMahad Insan Mandiri';
    }
  };

  const formattedDate = time.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const formattedTime = time.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <header className="h-16 bg-white border-b-2 border-slate-300 sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between shadow-xs">
      {/* Title & Mobile Hamburger */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Mobile Hamburger Button */}
        <button
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 -ml-2 rounded-xl text-slate-800 hover:bg-slate-100 transition-colors"
          title="Buka Menu Navigasi"
        >
          <Menu className="w-5 h-5 text-slate-900" />
        </button>

        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-950 tracking-tight">
            {getTitle()}
          </h2>
          <p className="text-[11px] text-slate-600 font-semibold hidden lg:block">
            Sistem Informasi & Manajemen Pesantren Insan Mandiri
          </p>
        </div>

        {/* Tenant Indicator Badge */}
        {isSuperAdmin ? (
          <button
            onClick={() => setActiveView('admin-owner')}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-amber-300 text-xs font-black border border-amber-500/40 hover:bg-slate-800 transition-colors shadow-xs"
            title="Klik untuk membuka Panel Multi-Sekolah & Owner"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            <span>{currentUser?.tenant?.nama || 'Insan Mandiri'}</span>
          </button>
        ) : (
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold border border-slate-300 shadow-xs">
            <Building2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>{currentUser?.tenant?.nama || 'Insan Mandiri'}</span>
          </span>
        )}

        {/* Terakhir Isi Status for Ustadz */}
        {!currentUser?.is_supervisor && currentUser?.terakhir_isi_saya?.terakhir_isi && (
          <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 text-xs font-bold border border-emerald-200 shadow-xs" title="Tanggal terakhir Anda menyimpan presensi">
            <Clock className="w-3.5 h-3.5 text-emerald-700" />
            <span>Terakhir Isi: <strong className="font-mono text-emerald-950">{currentUser.terakhir_isi_saya.terakhir_isi}</strong> ({currentUser.terakhir_isi_saya.total_hari_terisi} hari)</span>
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2.5">
        {/* Real-time Clock Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-300 text-xs text-slate-800 font-semibold">
          <Calendar className="w-3.5 h-3.5 text-slate-600" />
          <span>{formattedDate}</span>
          <span className="text-slate-400">|</span>
          <Clock className="w-3.5 h-3.5 text-emerald-700" />
          <span className="font-mono font-bold text-slate-950">{formattedTime}</span>
        </div>

        {/* Owner View Shortcut (Only for Super Admin) */}
        {isSuperAdmin && (
          <button
            onClick={() => setActiveView('admin-owner')}
            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-black border border-amber-400/60 transition-colors flex items-center gap-1.5 shadow-xs"
            title="Buka Panel Owner & Super Admin"
          >
            <Crown className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Owner Panel</span>
          </button>
        )}

        {/* Demo Toggle Buttons (Only for Admin / Supervisor) */}
        {currentUser?.is_supervisor && (
          <>
            {santriCount === 0 ? (
              <button
                onClick={onLoadSampleData}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold border border-slate-300 transition-colors flex items-center gap-1.5 shadow-xs"
                title="Muat 10 data santri contoh"
              >
                <Database className="w-3.5 h-3.5 text-emerald-700" />
                <span className="hidden sm:inline">Isi Data Sampel</span>
              </button>
            ) : (
              <button
                onClick={onClearData}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-red-100 text-slate-800 hover:text-red-700 text-xs font-bold border border-slate-300 transition-colors"
                title="Kosongkan Data"
              >
                Reset Kosong
              </button>
            )}
          </>
        )}

        {/* Date Picker Master Tepat di Samping Layar TV */}
        <div
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-400 text-slate-900 shadow-xs"
          title="Pilih Tanggal Presensi & Sistem (Otomatis Reset Mulai dari 0)"
        >
          <Calendar className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span className="text-[11px] font-black text-amber-900 hidden md:inline">Tanggal:</span>
          <input
            type="date"
            value={selectedTanggal || new Date().toISOString().split('T')[0]}
            onChange={(e) => onTanggalChange && onTanggalChange(e.target.value)}
            className="bg-transparent font-mono text-xs font-black text-slate-950 focus:outline-none cursor-pointer"
          />
        </div>

        {/* TV Signage Mode */}
        <button
          onClick={() => setActiveView('display-tv')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold border border-slate-800 transition-colors shadow-xs"
        >
          <Tv className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Layar TV</span>
        </button>

        {/* + Tambah Santri (Langsung Buka Modal Pop-up) */}
        <button
          onClick={() => {
            if (onOpenAddSantri) {
              onOpenAddSantri();
            } else {
              setActiveView('data-santri');
            }
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          title="Buka form pop-up pendaftaran santri baru"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">+ Tambah Santri</span>
        </button>
      </div>
    </header>
  );
}
