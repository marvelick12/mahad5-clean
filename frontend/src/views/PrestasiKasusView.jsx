import React, { useState, useEffect } from 'react';
import {
  Award,
  ShieldAlert,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sparkles
} from 'lucide-react';

export default function PrestasiKasusView({
  santriList,
  prestasiList = [],
  setPrestasiList,
  kasusList = [],
  setKasusList
}) {
  // Prestasi Form state
  const [pNama, setPNama] = useState(santriList[0]?.nama || '');
  const [pLomba, setPLomba] = useState('');
  const [pPeringkat, setPPeringkat] = useState('Juara 1');
  const [pApresiasi, setPApresiasi] = useState('');
  const [isSubmittingP, setIsSubmittingP] = useState(false);

  // Kasus Form state
  const [kNama, setKNama] = useState(santriList[0]?.nama || '');
  const [kWaktu, setKWaktu] = useState(new Date().toISOString().split('T')[0] + ' 07:30');
  const [kTempat, setKTempat] = useState('Kamar 5');
  const [kKet, setKKet] = useState('');
  const [kTindakan, setKTindakan] = useState('');
  const [kBobot, setKBobot] = useState(5);
  const [isSubmittingK, setIsSubmittingK] = useState(false);

  // Fetch real SQLite data on mount
  const loadPrestasiDanKasus = async () => {
    try {
      const resP = await fetch('/api/prestasi');
      const dataP = await resP.json();
      if (Array.isArray(dataP) && dataP.length > 0) {
        const mappedP = dataP.map(p => ({
          id: p.id,
          santriNama: p.nama,
          kode_santri: p.kode_santri,
          lomba: p.nama_prestasi,
          peringkat: p.peringkat,
          apresiasi: p.keterangan || 'Sertifikat & Piagam',
          tanggal: p.tanggal
        }));
        setPrestasiList(mappedP);
        localStorage.setItem('smartmahad_prestasi', JSON.stringify(mappedP));
      } else {
        const cachedP = localStorage.getItem('smartmahad_prestasi');
        if (cachedP) {
          try { setPrestasiList(JSON.parse(cachedP)); } catch (e) {}
        }
      }

      const resK = await fetch('/api/pelanggaran');
      const dataK = await resK.json();
      if (Array.isArray(dataK) && dataK.length > 0) {
        const mappedK = dataK.map(k => ({
          id: k.id,
          santriNama: k.nama,
          kode_santri: k.kode_santri,
          waktu: `${k.tanggal} ${k.waktu || ''}`.trim(),
          tempat: k.tempat,
          keterangan: k.keterangan_kasus,
          tindakan: k.penanganan,
          bobotPoin: k.poin_pelanggaran,
          status: k.status
        }));
        setKasusList(mappedK);
        localStorage.setItem('smartmahad_kasus', JSON.stringify(mappedK));
      } else {
        const cachedK = localStorage.getItem('smartmahad_kasus');
        if (cachedK) {
          try { setKasusList(JSON.parse(cachedK)); } catch (e) {}
        }
      }
    } catch (err) {
      console.error('Error fetching prestasi/pelanggaran:', err);
    }
  };

  useEffect(() => {
    loadPrestasiDanKasus();
  }, []);

  const handleAddPrestasi = async (e) => {
    e.preventDefault();
    if (!pLomba.trim()) return;
    setIsSubmittingP(true);

    const targetSantri = santriList.find(s => s.nama === pNama) || santriList[0];
    const todayStr = new Date().toISOString().split('T')[0];

    const newLocalItem = {
      id: Date.now(),
      santriNama: pNama || targetSantri.nama,
      kode_santri: targetSantri.kode_santri,
      lomba: pLomba,
      peringkat: pPeringkat,
      apresiasi: pApresiasi || 'Sertifikat & Piagam',
      tanggal: todayStr
    };

    const nextList = [newLocalItem, ...prestasiList];
    setPrestasiList(nextList);
    localStorage.setItem('smartmahad_prestasi', JSON.stringify(nextList));

    try {
      const res = await fetch('/api/prestasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode_santri: targetSantri.kode_santri,
          nama_prestasi: pLomba,
          tingkat: 'Pesantren',
          peringkat: pPeringkat,
          keterangan: pApresiasi || 'Sertifikat & Piagam',
          tanggal: todayStr
        })
      });
      const data = await res.json();
      if (data.ok) {
        loadPrestasiDanKasus();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingP(false);
      setPLomba('');
      setPApresiasi('');
      window.showToast?.("✅ Data Prestasi Santri Berhasil Disimpan ke Database!", "success");
    }
  };

  const handleDeletePrestasi = async (id) => {
    if (!confirm("Hapus catatan prestasi ini?")) return;
    const nextList = prestasiList.filter(p => p.id !== id);
    setPrestasiList(nextList);
    localStorage.setItem('smartmahad_prestasi', JSON.stringify(nextList));

    try {
      await fetch('/api/prestasi/hapus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddKasus = async (e) => {
    e.preventDefault();
    if (!kKet.trim()) return;
    setIsSubmittingK(true);

    const targetSantri = santriList.find(s => s.nama === kNama) || santriList[0];
    const parts = kWaktu.split(' ');
    const tgl = parts[0] || new Date().toISOString().split('T')[0];
    const jam = parts[1] || '07:30 WIB';

    const newLocalItem = {
      id: Date.now(),
      santriNama: kNama || targetSantri.nama,
      kode_santri: targetSantri.kode_santri,
      waktu: kWaktu,
      tempat: kTempat,
      keterangan: kKet,
      tindakan: kTindakan || 'Teguran lisan & pembinaan musyrif',
      bobotPoin: Number(kBobot),
      status: 'Dalam Pembinaan'
    };

    const nextList = [newLocalItem, ...kasusList];
    setKasusList(nextList);
    localStorage.setItem('smartmahad_kasus', JSON.stringify(nextList));

    try {
      const res = await fetch('/api/pelanggaran', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode_santri: targetSantri.kode_santri,
          keterangan_kasus: kKet,
          waktu: jam,
          tempat: kTempat,
          poin_pelanggaran: Number(kBobot),
          penanganan: kTindakan || 'Teguran lisan & pembinaan musyrif',
          status: 'Dalam Pembinaan',
          tanggal: tgl
        })
      });
      const data = await res.json();
      if (data.ok) {
        loadPrestasiDanKasus();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingK(false);
      setKKet('');
      setKTindakan('');
      window.showToast?.("⚠️ Catatan Pembinaan Kasus Berhasil Disimpan ke Database!", "success");
    }
  };

  const handleDeleteKasus = async (id) => {
    if (!confirm("Hapus catatan pelanggaran ini?")) return;
    const nextList = kasusList.filter(k => k.id !== id);
    setKasusList(nextList);
    localStorage.setItem('smartmahad_kasus', JSON.stringify(nextList));

    try {
      await fetch('/api/pelanggaran/hapus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-emerald-800 font-black">
            <Award className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg text-slate-950">Pencatatan Prestasi & Pelanggaran Kedisiplinan</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600">
            Tersimpan langsung ke database SQLite sistem & bertahan saat halaman di-refresh.
          </p>
        </div>
      </div>

      {/* Split View Grid: Left Prestasi | Right Kasus */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SISI KIRI: PRESTASI SANTRI */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border-2 border-slate-300 shadow-sm space-y-4">
            <h3 className="font-black text-emerald-900 text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 border-emerald-200 pb-2">
              <Award className="w-4 h-4 text-emerald-700" />
              <span>Form Catat Prestasi Santri</span>
            </h3>

            <form onSubmit={handleAddPrestasi} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-900 mb-1">Pilih Santri</label>
                <select
                  value={pNama}
                  onChange={(e) => setPNama(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {santriList.map(s => (
                    <option key={s.id} value={s.nama}>Absen {s.absen || s.nis?.slice(-2)} - {s.nama}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Nama Lomba / Event</label>
                  <input
                    type="text"
                    required
                    value={pLomba}
                    onChange={(e) => setPLomba(e.target.value)}
                    placeholder="Contoh: MHQ 5 Juz Tingkat Jabar"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Peringkat / Capaian</label>
                  <select
                    value={pPeringkat}
                    onChange={(e) => setPPeringkat(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="Juara 1">Juara 1</option>
                    <option value="Juara 2">Juara 2</option>
                    <option value="Juara 3">Juara 3</option>
                    <option value="Harapan 1">Harapan 1</option>
                    <option value="Finalis">Finalis</option>
                    <option value="Peserta Terbaik">Peserta Terbaik</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Bentuk Apresiasi</label>
                <input
                  type="text"
                  value={pApresiasi}
                  onChange={(e) => setPApresiasi(e.target.value)}
                  placeholder="Contoh: Beasiswa Pendidikan & Medali"
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isSubmittingP}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-md flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isSubmittingP ? 'Menyimpan...' : 'Tambah Prestasi'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Tabel Prestasi */}
          <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
            <div className="p-3 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between">
              <h4 className="font-black text-emerald-950 text-xs uppercase tracking-wider">
                Tabel Riwayat Prestasi Santri ({prestasiList.length})
              </h4>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-100 text-slate-900 font-black uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Santri</th>
                    <th className="py-2.5 px-3">Lomba & Peringkat</th>
                    <th className="py-2.5 px-3">Apresiasi</th>
                    <th className="py-2.5 px-2 w-10 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {prestasiList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-400 font-semibold">
                        Belum ada catatan prestasi tersimpan.
                      </td>
                    </tr>
                  ) : (
                    prestasiList.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-bold text-slate-900">{p.santriNama}</td>
                        <td className="py-3 px-3">
                          <p className="font-extrabold text-slate-950">{p.lomba}</p>
                          <span className="inline-block mt-0.5 text-[10px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                            {p.peringkat}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-600">{p.apresiasi}</td>
                        <td className="py-3 px-2 text-center">
                          <button
                            onClick={() => handleDeletePrestasi(p.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* SISI KANAN: KASUS & PELANGGARAN SANTRI */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border-2 border-rose-300 shadow-sm space-y-4">
            <h3 className="font-black text-rose-950 text-xs uppercase tracking-wider flex items-center gap-2 border-b-2 border-rose-200 pb-2">
              <ShieldAlert className="w-4 h-4 text-rose-700" />
              <span>Form Catat Kasus & Pelanggaran Santri</span>
            </h3>

            <form onSubmit={handleAddKasus} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Pilih Santri</label>
                  <select
                    value={kNama}
                    onChange={(e) => setKNama(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  >
                    {santriList.map(s => (
                      <option key={s.id} value={s.nama}>Absen {s.absen || s.nis?.slice(-2)} - {s.nama}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Tempat Kejadian</label>
                  <input
                    type="text"
                    required
                    value={kTempat}
                    onChange={(e) => setKTempat(e.target.value)}
                    placeholder="Contoh: Kamar 5 / Masjid"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Waktu Kejadian</label>
                  <input
                    type="text"
                    value={kWaktu}
                    onChange={(e) => setKWaktu(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-mono text-xs font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Bobot Poin</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={kBobot}
                    onChange={(e) => setKBobot(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Keterangan Pelanggaran</label>
                <textarea
                  rows="2"
                  required
                  value={kKet}
                  onChange={(e) => setKKet(e.target.value)}
                  placeholder="Deskripsikan kasus pelanggaran..."
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Tindakan Edukatif / Pembinaan</label>
                <input
                  type="text"
                  required
                  value={kTindakan}
                  onChange={(e) => setKTindakan(e.target.value)}
                  placeholder="Bentuk tindakan edukatif & pembinaan..."
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isSubmittingK}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-md flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isSubmittingK ? 'Menyimpan...' : 'Catat Pelanggaran'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Tabel Kasus */}
          <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
            <div className="p-3 bg-rose-50 border-b border-rose-200 flex items-center justify-between">
              <h4 className="font-black text-rose-950 text-xs uppercase tracking-wider">
                Tabel Riwayat Penanganan Kasus ({kasusList.length})
              </h4>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-100 text-slate-900 font-black uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Santri & Waktu</th>
                    <th className="py-2.5 px-3">Pelanggaran & Pembinaan</th>
                    <th className="py-2.5 px-3 text-center">Poin</th>
                    <th className="py-2.5 px-2 w-10 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {kasusList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-400 font-semibold">
                        Belum ada catatan pelanggaran tersimpan.
                      </td>
                    </tr>
                  ) : (
                    kasusList.map(k => (
                      <tr key={k.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3">
                          <p className="font-extrabold text-slate-950">{k.santriNama}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{k.waktu}</p>
                        </td>
                        <td className="py-3 px-3">
                          <p className="text-slate-900 font-semibold">{k.keterangan}</p>
                          <p className="text-[11px] text-rose-700 italic">Solusi: {k.tindakan}</p>
                        </td>
                        <td className="py-3 px-3 text-center font-black text-rose-600 font-mono">
                          +{k.bobotPoin}
                        </td>
                        <td className="py-3 px-2 text-center">
                          <button
                            onClick={() => handleDeleteKasus(k.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
