import React from 'react';
import {
  LayoutDashboard,
  Boxes,
  Users,
  ClipboardEdit,
  BookOpenCheck,
  BarChart3,
  CheckSquare,
  CalendarCheck,
  ShieldAlert,
  History,
  Download,
  Printer,
  Tv,
  LogOut,
  BookMarked,
  Crown,
  ShieldCheck,
  FileText,
  X
} from 'lucide-react';

export default function Sidebar({
  activeView,
  setActiveView,
  onOpenLogin,
  currentUser,
  isMobileOpen,
  onCloseMobile
}) {
  const isSuperAdmin = currentUser?.peran === 'super' || currentUser?.is_supervisor || currentUser?.user === 'admin-imc' || currentUser?.peran === 'supervisor';

  const rawMenuItems = [
    { id: 'dashboard', label: 'Dashboard Utama', icon: LayoutDashboard, category: 'UTAMA' },
    ...(isSuperAdmin ? [{ id: 'admin-owner', label: 'Panel Kontrol Admin & Owner', icon: Crown, category: 'SISTEM' }] : []),
    { id: 'manajemen-modul', label: 'Manajemen Modul & APD', icon: Boxes, category: 'KONFIGURASI' },
    { id: 'data-santri', label: 'Data Santri', icon: Users, category: 'MANAJEMEN' },
    { id: 'input-penilaian', label: 'Input Penilaian Skor', icon: ClipboardEdit, category: 'PENILAIAN' },
    { id: 'pbq', label: 'Project Based Qur\'an', icon: BookOpenCheck, category: 'KURIKULUM' },
    { id: 'grafik-analisis', label: 'Grafik & Analisis', icon: BarChart3, category: 'ANALISIS' },
    { id: 'tracking-hafalan', label: 'Tahfiz & Tracking Hafalan', icon: CheckSquare, category: 'AL-QUR\'AN' },
    { id: 'presensi-ibadah', label: 'Presensi Ibadah & 5R Kamar', icon: CalendarCheck, category: 'HABITUASI' },
    { id: 'capaian-quran', label: '3 Pilar: Tahsin & Takhasus', icon: BookMarked, category: 'AL-QUR\'AN' },
    { id: 'prestasi-kasus', label: 'Prestasi & Pelanggaran', icon: ShieldAlert, category: 'KEDISIPLINAN' },
    { id: 'audit-trail', label: 'Audit Log System', icon: History, category: 'SISTEM' },
    { id: 'ekspor-data', label: 'Ekspor Data CSV', icon: Download, category: 'LAPORAN' },
    { id: 'rapor-cetak', label: 'Rapor Cetak A4', icon: Printer, category: 'LAPORAN' },
    { id: 'laporan-lengkap', label: 'Laporan Lengkap & Analisa', icon: FileText, category: 'LAPORAN' },
    { id: 'display-tv', label: 'Display TV Lobi', icon: Tv, category: 'TAMPILAN' },
  ];

  const menuItems = rawMenuItems;

  const categories = [
    'UTAMA',
    'SISTEM',
    'MANAJEMEN',
    'PENILAIAN',
    'HABITUASI',
    'AL-QUR\'AN',
    'KEDISIPLINAN',
    'KURIKULUM',
    'KONFIGURASI',
    'ANALISIS',
    'LAPORAN',
    'TAMPILAN'
  ];

  const handleItemClick = (id) => {
    setActiveView(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-40 md:hidden animate-fadeIn"
        />
      )}

      {/* Main Sidebar Aside */}
      <aside
        className={`fixed md:sticky top-0 inset-y-0 left-0 z-50 md:z-30 w-72 md:w-64 bg-[#090D16] text-white flex flex-col h-screen border-r border-slate-800 select-none shadow-2xl transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-base shadow-lg ring-2 ring-emerald-500/30">
              SM
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-white text-base tracking-tight">SmartMahad</span>
                <span className="bg-amber-500 text-amber-950 font-black px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider shadow-xs leading-none">
                  INSAN MANDIRI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold">Sistem Informasi Pesantren</p>
            </div>
          </div>

          {/* Close button for Mobile Drawer */}
          <button
            onClick={onCloseMobile}
            className="md:hidden text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            title="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {categories.map((cat) => {
            const items = menuItems.filter(i => i.category === cat);
            if (items.length === 0) return null;
            return (
              <div key={cat} className="space-y-1">
                <div className="px-3 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
                  {cat}
                </div>
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  const isOwnerItem = item.id === 'admin-owner';
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                        isActive
                          ? isOwnerItem
                            ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black shadow-md ring-1 ring-amber-300'
                            : 'bg-emerald-600 text-white shadow-md font-bold ring-1 ring-emerald-400/40'
                          : isOwnerItem
                            ? 'text-amber-300 hover:text-amber-200 hover:bg-amber-950/40 border border-amber-500/30'
                            : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 transition-colors ${
                          isActive
                            ? isOwnerItem ? 'text-slate-950' : 'text-white'
                            : isOwnerItem ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
                        }`} />
                        <span>{item.label}</span>
                      </div>
                      {isActive ? (
                        <div className={`w-2 h-2 rounded-full shadow-xs ${isOwnerItem ? 'bg-slate-950' : 'bg-white'}`} />
                      ) : isOwnerItem ? (
                        <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1 py-0.2 rounded font-black border border-amber-500/40">
                          OWNER
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
          );
        })}
      </div>

      {/* Footer Profile: Dynamic based on currentUser */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 space-y-3">
        {isSuperAdmin ? (
          <div 
            onClick={() => setActiveView('admin-owner')}
            className="flex items-center justify-between px-1 cursor-pointer hover:opacity-90 transition-opacity"
            title="Buka Panel Kontrol Owner"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 border-2 border-amber-300 flex items-center justify-center font-black text-xs text-slate-950 shadow-md">
                PO
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-black text-white leading-tight">{currentUser?.nama?.split(' ')[0] || 'Pell'}</p>
                  <span className="bg-amber-500 text-slate-950 font-black px-1 rounded text-[8px] tracking-wider uppercase">
                    OWNER
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-semibold">Super Admin & Developer</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-600 border border-emerald-400 flex items-center justify-center font-black text-xs text-white shadow-md">
                {(() => {
                  const n = currentUser?.nama || 'Admin Insan Mandiri';
                  const clean = n.replace(/^(Ust\.|Ustadz|Dr\.|KH\.|Drs\.)\s*/i, '').trim();
                  const words = clean.split(/\s+/).filter(Boolean);
                  return words.length >= 2 ? (words[0][0] + words[1][0]).toUpperCase() : clean.substring(0, 2).toUpperCase();
                })()}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-black text-white leading-tight truncate max-w-[130px]" title={currentUser?.nama}>
                    {currentUser?.nama || 'Admin Insan Mandiri'}
                  </p>
                  <span className="bg-emerald-500/20 text-emerald-300 font-black px-1 rounded text-[8px] tracking-wider uppercase border border-emerald-500/40">
                    MUSYRIF
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-semibold">Pembina Kamar IMC</p>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={onOpenLogin}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-bold border border-slate-800 transition-colors shadow-xs"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-400" />
          <span>Keluar Sesi</span>
        </button>
      </div>
    </aside>
    </>
  );
}
