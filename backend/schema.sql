-- ============================================================
-- Skema Database — SmartMahad 5.0 (Insan Mandiri)
-- Versi rapi. DBMS: SQLite 3
-- Menyimpan data santri, parameter karakter, penilaian,
-- capaian quran, prestasi, pelanggaran, dan habituasi ibadah.
-- ============================================================
PRAGMA foreign_keys = ON;

-- 1. SANTRI — data induk santri (anonim via kode_santri, nama internal)
CREATE TABLE santri (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    kode_santri   TEXT UNIQUE,                 -- S-xxxx (anonim)
    nis           TEXT,
    nama          TEXT NOT NULL,
    kelas         TEXT DEFAULT 'Kelas 12',
    kamar         TEXT DEFAULT 'Kamar 5',
    klaster       TEXT DEFAULT 'Kuning',        -- Hijau | Kuning | Merah
    guru_id       TEXT,
    nama_guru     TEXT,
    no_wa_ortu    TEXT,
    kategori_quran TEXT DEFAULT 'Tahfidz',
    level_program TEXT,
    level_imam    TEXT,
    created_at    TEXT DEFAULT (datetime('now'))
);

-- 2. PARAMETER — master parameter karakter (5 hewan / 10 aspek)
CREATE TABLE parameter (
    kode      TEXT PRIMARY KEY,                -- LRT1..LRT5, SK1..SK10
    hewan     TEXT,
    aspek     TEXT,
    indikator TEXT,
    cara_ukur TEXT,
    skala     TEXT DEFAULT '1.0 - 4.0'
);

-- 3. NILAI — skor per santri per parameter (pretest/posttest/final)
CREATE TABLE nilai (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    santri_id    INTEGER NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
    kode_param   TEXT NOT NULL REFERENCES parameter(kode) ON DELETE CASCADE,
    pretest      REAL DEFAULT 0,
    posttest     REAL DEFAULT 0,
    final        REAL DEFAULT 0,
    UNIQUE (santri_id, kode_param)
);

-- 4. CAPAIAN_QURAN — capaian tahsin/tahfiz per santri
CREATE TABLE capaian_quran (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    santri_id     INTEGER NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
    tahsin        TEXT,
    jilid         TEXT,
    makhraj       TEXT,
    tajwid        TEXT,
    nilai_tahsin  INTEGER,
    mutqin_juz    TEXT,
    total_juz     INTEGER DEFAULT 0,
    hafalan_terakhir TEXT,
    UNIQUE (santri_id)
);

-- 5. PRESTASI — prestasi & kasus santri
CREATE TABLE prestasi (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    santri_id  INTEGER NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
    jenis      TEXT NOT NULL,                  -- 'prestasi' | 'pelanggaran'
    judul      TEXT NOT NULL,
    keterangan TEXT,
    tanggal    TEXT DEFAULT (datetime('now'))
);

-- 6. HABITUASI — catatan ibadah harian per santri per tanggal
CREATE TABLE habituasi (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    santri_id     INTEGER NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
    tanggal       TEXT NOT NULL,
    shalat_subuh  INTEGER DEFAULT 1,
    shalat_maghrib INTEGER DEFAULT 1,
    shalat_isya   INTEGER DEFAULT 1,
    shalat_tahajud INTEGER DEFAULT 0,
    puasa_sunnah  INTEGER DEFAULT 0,
    tidur_malam   INTEGER DEFAULT 1,
    UNIQUE (santri_id, tanggal)
);

-- 7. AUDIT_LOG — jejak perubahan penting
CREATE TABLE audit_log (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp  TEXT DEFAULT (datetime('now')),
    tabel      TEXT,
    aksi       TEXT,
    key_id     TEXT,
    nilai_lama TEXT,
    nilai_baru TEXT,
    operator   TEXT DEFAULT 'Sistem'
);

CREATE INDEX idx_nilai_santri ON nilai(santri_id);
CREATE INDEX idx_habituasi_santri ON habituasi(santri_id, tanggal);