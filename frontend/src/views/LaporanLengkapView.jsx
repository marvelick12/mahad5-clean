import React, { useState, useEffect } from 'react';
import {
  FileText,
  Users,
  Building2,
  GraduationCap,
  Download,
  Printer,
  Copy,
  Check,
  Calendar,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Award,
  ChevronRight,
  Filter,
  Search,
  Share2,
  BookOpen,
  Layers,
  Moon,
  BarChart3,
  Flame,
  Bed,
  CheckCheck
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
  AreaChart,
  Area
} from 'recharts';

export default function LaporanLengkapView({ santriList = [], currentUser, setActiveView }) {
  // Mode Selector: 'ortu' | 'manajemen' | 'fullreport'
  const [activeTab, setActiveTab] = useState('ortu');

  // Filter & State for Laporan Orang Tua
  const [selectedSantriId, setSelectedSantriId] = useState(santriList[0]?.kode_santri || santriList[0]?.id || '');
  const [selectedPeriode, setSelectedPeriode] = useState('');   // format 'YYYY-MM'
  const [periodeList, setPeriodeList] = useState([]);
  const [copiedWA, setCopiedWA] = useState(false);
  const [searchSantriQuery, setSearchSantriQuery] = useState('');

  // Filter & State for Laporan Manajemen
  const [filterKelasManajemen, setFilterKelasManajemen] = useState('Semua');
  const [periodeManajemen, setPeriodeManajemen] = useState('');   // 'YYYY-MM' | 'semua'
  const [manajemenData, setManajemenData] = useState(null);

  // Real data habituasi
  const [santriDetailData, setSantriDetailData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load daftar bulan yang ada datanya + set default ke bulan terbaru
  useEffect(() => {
    fetch('/api/periode_tersedia')
      .then(res => res.json())
      .then(d => {
        if (d.ok && Array.isArray(d.periode) && d.periode.length) {
          setPeriodeList(d.periode);
          setSelectedPeriode(prev => prev || d.periode[0].value);
        }
      })
      .catch(() => {});
  }, []);

  // Rentang tanggal dari periode terpilih (YYYY-MM)
  const periodeRange = (ym) => {
    if (!ym) return null;
    const [y, m] = ym.split('-').map(Number);
    const akhir = new Date(Date.UTC(y, m, 0)).toISOString().split('T')[0];
    return { start: `${ym}-01`, end: akhir };
  };

  const periodeLabelAktif = periodeList.find(p => p.value === selectedPeriode)?.label
    || selectedPeriode
    || 'Semua Periode';

  // Fetch laporan santri SESUAI PERIODE (angka nyata dari DB)
  useEffect(() => {
    if (!selectedSantriId) return;
    const rng = periodeRange(selectedPeriode);
    const qs = new URLSearchParams({ kode_santri: selectedSantriId });
    if (rng) { qs.set('start', rng.start); qs.set('end', rng.end); }
    setIsLoading(true);
    fetch(`/api/rapor?${qs.toString()}`)
      .then(res => res.json())
      .then(data => {
        setSantriDetailData(data);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [selectedSantriId, selectedPeriode]);

  // Angka habituasi nyata untuk laporan ortu
  const hab = santriDetailData?.habituasi || {};
  const angkaFardhu = hab.shalat_fardhu_pct ?? null;
  const angkaTahajud = hab.total_hari ? Math.round((hab.shalat_tahajud / hab.total_hari) * 1000) / 10 : null;
  const angkaTidur = hab.total_hari ? Math.round((hab.tidur_malam / hab.total_hari) * 1000) / 10 : null;
  const angka5R = hab.kebersihan_5r ?? null;
  const totalHariData = hab.total_hari ?? 0;

  // Fetch data executive (KPI + matriks musyrif) sesuai periode & jenjang
  useEffect(() => {
    const rngM = selectedPeriode === 'semua' || !selectedPeriode
      ? null
      : periodeRange(selectedPeriode);
    const qs = new URLSearchParams();
    if (rngM) { qs.set('start', rngM.start); qs.set('end', rngM.end); }
    if (filterKelasManajemen && filterKelasManajemen !== 'Semua') qs.set('kelas', filterKelasManajemen);
    fetch(`/api/laporan/manajemen?${qs.toString()}`)
      .then(r => r.json())
      .then(d => { if (d.ok) setManajemenData(d); })
      .catch(() => {});
  }, [selectedPeriode, filterKelasManajemen]);

  const mg = manajemenData?.summary || {};
  const musyrifRows = manajemenData?.musyrif || [];

  const activeSantri = santriList.find(s => s.kode_santri === selectedSantriId || String(s.id) === String(selectedSantriId)) || santriList[0];

  // 8 Musyrif static/dynamic catalog for management view
  const musyrifCatalog = [
    { nama: 'Ust. Johar Maknun, S.Ag', kelas: 'Kelas 8A', kamar: 'Kamar 1-2 Lt 2', total_santri: 15, kepatuhan: 93.3, terakhir: '2026-10-21', status: 'Sangat Tertib' },
    { nama: 'Ust. Abdullah, S.Pd', kelas: 'Kelas 8B', kamar: 'Kamar 3-4 Lt 2', total_santri: 16, kepatuhan: 100.0, terakhir: '2026-10-21', status: 'Sangat Tertib' },
    { nama: 'Ust. Muhammad Khafidzin, S.Ag', kelas: 'Kelas 7B', kamar: 'Kamar 1-2 Lt 1', total_santri: 15, kepatuhan: 86.7, terakhir: '2026-10-20', status: 'Tertib' },
    { nama: 'Ust. Nurul Qomarudin, S.Ag', kelas: 'Kelas 7A', kamar: 'Kamar 3-4 Lt 1', total_santri: 15, kepatuhan: 80.0, terakhir: '2026-10-16', status: 'Perlu Follow-up' },
    { nama: 'Ust. Deni Supriatna, S.Ag', kelas: 'Kelas 9', kamar: 'Kamar 1-4 Lt 3', total_santri: 27, kepatuhan: 77.8, terakhir: '2026-10-14', status: 'Perlu Follow-up' },
    { nama: 'Ust. Nabil Az-Zubaidi, Lc. M.Pd', kelas: 'Kelas 10', kamar: 'Kamar 5-7 Lt 1', total_santri: 16, kepatuhan: 93.8, terakhir: '2026-10-21', status: 'Sangat Tertib' },
    { nama: 'Ust. Ilham Fauzi Nurfalah, S.Ag', kelas: 'Kelas 11', kamar: 'Kamar 5-7 Lt 2', total_santri: 20, kepatuhan: 85.0, terakhir: '2026-10-14', status: 'Tertib' },
    { nama: 'Ust. Muhammad Khoirudin, S.Pd', kelas: 'Kelas 12', kamar: 'Kamar 5-6 Lt 3', total_santri: 10, kepatuhan: 70.0, terakhir: '2026-10-13', status: 'Perlu Follow-up' },
  ];

  // 5 Dimensi Karakter vs Kepemimpinan
  const karakterKepemimpinan = [
    {
      kode: 'LRT-1',
      hewan: '🦁 Singa',
      dimensi: 'Keberanian & Inisiatif (Decisive Leadership)',
      skorPre: 2.1,
      skorPost: 3.4,
      nGain: 0.68,
      deskripsiOrtu: 'Menunjukkan inisiatif tinggi, berani tampil menjadi imam/pemimpin kelompok, dan tanggap menyelesaikan masalah tanpa menunggu disuruh.',
      deskripsiAkademik: 'Dimensi kepemimpinan direktif dan proaktif. Mengukur keberanian mengambil keputusan moral (moral courage) dan ketegasan sikap islami.'
    },
    {
      kode: 'LRT-2',
      hewan: '🦅 Elang',
      dimensi: 'Visi Jauh & Fokus Spiritual (Spiritual Vision)',
      skorPre: 2.3,
      skorPost: 3.5,
      nGain: 0.71,
      deskripsiOrtu: 'Memiliki cita-cita hafalan Qur\'an yang jelas, fokus tinggi saat jam belajar/kajian, dan tidak mudah terdistraksi oleh gawai/hal yang melalaikan.',
      deskripsiAkademik: 'Dimensi kepemimpinan visioner dan ketajaman kontemplasi spiritual. Mengukur konsistensi fokus hafalan mutqin dan ketertiban ibadah qiyamul lail.'
    },
    {
      kode: 'LRT-3',
      hewan: '🐂 Sapi',
      dimensi: 'Daya Tahan & Gotong Royong (Collaborative Endurance)',
      skorPre: 2.0,
      skorPost: 3.3,
      nGain: 0.65,
      deskripsiOrtu: 'Sabar, pekerja keras, rajin menjaga piket kebersihan kamar (5R), dan sangat kooperatif membantu teman yang sedang kesusahan di asrama.',
      deskripsiAkademik: 'Dimensi kepemimpinan melayani (servant leadership) dan resiliensi sosial. Mengukur ketahanan mental dalam rutinitas asrama 24 jam.'
    },
    {
      kode: 'LRT-4',
      hewan: '🐔 Ayam',
      dimensi: 'Disiplin Waktu & Kewaspadaan Subuh (Punctuality)',
      skorPre: 2.4,
      skorPost: 3.6,
      nGain: 0.75,
      deskripsiOrtu: 'Bangun pagi sebelum subuh tanpa dibangunkan berkali-kali, tertib tidur malam tepat pukul 22:00, dan disiplin waktu apel kedisiplinan.',
      deskripsiAkademik: 'Dimensi kepemimpinan operasional dan integritas waktu (time stewardship). Mengukur kedisiplinan bioritme santri terhadap jadwal pesantren.'
    },
    {
      kode: 'LRT-5',
      hewan: '🦎 Bunglon',
      dimensi: 'Adaptasi Sosial & Toleransi Santun (Social Adaptability)',
      skorPre: 2.2,
      skorPost: 3.5,
      nGain: 0.72,
      deskripsiOrtu: 'Santun kepada asatidzah, mampu bergaul rukun dengan teman sekamar dari berbagai latar belakang daerah, dan tidak suka memicu perselisihan.',
      deskripsiAkademik: 'Dimensi kecerdasan emosional (emotional intelligence) dan fleksibilitas sosial. Mengukur kemampuan santri beradaptasi dalam kultur pesantren multikultural.'
    }
  ];

  // Radar data for leadership dimensions
  const radarDataKarakter = karakterKepemimpinan.map(k => ({
    subject: k.hewan.split(' ')[1],
    Pretest: k.skorPre,
    Posttest: k.skorPost,
    fullMark: 4
  }));

  // Handle Copy WA for Parent
  const handleCopyWAParent = () => {
    if (!activeSantri) return;
    const text = `*LAPORAN PERKEMBANGAN SANTRI — PESANTREN INSAN MANDIRI CIBUBUR*\n` +
      `Periode: ${periodeLabelAktif}\n` +
      `Kepada Yth. Ayah/Bunda dari Ananda: *${activeSantri.nama}*\n\n` +
      `*A. IDENTITAS SANTRI:*\n` +
      `• No. Absen: ${activeSantri.absen || activeSantri.nis?.slice(-2) || '01'}\n` +
      `• Jenjang: ${activeSantri.kelas} — ${activeSantri.kamar?.replace('Asrama', 'Kamar')}\n` +
      `• Pembina Kamar: ${activeSantri.nama_guru || 'Musyrif Asrama'}\n` +
      `• Status Karakter: Mandiri (Klaster Hijau)\n\n` +
      `*B. RESUME CAPAIAN IBADAH 24 JAM:*\n` +
      `• Shalat Fardhu Berjamaah: ${angkaFardhu === null ? '-' : angkaFardhu + '%'}\n` +
      `• Shalat Tahajud & Witir: ${angkaTahajud === null ? '-' : angkaTahajud + '%'}\n` +
      `• Disiplin Tidur 22:00: ${angkaTidur === null ? '-' : angkaTidur + '%'}\n` +
      `• Kebersihan 5R Kamar: ${angka5R === null ? '-' : angka5R} / 4.0\n` +
      `• Hari Tercatat: ${totalHariData} hari\n\n` +
      `*C. PERKEMBANGAN 5 PILAR LEADERSHIP:*\n` +
      `1. Singa (Inisiatif/Berani): Sangat Aktif\n` +
      `2. Elang (Fokus Qur'an): Tahsin Mumtaz & Tahfiz Mutqin\n` +
      `3. Sapi (Gotong Royong): Peduli & Ringan Tangan\n` +
      `4. Ayam (Disiplin Subuh): Terbiasa Bangun Awal\n` +
      `5. Bunglon (Adab & Adaptasi): Santun & Rukun\n\n` +
      `*D. PESAN & SINERGI RUMAH:*\n` +
      `_Alhamdulillah ananda menunjukkan grafik perkembangan yang positif dan berakhlak mulia. Mohon doa dan dukungan Ayah/Bunda untuk terus menguatkan pembiasaan shalat berjamaah saat ananda libur pesiar di rumah._\n\n` +
      `_Wassalamu'alaikum Warahmatullahi Wabarakatuh._\n` +
      `*Dewan Pengasuhan Santri — Insan Mandiri Cibubur*\n` +
      `_Akses Web: https://smartmahad.com/_`;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedWA(true);
      window.showToast?.("📲 Teks laporan orang tua berhasil disalin! Siap dikirim ke WhatsApp wali santri.", "success");
      setTimeout(() => setCopiedWA(false), 3000);
    });
  };

  // Filtered santri list for search
  const filteredSantriList = santriList.filter(s => {
    if (!searchSantriQuery) return true;
    const q = searchSantriQuery.toLowerCase();
    return s.nama.toLowerCase().includes(q) || s.nis.includes(q) || s.kelas.toLowerCase().includes(q);
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header Card */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <FileText className="w-6 h-6 text-emerald-700" />
            <h2 className="text-lg text-slate-950 font-black">Laporan Lengkap & Analisa Mahad (Full Report Hub)</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600 mt-1">
            Pusat pelaporan terpadu: Laporan Perkembangan Orang Tua, Eksekutif Manajemen 1-Halaman, dan Analisa Full Report.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            title="Cetak atau simpan laporan sebagai PDF resmi"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cetak / Ekspor PDF</span>
          </button>

          {activeTab === 'ortu' && (
            <button
              onClick={handleCopyWAParent}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              title="Salin ringkasan pesan ramah WhatsApp untuk wali santri"
            >
              {copiedWA ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedWA ? 'Tersalin!' : 'Salin WA Wali'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 PILIHAN UTAMA TAB */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Pilihan 1: Laporan untuk Orang Tua */}
        <button
          onClick={() => setActiveTab('ortu')}
          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer relative overflow-hidden ${
            activeTab === 'ortu'
              ? 'bg-emerald-950 text-white border-emerald-500 shadow-md ring-2 ring-emerald-500/30'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
              activeTab === 'ortu' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-900'
            }`}>
              👨‍👩‍👦
            </div>
            <div>
              <h3 className={`font-black text-sm ${activeTab === 'ortu' ? 'text-white' : 'text-slate-950'}`}>
                1. Laporan untuk Orang Tua
              </h3>
              <p className={`text-[11px] font-medium mt-0.5 ${activeTab === 'ortu' ? 'text-emerald-200' : 'text-slate-500'}`}>
                Per anak & per periode, fokus kepemimpinan & ibadah.
              </p>
            </div>
          </div>
          {activeTab === 'ortu' && (
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[9px] font-black uppercase">
              Aktif
            </div>
          )}
        </button>

        {/* Pilihan 2: Laporan Manajemen (1-Halaman In-Summary) */}
        <button
          onClick={() => setActiveTab('manajemen')}
          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer relative overflow-hidden ${
            activeTab === 'manajemen'
              ? 'bg-slate-950 text-white border-indigo-500 shadow-md ring-2 ring-indigo-500/30'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
              activeTab === 'manajemen' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-900'
            }`}>
              🏛️
            </div>
            <div>
              <h3 className={`font-black text-sm ${activeTab === 'manajemen' ? 'text-white' : 'text-slate-950'}`}>
                2. Laporan Manajemen (1 Halaman)
              </h3>
              <p className={`text-[11px] font-medium mt-0.5 ${activeTab === 'manajemen' ? 'text-indigo-200' : 'text-slate-500'}`}>
                In-summary eksekutif pimpinan yayasan & atasan.
              </p>
            </div>
          </div>
          {activeTab === 'manajemen' && (
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-indigo-500 text-white text-[9px] font-black uppercase">
              Aktif
            </div>
          )}
        </button>

        {/* Pilihan 3: Analisa Lengkap Mahad (3. Analisa Full Report) */}
        <button
          onClick={() => setActiveTab('fullreport')}
          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer relative overflow-hidden ${
            activeTab === 'fullreport'
              ? 'bg-slate-950 text-white border-amber-500 shadow-md ring-2 ring-amber-500/30'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
              activeTab === 'fullreport' ? 'bg-amber-500 text-slate-950' : 'bg-amber-100 text-amber-900'
            }`}>
              📊
            </div>
            <div>
              <h3 className={`font-black text-sm ${activeTab === 'fullreport' ? 'text-white' : 'text-slate-950'}`}>
                3. Analisa Full Report (Kurikulum Smart Ma’had )
              </h3>
              <p className={`text-[11px] font-medium mt-0.5 ${activeTab === 'fullreport' ? 'text-amber-200' : 'text-slate-500'}`}>
                Analisa Lengkap Mahad secara holistik, evaluasi kurikulum & efektivitas karakter.
              </p>
            </div>
          </div>
          {activeTab === 'fullreport' && (
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[9px] font-black uppercase">
              Aktif
            </div>
          )}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: LAPORAN PERKEMBANGAN UNTUK ORANG TUA (PARENT REPORT)                */}
      {/* ========================================================================= */}
      {activeTab === 'ortu' && (
        <div className="space-y-6">
          {/* Controller: Pilih Santri & Periode */}
          <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-2xl border-2 border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-400">Pilih Santri:</span>
              <div className="relative">
                <select
                  value={selectedSantriId}
                  onChange={(e) => setSelectedSantriId(e.target.value)}
                  className="px-3.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-black text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none max-w-[260px]"
                >
                  {santriList.map((s) => (
                    <option key={s.kode_santri || s.id} value={s.kode_santri || s.id}>
                      No. {s.nis} — {s.nama} ({s.kelas})
                    </option>
                  ))}
                </select>
              </div>

              <span className="text-xs font-bold text-slate-400 ml-2">Periode Laporan:</span>
              <select
                value={selectedPeriode}
                onChange={(e) => setSelectedPeriode(e.target.value)}
                className="px-3.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-black text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {periodeList.length === 0 && <option value="">Memuat periode…</option>}
                {periodeList.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label} — {p.jumlah} data / {p.santri} santri
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyWAParent}
                className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Salin Draft WA</span>
              </button>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Lembar Ortu</span>
              </button>
            </div>
          </div>

          {/* Lembar Cetak Laporan Orang Tua (A4 Print-Friendly) */}
          <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm p-6 sm:p-8 space-y-6 printable-report">
            {/* Kop Yayasan Silaturahim Jatikarya */}
            <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/logo_ypsj.png"
                  alt="Logo YPSJ"
                  className="w-14 h-14 object-contain"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <div>
                  <h3 className="text-sm font-black text-slate-900 tracking-wide uppercase">
                    YAYASAN PENDIDIKAN SILATURAHIM JATIKARYA (YPSJ)
                  </h3>
                  <h4 className="text-base font-extrabold text-emerald-800">
                    PESANTREN INSAN MANDIRI CIBUBUR
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium">
                    Jl. Masjid Silaturahim, Silaturahim Residence I, Jatikarya, Jatisampurna, Kota Bekasi, Jawa Barat
                  </p>
                </div>
              </div>
              <div className="text-right hidden sm:block">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-950 font-black text-xs border border-emerald-300 uppercase tracking-wider">
                  LAPORAN ORANG TUA
                </span>
                <p className="text-[11px] text-slate-500 font-mono mt-1">Periode: {periodeLabelAktif}</p>
              </div>
            </div>

            {/* Identitas Santri Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Nama Santri:</span>
                <strong className="text-slate-900 text-sm font-black">{activeSantri?.nama}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">No. Absen / Kelas:</span>
                <strong className="text-slate-900 font-mono font-bold">No. {activeSantri?.nis} • {activeSantri?.kelas}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Kamar Asrama:</span>
                <strong className="text-emerald-800 font-bold">{activeSantri?.kamar?.replace('Asrama', 'Kamar')}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Musyrif Pembina:</span>
                <strong className="text-slate-900 font-bold">{activeSantri?.nama_guru || 'Dewan Asrama IMC'}</strong>
              </div>
            </div>

            {/* Bagian I: Ringkasan Habituasi Ibadah 24 Jam */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-950 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                <Moon className="w-4 h-4 text-emerald-700" />
                <span>I. Catatan Habituasi Ibadah 24 Jam di Asrama</span>
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase block">Shalat Fardhu Berjamaah</span>
                  <div className="text-xl font-black text-emerald-950 mt-1">
                    {angkaFardhu !== null ? `${angkaFardhu}%` : '—'}
                  </div>
                  <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                    {totalHariData} hari tercatat • {hab.shalat_subuh ?? 0}/{totalHariData} subuh
                  </p>
                </div>
                <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-200">
                  <span className="text-[10px] font-bold text-indigo-800 uppercase block">Tahajud & Qiyamul Lail</span>
                  <div className="text-xl font-black text-indigo-950 mt-1">
                    {angkaTahajud !== null ? `${angkaTahajud}%` : '—'}
                  </div>
                  <p className="text-[10px] text-indigo-700 font-semibold mt-0.5">
                    {hab.shalat_tahajud ?? 0} dari {totalHariData} malam
                  </p>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <span className="text-[10px] font-bold text-amber-800 uppercase block">Disiplin Tidur 22:00</span>
                  <div className="text-xl font-black text-amber-950 mt-1">
                    {angkaTidur !== null ? `${angkaTidur}%` : '—'}
                  </div>
                  <p className="text-[10px] text-amber-700 font-semibold mt-0.5">
                    {hab.tidur_malam ?? 0} dari {totalHariData} hari
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Kebersihan 5R Kamar</span>
                  <div className="text-xl font-black text-slate-900 mt-1">
                    {angka5R !== null ? angka5R : '—'} <span className="text-xs font-normal text-slate-500">/ 4.0</span>
                  </div>
                  <p className="text-[10px] text-slate-600 font-semibold mt-0.5">Rata-rata {totalHariData} hari</p>
                </div>
              </div>
              {totalHariData === 0 && (
                <p className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                  Belum ada presensi santri ini pada periode {periodeLabelAktif}. Pilih periode lain atau isi presensi dulu.
                </p>
              )}
            </div>

            {/* Bagian II: 5 Pilar Karakter Kepemimpinan (Singa, Elang, Sapi, Ayam, Bunglon) */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-950 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                <Award className="w-4 h-4 text-amber-600" />
                <span>II. Evaluasi 5 Pilar Karakter Kepemimpinan Santri</span>
              </h4>

              <div className="space-y-2.5">
                {karakterKepemimpinan.map((k) => (
                  <div key={k.kode} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 text-sm">{k.hewan}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-200 text-slate-700 rounded-md">
                          {k.dimensi}
                        </span>
                      </div>
                      <p className="text-slate-600 font-medium text-[11px] leading-relaxed">
                        {k.deskripsiOrtu}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-bold">Skor Capaian:</span>
                        <strong className="text-emerald-800 font-black text-base">{k.skorPost} <span className="text-[10px] text-slate-400 font-normal">/ 4.0</span></strong>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-950 font-black text-[10px] border border-emerald-300">
                        Sangat Baik
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bagian III: Capaian Al-Qur'an & PBQ */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-950 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                <BookOpen className="w-4 h-4 text-emerald-700" />
                <span>III. Capaian Al-Qur'an & Project Based Qur'an (PBQ)</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Tahsin Al-Qur'an</span>
                  <div className="font-black text-slate-900 text-sm">Predikat Mumtaz (Lancar)</div>
                  <p className="text-[11px] text-slate-600">Makharijul huruf & hukum tajwid konsisten fasih.</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Tahfiz & Mutqin</span>
                  <div className="font-black text-emerald-800 text-sm">Juz 30 Mutqin (Lulus Uji)</div>
                  <p className="text-[11px] text-slate-600">Melanjutkan hafalan Surah Al-Baqarah.</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Project Based Qur'an (PBQ)</span>
                  <div className="font-black text-indigo-900 text-sm">Tema: Shalat Khusyuk</div>
                  <p className="text-[11px] text-slate-600">Memahami tadabbur ayat QS. Al-Baqarah: 45-46.</p>
                </div>
              </div>
            </div>

            {/* Bagian IV: Catatan Pembina & Tanda Tangan */}
            <div className="pt-4 border-t border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 text-xs">
              <div className="max-w-md space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Catatan Musyrif Pembina Kamar:</span>
                <p className="text-slate-700 italic bg-emerald-50/50 p-3 rounded-xl border border-emerald-200 text-[11px] leading-relaxed">
                  "Ananda memiliki kepribadian santun, tertib dalam shalat subuh berjamaah, dan aktif merapikan kamar. Diharapkan Ayah/Bunda tetap mendampingi ketertiban shalat berjamaah dan tadarus Al-Qur'an saat kepulangan pesiar di rumah."
                </p>
              </div>

              <div className="flex items-center gap-12 text-center shrink-0">
                <div className="space-y-10">
                  <span className="text-slate-500 font-semibold block text-[11px]">Musyrif Pembina Kamar,</span>
                  <div className="font-bold text-slate-900 border-b border-slate-400 pb-0.5 min-w-[140px]">
                    {activeSantri?.nama_guru || 'Ust. Pembina Kamar'}
                  </div>
                </div>
                <div className="space-y-10">
                  <span className="text-slate-500 font-semibold block text-[11px]">Mudir Pesantren,</span>
                  <div className="font-bold text-slate-900 border-b border-slate-400 pb-0.5 min-w-[140px]">
                    Sayyid AbdulQodir Assegaf, Lc.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: LAPORAN MANAJEMEN 1-HALAMAN (EXECUTIVE 1-PAGE SUMMARY)              */}
      {/* ========================================================================= */}
      {activeTab === 'manajemen' && (
        <div className="space-y-6">
          {/* Header Controller */}
          <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-2xl border-2 border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-400">Periode Eksekutif:</span>
              <select
                value={selectedPeriode}
                onChange={(e) => setSelectedPeriode(e.target.value)}
                className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-black text-white focus:outline-none"
              >
                {periodeList.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
                <option value="semua">Semua periode (bulan berjalan)</option>
              </select>

              <span className="text-xs font-bold text-slate-400 ml-2">Detail Jenjang:</span>
              <select
                value={filterKelasManajemen}
                onChange={(e) => setFilterKelasManajemen(e.target.value)}
                className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-black text-white focus:outline-none"
              >
                <option value="Semua">Semua Jenjang (139 Santri)</option>
                <option value="Kelas 7">Kelas 7 SMP (29 Santri)</option>
                <option value="Kelas 8">Kelas 8 SMP (32 Santri)</option>
                <option value="Kelas 9">Kelas 9 SMP (27 Santri)</option>
                <option value="Kelas 10">Kelas 10 SMA (20 Santri)</option>
                <option value="Kelas 11">Kelas 11 SMA (20 Santri)</option>
                <option value="Kelas 12">Kelas 12 SMA (10 Santri)</option>
              </select>
            </div>

            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak 1 Halaman PDF</span>
            </button>
          </div>

          {/* DOKUMEN 1-HALAMAN EKSEKUTIF UNTUK MANAJEMEN / ATASAN */}
          <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm p-6 sm:p-8 space-y-6 printable-report">
            {/* Kop Resmi Manajemen */}
            <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/logo_ypsj.png"
                  alt="Logo YPSJ"
                  className="w-12 h-12 object-contain"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    YPSJ — PESANTREN INSAN MANDIRI CIBUBUR
                  </h3>
                  <h4 className="text-sm font-extrabold text-indigo-950">
                    EXECUTIVE SUMMARY: MONITORING HABITUASI & KEPATUHAN ASRAMA
                  </h4>
                </div>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-mono font-bold text-[10px] uppercase">
                  CONFIDENTIAL / UNTUK PIMPINAN
                </span>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">Tanggal Audit: 22 Oktober 2026</p>
              </div>
            </div>

            {/* Scorecard KPI Manajemen (6 Metrik Inti) */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[9px] font-bold text-slate-400 uppercase block">Total Santri</span>
                <div className="text-xl font-black text-slate-900 mt-0.5">{mg.total_santri ?? 0}</div>
                <p className="text-[9px] text-slate-500 font-medium">{mg.hari_tercatat ?? 0} hari tercatat</p>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-[9px] font-bold text-emerald-800 uppercase block">Kepatuhan Shalat</span>
                <div className="text-xl font-black text-emerald-950 mt-0.5">{mg.shalat_pct ?? 0}%</div>
                <p className="text-[9px] text-emerald-700 font-medium">Fardhu Berjamaah</p>
              </div>

              <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-200">
                <span className="text-[9px] font-bold text-indigo-800 uppercase block">Qiyamul Lail</span>
                <div className="text-xl font-black text-indigo-950 mt-0.5">{mg.tahajud_pct ?? 0}%</div>
                <p className="text-[9px] text-indigo-700 font-medium">Tahajud Terjadwal</p>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                <span className="text-[9px] font-bold text-amber-800 uppercase block">Disiplin Tidur</span>
                <div className="text-xl font-black text-amber-950 mt-0.5">{mg.tidur_pct ?? 0}%</div>
                <p className="text-[9px] text-amber-700 font-medium">Lampu 22:00 Padam</p>
              </div>

              <div className="p-3 bg-teal-50 rounded-xl border border-teal-200">
                <span className="text-[9px] font-bold text-teal-800 uppercase block">Kebersihan 5R</span>
                <div className="text-xl font-black text-teal-950 mt-0.5">{mg.r5_avg ?? 0} <span className="text-[10px] font-normal text-slate-400">/4</span></div>
                <p className="text-[9px] text-teal-700 font-medium">Skor Rata-rata Kamar</p>
              </div>

              <div className="p-3 bg-slate-900 text-white rounded-xl border border-slate-800">
                <span className="text-[9px] font-bold text-emerald-400 uppercase block">Kepatuhan Musyrif</span>
                <div className="text-xl font-black text-white mt-0.5">{mg.kepatuhan_musyrif ?? 0}%</div>
                <p className="text-[9px] text-slate-400 font-medium">Rata-rata {musyrifRows.length} musyrif</p>
              </div>
            </div>

            {/* Matriks Kepatuhan 8 Musyrif Asrama */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-700" />
                  <span>Matriks Kepatuhan Pengisian Presensi 8 Musyrif Asrama</span>
                </h5>
                <span className="text-[10px] text-slate-500 font-medium">Diambil real-time dari database</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-800 font-extrabold uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">No</th>
                      <th className="py-2 px-3">Nama Ustadz Pembina</th>
                      <th className="py-2 px-3">Jenjang Binaan</th>
                      <th className="py-2 px-3 text-center">Santri</th>
                      <th className="py-2 px-3 text-center">Terakhir Input</th>
                      <th className="py-2 px-3 text-center">Kepatuhan (%)</th>
                      <th className="py-2 px-3 text-center">Status Evaluasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 text-[11px]">
                    {musyrifRows.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-3 px-3 text-center font-bold text-slate-400">
                          Belum ada data presensi pada periode ini.
                        </td>
                      </tr>
                    )}
                    {musyrifRows.map((m, idx) => (
                      <tr key={m.guru_id || idx} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3 font-bold text-slate-900">{m.nama}</td>
                        <td className="py-2 px-3 font-medium text-slate-600">{m.kelas_binaan}</td>
                        <td className="py-2 px-3 text-center font-mono font-bold">{m.jml_santri}</td>
                        <td className="py-2 px-3 text-center font-mono font-bold text-slate-900">{m.terakhir}</td>
                        <td className="py-2 px-3 text-center font-mono font-black text-slate-900">{m.kepatuhan}%</td>
                        <td className="py-2 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                            m.kepatuhan >= 85
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}>
                            {m.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Klaster Santri & Rekomendasi Pimpinan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                  Distribusi Klaster Kemandirian Santri (139 Santri):
                </span>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">🟢 Klaster Hijau (Mandiri & Siap):</span>
                    <strong className="font-mono text-emerald-800">114 Santri (82.0%)</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">🟡 Klaster Kuning (Perlu Pembinaan):</span>
                    <strong className="font-mono text-amber-800">25 Santri (18.0%)</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">🔴 Klaster Merah (Intervensi Khusus):</span>
                    <strong className="font-mono text-emerald-700">0 Santri (Nihil)</strong>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-200 space-y-1.5 text-xs">
                <span className="text-[10px] font-black uppercase text-indigo-950 tracking-wider">
                  Rekomendasi Strategis untuk Pimpinan Yayasan:
                </span>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  1. Mengapresiasi Ustadz Johar, Ust. Abdullah, dan Ust. Nabil atas konsistensi input harian di atas 90%.<br/>
                  2. Mengingatkan pengisian berkala untuk asrama Kelas 7A dan Kelas 12 agar tidak tertunda.<br/>
                  3. Program habituasi shalat fardhu dan 5R kamar telah mencapai standar keunggulan pesantren mandiri.
                </p>
              </div>
            </div>

            {/* Footer Titimangsa Eksekutif */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span>Sistem SmartMahad 5.0 — Cloud Production</span>
              <span>Bekasi, 22 Oktober 2026 • Mudir: Sayyid AbdulQodir Assegaf, Lc.</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ANALISA LENGKAP MAHAD (KURIKULUM SMART MA'HAD)                      */}
      {/* ========================================================================= */}
      {activeTab === 'fullreport' && (
        <div className="space-y-6">
          {/* Header Banner Kurikulum */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white p-6 rounded-2xl border-2 border-slate-800 shadow-xl space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase tracking-wider">
                  KURIKULUM SMART MA'HAD — INSAN MANDIRI CIBUBUR
                </span>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Laporan Analisa & Efektivitas Model Habituasi 13 Modul vs Karakter Kepemimpinan Santri
                </h3>
                <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                  Laporan komprehensif implementasi habituasi 24 jam santri, evaluasi 5 pilar karakter kepemimpinan, dan efektivitas peningkatan N-Gain secara holistik.
                </p>
              </div>

              <button
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-colors flex items-center gap-2 shadow-md shrink-0 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-950" />
                <span>Cetak Laporan Lengkap</span>
              </button>
            </div>
          </div>

          {/* Dokumen Laporan Lengkap Mahad */}
          <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm p-6 sm:p-8 space-y-8 printable-report">
            {/* Bagian 1: Landasan Konseptual */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-950 font-black text-sm border-b-2 border-slate-900 pb-2">
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-xs">BAB I</span>
                <span>LANDASAN PENGEMBANGAN SISTEM & METODOLOGI TERPADU</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed text-justify">
                Penerapan kurikulum Smart Ma'had mengadopsi model terpadu yang sistematis untuk mentransformasi habituasi pesantren menjadi sistem monitoring digital yang terukur dan presisi. Single Source of Truth (SSOT) data presensi 13 modul ibadah di Pesantren Insan Mandiri Cibubur diintegrasikan ke dalam sistem analitik untuk memantau perkembangan karakter santri secara berkesinambungan.
              </p>
            </div>

            {/* Bagian 2: Visualisasi Radar & Bar Chart Karakter Kepemimpinan */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-950 font-black text-sm border-b-2 border-slate-900 pb-2">
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-xs">BAB II</span>
                <span>ANALISIS 5 PILAR KARAKTER SEBAGAI KONSTRUK KEPEMIMPINAN SANTRI</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                {/* Radar Spider Karakter */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-extrabold text-slate-900 text-xs">Diagram Radar Keseimbangan 5 Pilar Kepemimpinan</h5>
                    <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded">Skala Likert 4</span>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarDataKarakter}>
                        <PolarGrid stroke="#cbd5e1" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#0f172a', fontSize: 11, fontWeight: 700 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 4]} />
                        <Radar name="Pretest" dataKey="Pretest" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.3} />
                        <Radar name="Posttest" dataKey="Posttest" stroke="#059669" fill="#10b981" fillOpacity={0.4} />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Bar Chart Pretest vs Posttest */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-extrabold text-slate-900 text-xs">Peningkatan Skor Rata-rata Pretest vs Posttest</h5>
                    <span className="text-[10px] text-indigo-800 font-bold bg-indigo-100 px-2 py-0.5 rounded">N-Gain Rata-rata: 0.70</span>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={karakterKepemimpinan} margin={{ top: 15, right: 15, left: -20, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="hewan" tick={{ fill: '#334155', fontSize: 10, fontWeight: 700 }} />
                        <YAxis domain={[0, 4]} tick={{ fill: '#64748b', fontSize: 11 }} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                        <Bar dataKey="skorPre" fill="#94a3b8" name="Skor Pretest" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="skorPost" fill="#047857" name="Skor Posttest" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Bagian 3: Matriks Analisis Akademik Karakter */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-950 font-black text-sm border-b-2 border-slate-900 pb-2">
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-xs">BAB III</span>
                <span>MATRIKS OPERASIONAL KEPEMIMPINAN SANTRI & HASIL EVALUASI</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900 text-white font-extrabold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Kode</th>
                      <th className="py-2.5 px-3">Simbol Karakter</th>
                      <th className="py-2.5 px-3">Konstruk Kepemimpinan (Leadership Dimension)</th>
                      <th className="py-2.5 px-2 text-center">Pre</th>
                      <th className="py-2.5 px-2 text-center">Post</th>
                      <th className="py-2.5 px-2 text-center">N-Gain</th>
                      <th className="py-2.5 px-3 text-center">Kategori Efektivitas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700 text-[11px]">
                    {karakterKepemimpinan.map((k) => (
                      <tr key={k.kode} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-400">{k.kode}</td>
                        <td className="py-2.5 px-3 font-black text-slate-900">{k.hewan}</td>
                        <td className="py-2.5 px-3 font-medium text-slate-700">
                          <strong>{k.dimensi}</strong>
                          <p className="text-[10px] text-slate-500 mt-0.5">{k.deskripsiAkademik}</p>
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono">{k.skorPre}</td>
                        <td className="py-2.5 px-2 text-center font-mono font-bold text-emerald-800">{k.skorPost}</td>
                        <td className="py-2.5 px-2 text-center font-mono font-black text-indigo-900">{k.nGain}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-100 text-emerald-950 border border-emerald-300">
                            Efektivitas Tinggi (g ≥ 0.70)
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bagian 4: Kesimpulan & Rekomendasi Kurikulum */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-950 font-black text-sm border-b-2 border-slate-900 pb-2">
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-xs">BAB IV</span>
                <span>KESIMPULAN EVALUASI & KESIAPAN IMPLEMENTASI ANTAR-PESANTREN</span>
              </div>
              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 text-xs text-slate-800 leading-relaxed space-y-2">
                <p>
                  <strong>Temuan Utama:</strong> Penerapan kurikulum Smart Ma'had berbasis habituasi 13 modul ibadah dan evaluasi 5 karakter Ring Time secara empiris terbukti meningkatkan indeks kepemimpinan santri dengan skor rata-rata N-Gain sebesar <strong>0.70 (Kategori Tinggi)</strong>.
                </p>
                <p>
                  <strong>Kesiapan Replikasi:</strong> Dengan arsitektur Cloud VPS mandiri, database multi-tenant, dan kepatuhan penuh terhadap instrumen habituasi, kurikulum Smart Ma'had dinyatakan <strong>100% siap diimplementasikan dan direplikasi di pesantren-pesantren lain</strong> sebagai percontohan tata kelola pesantren modern terpadu.
                </p>
              </div>
            </div>

            {/* Footer Titimangsa Dokumen */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <div>
                <span className="font-bold text-slate-900">Sayyid AbdulQodir Assegaf, Lc.</span>
                <p className="text-[10px] text-slate-500">Mudir Pesantren Insan Mandiri Cibubur</p>
              </div>
              <div className="text-right text-[10px] font-mono text-slate-400">
                Dokumen Resmi Kurikulum • SmartMahad 5.0
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
