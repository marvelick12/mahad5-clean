# Ma'had 5.0 — Sistem Pembinaan & Pengukuran Santri (Versi Kode Rapi)

Aplikasi web untuk mengelola modul pembinaan santri dan mengukur perkembangannya melalui
penilaian berskala 0–4, pencatatan hafalan empat tahap, serta perhitungan **N-Gain** otomatis.
Proyek ini merupakan penyempurnaan mandiri atas Ma'had 5.0 dengan **arsitektur kode yang rapi
dan modular** — mudah dipahami, bukan kode yang tercampur dalam satu file besar.

## Kenapa Versi Ini Lebih Mudah Dipahami

Kode dipecah tegas berdasarkan tanggung jawab, satu file satu tugas:

| File | Tanggung Jawab |
|------|----------------|
| `schema.sql` | Struktur tabel, constraint, trigger, dan view `n_gain` |
| `database.py` | Koneksi & inisialisasi database (idempoten) |
| `seed.py` | Mengisi data sampel |
| `queries.py` | **Semua operasi READ** (SELECT) |
| `commands.py` | **Semua operasi WRITE** (INSERT/UPDATE/DELETE) |
| `server.py` | HTTP server **tipis** — hanya routing, tanpa logika bisnis |
| `web/` | Frontend data-driven (HTML/CSS/JS terpisah) |

## Fitur Utama

- **Modul Pembinaan Modular** — tambah modul cukup INSERT, tanpa ubah kode.
- **Parameter Penilaian 0–4** — skor di luar rentang atau tanpa bukti **ditolak database** (CHECK).
- **Hafalan 4 Tahap** — hafal → paham makna → ditadaburi → dipraktikkan.
- **Posttest Terkunci** — posttest tidak bisa dibuat sebelum semua ayat selesai 4 tahap (trigger).
- **N-Gain Otomatis** — `(Post − Pre) / (Ideal − Pre)` dihitung view SQL.
- **Audit Log** — setiap perubahan skor/sesi tercatat otomatis (trigger).
- **Query Aman** — seluruh query memakai prepared statement (anti SQL injection).

## Akun / Data Uji

Data sampel (seed): 2 modul, 3 santri (`S-001`, `S-002`, `S-003`), sesi pretest.
Tidak memerlukan login pada versi rapi ini (fokus pada arsitektur & pengukuran).

## Teknologi

- Python 3 (standard library `http.server`) — tanpa dependensi eksternal
- SQLite 3
- HTML5, CSS3, JavaScript (Fetch API)

## Panduan Menjalankan Lokal

1. **Inisialisasi & isi data** (dari dalam folder `mahad5/`):
   ```bash
   python3 seed.py        # otomatis init_db() + isi sampel
   ```
2. **Jalankan server**:
   ```bash
   python3 server.py      # default http://127.0.0.1:8091
   ```
3. **Buka** `http://127.0.0.1:8091` di browser.

## Contoh Endpoint API

```
GET  /api/ringkasan
GET  /api/modul
GET  /api/parameter?modul_id=1
GET  /api/santri
GET  /api/skor?modul_id=1&kode_santri=S-001&jenis=posttest
GET  /api/n_gain?modul_id=1
POST /api/skor        {sesi_id, parameter_id, nilai, bukti}
POST /api/hafalan     {kode_santri, ayat_id, hafal, paham_makna, ditadaburi, dipraktikkan}
```

## Catatan

- Aturan berat (skor 0–4, bukti wajib, posttest terkunci) sengaja ditegakkan di **database**,
  bukan di form, agar tidak bisa dilewati lewat API/impor.
- `mahad5.db` adalah file database — hapus untuk reset, lalu jalankan `seed.py` lagi.