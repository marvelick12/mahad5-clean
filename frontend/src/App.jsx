import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Toast from './components/Toast';
import LoginView from './views/LoginView';

import DashboardView from './views/DashboardView';
import AdminOwnerView from './views/AdminOwnerView';
import ManajemenModulView from './views/ManajemenModulView';
import DataSantriView from './views/DataSantriView';
import InputPenilaianView from './views/InputPenilaianView';
import PbqView from './views/PbqView';
import GrafikAnalisisView from './views/GrafikAnalisisView';
import TrackingHafalanView from './views/TrackingHafalanView';
import PresensiIbadahView from './views/PresensiIbadahView';
import CapaianQuranView from './views/CapaianQuranView';
import PrestasiKasusView from './views/PrestasiKasusView';
import AuditTrailView from './views/AuditTrailView';
import EksporDataView from './views/EksporDataView';
import RaporCetakView from './views/RaporCetakView';
import LaporanLengkapView from './views/LaporanLengkapView';
import DisplayTvLobiView from './views/DisplayTvLobiView';

import {
  INITIAL_SANTRI,
  CHARACTER_PARAMETERS,
  INITIAL_PBQ_HISTORY,
  INITIAL_PRESTASI,
  INITIAL_KASUS,
  INITIAL_AUDIT_LOGS,
  INITIAL_TRACKING_HAFALAN,
  SAMPLE_10_SANTRI
} from './data/mockData';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showAddSantriModal, setShowAddSantriModal] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const todayIso = new Date().toISOString().split('T')[0];
  const [selectedTanggal, setSelectedTanggal] = useState(todayIso);

  const handleOpenAddSantri = () => {
    setActiveView('data-santri');
    setShowAddSantriModal(true);
  };

  // User Session State (from /api/me)
  const [currentUser, setCurrentUser] = useState({
    user: 'admin-imc',
    peran: 'pengelola',
    nama: 'Admin Insan Mandiri',
    tenant: { id: 'insan-mandiri', nama: 'Insan Mandiri' }
  });

  useEffect(() => {
    fetch('/api/me')
      .then(res => res.json())
      .then(data => {
        if (data && data.login) {
          setCurrentUser(data);
        }
      })
      .catch(() => {});

    fetch('/api/santri')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const mapped = data.map((s, idx) => {
            const foundMock = SAMPLE_10_SANTRI.find(m => m.nis === s.nis) || {};
            return {
              ...foundMock,
              id: idx + 1,
              kode_santri: s.kode_santri,
              nis: s.nis,
              absen: foundMock.absen || s.nis?.slice(-2) || String(idx + 1).padStart(2, '0'),
              nama: s.nama,
              kelas: s.kelas || 'Kelas 12',
              kamar: (s.kamar || 'Kamar 5').replace('Asrama', 'Kamar'),
              klaster: s.klaster ? s.klaster.charAt(0).toUpperCase() + s.klaster.slice(1) : 'Kuning',
              statusText: s.klaster === 'hijau' ? 'Mandiri / Siap' : (s.klaster === 'merah' ? 'Butuh Intervensi' : 'Pasif / Cukup'),
              wali: s.no_wa_ortu ? 'Wali Santri' : '-',
              telepon: s.no_wa_ortu || '-',
              guru_id: s.guru_id,
              nama_guru: s.nama_guru,
              kategori_quran: s.kategori_quran || 'Tahfidz'
            };
          });
          setSantriList(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar dari sistem?")) {
      fetch('/api/logout', { method: 'POST' })
        .then(() => {
          window.location.href = '/login.html';
        })
        .catch(() => {
          window.location.href = '/login.html';
        });
    }
  };

  // Global State: Santri starts clean and populates from /api/santri
  const [santriList, setSantriList] = useState([]);
  const [parameters, setParameters] = useState(CHARACTER_PARAMETERS);
  const [pbqHistory, setPbqHistory] = useState(INITIAL_PBQ_HISTORY);
  const [prestasiList, setPrestasiList] = useState(INITIAL_PRESTASI);
  const [kasusList, setKasusList] = useState(INITIAL_KASUS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [trackingItems, setTrackingItems] = useState(INITIAL_TRACKING_HAFALAN);

  const handleLoadSampleData = () => {
    setSantriList(SAMPLE_10_SANTRI);
  };

  const handleClearData = () => {
    if (confirm("Kosongkan seluruh data santri?")) {
      setSantriList([]);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-slate-800 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenLogin={handleLogout}
        currentUser={currentUser}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeView={activeView}
          setActiveView={setActiveView}
          santriCount={santriList.length}
          onLoadSampleData={handleLoadSampleData}
          onClearData={handleClearData}
          currentUser={currentUser}
          selectedTanggal={selectedTanggal}
          onTanggalChange={setSelectedTanggal}
          onOpenAddSantri={handleOpenAddSantri}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        <main className="flex-1 overflow-y-auto pb-12">
          {activeView === 'dashboard' && (
            <DashboardView
              santriList={santriList}
              parameters={parameters}
              setActiveView={setActiveView}
              onLoadSampleData={handleLoadSampleData}
              currentUser={currentUser}
            />
          )}

          {activeView === 'admin-owner' && (
            <AdminOwnerView
              santriList={santriList}
              parameters={parameters}
              setParameters={setParameters}
              currentUser={currentUser}
              setActiveView={setActiveView}
            />
          )}

          {activeView === 'manajemen-modul' && (
            <ManajemenModulView
              santriList={santriList}
              parameters={parameters}
              setParameters={setParameters}
            />
          )}

          {activeView === 'data-santri' && (
            <DataSantriView
              santriList={santriList}
              setSantriList={setSantriList}
              setActiveView={setActiveView}
              onLoadSampleData={handleLoadSampleData}
              currentUser={currentUser}
              showAddModal={showAddSantriModal}
              setShowAddModal={setShowAddSantriModal}
            />
          )}

          {activeView === 'input-penilaian' && (
            <InputPenilaianView
              santriList={santriList}
              setSantriList={setSantriList}
              parameters={parameters}
              setActiveView={setActiveView}
              selectedTanggal={selectedTanggal}
              setSelectedTanggal={setSelectedTanggal}
            />
          )}

          {activeView === 'pbq' && (
            <PbqView
              pbqHistory={pbqHistory}
              setPbqHistory={setPbqHistory}
              santriList={santriList}
            />
          )}

          {activeView === 'grafik-analisis' && (
            <GrafikAnalisisView
              santriList={santriList}
              parameters={parameters}
              setActiveView={setActiveView}
            />
          )}

          {activeView === 'tracking-hafalan' && (
            <TrackingHafalanView
              santriList={santriList}
              trackingItems={trackingItems}
              setTrackingItems={setTrackingItems}
              selectedTanggal={selectedTanggal}
              setSelectedTanggal={setSelectedTanggal}
            />
          )}

          {activeView === 'presensi-ibadah' && (
            <PresensiIbadahView
              santriList={santriList}
              setActiveView={setActiveView}
              currentUser={currentUser}
              selectedTanggal={selectedTanggal}
              setSelectedTanggal={setSelectedTanggal}
            />
          )}

          {activeView === 'capaian-quran' && (
            <CapaianQuranView
              santriList={santriList}
              setSantriList={setSantriList}
              setActiveView={setActiveView}
              selectedTanggal={selectedTanggal}
              setSelectedTanggal={setSelectedTanggal}
            />
          )}

          {activeView === 'prestasi-kasus' && (
            <PrestasiKasusView
              santriList={santriList}
              prestasiList={prestasiList}
              setPrestasiList={setPrestasiList}
              kasusList={kasusList}
              setKasusList={setKasusList}
              setActiveView={setActiveView}
            />
          )}

          {activeView === 'audit-trail' && (
            <AuditTrailView
              auditLogs={auditLogs}
            />
          )}

          {activeView === 'ekspor-data' && (
            <EksporDataView
              santriList={santriList}
            />
          )}

          {activeView === 'rapor-cetak' && (
            <RaporCetakView
              santriList={santriList}
              parameters={parameters}
              setActiveView={setActiveView}
              currentUser={currentUser}
            />
          )}

          {activeView === 'laporan-lengkap' && (
            <LaporanLengkapView
              santriList={santriList}
              currentUser={currentUser}
              setActiveView={setActiveView}
            />
          )}

          {activeView === 'display-tv' && (
            <DisplayTvLobiView
              santriList={santriList}
              onClose={() => setActiveView('dashboard')}
            />
          )}
        </main>
      </div>

      {/* Simulated Login Modal */}
      {showLoginModal && (
        <LoginView
          onLoginSuccess={() => setShowLoginModal(false)}
          onClose={() => setShowLoginModal(false)}
        />
      )}

      {/* Global Toast Notification */}
      <Toast />
    </div>
  );
}
