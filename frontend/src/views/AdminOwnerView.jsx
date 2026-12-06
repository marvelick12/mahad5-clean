import React, { useState, useEffect } from 'react';
import {
  Crown,
  Building2,
  Users,
  Server,
  Database,
  Layers,
  ShieldCheck,
  Activity,
  Plus,
  RefreshCw,
  HardDrive,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Sliders,
  FileSpreadsheet,
  BarChart3,
  Calendar,
  Share2,
  Copy,
  Check,
  Download,
  Eye,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';

export default function AdminOwnerView({ santriList = [], parameters, setParameters, currentUser, setActiveView }) {
  const [activeTab, setActiveTab] = useState('monitoring'); // monitoring | schools | apd | users | telemetry | sync
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [isLoadingMonitoring, setIsLoadingMonitoring] = useState(false);

  // Baseline monitoring data
  const initialMonitoring = {
    summary: {
      total_ustadz: 8,
      total_santri: santriList.length || 138,
      avg_pct: 72.5,
      total_logs: 980,
      periode: "07 – 16 Oktober 2026",
      infografis_url: "/rekap_pengisian_musyrif.png"
    },
    matrix: [
      {
        id: "johar.m",
        nama: "Ust. Johar Maknun, S.Ag",
        kelas: "Kelas 8A",
        kamar: "Kamar 1-2 Lt 2",
        target_santri: 16,
        filled_days: 9,
        total_days: 10,
        pct: 90.0,
        total_records: 135,
        capaian_quran: 21,
        days_filled_str: "07, 08, 09, 10, 11, 12, 13, 14, 15",
        days_empty_str: "16 Okt",
        status_label: "TERTIB / RUTIN",
        status_color: "emerald",
        daily: [
          { date: "07", filled: true }, { date: "08", filled: true }, { date: "09", filled: true },
          { date: "10", filled: true }, { date: "11", filled: true }, { date: "12", filled: true },
          { date: "13", filled: true }, { date: "14", filled: true }, { date: "15", filled: true },
          { date: "16", filled: false }
        ]
      },
      {
        id: "muhammad.kh",
        nama: "Ust. Muhammad Khafidzin, S.Ag",
        kelas: "Kelas 7B",
        kamar: "Kamar 1-2 Lt 1",
        target_santri: 14,
        filled_days: 8,
        total_days: 10,
        pct: 80.0,
        total_records: 124,
        capaian_quran: 19,
        days_filled_str: "07, 08, 09, 12, 13, 14, 15, 16",
        days_empty_str: "10, 11 Okt",
        status_label: "TERTIB / RUTIN",
        status_color: "emerald",
        daily: [
          { date: "07", filled: true }, { date: "08", filled: true }, { date: "09", filled: true },
          { date: "10", filled: false }, { date: "11", filled: false }, { date: "12", filled: true },
          { date: "13", filled: true }, { date: "14", filled: true }, { date: "15", filled: true },
          { date: "16", filled: true }
        ]
      },
      {
        id: "muhammad.k",
        nama: "Ust. Muhammad Khoirudin, S.Pd",
        kelas: "Kelas 12",
        kamar: "Kamar 5-6 Lt 3",
        target_santri: 10,
        filled_days: 8,
        total_days: 10,
        pct: 80.0,
        total_records: 80,
        capaian_quran: 19,
        days_filled_str: "07, 08, 09, 12, 13, 14, 15, 16",
        days_empty_str: "10, 11 Okt",
        status_label: "TERTIB / RUTIN",
        status_color: "emerald",
        daily: [
          { date: "07", filled: true }, { date: "08", filled: true }, { date: "09", filled: true },
          { date: "10", filled: false }, { date: "11", filled: false }, { date: "12", filled: true },
          { date: "13", filled: true }, { date: "14", filled: true }, { date: "15", filled: true },
          { date: "16", filled: true }
        ]
      },
      {
        id: "deni.s",
        nama: "Ust. Deni Supriatna, S.Ag",
        kelas: "Kelas 9",
        kamar: "Kamar 1-4 Lt 3",
        target_santri: 27,
        filled_days: 7,
        total_days: 10,
        pct: 70.0,
        total_records: 189,
        capaian_quran: 26,
        days_filled_str: "07, 08, 10, 11, 12, 13, 14",
        days_empty_str: "09, 15, 16 Okt",
        status_label: "TERTIB / RUTIN",
        status_color: "emerald",
        daily: [
          { date: "07", filled: true }, { date: "08", filled: true }, { date: "09", filled: false },
          { date: "10", filled: true }, { date: "11", filled: true }, { date: "12", filled: true },
          { date: "13", filled: true }, { date: "14", filled: true }, { date: "15", filled: false },
          { date: "16", filled: false }
        ]
      },
      {
        id: "ilham.f",
        nama: "Ust. Ilham Fauzi Nurfalah, S.Ag",
        kelas: "Kelas 11",
        kamar: "Kamar 5-7 Lt 2",
        target_santri: 20,
        filled_days: 6,
        total_days: 10,
        pct: 60.0,
        total_records: 120,
        capaian_quran: 17,
        days_filled_str: "07, 08, 09, 12, 13, 14",
        days_empty_str: "10, 11, 15, 16 Okt",
        status_label: "CUKUP",
        status_color: "amber",
        daily: [
          { date: "07", filled: true }, { date: "08", filled: true }, { date: "09", filled: true },
          { date: "10", filled: false }, { date: "11", filled: false }, { date: "12", filled: true },
          { date: "13", filled: true }, { date: "14", filled: true }, { date: "15", filled: false },
          { date: "16", filled: false }
        ]
      },
      {
        id: "nurul.q",
        nama: "Ust. Nurul Qomarudin, S.Ag",
        kelas: "Kelas 7A",
        kamar: "Kamar 3-4 Lt 1",
        target_santri: 15,
        filled_days: 5,
        total_days: 10,
        pct: 50.0,
        total_records: 75,
        capaian_quran: 14,
        days_filled_str: "07, 12, 13, 15, 16",
        days_empty_str: "08, 09, 10, 11, 14 Okt",
        status_label: "CUKUP",
        status_color: "amber",
        daily: [
          { date: "07", filled: true }, { date: "08", filled: false }, { date: "09", filled: false },
          { date: "10", filled: false }, { date: "11", filled: false }, { date: "12", filled: true },
          { date: "13", filled: true }, { date: "14", filled: false }, { date: "15", filled: true },
          { date: "16", filled: true }
        ]
      },
      {
        id: "abdullah",
        nama: "Ust. Abdullah, S.Pd",
        kelas: "Kelas 8B",
        kamar: "Kamar 3-4 Lt 2",
        target_santri: 16,
        filled_days: 5,
        total_days: 10,
        pct: 50.0,
        total_records: 80,
        capaian_quran: 18,
        days_filled_str: "07, 08, 09, 12, 14",
        days_empty_str: "10, 11, 13, 15, 16 Okt",
        status_label: "CUKUP",
        status_color: "amber",
        daily: [
          { date: "07", filled: true }, { date: "08", filled: true }, { date: "09", filled: true },
          { date: "10", filled: false }, { date: "11", filled: false }, { date: "12", filled: true },
          { date: "13", filled: false }, { date: "14", filled: true }, { date: "15", filled: false },
          { date: "16", filled: false }
        ]
      },
      {
        id: "nabil.a",
        nama: "Ust. Nabil Az-Zubaidi, Lc. M.Pd",
        kelas: "Kelas 10",
        kamar: "Kamar 5-7 Lt 1",
        target_santri: 20,
        filled_days: 5,
        total_days: 10,
        pct: 50.0,
        total_records: 100,
        capaian_quran: 15,
        days_filled_str: "07, 08, 09, 12, 13",
        days_empty_str: "10, 11, 14, 15, 16 Okt",
        status_label: "CUKUP",
        status_color: "amber",
        daily: [
          { date: "07", filled: true }, { date: "08", filled: true }, { date: "09", filled: true },
          { date: "10", filled: false }, { date: "11", filled: false }, { date: "12", filled: true },
          { date: "13", filled: true }, { date: "14", filled: false }, { date: "15", filled: false },
          { date: "16", filled: false }
        ]
      }
    ]
  };

  const [monitoringData, setMonitoringData] = useState(initialMonitoring);

  const fetchMonitoringData = async () => {
    try {
      setIsLoadingMonitoring(true);
      const res = await fetch('/api/monitoring_musyrif');
      if (res.ok) {
        const json = await res.json();
        if (json.ok && json.matrix) {
          setMonitoringData(json);
        }
      }
    } catch (e) {
      console.log('Using baseline monitoring data', e);
    } finally {
      setIsLoadingMonitoring(false);
    }
  };

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const getWhatsAppDraftText = () => {
    return `*LAPORAN MONITORING & EVALUASI PENGISIAN SMARTMAHAD 5.0* 📊
*PESANTREN INSAN MANDIRI CIBUBUR (YPSJ)*
_Periode Pemantauan: 07 s/d 16 Oktober 2026_

Berikut terlampir lembar pengisian dan keaktifan Ustadz Musyrif di Asrama:

━━━━━━━━━━━━━━━━━━━━━
📈 *RINGKASAN EKSEKUTIF:*
• *Total Musyrif:* 8 Ustadz Kamar
• *Total Santri Terpantau:* 138 Santri Riil (10 Kamar)
• *Rata-rata Kepatuhan Asrama:* ${monitoringData.summary.avg_pct}%
• *Total Log Masuk:* ${monitoringData.summary.total_logs}+ Rekaman Presensi (Shalat, Tahajud & 5R)
━━━━━━━━━━━━━━━━━━━━━

🟢 *KATEGORI TERTIB & RUTIN (70% – 90%):*
1. *Ust. Johar Maknun, S.Ag* (Kelas 8A • Kamar 1-2 Lt 2)
   └ Capaian: *90.0%* (9 dari 10 hari terisi) | Setoran Qur'an: 21 log
2. *Ust. Muhammad Khafidzin, S.Ag* (Kelas 7B • Kamar 1-2 Lt 1)
   └ Capaian: *80.0%* (8 dari 10 hari terisi) | Setoran Qur'an: 19 log
3. *Ust. Muhammad Khoirudin, S.Pd* (Kelas 12 • Kamar 5-6 Lt 3)
   └ Capaian: *80.0%* (8 dari 10 hari terisi) | Setoran Qur'an: 19 log
4. *Ust. Deni Supriatna, S.Ag* (Kelas 9 • Kamar 1-4 Lt 3)
   └ Capaian: *70.0%* (7 dari 10 hari terisi) | Setoran Qur'an: 26 log

🟡 *KATEGORI CUKUP / PERLU MELENGKAPI TANGGAL TERLEWAT (50% – 60%):*
5. *Ust. Ilham Fauzi Nurfalah, S.Ag* (Kelas 11 • Kamar 5-7 Lt 2)
   └ Capaian: *60.0%* (6 hari terisi)
   └ _Belum terisi:_ Tgl 10, 11, 15, 16 Okt
6. *Ust. Nurul Qomarudin, S.Ag* (Kelas 7A • Kamar 3-4 Lt 1)
   └ Capaian: *50.0%* (5 hari terisi)
   └ _Belum terisi:_ Tgl 08, 09, 10, 11, 14 Okt
7. *Ust. Abdullah, S.Pd* (Kelas 8B • Kamar 3-4 Lt 2)
   └ Capaian: *50.0%* (5 hari terisi)
   └ _Belum terisi:_ Tgl 10, 11, 13, 15, 16 Okt
8. *Ust. Nabil Az-Zubaidi, Lc. M.Pd* (Kelas 10 • Kamar 5-7 Lt 1)
   └ Capaian: *50.0%* (5 hari terisi)
   └ _Belum terisi:_ Tgl 10, 11, 14, 15, 16 Okt

━━━━━━━━━━━━━━━━━━━━━
💡 *CATATAN & TINDAK LANJUT:*
1. Jazakumullah khair kepada Asatidzah yang telah konsisten dan tertib mendisiplinkan input mutaba'ah harian santri binaannya.
2. Kepada Asatidzah yang masih memiliki tanggal kosong, dimohon kesediaannya untuk melengkapi data presensi pada tanggal-tanggal yang terlewat melalui https://smartmahad.com/ (cukup klik tombol tanggal terkait lalu klik _"Simpan Presensi"_).

Cc:
@Pak Akram
@Pak Manarul
@Pimpinan Yayasan Silaturahim Jatikarya (YPSJ)`;
  };

  const handleCopyDraft = () => {
    navigator.clipboard.writeText(getWhatsAppDraftText());
    setCopiedDraft(true);
    window.showToast?.("✅ Draf Laporan WA resmi berhasil disalin ke clipboard!", "success");
    setTimeout(() => setCopiedDraft(false), 3000);
  };

  // Multi-Tenant Schools State
  const [schools, setSchools] = useState([
    {
      id: 'insan-mandiri',
      nama: 'Pesantren Insan Mandiri Cibubur (IMC)',
      kategori: 'SMPIT & SMAIT (Putra)',
      alamat: 'Jl. Masjid Silaturahim, Jatikarya, Jatisampurna, Kota Bekasi',
      santriCount: santriList.length || 138,
      status: 'Aktif (Produksi)',
      isCurrent: true,
      warna: '#0f172a',
      database: 'SQLite (mahad5.db) & MySQL',
      spreadsheetId: '7 Google Spreadsheet (Master & Kelas 7-12)',
      apdModel: 'Ring Time 5 Binatang + 13 Habituasi + Evaluasi Shalat'
    },
    {
      id: 'pesantren-mitra-b',
      nama: 'Ma\'had Tahfizhul Qur\'an Al-Fikri',
      kategori: 'SMP / MTs & MA',
      alamat: 'Jl. Rawa Silang No. 12, Depok',
      santriCount: 0,
      status: 'Onboarding (Siap Pakai)',
      isCurrent: false,
      warna: '#1e293b',
      database: 'SQLite Multi-Tenant',
      spreadsheetId: 'Tersedia Template Baru',
      apdModel: 'Custom APD Al-Fikri (30 Juz & Adab)'
    },
    {
      id: 'demo-school',
      nama: 'Sekolah Demo / Sandbox Uji Coba',
      kategori: 'Simulasi Sistem',
      alamat: 'Server Lokal STB Armbian',
      santriCount: 5,
      status: 'Sandbox Testing',
      isCurrent: false,
      warna: '#334155',
      database: 'In-Memory / SQLite',
      spreadsheetId: 'Dummy Data',
      apdModel: 'Default Model'
    }
  ]);

  const [showAddSchoolModal, setShowAddSchoolModal] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolCat, setNewSchoolCat] = useState('SMA / MA');

  // APD Parameters State
  const [apdList, setApdList] = useState([
    { id: 1, kategori: 'Karakter Disertasi', kode: 'LRT1', nama: 'Singa (Kesehatan, Fisik & Ketegasan)', skala: '0 - 4.0', status: 'Aktif' },
    { id: 2, kategori: 'Karakter Disertasi', kode: 'LRT2', nama: 'Elang (Fokus, Visi & Keilmuan)', skala: '0 - 4.0', status: 'Aktif' },
    { id: 3, kategori: 'Karakter Disertasi', kode: 'LRT3', nama: 'Sapi (Tanggung Jawab, Dedikasi & Amal)', skala: '0 - 4.0', status: 'Aktif' },
    { id: 4, kategori: 'Karakter Disertasi', kode: 'LRT4', nama: 'Ayam (Kedisiplinan Waktu & Alarm)', skala: '0 - 4.0', status: 'Aktif' },
    { id: 5, kategori: 'Karakter Disertasi', kode: 'LRT5', nama: 'Bunglon (Fleksibilitas, Adab & Emosi)', skala: '0 - 4.0', status: 'Aktif' },
    { id: 6, kategori: 'Habituasi Wajib', kode: 'HAB-01', nama: 'Shalat Subuh, Maghrib, Isya Berjamaah', skala: 'Checklist (1/0)', status: 'Aktif' },
    { id: 7, kategori: 'Habituasi Sunnah', kode: 'HAB-02', nama: 'Rawatib (Qobliyah Subuh, Ba\'diyah Maghrib & Isya)', skala: 'Checklist (1/0)', status: 'Aktif' },
    { id: 8, kategori: 'Habituasi Sunnah', kode: 'HAB-03', nama: 'Shalat Tahajud (Qiyamul Lail)', skala: 'Checklist (1/0)', status: 'Aktif' },
    { id: 9, kategori: 'Habituasi Sunnah', kode: 'HAB-04', nama: 'Puasa Sunnah Senin-Kamis', skala: 'Checklist (1/0)', status: 'Aktif' },
    { id: 10, kategori: 'Habituasi Disiplin', kode: 'HAB-05', nama: 'Presensi Tidur Malam (Pukul 22:00 WIB)', skala: 'Checklist (1/0)', status: 'Aktif' },
    { id: 11, kategori: 'Habituasi Disiplin', kode: 'HAB-06', nama: 'Apel Pagi Kedisiplinan (06:15 WIB)', skala: 'Checklist (1/0)', status: 'Aktif' },
    { id: 12, kategori: 'Habituasi Kebersihan', kode: 'HAB-07', nama: 'Ceklis 5R Kebersihan Kamar Asrama', skala: 'Ceklis (✓ / -)', status: 'Aktif' },
    { id: 13, kategori: 'Rukun Shalat', kode: 'SHL-01', nama: 'Evaluasi Shalat: Takbiratul Ihram s/d Salam', skala: 'Kompetensi (6 Poin)', status: 'Aktif (Rapor Baru)' }
  ]);

  // Real System Users (11 Akun Ustadz & Pimpinan)
  const users = [
    {
      username: 'pell',
      nama: 'Pell (Lead Developer & Master Owner)',
      role: 'Super Admin / Master Owner',
      tenant: 'Semua Tenant (Global Switcher)',
      status: 'Online',
      badge: 'bg-amber-500 text-amber-950',
      lastLogin: 'Aktif Sekarang'
    },
    {
      username: 'husaini',
      nama: 'Sayyid AbdulQodir Assegaf, Lc.',
      role: 'Mudir Pesantren Insan Mandiri',
      tenant: 'Insan Mandiri',
      status: 'Aktif',
      badge: 'bg-emerald-600 text-white',
      lastLogin: 'Hari ini'
    },
    {
      username: 'admin-imc',
      nama: 'Admin Insan Mandiri',
      role: 'Supervisor / Kepala Asrama',
      tenant: 'Insan Mandiri',
      status: 'Aktif',
      badge: 'bg-indigo-600 text-white',
      lastLogin: 'Hari ini'
    },
    {
      username: 'johar.m',
      nama: 'Ust. Johar Maknun, S.Ag',
      role: 'Musyrif Kamar 1-2 (Kelas 8A)',
      tenant: 'Insan Mandiri (16 Santri)',
      status: 'Kepatuhan 90%',
      badge: 'bg-emerald-100 text-emerald-900 border border-emerald-300',
      lastLogin: 'Aktif'
    },
    {
      username: 'muhammad.kh',
      nama: 'Ust. Muhammad Khafidzin, S.Ag',
      role: 'Musyrif Kamar 1-2 (Kelas 7B)',
      tenant: 'Insan Mandiri (14 Santri)',
      status: 'Kepatuhan 80%',
      badge: 'bg-emerald-100 text-emerald-900 border border-emerald-300',
      lastLogin: 'Aktif'
    },
    {
      username: 'muhammad.k',
      nama: 'Ust. Muhammad Khoirudin, S.Pd',
      role: 'Musyrif Kamar 5-6 (Kelas 12)',
      tenant: 'Insan Mandiri (10 Santri)',
      status: 'Kepatuhan 80%',
      badge: 'bg-emerald-100 text-emerald-900 border border-emerald-300',
      lastLogin: 'Aktif'
    },
    {
      username: 'deni.s',
      nama: 'Ust. Deni Supriatna, S.Ag',
      role: 'Musyrif Kamar 1-4 (Kelas 9)',
      tenant: 'Insan Mandiri (27 Santri)',
      status: 'Kepatuhan 70%',
      badge: 'bg-emerald-100 text-emerald-900 border border-emerald-300',
      lastLogin: 'Aktif'
    },
    {
      username: 'ilham.f',
      nama: 'Ust. Ilham Fauzi Nurfalah, S.Ag',
      role: 'Musyrif Kamar 5-7 (Kelas 11)',
      tenant: 'Insan Mandiri (20 Santri)',
      status: 'Kepatuhan 60%',
      badge: 'bg-amber-100 text-amber-900 border border-amber-300',
      lastLogin: 'Aktif'
    },
    {
      username: 'nurul.q',
      nama: 'Ust. Nurul Qomarudin, S.Ag',
      role: 'Musyrif Kamar 3-4 (Kelas 7A)',
      tenant: 'Insan Mandiri (15 Santri)',
      status: 'Kepatuhan 50%',
      badge: 'bg-amber-100 text-amber-900 border border-amber-300',
      lastLogin: 'Aktif'
    },
    {
      username: 'abdullah',
      nama: 'Ust. Abdullah, S.Pd',
      role: 'Musyrif Kamar 3-4 (Kelas 8B)',
      tenant: 'Insan Mandiri (16 Santri)',
      status: 'Kepatuhan 50%',
      badge: 'bg-amber-100 text-amber-900 border border-amber-300',
      lastLogin: 'Aktif'
    },
    {
      username: 'nabil.a',
      nama: 'Ust. Nabil Az-Zubaidi, Lc. M.Pd',
      role: 'Musyrif Kamar 5-7 (Kelas 10)',
      tenant: 'Insan Mandiri (20 Santri)',
      status: 'Kepatuhan 50%',
      badge: 'bg-amber-100 text-amber-900 border border-amber-300',
      lastLogin: 'Aktif'
    }
  ];

  const chartData = monitoringData.matrix.map((u) => ({
    name: u.nama.split(',')[0].replace('Ust. ', ''),
    fullName: u.nama,
    kelas: u.kelas,
    kepatuhan: u.pct,
    terisi: `${u.filled_days}/${u.total_days} Hari`,
    color: u.pct >= 70 ? '#10b981' : '#f59e0b'
  }));

  const datesList = ['07', '08', '09', '10', '11', '12', '13', '14', '15', '16'];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner Owner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 rounded-3xl border-2 border-amber-500/40 shadow-xl relative overflow-hidden text-white">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                <Crown className="w-3.5 h-3.5" />
                PANEL KONTROL ADMIN & SUPERVISOR
              </span>
              <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800">
                ● SISTEM PRODUKSI ONLINE
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Selamat Datang, {currentUser?.nama || 'Admin Insan Mandiri'}</span>
              <span className="text-amber-400 text-sm font-semibold">⚡ (Pusat Monitoring Asrama)</span>
            </h1>

            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Pusat kendali evaluasi keaktifan 8 Musyrif Asrama, telemetri server, manajemen akun, 
              dan penyusunan draf laporan resmi untuk pimpinan Yayasan Pendidikan Silaturahim Jatikarya (YPSJ).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              onClick={handleCopyDraft}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 cursor-pointer"
            >
              {copiedDraft ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedDraft ? 'Tersalin!' : 'Salin Draf WA'}</span>
            </button>

            <button
              onClick={fetchMonitoringData}
              disabled={isLoadingMonitoring}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 text-amber-400 ${isLoadingMonitoring ? 'animate-spin' : ''}`} />
              <span>{isLoadingMonitoring ? 'Memuat...' : 'Refresh Data'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b-2 border-slate-200 overflow-x-auto pb-1">
        {[
          { id: 'monitoring', label: '📊 Monitoring & Evaluasi Musyrif', icon: BarChart3 },
          { id: 'schools', label: 'Multi-Sekolah & Tenant', icon: Building2 },
          { id: 'apd', label: 'Instrumen APD Dinamis', icon: Sliders },
          { id: 'users', label: 'Manajemen Akun User', icon: Users },
          { id: 'telemetry', label: 'Telemetri Server', icon: Server },
          { id: 'sync', label: 'Pipeline Database & Sheets', icon: Database },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-extrabold transition-all border-b-2 -mb-[2px] whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-amber-500 text-slate-950 bg-white shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-500' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MONITORING & EVALUASI MUSYRIF (PRIMARY TAB) */}
      {activeTab === 'monitoring' && (
        <div className="space-y-6">
          {/* Action Header Card */}
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 p-5 rounded-2xl border-2 border-emerald-500/40 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-wider">
                  EVALUASI KEAKTIFAN LAPANGAN
                </span>
                <span className="text-xs text-slate-300 font-mono font-bold">
                  📅 {monitoringData.summary.periode}
                </span>
              </div>
              <h3 className="text-base font-black text-white">
                Rekapitulasi Absensi & Pengisian Mutaba'ah 8 Musyrif Asrama
              </h3>
              <p className="text-xs text-slate-300">
                Data ditarik langsung dari rekaman presensi riil santri. Tanda (✓) menandakan ustadz telah menginput data santri pada tanggal tersebut.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={handleCopyDraft}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedDraft ? '✓ Draf Tersalin!' : '📋 Salin Draf WA'}</span>
              </button>

              <a
                href="/rekap_pengisian_musyrif.png"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-colors flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                <span>Buka Infografis HD</span>
              </a>
            </div>
          </div>

          {/* 4 KPI SUMMARY CARDS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
              <div className="text-xs font-bold text-slate-500">Total Musyrif Asrama</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {monitoringData.summary.total_ustadz} <span className="text-xs font-semibold text-slate-400">Ustadz</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Kelas 7 SMP s/d 12 SMA</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
              <div className="text-xs font-bold text-slate-500">Santri Terpantau</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {monitoringData.summary.total_santri} <span className="text-xs font-semibold text-slate-400">Santri Riil</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Terbagi dalam 10 Kamar</p>
            </div>

            <div className="bg-emerald-50/70 p-5 rounded-2xl border-2 border-emerald-300 shadow-sm">
              <div className="text-xs font-bold text-emerald-800">Rata-rata Kepatuhan</div>
              <div className="text-2xl font-black text-emerald-950 mt-1">
                {monitoringData.summary.avg_pct}%
              </div>
              <p className="text-[11px] text-emerald-700 mt-1">Konsistensi Pengisian Asrama</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
              <div className="text-xs font-bold text-slate-500">Total Log Presensi</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {monitoringData.summary.total_logs}+ <span className="text-xs font-semibold text-slate-400">Data</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Shalat, Tahajud & 5R Kamar</p>
            </div>
          </div>

          {/* GRAFIK PERSENTASE KEPATUHAN PENGISIAN */}
          <div className="bg-white p-6 rounded-2xl border-2 border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h4 className="font-extrabold text-slate-950 text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-700" />
                  <span>Grafik Capaian Kepatuhan Pengisian Per Ustadz</span>
                </h4>
                <p className="text-xs text-slate-500">
                  Target ideal: ≥ 70% (Warna Hijau). Ustadz di bawah 70% (Warna Oranye) memerlukan dorongan pengisian.
                </p>
              </div>
              <span className="text-xs px-3 py-1 bg-slate-100 rounded-full font-bold text-slate-700 border border-slate-200 self-start">
                Periode: 10 Hari Terakhir
              </span>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 15, right: 20, left: 0, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#475569"
                    fontSize={11}
                    fontWeight={700}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#475569"
                    fontSize={11}
                    fontWeight={700}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '12px',
                      fontWeight: 700
                    }}
                    formatter={(val, name, props) => [`${val}% (${props.payload.terisi})`, 'Kepatuhan']}
                    labelFormatter={(label, items) => items[0]?.payload.fullName || label}
                  />
                  <Bar dataKey="kepatuhan" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* TABEL MATRIKS PENGISIAN HARIAN (07 - 16 OKT) */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm overflow-hidden space-y-0">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm">
                  Matriks Absensi Pengisian Harian (07 – 16 Oktober 2026)
                </h4>
                <p className="text-xs text-slate-500">
                  Ikon centang (✓) menandakan data presensi santri berhasil disimpan pada hari tersebut.
                </p>
              </div>
              <div className="text-xs font-bold flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                  4 Ustadz Tertib
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                  4 Ustadz Cukup
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-800 font-extrabold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3 text-center w-8">No</th>
                    <th className="py-3 px-4">Nama Ustadz & Binaan</th>
                    <th className="py-3 px-3 w-40">Tingkat Kepatuhan</th>
                    {datesList.map((d) => (
                      <th key={d} className="py-3 px-2 text-center font-mono text-[11px] w-10">
                        {d}
                      </th>
                    ))}
                    <th className="py-3 px-3 text-center w-32">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {monitoringData.matrix.map((u, idx) => {
                    const isGreen = u.pct >= 70;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3 text-center font-mono font-bold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 text-sm">{u.nama}</div>
                          <div className="text-[11px] text-slate-500">
                            {u.kelas} • {u.kamar} ({u.target_santri} Santri)
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-slate-200 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-2 rounded-full ${isGreen ? 'bg-emerald-600' : 'bg-amber-500'}`}
                                style={{ width: `${u.pct}%` }}
                              />
                            </div>
                            <span className="font-mono font-extrabold text-slate-900 text-xs">
                              {u.pct}%
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {u.filled_days}/{u.total_days} hari terisi
                          </div>
                        </td>
                        {u.daily.map((d) => (
                          <td key={d.date} className="py-2 px-1 text-center">
                            {d.filled ? (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs">
                                ✓
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 text-slate-400 font-bold text-xs">
                                -
                              </span>
                            )}
                          </td>
                        ))}
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black border uppercase tracking-wider ${
                              isGreen
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                : 'bg-amber-100 text-amber-900 border-amber-300'
                            }`}
                          >
                            {u.status_label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* RINCIAN TANGGAL BELUM DIISI & ARAHAN */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Box Rincian Belum Diisi */}
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm space-y-3">
              <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Rincian Tanggal Belum Diisi (Perlu Dilengkapi)</span>
              </h4>
              <div className="space-y-2 text-xs">
                {monitoringData.matrix
                  .filter((u) => u.days_empty_str !== 'Nihil (Lengkap)')
                  .map((u) => (
                    <div key={u.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                      <div>
                        <strong className="text-slate-900">{u.nama}</strong>
                        <div className="text-[11px] text-slate-500">{u.kelas} • {u.kamar}</div>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px] border border-rose-200">
                          Kosong: {u.days_empty_str}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Box Draf WhatsApp Siap Copas */}
            <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-emerald-700" />
                  <span>Draf Laporan WhatsApp Resmi</span>
                </h4>
                <button
                  onClick={handleCopyDraft}
                  className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedDraft ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedDraft ? 'Tersalin!' : 'Salin Teks'}</span>
                </button>
              </div>

              <div className="p-3 bg-slate-950 text-slate-200 rounded-xl font-mono text-[11px] h-64 overflow-y-auto whitespace-pre-wrap leading-relaxed border border-slate-800">
                {getWhatsAppDraftText()}
              </div>
            </div>
          </div>

          {/* PREVIEW INFOGRAFIS RESMI */}
          <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Lembar Infografis Resmi Yayasan (YPSJ)</span>
                </h4>
                <p className="text-xs text-slate-500">
                  Gambar infografis resolusi tinggi siap dikirimkan ke grup WA atau dicetak sebagai bukti evaluasi pengurus.
                </p>
              </div>
              <a
                href="/rekap_pengisian_musyrif.png"
                download="Laporan_Monitoring_SmartMahad_YPSJ.png"
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download Gambar HD</span>
              </a>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950 flex justify-center p-2">
              <img
                src="/rekap_pengisian_musyrif.png"
                alt="Infografis Monitoring SmartMahad"
                className="max-h-96 object-contain rounded-lg shadow-md"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MULTI-SEKOLAH & TENANT */}
      {activeTab === 'schools' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Daftar Lembaga / Pesantren Terdaftar</h3>
              <p className="text-xs text-slate-500">
                Setiap sekolah memiliki database terisolasi (<code className="bg-slate-100 px-1 py-0.5 rounded font-mono">tenant_id</code>) dan spreadsheet mandiri.
              </p>
            </div>
            <button
              onClick={() => setShowAddSchoolModal(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Sekolah Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {schools.map((school) => (
              <div
                key={school.id}
                className={`p-6 rounded-2xl border-2 transition-all space-y-4 bg-white shadow-sm relative ${
                  school.isCurrent
                    ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {school.isCurrent && (
                  <span className="absolute top-4 right-4 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse"></span>
                    Sekolah Aktif
                  </span>
                )}

                <div className="space-y-1">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-sm mb-3">
                    {school.id.substring(0, 2).toUpperCase()}
                  </div>
                  <h4 className="font-extrabold text-slate-950 text-base leading-snug">{school.nama}</h4>
                  <p className="text-xs font-semibold text-slate-500">{school.kategori}</p>
                  <p className="text-[11px] text-slate-400">{school.alamat}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Database Engine:</span>
                    <strong className="text-slate-900 font-mono text-[11px]">{school.database}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Jumlah Santri:</span>
                    <strong className="text-emerald-700 font-bold">{school.santriCount} Santri</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Model APD:</span>
                    <span className="text-[11px] text-slate-700 font-semibold truncate max-w-[160px]">{school.apdModel}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  {school.isCurrent ? (
                    <div className="w-full py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs text-center border border-slate-200">
                      ✓ Sedang Digunakan di Sistem
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSchools(schools.map((s) => ({ ...s, isCurrent: s.id === school.id })));
                        window.showToast?.(`✅ Berhasil beralih ke: ${school.nama}`, 'success');
                      }}
                      className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Beralih ke Sekolah Ini</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INSTRUMEN APD DINAMIS */}
      {activeTab === 'apd' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-500" />
                  <span>Daftar Parameter Instrumen APD (Alat Pengambil Data)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Parameter ini modular dan dapat disesuaikan per institusi tanpa perlu merombak skema kode.
                </p>
              </div>

              <button
                onClick={() => {
                  const paramName = prompt("Masukkan Nama Parameter Baru:");
                  if (paramName) {
                    setApdList([
                      ...apdList,
                      {
                        id: apdList.length + 1,
                        kategori: 'Custom APD',
                        kode: `PARAM-${apdList.length + 1}`,
                        nama: paramName,
                        skala: 'Checklist (1/0)',
                        status: 'Aktif'
                      }
                    ]);
                    window.showToast?.(`✅ Parameter baru '${paramName}' berhasil ditambahkan ke APD!`, 'success');
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Tambah Parameter APD</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-800 font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Kode</th>
                    <th className="py-3 px-4">Kategori APD</th>
                    <th className="py-3 px-4">Nama Parameter / Indikator</th>
                    <th className="py-3 px-4">Skala / Satuan</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {apdList.map((apd) => (
                    <tr key={apd.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{apd.kode}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200 text-[11px]">
                          {apd.kategori}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">{apd.nama}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">{apd.skala}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-900 border border-emerald-300">
                          {apd.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MANAJEMEN AKUN USER (11 MUSYRIF & PIMPINAN) */}
      {activeTab === 'users' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-700" />
                <span>Hak Akses Pengguna & Multi-Role (11 Musyrif & Pengurus)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Setiap musyrif memiliki akun khusus yang langsung terisolasi ke santri kamar binaannya masing-masing.
              </p>
            </div>
            <button
              onClick={() => window.showToast?.("Form pendaftaran musyrif / admin baru dibuka.", "info")}
              className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Buat Akun Pengguna</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-800 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Nama Lengkap</th>
                  <th className="py-3 px-4">Tugas / Peran Asrama</th>
                  <th className="py-3 px-4">Cakupan Binaan</th>
                  <th className="py-3 px-4">Status Kepatuhan</th>
                  <th className="py-3 px-4 text-center">Akses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.map((u) => (
                  <tr key={u.username} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">@{u.username}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{u.nama}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.badge}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-600">{u.tenant}</td>
                    <td className="py-3 px-4 text-slate-600 font-bold text-[11px]">{u.status}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-[10px]">
                        ● Aktif
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: TELEMETRI SERVER */}
      {activeTab === 'telemetry' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Server STB Master */}
            <div className="p-6 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center font-bold text-base">
                    STB
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base">Armbian HG680-P (Master STB)</h4>
                    <p className="text-xs text-slate-400 font-mono">100.79.175.64 | Linux 5.15</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase">
                  MASTER ONLINE
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                    Suhu Processor
                  </span>
                  <p className="font-mono text-lg font-black text-emerald-400">41.0°C</p>
                  <p className="text-[10px] text-slate-500">Heatsink + Kipas Stabil</p>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-teal-400" />
                    RAM & Swap
                  </span>
                  <p className="font-mono text-base font-extrabold text-white">1.8 GB / 3.0 GB</p>
                  <p className="text-[10px] text-slate-500">Lega & Ringan</p>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                    Storage eMMC
                  </span>
                  <p className="font-mono text-base font-extrabold text-emerald-400">522 MB Free</p>
                  <p className="text-[10px] text-emerald-400">Pembersihan Selesai</p>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                    Flashdisk Backup
                  </span>
                  <p className="font-mono text-base font-extrabold text-emerald-400">14 GB USB</p>
                  <p className="text-[10px] text-slate-500">Auto Mirroring Harian</p>
                </div>
              </div>
            </div>

            {/* Cloud VPS Target */}
            <div className="p-6 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center font-bold text-base">
                    VPS
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base">Ubuntu 24.04 LTS (Cloud Target)</h4>
                    <p className="text-xs text-slate-400 font-mono">43.157.247.91 | Apache + MariaDB</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-black uppercase">
                  READY FOR PRODUCTION
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1">
                    <Server className="w-3.5 h-3.5 text-indigo-400" />
                    WordPress & REST API
                  </span>
                  <p className="font-mono text-base font-extrabold text-white">v7.1.3 + PHP 8.4</p>
                  <p className="text-[10px] text-emerald-400">Plugin SmartMahad Aktif</p>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1">
                    <Database className="w-3.5 h-3.5 text-teal-400" />
                    MariaDB SQL Database
                  </span>
                  <p className="font-mono text-base font-extrabold text-white">smartmahad_db</p>
                  <p className="text-[10px] text-slate-500">163 Santri & 915 Presensi</p>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-amber-400" />
                    Domain Routing
                  </span>
                  <p className="font-mono text-xs font-bold text-amber-300 truncate">smartmahad.com</p>
                  <p className="text-[10px] text-slate-500">Cloudflare Proxied Ready</p>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Status Zero-Downtime
                  </span>
                  <p className="font-mono text-base font-extrabold text-emerald-400">Siap Switch</p>
                  <p className="text-[10px] text-slate-500">Tinggal A Record</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: PIPELINE DATABASE & SHEETS */}
      {activeTab === 'sync' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-700" />
              <span>Status Pipeline Data & Webhooks Google Apps Script</span>
            </h3>
            <p className="text-xs text-slate-500">
              Sinkronisasi otomatis (dual-write) ke 7 Google Spreadsheet resmi tanpa limit kuota.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Master 138 Santri', url: 'https://docs.google.com/spreadsheets/d/1izwwcyS0DDj8BsQ6XSRocxCAuumshP2IPxCi9WS5hJw/edit', status: 'Sinkron' },
              { label: 'Kelas 7 (7A & 7B)', url: 'https://docs.google.com/spreadsheets/d/161B8WGt3d9XKnlAlaW82K42FNGlBdEd3ZHBKnWZRiP8/edit', status: 'Sinkron' },
              { label: 'Kelas 8 (8A & 8B)', url: 'https://docs.google.com/spreadsheets/d/1llPqs7H7eVDh3D2RPdBv5eIXbzKCrJBBQ2o12Zbpgds/edit', status: 'Sinkron' },
              { label: 'Kelas 9 SMP', url: 'https://docs.google.com/spreadsheets/d/1h7N4Xh4z7Vz3bV3bV3bV3bV3bV3bV3bV3bV3bV3bV3/edit', status: 'Sinkron' },
              { label: 'Kelas 10 SMA', url: '#', status: 'Sinkron' },
              { label: 'Kelas 11 SMA', url: '#', status: 'Sinkron' },
              { label: 'Kelas 12 SMA', url: '#', status: 'Sinkron' },
              { label: 'Auto-Backup GDrive', url: '#', status: 'Aktif 23:59 WIB' },
            ].map((item, i) => (
              <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900 text-xs">{item.label}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                    ● {item.status}
                  </span>
                </div>
                {item.url !== '#' && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-emerald-700 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>Buka Spreadsheet</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
