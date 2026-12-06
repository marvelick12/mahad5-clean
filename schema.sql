-- ============================================================
-- Skema Database — Sistem Pembinaan & Pengukuran Ma'had 5.0
-- Versi rapi (modular). DBMS: SQLite 3
--
-- Prinsip: studi kasus & tujuan = DATA, bukan kode.
-- Tambah modul pembinaan cukup INSERT, tanpa ubah kode aplikasi.
-- ============================================================

PRAGMA foreign_keys = ON;

-- ------------------------------------------------------------
-- 1. MASTER MODUL PEMBINAAN
--    Sumbu utama: pasangan (studi_kasus, tujuan) bebas.
-- ------------------------------------------------------------
CREATE TABLE modul (
    id           INTEGER PRIMARY KEY,
    studi_kasus  TEXT NOT NULL,                 -- Shalat Khusyuk | Tahfizh Qur'an | Tadabbur
    tujuan       TEXT NOT NULL,                 -- Kepemimpinan | Kedisiplinan | Berbakti pada Orang Tua
    ayat_pangkal TEXT,
    status       TEXT NOT NULL DEFAULT 'draft'
                 CHECK (status IN ('draft','aktif','arsip')),
    versi        INTEGER NOT NULL DEFAULT 1,
    UNIQUE (studi_kasus, tujuan)
);

-- ------------------------------------------------------------
-- 2. AYAT — tiap modul punya ayat yang dihafal & diamalkan
-- ------------------------------------------------------------
CREATE TABLE ayat (
    id       INTEGER PRIMARY KEY,
    modul_id INTEGER NOT NULL REFERENCES modul(id) ON DELETE CASCADE,
    surah    TEXT NOT NULL,
    ayat_ke  TEXT NOT NULL,
    tema     TEXT NOT NULL,                      -- selaras dengan tujuan modul
    UNIQUE (modul_id, surah, ayat_ke)
);

-- ------------------------------------------------------------
-- 3. PARAMETER — isi/indikator yang diukur dalam sebuah modul
-- ------------------------------------------------------------
CREATE TABLE parameter (
    id           INTEGER PRIMARY KEY,
    modul_id     INTEGER NOT NULL REFERENCES modul(id) ON DELETE CASCADE,
    urutan       INTEGER NOT NULL,
    nama         TEXT NOT NULL,
    cara_ukur    TEXT,
    worksheet_id TEXT,
    skala_min    INTEGER NOT NULL DEFAULT 0,
    skala_max    INTEGER NOT NULL DEFAULT 4,
    UNIQUE (modul_id, urutan)
);

-- ------------------------------------------------------------
-- 4. KELOMPOK — one-group pretest-posttest (satu perlakuan)
-- ------------------------------------------------------------
CREATE TABLE kelompok (
    id        INTEGER PRIMARY KEY,
    modul_id  INTEGER NOT NULL REFERENCES modul(id) ON DELETE CASCADE,
    nama      TEXT NOT NULL,
    perlakuan INTEGER NOT NULL DEFAULT 1
);

-- ------------------------------------------------------------
-- 5. SANTRI — identitas anonim (kode_santri, BUKAN nama asli)
-- ------------------------------------------------------------
CREATE TABLE santri (
    kode_santri   TEXT PRIMARY KEY,             -- anonim, bukan nama
    nama          TEXT,                          -- hanya untuk internal pengelola
    kelas         TEXT,
    kelompok_id   INTEGER REFERENCES kelompok(id) ON DELETE SET NULL,
    level_program TEXT,
    level_imam    TEXT
);

-- ------------------------------------------------------------
-- 6. SESI UKUR — pretest / midline / posttest per santri
-- ------------------------------------------------------------
CREATE TABLE sesi_ukur (
    id           INTEGER PRIMARY KEY,
    modul_id     INTEGER NOT NULL REFERENCES modul(id) ON DELETE CASCADE,
    kode_santri  TEXT NOT NULL REFERENCES santri(kode_santri) ON DELETE CASCADE,
    jenis        TEXT NOT NULL CHECK (jenis IN ('pretest','midline','posttest')),
    tanggal      TEXT NOT NULL,
    UNIQUE (modul_id, kode_santri, jenis)
);

-- ------------------------------------------------------------
-- 7. SKOR — nilai 0..4 per parameter, WAJIB disertai bukti
-- ------------------------------------------------------------
CREATE TABLE skor (
    sesi_id      INTEGER NOT NULL REFERENCES sesi_ukur(id) ON DELETE CASCADE,
    parameter_id INTEGER NOT NULL REFERENCES parameter(id) ON DELETE CASCADE,
    nilai        INTEGER NOT NULL CHECK (nilai BETWEEN 0 AND 4),
    bukti        TEXT NOT NULL CHECK (length(trim(bukti)) > 0),
    PRIMARY KEY (sesi_id, parameter_id)
);

-- ------------------------------------------------------------
-- 8. HAFALAN — rantai 4 tahap per ayat (hafal → praktik)
-- ------------------------------------------------------------
CREATE TABLE hafalan (
    kode_santri  TEXT NOT NULL REFERENCES santri(kode_santri) ON DELETE CASCADE,
    ayat_id      INTEGER NOT NULL REFERENCES ayat(id) ON DELETE CASCADE,
    hafal        INTEGER NOT NULL DEFAULT 0,
    paham_makna  INTEGER NOT NULL DEFAULT 0,
    ditadaburi   INTEGER NOT NULL DEFAULT 0,
    dipraktikkan INTEGER NOT NULL DEFAULT 0,
    tanggal      TEXT,
    PRIMARY KEY (kode_santri, ayat_id)
);

-- ------------------------------------------------------------
-- 9. AUDIT LOG — tiap perubahan skor & sesi tercatat otomatis
-- ------------------------------------------------------------
CREATE TABLE audit_log (
    id      INTEGER PRIMARY KEY,
    waktu   TEXT NOT NULL DEFAULT (datetime('now')),
    tabel   TEXT NOT NULL,
    aksi    TEXT NOT NULL,
    kunci   TEXT,
    lama    TEXT,
    baru    TEXT
);

-- ============================================================
-- TRIGGER — aturan penting ditegakkan di level database
-- ============================================================

-- 9a. Catat setiap INSERT skor
CREATE TRIGGER trg_skor_tambah AFTER INSERT ON skor
BEGIN
    INSERT INTO audit_log (tabel, aksi, kunci, baru)
    VALUES ('skor', 'INSERT', NEW.sesi_id || ':' || NEW.parameter_id, NEW.nilai);
END;

-- 9b. Catat setiap UPDATE skor
CREATE TRIGGER trg_skor_ubah AFTER UPDATE ON skor
BEGIN
    INSERT INTO audit_log (tabel, aksi, kunci, lama, baru)
    VALUES ('skor', 'UPDATE', NEW.sesi_id || ':' || NEW.parameter_id, OLD.nilai, NEW.nilai);
END;

-- 9c. Catat setiap INSERT sesi ukur
CREATE TRIGGER trg_sesi_tambah AFTER INSERT ON sesi_ukur
BEGIN
    INSERT INTO audit_log (tabel, aksi, kunci, baru)
    VALUES ('sesi_ukur', 'INSERT', NEW.kode_santri || ':' || NEW.jenis, NEW.tanggal);
END;

-- 9d. Posttest TERKUNCI sampai semua ayat modul selesai 4 tahap
CREATE TRIGGER trg_posttest_terkunci BEFORE INSERT ON sesi_ukur
WHEN NEW.jenis = 'posttest'
BEGIN
    SELECT RAISE(ABORT, 'posttest terkunci: hafalan ayat modul belum penuh 4 tahap')
    WHERE (SELECT COUNT(*) FROM ayat a
           WHERE a.modul_id = NEW.modul_id
             AND NOT EXISTS (SELECT 1 FROM hafalan h
                             WHERE h.ayat_id = a.id
                               AND h.kode_santri = NEW.kode_santri
                               AND h.hafal = 1 AND h.paham_makna = 1
                               AND h.ditadaburi = 1 AND h.dipraktikkan = 1)) > 0
       OR NOT EXISTS (SELECT 1 FROM ayat a WHERE a.modul_id = NEW.modul_id);
END;

-- ============================================================
-- VIEW — N-Gain = (Post - Pre) / (Ideal - Pre), Ideal = skala_max
-- ============================================================
CREATE VIEW n_gain AS
SELECT pr.kode_santri,
       pr.modul_id,
       p.id      AS parameter_id,
       p.nama    AS parameter,
       spr.nilai AS skor_pre,
       spo.nilai AS skor_post,
       ROUND((spo.nilai - spr.nilai) * 1.0 / NULLIF(p.skala_max - spr.nilai, 0), 3) AS g
FROM sesi_ukur pr
JOIN sesi_ukur po ON po.modul_id = pr.modul_id
                 AND po.kode_santri = pr.kode_santri
                 AND po.jenis = 'posttest'
JOIN skor spr ON spr.sesi_id = pr.id
JOIN skor spo ON spo.sesi_id = po.id AND spo.parameter_id = spr.parameter_id
JOIN parameter p ON p.id = spr.parameter_id
WHERE pr.jenis = 'pretest';