import React, { useState, useEffect } from 'react';
import {
  BookOpenCheck,
  Search,
  Bookmark,
  RefreshCw,
  Plus,
  Award,
  FileText,
  CheckCircle2,
  ListChecks,
  Sparkles,
  ExternalLink,
  Users,
  Check,
  Save,
  BookOpen
} from 'lucide-react';

export default function PbqView({ pbqHistory = [], setPbqHistory, santriList = [] }) {
  const [activeTab, setActiveTab] = useState('search'); // 'search' | 'rubrik-ipd13' | 'history'
  
  // Tab 1 State: Inquiry & AI Recommendations
  const [studiKasus, setStudiKasus] = useState('Shalat Khusyuk & Penjagaan Hati');
  const [tujuan, setTujuan] = useState('Kedisiplinan & Kesadaran Beribadah');
  const [jumlahAyat, setJumlahAyat] = useState(4);
  const [batasAyat, setBatasAyat] = useState('Prioritas Juz 30');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResults, setGeneratedResults] = useState([
    {
      surah: "QS. Al-Mu'minun: 1-2",
      surah_name: "Al-Mu'minun",
      ayat_ke: "1-2",
      arab: "قَدْ أَفْلَحَ الْمُؤْمِنُونَ ۝ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ",
      artinya: "Sungguh beruntung orang-orang yang beriman, (yaitu) orang yang khusyuk dalam shalatnya.",
      alasan: "Menanamkan rasa khusyuk dan fokus utama hadirnya penjagaan hati dalam shalat."
    },
    {
      surah: "QS. Al-Baqarah: 45",
      surah_name: "Al-Baqarah",
      ayat_ke: "45",
      arab: "وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى الْخَاشِعِينَ",
      artinya: "Dan mohonlah pertolongan (kepada Allah) dengan sabar dan shalat. Dan sesungguhnya shalat itu amat berat, kecuali bagi orang-orang yang khusyuk.",
      alasan: "Membimbing santri untuk bersandar kepada Allah dengan sabar dan shalat."
    }
  ]);
  const [saveModulSuccess, setSaveModulSuccess] = useState(false);

  // Tab 2 State: Rubrik IPD-16 Final
  const [selectedSantriId, setSelectedSantriId] = useState(santriList[0]?.id || 1);
  const activeSantri = santriList.find(s => s.id === Number(selectedSantriId)) || santriList[0];
  const [saveRubrikSuccess, setSaveRubrikSuccess] = useState(false);
  const [isSavingRubrik, setIsSavingRubrik] = useState(false);

  const [rubrikScores, setRubrikScores] = useState({
    r1: 4,  // Identifikasi masalah
    r2: 4,  // Qur'anic inquiry
    r3: 4,  // Perumusan tujuan
    r4: 3,  // Desain tindakan
    r5: 4,  // Tanggung jawab
    r6: 4,  // Komunikasi/musyawarah
    r7: 4,  // Keteladanan/pelayanan
    r8: 4,  // Bukti/impact
    r9: 4,  // Refleksi
    r10: 4, // Relevansi family leadership
    r11: 3, // Iterasi
    r12: 4  // Presentasi/portofolio
  });

  const ipd16Criteria = [
    { id: 'r1',  aspek: 'Identifikasi Masalah', kriteria: 'Masalah nyata dijelaskan berdasarkan data/konteks asrama, bukan asumsi.' },
    { id: 'r2',  aspek: 'Qur’anic Inquiry', kriteria: 'Nilai/ayat relevan digunakan secara tepat dan terbimbing dalam tafsir/makna.' },
    { id: 'r3',  aspek: 'Perumusan Tujuan', kriteria: 'Tujuan proyek spesifik, realistis, dan mengarah pada penguatan adab ibadah.' },
    { id: 'r4',  aspek: 'Desain Tindakan', kriteria: 'Langkah, peran santri, waktu, risiko, dan indikator keberhasilan direncanakan rapi.' },
    { id: 'r5',  aspek: 'Tanggung Jawab', kriteria: 'Tugas dilaksanakan sesuai komitmen dan hambatan ditangani dengan matang.' },
    { id: 'r6',  aspek: 'Komunikasi & Musyawarah', kriteria: 'Proses menunjukkan kemampuan mendengar, berdialog santun, dan musyawarah.' },
    { id: 'r7',  aspek: 'Keteladanan & Pelayanan', kriteria: 'Tindakan mencerminkan keteladanan moral dan kepedulian bagi sesama.' },
    { id: 'r8',  aspek: 'Bukti & Impact Nyata', kriteria: 'Terdapat artefak/bukti proses konkret yang dapat diverifikasi secara objektif.' },
    { id: 'r9',  aspek: 'Refleksi Diri', kriteria: 'Refleksi menjelaskan keputusan, pembelajaran, muhasabah, dan rencana perbaikan.' },
    { id: 'r10', aspek: 'Relevansi Family Leadership', kriteria: 'Proyek secara eksplisit melatih kompetensi calon imam keluarga (5 pilar imam).' },
    { id: 'r11', aspek: 'Iterasi Perbaikan', kriteria: 'Ada perbaikan produk atau tindakan berdasarkan bimbingan ustadz.' },
    { id: 'r12', aspek: 'Presentasi Portofolio', kriteria: 'Dokumentasi tersusun rapi, jujur, proporsional, dan menjaga privasi.' }
  ];

  const avgIpd16 = (Object.values(rubrikScores).reduce((a, b) => a + b, 0) / 12).toFixed(2);

  // Tab 3 State: Real Database Modules History
  const [dbModules, setDbModules] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const loadDbHistory = () => {
    setLoadingHistory(true);
    fetch('/api/pbq/riwayat')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setDbModules(data);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  };

  useEffect(() => {
    loadDbHistory();
  }, []);

  // Handler: Real Backend AI Recommendation
  const handleGenerateAyat = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsGenerating(true);
    setSaveModulSuccess(false);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const res = await fetch('/api/pbq/rekomendasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          studi_kasus: studiKasus || 'Ibadah Santri',
          tujuan: tujuan || 'Kedisiplinan',
          k: Number(jumlahAyat) || 4,
          juz30: batasAyat.includes('Juz 30')
        })
      });
      clearTimeout(timeoutId);

      const data = await res.json();
      if (data && data.hasil && Array.isArray(data.hasil) && data.hasil.length > 0) {
        const mapped = data.hasil.map(h => ({
          surah: `QS. ${h.surah}: ${h.ayat_ke}`,
          surah_name: h.surah,
          ayat_ke: String(h.ayat_ke),
          arab: h.teks_arab,
          artinya: h.terjemahan,
          alasan: h.alasan
        }));
        setGeneratedResults(mapped);
      } else {
        window.showToast?.(data.error ? `Info: ${data.error}` : 'Tidak ditemukan ayat terkait tema ini dalam korpus.', 'info');
      }
    } catch (err) {
      console.error(err);
      window.showToast?.('Pencarian memerlukan waktu lebih. Silakan coba lagi.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handler: Save to SQLite database via /api/pbq/pilih
  const handleSimpanKeDatabase = async () => {
    if (!generatedResults || generatedResults.length === 0) return;
    try {
      const payload = {
        studi_kasus: studiKasus,
        tujuan: tujuan,
        ayat: generatedResults.map(r => ({
          surah: r.surah_name,
          ayat_ke: r.ayat_ke,
          tema: tujuan
        }))
      };

      const res = await fetch('/api/pbq/pilih', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data && data.ok) {
        setSaveModulSuccess(true);
        loadDbHistory();
        window.showToast?.("✅ Modul kurikulum PBQ berhasil disimpan ke database SQLite!", "success");
        setTimeout(() => setSaveModulSuccess(false), 4000);
      } else {
        window.showToast?.(`Gagal menyimpan modul: ${data.error || 'Terjadi kesalahan'}`, 'error');
      }
    } catch (e) {
      window.showToast?.(`Error koneksi: ${e.message}`, 'error');
    }
  };

  // Handler: Save IPD-16 Rubrik Assessment
  const handleSaveRubrik = async () => {
    if (!activeSantri?.kode_santri) {
      window.showToast?.("Pilih santri terlebih dahulu.", "error");
      return;
    }
    setIsSavingRubrik(true);
    setSaveRubrikSuccess(false);

    try {
      const res = await fetch('/api/capaian_quran', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode_santri: activeSantri.kode_santri,
          takhasus_program: "Project-Based Qur'an (PBQ)",
          takhasus_capaian: `Skor IPD-16: ${avgIpd16}/4.0 (${avgIpd16 >= 3.5 ? 'Mumtaz' : 'Jayyid'})`,
          catatan: `Evaluasi PBQ: Capstone Adab & Shalat Keluarga. Rata-rata IPD-16: ${avgIpd16}`
        })
      });
      const data = await res.json();
      if (data.ok) {
        setSaveRubrikSuccess(true);
        window.showToast?.("✅ Asesmen Rubrik IPD-16 berhasil disimpan!", "success");
        setTimeout(() => setSaveRubrikSuccess(false), 4000);
      } else {
        window.showToast?.(`Gagal menyimpan rubrik: ${data.error || 'Terjadi kesalahan'}`, 'error');
      }
    } catch (e) {
      window.showToast?.(`Error: ${e.message}`, 'error');
    } finally {
      setIsSavingRubrik(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <BookOpenCheck className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg text-slate-950">Project-Based Al-Qur'an (PBQ / PjBA)</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600">
            Pendekatan Kurikulum Riset Disertasi: 8 Sintaks PjBA, Pencarian Ayat Tematik AI, Capstone Kepemimpinan Keluarga, dan Rubrik IPD-16.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-300">
          <button
            onClick={() => setActiveTab('search')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'search' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Pencarian Ayat (Inquiry)</span>
          </button>
          <button
            onClick={() => setActiveTab('rubrik-ipd13')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'rubrik-ipd13' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>Rubrik Proyek (IPD-16 Final)</span>
          </button>
          <button
            onClick={() => { setActiveTab('history'); loadDbHistory(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'history' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Riwayat Modul ({dbModules.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PENCARIAN AYAT TEMATIK (INQUIRY) */}
      {activeTab === 'search' && (
        <div className="bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-black text-slate-950 text-xs uppercase tracking-wider flex items-center gap-2">
              <Search className="w-4 h-4 text-emerald-700" />
              <span>Inquiry Ayat Al-Qur'an Tematik Berdasarkan Problem Riil & Capstone Santri</span>
            </h3>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full">
              Terkoneksi Engine Korpus STB
            </span>
          </div>

          <form onSubmit={handleGenerateAyat} className="space-y-4 text-xs font-semibold text-slate-800">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-900 mb-1">
                  Tema Studi Kasus / Problem Riil Asrama
                </label>
                <input
                  type="text"
                  value={studiKasus}
                  onChange={(e) => setStudiKasus(e.target.value)}
                  placeholder="Misal: Shalat Khusyuk & Penjagaan Hati"
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">
                  Tujuan Transformasi / Capstone Karakter
                </label>
                <input
                  type="text"
                  value={tujuan}
                  onChange={(e) => setTujuan(e.target.value)}
                  placeholder="Misal: Kepemimpinan Imam Shalat Keluarga"
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-900 mb-1">
                  Jumlah Rekomendasi Ayat
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={jumlahAyat}
                  onChange={(e) => setJumlahAyat(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">
                  Batas Cakupan Ayat
                </label>
                <select
                  value={batasAyat}
                  onChange={(e) => setBatasAyat(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Prioritas Juz 30">Prioritas Juz 30 (Juz 'Amma)</option>
                  <option value="Seluruh Al-Qur'an">Seluruh Al-Qur'an (30 Juz)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleGenerateAyat}
                disabled={isGenerating}
                className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Mencari Ayat dari Korpus Al-Qur'an...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Cari Ayat Tematik (Inquiry)</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Results Preview */}
          {generatedResults && (
            <div className="mt-6 p-5 rounded-2xl bg-slate-950 text-white space-y-4 border border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">Hasil Inquiry Korpus Al-Qur'an ({generatedResults.length} Ayat Relevan)</span>
                  <h4 className="font-bold text-white text-sm">{studiKasus} &rarr; {tujuan}</h4>
                </div>
                
                <div className="flex items-center gap-2">
                  {saveModulSuccess && (
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500 px-3 py-1.5 rounded-lg animate-pulse">
                      ✓ Tersimpan ke Modul Kurikulum SQLite!
                    </span>
                  )}
                  <button
                    onClick={handleSimpanKeDatabase}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow flex items-center gap-1.5 transition-all"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan ke Database Modul Kurikulum</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {generatedResults.map((res, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 hover:border-emerald-500/50 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-amber-400">{res.surah}</span>
                      <span className="text-[9px] font-bold uppercase text-slate-500 px-2 py-0.5 rounded bg-slate-800">Ayat Pilihan</span>
                    </div>
                    <p className="text-base font-serif text-right text-slate-100 leading-loose py-1" dir="rtl">{res.arab}</p>
                    <p className="text-[11px] text-slate-300 italic font-sans">"{res.artinya}"</p>
                    {res.alasan && (
                      <div className="pt-2 border-t border-slate-800/80">
                        <span className="text-[10px] text-emerald-400 font-bold block mb-0.5">Alasan Pedagogis & Riset:</span>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-sans">{res.alasan}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RUBRIK ASESMEN PROYEK & PORTOFOLIO PBQ (IPD-16 FINAL) */}
      {activeTab === 'rubrik-ipd13' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-slate-950 uppercase tracking-tight">
                    IPD-16: Rubrik Proyek & Portofolio Project-Based Al-Qur'an (PjBA)
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-950 font-bold text-[10px] border border-emerald-300">
                    Standar Disertasi Final UIN Lampung
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-semibold mt-0.5">
                  Asesmen artefak, tindakan konkret, jurnal refleksi, dan relevansi terhadap kepemimpinan keluarga.
                </p>
              </div>

              {/* Selector Santri */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700 whitespace-nowrap">Santri:</span>
                <select
                  value={selectedSantriId}
                  onChange={(e) => setSelectedSantriId(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {santriList.map(s => (
                    <option key={s.id} value={s.id}>
                      Absen {s.absen || s.nis?.slice(-2)} - {s.nama} ({s.kamar?.replace('Asrama', 'Kamar')})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Capstone Info Card */}
            <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">Judul Capstone Proyek Qur'an Santri:</span>
                <h4 className="text-sm font-extrabold text-slate-950">
                  "Penguatan Adab Ibadah & Kepemimpinan Shalat Berjamaah Keluarga Mandiri"
                </h4>
                <p className="text-xs text-slate-600 font-semibold">
                  Santri: <strong>{activeSantri?.nama}</strong> | Pembina: <strong>{activeSantri?.nama_guru || 'Musyrif Asrama'}</strong>
                </p>
              </div>

              <div className="flex items-center gap-4 bg-white px-4 py-2.5 rounded-xl border border-emerald-200 shadow-xs shrink-0">
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">Rata-Rata Skor IPD-16</span>
                  <span className="text-lg font-black text-emerald-800 font-mono">{avgIpd16} / 4.0</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs shadow-xs">
                  {avgIpd16 >= 3.5 ? 'Mumtaz' : 'Jayyid'}
                </div>
              </div>
            </div>

            {/* Rubrik Table */}
            <div className="overflow-x-auto border border-slate-300 rounded-xl">
              <table className="w-full text-left text-xs text-slate-900">
                <thead className="bg-slate-200 text-slate-950 font-black uppercase tracking-wider border-b border-slate-300">
                  <tr>
                    <th className="py-3 px-3 w-12 text-center">No</th>
                    <th className="py-3 px-3 w-48">Aspek Penilaian</th>
                    <th className="py-3 px-4">Kriteria Evaluasi Disertasi (IPD-16)</th>
                    <th className="py-3 px-3 w-28 text-center">Skor (1–4)</th>
                    <th className="py-3 px-4 w-48">Deskripsi Capaian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-semibold">
                  {ipd16Criteria.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 text-center font-mono font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-3 font-extrabold text-slate-950">{c.aspek}</td>
                      <td className="py-3 px-4 text-slate-700">{c.kriteria}</td>
                      <td className="py-3 px-3 text-center">
                        <select
                          value={rubrikScores[c.id]}
                          onChange={(e) => setRubrikScores({ ...rubrikScores, [c.id]: Number(e.target.value) })}
                          className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-mono font-bold text-emerald-800 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        >
                          <option value="4">4 (Utuh & Mandiri)</option>
                          <option value="3">3 (Cukup Memadai)</option>
                          <option value="2">2 (Sebagian/Perlu Bantuan)</option>
                          <option value="1">1 (Belum Tampak)</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-[11px] text-slate-500">
                        {rubrikScores[c.id] === 4 && <span className="text-emerald-700 font-bold">✓ Terpenuhi dengan bukti kuat</span>}
                        {rubrikScores[c.id] === 3 && <span className="text-blue-700 font-bold">✓ Terpenuhi cukup baik</span>}
                        {rubrikScores[c.id] === 2 && <span className="text-amber-700 font-bold">⚠ Memerlukan arahan musyrif</span>}
                        {rubrikScores[c.id] === 1 && <span className="text-rose-700 font-bold">✗ Belum terpenuhi</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              {saveRubrikSuccess && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 border border-emerald-300 px-3 py-1.5 rounded-lg animate-pulse">
                  ✓ Berhasil Disimpan ke Rapor Santri!
                </span>
              )}
              <button
                onClick={handleSaveRubrik}
                disabled={isSavingRubrik}
                className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-md transition-all flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSavingRubrik ? 'Menyimpan...' : 'Simpan Penilaian Proyek Santri'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RIWAYAT PBQ */}
      {activeTab === 'history' && (
        <div className="bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-black text-slate-950 text-xs uppercase tracking-wider flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-emerald-700" />
                <span>Daftar Intervensi Kurikulum Project Based Qur'an di Database SQLite</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">Modul kurikulum aktif yang terdaftar dalam tabel SQLite <code>modul</code> dan <code>ayat</code>.</p>
            </div>
            <button
              onClick={loadDbHistory}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
              <span>Refresh Database</span>
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {dbModules.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Belum ada modul kurikulum tersimpan di database. Gunakan tab <strong>Pencarian Ayat</strong> untuk membuat modul baru.
              </div>
            ) : (
              dbModules.map((item) => (
                <div key={item.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px] font-black text-slate-800">
                        MODUL #{item.id}
                      </span>
                      <h4 className="font-extrabold text-slate-950 text-sm">{item.studiKasus || item.studi_kasus}</h4>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-950 text-[10px] font-bold border border-emerald-300">
                        {item.status || 'Aktif'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-semibold">Tujuan Transformasi: {item.tujuan}</p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      Terkoneksi: {item.jml_ayat || item.jumlahAyat || 0} Ayat Qur'an &bull; {item.jml_param || 5} Parameter APD
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-700 px-3 py-1 bg-slate-100 rounded-lg border border-slate-200 w-max">
                    Versi: {item.versi || '1.0'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
