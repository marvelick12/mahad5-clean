import React, { useState, useEffect } from 'react';
import {
  Printer,
  Download,
  CheckCircle2,
  Sparkles,
  Award,
  BookOpen,
  ShieldAlert,
  Moon,
  Bed,
  Flame,
  Clock,
  Sparkle
} from 'lucide-react';

const GURU_NAMES = {
  'muhammad.kh': 'Ust. Muhammad Khafidzin, S.Ag',
  'khafidzin': 'Ust. Muhammad Khafidzin, S.Ag',
  'nurul.q': 'Ust. Nurul Qomarudin, S.Ag',
  'nurul': 'Ust. Nurul Qomarudin, S.Ag',
  'johar.m': 'Ust. Johar Maknun, S.Ag',
  'johar': 'Ust. Johar Maknun, S.Ag',
  'abdullah': 'Ust. Abdullah, S.Pd',
  'deni.s': 'Ust. Deni Supriatna, S.Ag',
  'deni': 'Ust. Deni Supriatna, S.Ag',
  'nabil.a': 'Ust. Nabil Az-Zubaidi, Lc. M.Pd',
  'nabil.z': 'Ust. Nabil Az-Zubaidi, Lc. M.Pd',
  'nabil': 'Ust. Nabil Az-Zubaidi, Lc. M.Pd',
  'ilham.f': 'Ust. Ilham Fauzi Nurfalah, S.Ag',
  'ilham': 'Ust. Ilham Fauzi Nurfalah, S.Ag',
  'muhammad.k': 'Ust. Muhammad Khoirudin, S.Pd',
  'khoirudin': 'Ust. Muhammad Khoirudin, S.Pd',
  'istiqlal.w': 'Ust. Istiqlal Wirasarjana, S.Kom',
  'istiqlal': 'Ust. Istiqlal Wirasarjana, S.Kom',
  'pandi.a': 'Ust. Pandi Ahmad, Lc.',
  'pandi': 'Ust. Pandi Ahmad, Lc.',
  'muhammad.d': 'Ust. Muhammad Dahlan, S.Ag',
  'dahlan': 'Ust. Muhammad Dahlan, S.Ag'
};

export default function RaporCetakView({ santriList, parameters, currentUser }) {
  const [selectedSantriId, setSelectedSantriId] = useState(santriList[0]?.id || 1);
  const santri = santriList.find(s => s.id === Number(selectedSantriId)) || santriList[0];
  const [raporApiData, setRaporApiData] = useState(null);

  useEffect(() => {
    if (!santri) return;
    const q = santri.kode_santri ? `kode_santri=${santri.kode_santri}` : `nis=${santri.nis}`;
    fetch(`/api/rapor?${q}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.habituasi) setRaporApiData(data);
      })
      .catch(() => {});
  }, [santri?.kode_santri, santri?.nis, santri?.id]);

  const resolvedMusyrifName = !currentUser?.is_supervisor && currentUser?.nama && currentUser?.nama !== 'Admin Insan Mandiri'
    ? currentUser.nama
    : (santri.nama_guru || GURU_NAMES[santri.guru_id] || 'Ust. Pembina Musyrif');

  const resolvedMudirName = 'Sayyid AbdulQodir Assegaf, Lc.';

  const tahajudCount = raporApiData?.habituasi?.shalat_tahajud ?? 24;
  const puasaCount = raporApiData?.habituasi?.puasa_sunnah ?? 5;
  const tidurCount = raporApiData?.habituasi?.tidur_malam ?? 28;
  const fardhuPercent = raporApiData?.habituasi?.total_hari
    ? Math.round(((raporApiData.habituasi.shalat_subuh + raporApiData.habituasi.shalat_maghrib + raporApiData.habituasi.shalat_isya) / (raporApiData.habituasi.total_hari * 3)) * 100)
    : 100;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header Controls (Hidden on Print) */}
      <div className="no-print bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <Printer className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg text-slate-950">Rapor Cetak Santri (Printable View A4)</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600">
            Format resmi evaluasi holistik: Karakter 5 Binatang, Capaian 3 Pilar Qur'an, 13 Habituasi Asrama (Termasuk Tidur Malam & Tahajud), Prestasi, serta Kasus.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedSantriId}
            onChange={(e) => setSelectedSantriId(e.target.value)}
            className="px-3 py-2 bg-slate-50 border-2 border-slate-300 text-slate-900 rounded-xl font-bold text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            {santriList.map(s => (
              <option key={s.id} value={s.id}>No. Absen {s.absen || s.nis?.slice(-2)} - {s.nama}</option>
            ))}
          </select>

          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* A4 PRINT SHEET WRAPPER */}
      <div className="page-a4 bg-white p-8 md:p-12 rounded-2xl border-2 border-slate-300 shadow-2xl space-y-5 text-slate-900 font-sans">
        {/* KOP RESMI YPSJ - MA'HAD KHULAFAUR RASYIDIN INSAN MANDIRI CIBUBUR */}
        <div className="border-b-2 border-slate-900 pb-3 flex items-center gap-4 text-slate-900">
          <div className="w-24 h-20 shrink-0 flex items-center justify-center">
            <img
              src="/logo_ypsj.png"
              alt="Logo Yayasan Pendidikan Silaturahim Jatikarya"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex-1 text-left space-y-0.5">
            <h1 className="text-sm sm:text-base font-black tracking-wide uppercase text-blue-950 font-serif">
              YAYASAN PENDIDIKAN SILATURAHIM JATIKARYA (YPSJ)
            </h1>
            <h2 className="text-base sm:text-lg font-black tracking-normal text-blue-900 font-serif leading-tight">
              Ma’had Khulafaur Rasyidin Insan Mandiri Cibubur
            </h2>
            <p className="text-[10px] sm:text-[11px] text-slate-700 font-normal leading-relaxed pt-0.5">
              Jl. Masjid Silaturahim, Silaturahim Residence I, Kelurahan Jatikarya Kecamatan Jatisampurna Kota Bekasi Propinsi Jawa Barat.
            </p>
          </div>
        </div>

        <div className="text-center pt-1">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-950 underline decoration-amber-500 decoration-2">
            RAPOR EVALUASI HOLISTIK SANTRI: KARAKTER, AL-QUR'AN & HABITUASI IBADAH
          </h3>
          <p className="text-xs font-bold text-slate-600">Instrumen R&D Terintegrasi: Habituasi 13 Modul, Karakter IPD-15B & Fiqih Ibadah Praktik</p>
        </div>

        {/* IDENTITAS SANTRI */}
        <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="space-y-1">
            <p><span className="font-semibold text-slate-500 inline-block w-28">Nama Santri</span>: <strong className="text-slate-950 text-sm font-black">{santri.nama}</strong></p>
            <p><span className="font-semibold text-slate-500 inline-block w-28">No. Absen</span>: <strong className="font-mono text-slate-950 font-black">{santri.absen || santri.nis?.slice(-2) || '01'}</strong></p>
            <p><span className="font-semibold text-slate-500 inline-block w-28">Kelas / Kamar</span>: <strong className="text-slate-900">{santri.kelas}</strong> ({santri.kamar?.replace('Asrama', 'Kamar') || 'Kamar 5'})</p>
          </div>
          <div className="space-y-1 text-right">
            <p><span className="font-semibold text-slate-500">Wali Santri</span>: <strong>{santri.wali || 'Bpk. Wali Santri'}</strong></p>
            <p><span className="font-semibold text-slate-500">Klaster Kemandirian</span>: <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 font-extrabold border border-amber-300">● {santri.klaster || 'Kuning'} ({santri.statusText || 'Pasif / Cukup'})</span></p>
            <p><span className="font-semibold text-slate-500">Indeks Peningkatan (N-Gain)</span>: <strong className="text-emerald-800 font-mono text-sm">{santri.nGain || 0.42} (Kategori Sedang)</strong></p>
          </div>
        </div>

        {/* SECTION 1: EVALUASI KARAKTER (MODEL RING TIME 5 BINATANG & IPD-15B KEPEMIMPINAN KELUARGA) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between border-b-2 border-slate-200 pb-1">
            <h4 className="font-black text-slate-950 text-xs uppercase tracking-wider">
              I. Evaluasi Karakter: Ring Time 5 Binatang & Dimensi Kepemimpinan Keluarga (IPD-15B)
            </h4>
            <span className="text-[10px] font-bold text-slate-500">Skala 1.0 s.d 4.0 | Rubrik Observasi Musyrif IPD Final</span>
          </div>

          <table className="w-full text-left text-xs border border-slate-300">
            <thead className="bg-slate-100 text-slate-900 font-black border-b border-slate-300">
              <tr>
                <th className="py-2 px-3 border-r border-slate-300 w-16">Kode</th>
                <th className="py-2 px-3 border-r border-slate-300">Metafora Binatang (IMC) & Dimensi Riset (IPD-15B)</th>
                <th className="py-2 px-3 border-r border-slate-300 text-center w-20">Pretest</th>
                <th className="py-2 px-3 border-r border-slate-300 text-center w-20">Posttest</th>
                <th className="py-2 px-3 text-center w-24">Predikat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {[
                { kode: "LRT1", hewan: "🦁 Singa", aspek: "Keteladanan Nilai & Ibadah (IPD-15B.1 — Imam Shalat/Adab)" },
                { kode: "LRT2", hewan: "🦅 Elang", aspek: "Fokus Belajar & Problem Solving (IPD-15B.4 — Imam Amal)" },
                { kode: "LRT3", hewan: "🐂 Sapi",  aspek: "Tanggung Jawab & Pelayanan (IPD-15B.2 — Imam Adab/Amal)" },
                { kode: "LRT4", hewan: "🐔 Ayam",  aspek: "Perencanaan Waktu & Kontinuitas (IPD-15B.6 — Imam Legacy)" },
                { kode: "LRT5", hewan: "🦎 Bunglon", aspek: "Komunikasi & Musyawarah Adab (IPD-15B.3 — Imam Adab/Amal)" }
              ].map((p) => {
                const pre = santri.scoresPre ? santri.scoresPre[p.kode] ?? 2.0 : 2.0;
                const post = santri.scoresPost ? santri.scoresPost[p.kode] ?? 3.2 : 3.2;
                return (
                  <tr key={p.kode}>
                    <td className="py-2 px-3 border-r border-slate-300 font-mono font-extrabold text-slate-950">{p.kode}</td>
                    <td className="py-2 px-3 border-r border-slate-300">
                      <strong className="text-slate-950">{p.hewan}</strong> — {p.aspek}
                    </td>
                    <td className="py-2 px-3 border-r border-slate-300 text-center font-mono">{pre}</td>
                    <td className="py-2 px-3 border-r border-slate-300 text-center font-mono font-black text-emerald-800">{post}</td>
                    <td className="py-2 px-3 text-center font-bold text-slate-900">
                      {post >= 3.5 ? 'Mumtaz (A)' : post >= 3.0 ? 'Jayyid Jiddan (B+)' : 'Jayyid (B)'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* SECTION 2 & 3: CAPAIAN AL-QUR'AN (TAHSIN & TAHFIZ DIBEDAKAN) & HABITUASI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Capaian Al-Qur'an 3 Pilar */}
          <div className="p-4 border border-slate-300 rounded-xl space-y-2 bg-white">
            <h5 className="font-black text-slate-950 uppercase border-b border-slate-200 pb-1.5 flex items-center justify-between">
              <span>II. Capaian Al-Qur'an (Tahsin, Tahfiz & Takhasus)</span>
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
            </h5>
            <div className="space-y-1.5 pt-1">
              <div className="p-2 rounded-lg bg-emerald-50/60 border border-emerald-200 space-y-1">
                <span className="text-[10px] font-black uppercase text-emerald-900 tracking-wider">A. Pilar Tahsin Al-Qur'an (Standar Bacaan)</span>
                <p className="flex justify-between">
                  <span className="text-slate-600 font-semibold">Buku / Jilid:</span>
                  <strong className="text-slate-950">{santri.tahsinJilid || 'Al-Qur\'an Standar Tajwid'}</strong>
                </p>
                <p className="flex justify-between">
                  <span className="text-slate-600 font-semibold">Predikat & Makhraj:</span>
                  <span className="font-bold text-emerald-800">{santri.tahsin || 'Mumtaz'} ({santri.tahsinMakhraj || 'Fasih & Tartil'})</span>
                </p>
              </div>

              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-black uppercase text-slate-800 tracking-wider">B. Pilar Tahfiz Al-Qur'an (Hafalan per Ayat/Hal)</span>
                <p className="flex justify-between">
                  <span className="text-slate-600 font-semibold">Capaian Terakhir:</span>
                  <strong className="text-emerald-900 font-mono">{santri.hafalanTerakhir || 'QS. Al-Baqarah: 1-50 (Hal 1-8)'}</strong>
                </p>
                <p className="flex justify-between">
                  <span className="text-slate-600 font-semibold">Total Mutqin:</span>
                  <span className="font-bold text-slate-950 font-mono">{santri.totalJuz || 5} Juz ({santri.mutqinJuz || 'Juz 30, 29, 28'})</span>
                </p>
                <p className="flex justify-between text-[10px]">
                  <span className="text-slate-500 font-medium">Hafalan Dalam Kamar:</span>
                  <span className="text-slate-700 italic">{santri.hafalanDalamKamar || 'Halaqah Ba\'da Subuh Kamar'}</span>
                </p>
                <p className="flex justify-between text-[10px]">
                  <span className="text-slate-500 font-medium">Hafalan Luar Kamar:</span>
                  <span className="text-slate-700 italic">{santri.hafalanLuarKamar || 'KBM Tahfiz Sekolah'}</span>
                </p>
              </div>

              <div className="p-2 rounded-lg bg-amber-50/60 border border-amber-200 space-y-1">
                <span className="text-[10px] font-black uppercase text-amber-900 tracking-wider">C. Program Takhasus & Tasmi'</span>
                <p className="flex justify-between">
                  <span className="text-slate-600 font-semibold">Program:</span>
                  <strong className="text-slate-950">{santri.takhasus || 'Tahfiz Intensif 30 Juz'}</strong>
                </p>
                <p className="flex justify-between">
                  <span className="text-slate-600 font-semibold">Hasil Ujian:</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-950 font-extrabold text-[10px] border border-emerald-300">
                    {santri.tasmiStatus || 'Lulus Ujian 5 Juz'}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Habituasi Ibadah Yaumiyah & Kamar (LENGKAP 10 MODUL) */}
          <div className="p-4 border border-slate-300 rounded-xl space-y-2 bg-white">
            <h5 className="font-black text-slate-950 uppercase border-b border-slate-200 pb-1.5 flex items-center justify-between">
              <span>III. Habituasi Ibadah & Kamar</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </h5>
            <div className="space-y-1.5 pt-1 text-[11px]">
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold">Shalat Fardhu (Subuh, Maghrib, Isya)</span>
                <strong className="text-emerald-800">{fardhuPercent}% Berjamaah</strong>
              </p>
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold">Rawatib (Q. Subuh, B. Maghrib & Isya)</span>
                <strong className="text-slate-950">Istiqamah Rutin</strong>
              </p>
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold flex items-center gap-1">
                  <Moon className="w-3 h-3 text-indigo-600" />
                  Shalat Tahajud (Qiyamul Lail)
                </span>
                <strong className="text-indigo-900 font-bold">{tahajudCount}x Tercatat Bulan Ini</strong>
              </p>
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold flex items-center gap-1">
                  <Bed className="w-3 h-3 text-amber-600" />
                  Presensi Tidur Malam (22:00 WIB)
                </span>
                <strong className="text-amber-900 font-bold">{tidurCount}x Tertib Bulan Ini</strong>
              </p>
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold">Puasa Sunnah Senin - Kamis</span>
                <strong className="text-emerald-800">{puasaCount}x Tercatat Bulan Ini</strong>
              </p>
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold">Kajian Ust. Husain (Sel) & Ust. Hamza (Kam)</span>
                <strong className="text-slate-950">Hadir Tuntas (2x/pekan)</strong>
              </p>
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold">Islamic Hard Skill (Fiqih, RT, Arab, Hadist)</span>
                <strong className="text-slate-950">Tuntas 4 Disiplin</strong>
              </p>
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold">Jumti (Maulid Nabi & Pembacaan Ratib)</span>
                <strong className="text-slate-950">Istiqamah Malam Jumat</strong>
              </p>
              <p className="flex justify-between border-b border-slate-100 pb-1">
                <span className="text-slate-600 font-semibold">Apel Pagi Kedisiplinan (06:15 WIB)</span>
                <strong className="text-slate-950">100% Tepat Waktu</strong>
              </p>
              <p className="flex justify-between pt-0.5">
                <span className="text-slate-600 font-semibold">Checklist Kebersihan 5R Kamar</span>
                <strong className="text-emerald-700 font-bold flex items-center gap-1">
                  <span>✓</span> Lolos Standar 5R (Bersih & Rapi)
                </strong>
              </p>
            </div>
          </div>
        </div>

        {/* SECTION IV: EVALUASI PRAKTIK & BACAAN SHALAT (TAKBIRATUL IHRAM S/D SALAM) */}
        <div className="p-4 border-2 border-emerald-300 rounded-xl space-y-2 bg-emerald-50/40 text-xs">
          <div className="flex items-center justify-between border-b border-emerald-200 pb-1.5">
            <h5 className="font-black text-slate-950 uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>IV. Evaluasi Praktik & Bacaan Shalat (Takbiratul Ihram s/d Salam)</span>
            </h5>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-950 font-black text-[10px] border border-emerald-400">
              {santri.kelas?.includes('7') ? 'Standar Pembinaan Kelas 7' : 'Uji Mutqin Fiqih Ibadah'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-[11px]">
            <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-xs space-y-0.5">
              <span className="text-[10px] text-slate-500 font-bold block">1. Takbiratul Ihram & Iftitah</span>
              <strong className="text-slate-950 block">Doa Iftitah Sesuai Sunnah</strong>
              <span className="text-[10px] text-emerald-700 font-extrabold flex items-center gap-1">
                <span>✓</span> Hafal & Fasih
              </span>
            </div>

            <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-xs space-y-0.5">
              <span className="text-[10px] text-slate-500 font-bold block">2. Al-Fatihah & Surat Pendek</span>
              <strong className="text-slate-950 block">Makharijul Huruf & Tajwid</strong>
              <span className="text-[10px] text-emerald-700 font-extrabold flex items-center gap-1">
                <span>✓</span> Tartil & Mutqin
              </span>
            </div>

            <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-xs space-y-0.5">
              <span className="text-[10px] text-slate-500 font-bold block">3. Ruku' & I'tidal</span>
              <strong className="text-slate-950 block">Tuma'ninah & Doa Ruku'</strong>
              <span className="text-[10px] text-emerald-700 font-extrabold flex items-center gap-1">
                <span>✓</span> Tertib & Hafal
              </span>
            </div>

            <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-xs space-y-0.5">
              <span className="text-[10px] text-slate-500 font-bold block">4. Sujud & Duduk Iftirasy</span>
              <strong className="text-slate-950 block">Doa Duduk 2 Sujud</strong>
              <span className="text-[10px] text-emerald-700 font-extrabold flex items-center gap-1">
                <span>✓</span> Tuma'ninah Sempurna
              </span>
            </div>

            <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-xs space-y-0.5">
              <span className="text-[10px] text-slate-500 font-bold block">5. Tasyahhud Awal & Akhir</span>
              <strong className="text-slate-950 block">Bacaan Tahiyyat & Shalawat</strong>
              <span className="text-[10px] text-emerald-700 font-extrabold flex items-center gap-1">
                <span>✓</span> Lancar & Tuntas
              </span>
            </div>

            <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-xs space-y-0.5">
              <span className="text-[10px] text-slate-500 font-bold block">6. Salam, Dzikir & Doa</span>
              <strong className="text-slate-950 block">Adab Salam & Wirid Shalat</strong>
              <span className="text-[10px] text-emerald-700 font-extrabold flex items-center gap-1">
                <span>✓</span> Istiqamah
              </span>
            </div>
          </div>
        </div>

        {/* SECTION V & VI: PRESTASI & CATATAN PELANGGARAN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Prestasi */}
          <div className="p-3.5 border border-slate-300 rounded-xl space-y-1.5 bg-slate-50/50">
            <h5 className="font-black text-slate-950 uppercase border-b border-slate-200 pb-1 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>V. Catatan Prestasi Santri</span>
            </h5>
            <div className="text-[11px] space-y-1 text-slate-600">
              {santri.prestasi && santri.prestasi.length > 0 ? (
                santri.prestasi.map((p, idx) => (
                  <p key={idx}>• <strong>{p.nama}:</strong> {p.peringkat} ({p.tingkat})</p>
                ))
              ) : (
                <p className="italic text-slate-500">Belum ada catatan kejuaraan / prestasi lomba pada semester ini.</p>
              )}
            </div>
          </div>

          {/* Pelanggaran Kedisiplinan & Penanganan */}
          <div className="p-3.5 border border-slate-300 rounded-xl space-y-1.5 bg-slate-50/50">
            <h5 className="font-black text-slate-950 uppercase border-b border-slate-200 pb-1 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-600" />
              <span>VI. Catatan Kedisiplinan & Penanganan</span>
            </h5>
            <div className="text-[11px] space-y-1 text-slate-600">
              {santri.pelanggaran && santri.pelanggaran.length > 0 ? (
                santri.pelanggaran.map((k, idx) => (
                  <p key={idx}>• <strong>{k.kasus}:</strong> {k.penanganan} ({k.status})</p>
                ))
              ) : (
                <p className="italic text-emerald-700 font-semibold flex items-center gap-1">
                  <span>✓</span> Tidak ada catatan pelanggaran tata tertib (Santri Berkelakuan Baik).
                </p>
              )}
            </div>
          </div>
        </div>

        {/* REKOMENDASI MUSYRIF */}
        <div className="p-3.5 bg-slate-50 border border-slate-300 rounded-xl text-xs space-y-1">
          <h5 className="font-black text-slate-950 uppercase">VII. Rekomendasi & Evaluasi Musyrif</h5>
          <p className="italic text-slate-700">
            "{santri.catatanMusyrif || 'Santri menunjukkan kedisiplinan yang sangat baik dalam ibadah berjamaah, tahajud, dan menjaga kebersihan kamar. Pertahankan istiqamah dalam hafalan dan adab keseharian.'}"
          </p>
        </div>

        {/* TANDA TANGAN RESMI */}
        <div className="pt-6 grid grid-cols-2 text-center text-xs">
          <div>
            <p className="text-slate-500">Mengetahui,</p>
            <p className="font-bold text-slate-900">Musyrif</p>
            <div className="h-16 flex items-center justify-center">
              <span className="text-[10px] text-slate-300 italic">[ Tanda Tangan Musyrif ]</span>
            </div>
            <p className="font-black underline text-slate-950">
              {resolvedMusyrifName}
            </p>
            <p className="text-[10px] text-slate-500">Musyrif Pesantren Insan Mandiri</p>
          </div>

          <div>
            <p className="text-slate-500">Bekasi, 30 September 2026</p>
            <p className="font-bold text-slate-900">Mudir Pesantren Insan Mandiri</p>
            <div className="h-16 flex items-center justify-center">
              <span className="text-[10px] text-slate-300 italic">[ Tanda Tangan & Cap Mudir ]</span>
            </div>
            <p className="font-black underline text-slate-950">{resolvedMudirName}</p>
            <p className="text-[10px] text-slate-500">Mudir Pesantren Insan Mandiri Cibubur</p>
          </div>
        </div>
      </div>
    </div>
  );
}
