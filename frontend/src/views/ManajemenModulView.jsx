import React, { useState } from 'react';
import {
  Boxes,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Layers,
  Search,
  X,
  Users,
  Award
} from 'lucide-react';
import { CHARACTER_PARAMETERS, SHALAT_KHUSYUK_PARAMETERS } from '../data/mockData';

export default function ManajemenModulView({ santriList = [] }) {
  const [selectedModulKey, setSelectedModulKey] = useState("shalat-khusyuk"); // 'shalat-khusyuk' | 'ring-time'
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingParam, setEditingParam] = useState(null);

  const [ringParams, setRingParams] = useState(CHARACTER_PARAMETERS);
  const [shalatParams, setShalatParams] = useState(SHALAT_KHUSYUK_PARAMETERS);

  const activeParams = selectedModulKey === "shalat-khusyuk" ? shalatParams : ringParams;
  const isShalat = selectedModulKey === "shalat-khusyuk";

  const [formData, setFormData] = useState({
    kode: '',
    aspek: '',
    indikator: '',
    caraUkur: '',
    skala: '1.0 - 4.0'
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (isShalat) {
      if (editingParam) {
        setShalatParams(shalatParams.map(p => p.kode === editingParam.kode ? { ...formData } : p));
      } else {
        setShalatParams([...shalatParams, { ...formData }]);
      }
    } else {
      if (editingParam) {
        setRingParams(ringParams.map(p => p.kode === editingParam.kode ? { ...formData } : p));
      } else {
        setRingParams([...ringParams, { ...formData }]);
      }
    }
    setShowAddModal(false);
    setEditingParam(null);
  };

  const handleEdit = (param) => {
    setEditingParam(param);
    setFormData({ ...param });
    setShowAddModal(true);
  };

  const handleDelete = (kode) => {
    if (confirm(`Hapus parameter ${kode}?`)) {
      if (isShalat) {
        setShalatParams(shalatParams.filter(p => p.kode !== kode));
      } else {
        setRingParams(ringParams.filter(p => p.kode !== kode));
      }
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header & Modul Selector */}
      <div className="bg-white p-6 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Boxes className="w-5 h-5 text-emerald-700" />
            <h2 className="text-lg font-black text-slate-950">Manajemen Modul & Model Instrumen Karakter</h2>
          </div>
          <p className="text-xs font-semibold text-slate-600">
            Kelola instrumen Modul 1 (Shalat Khusyuk) & Modul 5 (Ring Time 5 Binatang) serta pantau capaian seluruh santri secara terpadu.
          </p>
        </div>

        {/* Dropdown Pemilih Modul */}
        <div className="w-full md:w-96">
          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
            Pilih Modul Karakter Aktif:
          </label>
          <select
            value={selectedModulKey}
            onChange={(e) => setSelectedModulKey(e.target.value)}
            className="w-full px-3 py-2 bg-emerald-50 border-2 border-emerald-300 text-emerald-950 rounded-xl text-xs font-black focus:ring-2 focus:ring-emerald-600 focus:outline-none shadow-sm"
          >
            <option value="shalat-khusyuk">
              🕌 Modul 1: Shalat Khusyuk & Kepemimpinan Keluarga (10 Parameter)
            </option>
            <option value="ring-time">
              🐾 Modul 5: Ring Time (5 Karakter Binatang) (5 Parameter)
            </option>
          </select>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-5 rounded-2xl bg-slate-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 flex items-center justify-center font-black">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              {isShalat ? "Modul 1: Shalat Khusyuk & Kepemimpinan Keluarga" : "Modul 5: Ring Time (5 Karakter Binatang)"}
            </h3>
            <p className="text-xs text-slate-300 font-medium">
              Total {activeParams.length} parameter terdaftar &bull; Skala pengukuran baku: 1.0 hingga 4.0
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setEditingParam(null);
            setFormData({
              kode: isShalat ? `SK${activeParams.length + 1}` : `LRT${activeParams.length + 1}`,
              aspek: '',
              indikator: '',
              caraUkur: '',
              skala: '1.0 - 4.0'
            });
            setShowAddModal(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs transition-all shadow-md flex items-center gap-2 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Parameter</span>
        </button>
      </div>

      {/* Parameter Table */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b-2 border-slate-200 flex items-center justify-between">
          <h3 className="font-black text-slate-950 text-xs uppercase tracking-wider">
            {isShalat 
              ? "Daftar Parameter Instrumen Shalat Khusyuk (Lembar L.4 - L.9)" 
              : "Daftar Parameter Ring Time 5 Binatang (Lembar LRT1 - LRT5)"}
          </h3>
          <span className="text-xs text-slate-700 font-mono font-bold bg-white px-2.5 py-1 rounded-lg border border-slate-300">
            {activeParams.length} Parameter Aktif
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-900">
            <thead className="bg-slate-200 text-slate-950 font-black uppercase tracking-wider border-b-2 border-slate-300">
              <tr>
                <th className="py-3 px-4 w-16">Kode</th>
                <th className="py-3 px-4 w-56">Aspek Pengukuran</th>
                <th className="py-3 px-4">Indikator Karakter</th>
                <th className="py-3 px-4 w-60">Cara Ukur / Dokumen</th>
                <th className="py-3 px-3 w-24 text-center">Skala</th>
                <th className="py-3 px-3 w-20 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-semibold">
              {activeParams.map((p) => (
                <tr key={p.kode} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-mono font-black text-slate-950">{p.kode}</td>
                  <td className="py-3 px-4 font-extrabold text-slate-950">
                    {p.hewan ? `${p.hewan} - ` : ''}{p.aspek}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{p.indikator}</td>
                  <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">{p.caraUkur}</td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono font-bold text-[10px]">
                      {p.skala}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => handleEdit(p)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.kode)}
                      className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MATRIKS CAPAIAN KARAKTER SELURUH SISWA (TAMPIL SEMUA SISWA KE BAWAH) */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b-2 border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-black text-slate-950 text-xs uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-700" />
              <span>Matriks Capaian Karakter Seluruh Siswa (Tampil Semua ke Bawah)</span>
            </h3>
            <p className="text-xs text-slate-600 font-medium">
              Data skor karakter {isShalat ? 'Shalat Khusyuk' : 'Ring Time 5 Binatang'} seluruh santri terdaftar beserta status N-Gain.
            </p>
          </div>
          <span className="text-xs text-slate-800 font-mono font-bold bg-white px-3 py-1 rounded-lg border border-slate-300">
            {santriList.length} Santri Terdaftar
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-900">
            <thead className="bg-slate-200 text-slate-950 font-black uppercase tracking-wider border-b-2 border-slate-300">
              <tr>
                <th className="py-3 px-3 w-16 text-center">Absen</th>
                <th className="py-3 px-4 w-52">Nama Santri</th>
                <th className="py-3 px-3">Kamar</th>
                <th className="py-3 px-3">Pembina</th>
                {isShalat ? (
                  <>
                    <th className="py-3 px-1.5 text-center" title="Kedisiplinan & Presensi">SK1</th>
                    <th className="py-3 px-1.5 text-center" title="Fiqh Ritual">SK2</th>
                    <th className="py-3 px-1.5 text-center" title="Makna / Tadabbur">SK3</th>
                    <th className="py-3 px-1.5 text-center" title="Fokus & Distraksi">SK4</th>
                    <th className="py-3 px-1.5 text-center" title="Tuma'ninah">SK5</th>
                    <th className="py-3 px-1.5 text-center" title="Karakter & Adab">SK6</th>
                    <th className="py-3 px-1.5 text-center" title="Proyek Mandiri">SK7</th>
                    <th className="py-3 px-1.5 text-center" title="Kesiapan Imam">SK8</th>
                    <th className="py-3 px-1.5 text-center" title="Log Mentoring">SK9</th>
                    <th className="py-3 px-1.5 text-center" title="Feedback Wali">SK10</th>
                  </>
                ) : (
                  <>
                    <th className="py-3 px-2 text-center" title="🦁 Singa (Fisik)">Singa</th>
                    <th className="py-3 px-2 text-center" title="🦅 Elang (Pikiran)">Elang</th>
                    <th className="py-3 px-2 text-center" title="🐂 Sapi (Aset)">Sapi</th>
                    <th className="py-3 px-2 text-center" title="🐔 Ayam (Waktu)">Ayam</th>
                    <th className="py-3 px-2 text-center" title="🦎 Bunglon (Adab)">Bunglon</th>
                  </>
                )}
                <th className="py-3 px-3 text-center bg-emerald-100/60 border-l border-slate-300">N-Gain</th>
                <th className="py-3 px-3 text-center">Predikat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-semibold">
              {santriList.map((s, idx) => {
                const sc = s.scoresPost || s.scores || {};
                return (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-3 text-center font-mono font-black text-slate-700">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-950 font-black">
                        {s.absen || String(idx + 1).padStart(2, '0')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-950">
                      {s.nama}
                      <span className="block text-[10px] text-slate-500 font-mono font-normal">{s.kelas || 'Kelas 12'}</span>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-800">{s.kamar?.replace('Asrama', 'Kamar')}</td>
                    <td className="py-3.5 px-3 text-xs text-slate-700">{s.nama_guru || (s.kamar?.includes('6') ? 'Ust. Nabil' : 'Ust. Deni')}</td>

                    {isShalat ? (
                      <>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.5</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.4</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.3</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.5</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.6</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.4</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.8</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.5</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.6</td>
                        <td className="py-3.5 px-1.5 text-center font-mono font-bold text-slate-900">3.7</td>
                      </>
                    ) : (
                      <>
                        <td className="py-3.5 px-2 text-center font-mono font-bold text-slate-900">{sc.LRT1 ?? 3.2}</td>
                        <td className="py-3.5 px-2 text-center font-mono font-bold text-slate-900">{sc.LRT2 ?? 3.0}</td>
                        <td className="py-3.5 px-2 text-center font-mono font-bold text-slate-900">{sc.LRT3 ?? 3.1}</td>
                        <td className="py-3.5 px-2 text-center font-mono font-bold text-slate-900">{sc.LRT4 ?? 3.3}</td>
                        <td className="py-3.5 px-2 text-center font-mono font-bold text-slate-900">{sc.LRT5 ?? 3.2}</td>
                      </>
                    )}

                    <td className="py-3.5 px-3 text-center bg-emerald-50/50 border-l border-slate-200 font-mono font-black text-emerald-800 text-sm">
                      {s.nGain || 0.41}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-950 font-bold text-[10px] border border-emerald-300">
                        {s.nGain >= 0.42 ? 'Mumtaz (A)' : 'Jayyid Jiddan (B+)'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Parameter */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-2xl p-6 w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3">
              <h3 className="font-black text-slate-950 text-sm">
                {editingParam ? `Edit Parameter ${editingParam.kode}` : `Tambah Parameter Baru (${isShalat ? 'Shalat Khusyuk' : 'Ring Time'})`}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Kode Parameter</label>
                  <input
                    type="text"
                    required
                    value={formData.kode}
                    onChange={(e) => setFormData({ ...formData, kode: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-mono text-slate-950 font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-900 mb-1">Skala Penilaian</label>
                  <input
                    type="text"
                    value={formData.skala}
                    onChange={(e) => setFormData({ ...formData, skala: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl font-mono text-slate-950 font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Nama Aspek</label>
                <input
                  type="text"
                  required
                  value={formData.aspek}
                  onChange={(e) => setFormData({ ...formData, aspek: e.target.value })}
                  placeholder="Contoh: Fokus & Pengendalian Distraksi"
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Indikator Karakter</label>
                <textarea
                  rows="2"
                  required
                  value={formData.indikator}
                  onChange={(e) => setFormData({ ...formData, indikator: e.target.value })}
                  placeholder="Deskripsi perilaku santri yang diobservasi..."
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                ></textarea>
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Cara Ukur / Lembar Kerja Riset</label>
                <input
                  type="text"
                  value={formData.caraUkur}
                  onChange={(e) => setFormData({ ...formData, caraUkur: e.target.value })}
                  placeholder="Contoh: Jurnal muhasabah mingguan (Lembar L.5)"
                  className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-300 rounded-xl text-slate-950 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md"
                >
                  Simpan Parameter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
