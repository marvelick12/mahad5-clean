"""
queries.py — semua operasi READ (SELECT) untuk SmartMahad.

Satu fungsi per endpoint GET. Semua query parameterized (anti SQL injection).
"""
from database import get_db


def _rows(sql, params=()):
    conn = get_db()
    try:
        return [dict(r) for r in conn.execute(sql, params).fetchall()]
    finally:
        conn.close()


def _one(sql, params=()):
    conn = get_db()
    try:
        r = conn.execute(sql, params).fetchone()
        return dict(r) if r else None
    finally:
        conn.close()


# ---------- auth ----------
def me():
    return {
        "login": True, "user": "admin-imc", "peran": "pengelola",
        "nama": "Admin Insan Mandiri", "is_supervisor": True,
        "tenant": {"id": "insan-mandiri", "nama": "Insan Mandiri"},
    }


# ---------- santri ----------
def list_santri():
    return _rows(
        "SELECT id, kode_santri, nis, nama, kelas, kamar, klaster, guru_id, nama_guru, "
        "no_wa_ortu, kategori_quran FROM santri ORDER BY CAST(nis AS INTEGER)")


def santri_lengkap():
    """Santri + nilai + capaian digabung (dipakai view yang butuh detail)."""
    out = []
    for s in list_santri():
        sid = s["id"]
        nilai = _rows("SELECT kode_param, pretest, posttest, final FROM nilai WHERE santri_id=?", (sid,))
        scores = {n["kode_param"]: n["final"] for n in nilai}
        scoresPre = {n["kode_param"]: n["pretest"] for n in nilai}
        scoresPost = {n["kode_param"]: n["posttest"] for n in nilai}
        cap = _one("SELECT * FROM capaian_quran WHERE santri_id=?", (sid,)) or {}
        s["scores"] = scores
        s["scoresPre"] = scoresPre
        s["scoresPost"] = scoresPost
        s["absen"] = (s["nis"] or "")[-2:]
        s["statusText"] = {"Hijau": "Mandiri / Siap", "Merah": "Butuh Intervensi"}.get(s["klaster"], "Pasif / Cukup")
        s["tahsin"] = cap.get("tahsin")
        s["tahsinNilai"] = cap.get("nilai_tahsin")
        s["mutqinJuz"] = cap.get("mutqin_juz")
        s["totalJuz"] = cap.get("total_juz")
        s["hafalanTerakhir"] = cap.get("hafalan_terakhir")
        # N-Gain rata-rata
        pres = list(scoresPre.values()); posts = list(scoresPost.values())
        if pres and posts:
            s["nGain"] = round(sum((p - pr) / (4 - pr) if (4 - pr) else 0 for pr, p in zip(pres, posts)) / len(pres), 3)
        else:
            s["nGain"] = 0.0
        out.append(s)
    return out


# ---------- parameter ----------
def list_parameter():
    return _rows("SELECT kode, hewan, aspek, indikator, cara_ukur AS caraUkur, skala FROM parameter ORDER BY kode")


# ---------- capaian quran ----------
def list_capaian_quran():
    return _rows(
        "SELECT c.*, s.nama, s.nis, s.kelas FROM capaian_quran c "
        "JOIN santri s ON s.id=c.santri_id ORDER BY s.nis")


# ---------- prestasi / pelanggaran ----------
def list_prestasi():
    return _rows(
        "SELECT p.*, s.nama, s.nis FROM prestasi p JOIN santri s ON s.id=p.santri_id "
        "WHERE p.jenis='prestasi' ORDER BY p.id DESC")


def list_pelanggaran():
    return _rows(
        "SELECT p.*, s.nama, s.nis FROM prestasi p JOIN santri s ON s.id=p.santri_id "
        "WHERE p.jenis='pelanggaran' ORDER BY p.id DESC")


# ---------- habituasi / rapor ----------
def get_rapor(kode_santri=None, nis=None):
    s = None
    if kode_santri:
        s = _one("SELECT * FROM santri WHERE kode_santri=?", (kode_santri,))
    elif nis:
        s = _one("SELECT * FROM santri WHERE nis=?", (nis,))
    if not s:
        s = _one("SELECT * FROM santri LIMIT 1")
    sid = s["id"]
    rows = _rows("SELECT * FROM habituasi WHERE santri_id=? ORDER BY tanggal", (sid,))
    total = len(rows)
    def sm(k): return sum(r[k] or 0 for r in rows)
    return {
        "santri": {"nama": s["nama"], "nis": s["nis"], "kode_santri": s["kode_santri"]},
        "habituasi": {
            "total_hari": total,
            "shalat_subuh": sm("shalat_subuh"), "shalat_maghrib": sm("shalat_maghrib"),
            "shalat_isya": sm("shalat_isya"), "shalat_tahajud": sm("shalat_tahajud"),
            "puasa_sunnah": sm("puasa_sunnah"), "tidur_malam": sm("tidur_malam"),
        },
        "periode": {"start": rows[0]["tanggal"] if rows else None,
                     "end": rows[-1]["tanggal"] if rows else None},
    }


def periode_tersedia():
    return _rows("SELECT substr(tanggal,1,7) AS bulan, COUNT(*) AS jumlah FROM habituasi GROUP BY bulan ORDER BY bulan DESC")


def laporan_grafik(start=None, end=None, kode_santri=None, kelas=None, kamar=None):
    where = ["1=1"]; p = []
    if start: where.append("h.tanggal>=?"); p.append(start)
    if end: where.append("h.tanggal<=?"); p.append(end)
    if kode_santri and kode_santri != "semua": where.append("s.kode_santri=?"); p.append(kode_santri)
    if kelas and kelas != "Semua": where.append("s.kelas=?"); p.append(kelas)
    if kamar and kamar != "Semua": where.append("s.kamar=?"); p.append(kamar)
    rows = _rows(
        "SELECT h.*, s.nama FROM habituasi h JOIN santri s ON s.id=h.santri_id WHERE " + " AND ".join(where),
        tuple(p))
    total = len(rows)
    def sm(k): return sum(r[k] or 0 for r in rows)
    hari = total or 1
    return {
        "ok": True,
        "summary": {
            "total_records": total,
            "total_santri": len({r["nama"] for r in rows}),
            "shalat_pct": round((sm("shalat_subuh")+sm("shalat_maghrib")+sm("shalat_isya"))/(hari*3)*100, 1),
            "rawatib_pct": 0.0, "tahajud_pct": round(sm("shalat_tahajud")/hari*100, 1),
            "puasa_pct": round(sm("puasa_sunnah")/hari*100, 1),
        },
        "daily": rows[-30:],
    }


def monitoring_musyrif():
    return _rows(
        "SELECT guru_id, nama_guru, COUNT(*) AS jml_santri FROM santri GROUP BY guru_id, nama_guru")


def pbq_riwayat():
    return _rows("SELECT * FROM pbq_riwayat ORDER BY id DESC") if _table_exists("pbq_riwayat") else []


def audit_list():
    return _rows("SELECT * FROM audit_log ORDER BY id DESC LIMIT 100")


def _table_exists(name):
    conn = get_db()
    try:
        return conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name=?", (name,)).fetchone() is not None
    finally:
        conn.close()