# SmartMahad — Sistem Informasi & Manajemen Pesantren (PAS XII PPLG)

Aplikasi web pengelolaan dan pemantauan perkembangan santri pesantren. **Frontend React identik
dengan sistem produksi smartmahad.com** (17 komponen view, Tailwind CSS), dipasangkan dengan
**backend Python yang rapi dan modular** — logika baca, tulis, dan routing dipisah tegas agar
mudah dipahami (bukan satu file raksasa).

## Kenapa Backend Ini Rapi

Satu file satu tanggung jawab:

| File | Tanggung Jawab |
|------|----------------|
| `backend/schema.sql` | Struktur tabel, constraint, index |
| `backend/database.py` | Koneksi & inisialisasi DB (idempoten) |
| `backend/seed.py` | Isi data sampel (10 santri + 5 parameter asli) |
| `backend/queries.py` | **Semua operasi READ** (SELECT) |
| `backend/commands.py` | **Semua operasi WRITE** (INSERT/UPDATE/DELETE) |
| `backend/server.py` | HTTP server **tipis** — routing + serve React, tanpa logika bisnis |

## Fitur (12 Modul)

Dashboard · Data Santri (CRUD) · Input Penilaian Skor · Grafik & Analisis · Tracking Hafalan ·
Presensi Ibadah · Capaian Quran · Prestasi & Pelanggaran · Rapor Cetak A4 · Laporan Lengkap ·
Audit Trail · Manajemen Modul.

## Teknologi

- **Frontend:** React 18, Vite 5, Tailwind CSS 3, Recharts, Lucide Icons
- **Backend:** Python 3 (standard library `http.server`) — tanpa dependensi eksternal
- **Database:** SQLite 3

## Menjalankan di Laptop (CachyOS / Linux)

Syarat: `python3` sudah ada (bawaan CachyOS). Frontend **sudah ter-build** (folder `frontend/dist`),
jadi tidak perlu Node/npm untuk menjalankan.

```bash
cd backend
python3 seed.py      # inisialisasi DB + isi data sampel (sekali saja)
python3 server.py    # jalankan server di http://127.0.0.1:8092
```

Buka **http://127.0.0.1:8092** di browser. Selesai.

> Ingin mengubah frontend (opsional, butuh Node): `cd frontend && npm install && npm run build`,
> lalu jalankan backend seperti biasa.

## Akun / Data Uji

Data sampel: 10 santri (Kelas 12), 5 parameter karakter (LRT1–LRT5), 300 catatan habituasi.
Login default: `admin-imc` (pengelola / owner).

## Endpoint API

```
GET  /api/me
GET  /api/santri
GET  /api/parameter
GET  /api/capaian_quran
GET  /api/prestasi
GET  /api/pelanggaran
GET  /api/rapor?kode_santri=
GET  /api/laporan/grafik?start=&end=
GET  /api/periode_tersedia
GET  /api/monitoring_musyrif
GET  /api/audit
POST /api/santri | /api/santri/update | /api/prestasi | /api/presensi | ...
```

## Catatan

- Seluruh query memakai prepared statement (anti SQL injection).
- `backend/smartmahad.db` adalah file database — hapus untuk reset, lalu `python3 seed.py` lagi.
- Frontend `dist/` adalah hasil build identik dari source React yang ada di `frontend/src/`.