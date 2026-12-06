"""
seed.py — isi data sampel SmartMahad (10 santri + 5 parameter karakter asli).
Data diambil dari mockData asli smartmahad.com. Idempoten.
"""
from database import get_db, init_db

# 5 Parameter Karakter (LRT1..LRT5) — dari mockData asli
PARAMETERS = [
    {
        "kode": "LRT1", "hewan": "Singa",
        "aspek": "Kesehatan & Fisik",
        "indikator": "Olahraga teratur, menjaga pola makan sehat, dan menjaga kebersihan diri.",
        "cara_ukur": "Pemeriksaan fisik mingguan dan kehadiran kegiatan olahraga.", "skala": "1.0 - 4.0",
    },
    {
        "kode": "LRT2", "hewan": "Elang",
        "aspek": "Fokus & Belajar",
        "indikator": "Konsentrasi saat kegiatan belajar mengajar (KBM) dan cepat tanggap.",
        "cara_ukur": "Observasi ustadz di kelas dan ketepatan waktu bangun tidur.", "skala": "1.0 - 4.0",
    },
    {
        "kode": "LRT3", "hewan": "Sapi",
        "aspek": "Tanggung Jawab & Aset",
        "indikator": "Merawat barang pribadi, kerapian kamar, dan bijak mengelola saku.",
        "cara_ukur": "Pemeriksaan kerapian lemari/ranjang dan buku catatan keuangan.", "skala": "1.0 - 4.0",
    },
    {
        "kode": "LRT4", "hewan": "Ayam",
        "aspek": "Kedisiplinan Waktu",
        "indikator": "Tepat waktu saat shalat berjamaah, halaqah, KBM, dan kegiatan asrama.",
        "cara_ukur": "Presensi kehadiran di masjid dan ruang kelas.", "skala": "1.0 - 4.0",
    },
    {
        "kode": "LRT5", "hewan": "Bunglon",
        "aspek": "Emosi & Adab",
        "indikator": "Pengendalian emosi, kesabaran, serta sopan santun kepada ustadz dan teman.",
        "cara_ukur": "Penilaian musyrif asrama dan catatan sikap harian.", "skala": "1.0 - 4.0",
    },
]

# 10 Santri asli — dari mockData asli
SANTRI = [
    {
        "kode_santri": "S-572f0937f060", "nis": "2025001",
        "nama": "Averous Muh Zhaffran M", "kelas": "Kelas 12",
        "kamar": "Kamar 6", "klaster": "Kuning",
        "guru_id": "nabil.a", "nama_guru": "Ust. Nabil Az-Zubaidi, Lc. M.Pd",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 3.2, "LRT2": 3, "LRT3": 3.1, "LRT4": 3.3, "LRT5": 3.2},
        "scoresPre": {"LRT1": 2, "LRT2": 2, "LRT3": 2, "LRT4": 2, "LRT5": 2},
        "scoresPost": {"LRT1": 3.5, "LRT2": 3.4, "LRT3": 3.3, "LRT4": 3.6, "LRT5": 3.4},
        "nGain": 0.42,
        "tahsin": "Mumtaz", "tahsinNilai": 94,
        "mutqinJuz": "Juz 30, 29, 28", "totalJuz": 5,
        "hafalanTerakhir": "QS. Al-Baqarah: 1-50 (Hal 1-8)",
    },
    {
        "kode_santri": "S-feba7d1c0158", "nis": "2025002",
        "nama": "Ahmad Faryya Ghazi", "kelas": "Kelas 12",
        "kamar": "Kamar 6", "klaster": "Kuning",
        "guru_id": "nabil.a", "nama_guru": "Ust. Nabil Az-Zubaidi, Lc. M.Pd",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 3, "LRT2": 3, "LRT3": 2.9, "LRT4": 3.2, "LRT5": 3},
        "scoresPre": {"LRT1": 2, "LRT2": 1.8, "LRT3": 2, "LRT4": 2, "LRT5": 2},
        "scoresPost": {"LRT1": 3.3, "LRT2": 3.2, "LRT3": 3.4, "LRT4": 3.5, "LRT5": 3.2},
        "nGain": 0.4,
        "tahsin": "Mumtaz", "tahsinNilai": 91,
        "mutqinJuz": "Juz 30, 29", "totalJuz": 4,
        "hafalanTerakhir": "QS. Ali 'Imran: 1-30 (Hal 50-54)",
    },
    {
        "kode_santri": "S-0f882108150c", "nis": "2025003",
        "nama": "Darfarell Jepri Ananda", "kelas": "Kelas 12",
        "kamar": "Kamar 6", "klaster": "Kuning",
        "guru_id": "nabil.a", "nama_guru": "Ust. Nabil Az-Zubaidi, Lc. M.Pd",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 3.1, "LRT2": 3, "LRT3": 2.8, "LRT4": 3.2, "LRT5": 3.1},
        "scoresPre": {"LRT1": 2, "LRT2": 2, "LRT3": 1.9, "LRT4": 2.1, "LRT5": 2},
        "scoresPost": {"LRT1": 3.4, "LRT2": 3.3, "LRT3": 3.2, "LRT4": 3.5, "LRT5": 3.4},
        "nGain": 0.41,
        "tahsin": "Jayyid Jiddan", "tahsinNilai": 88,
        "mutqinJuz": "Juz 30, 29", "totalJuz": 4,
        "hafalanTerakhir": "QS. An-Nisa: 1-25 (Hal 77-81)",
    },
    {
        "kode_santri": "S-ed318fff9788", "nis": "2025004",
        "nama": "Dhirgham Nafi' Arhab A", "kelas": "Kelas 12",
        "kamar": "Kamar 6", "klaster": "Kuning",
        "guru_id": "nabil.a", "nama_guru": "Ust. Nabil Az-Zubaidi, Lc. M.Pd",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 2.9, "LRT2": 3.1, "LRT3": 2.8, "LRT4": 3, "LRT5": 2.9},
        "scoresPre": {"LRT1": 1.9, "LRT2": 2.2, "LRT3": 1.8, "LRT4": 2, "LRT5": 2},
        "scoresPost": {"LRT1": 3.2, "LRT2": 3.5, "LRT3": 3.1, "LRT4": 3.3, "LRT5": 3.2},
        "nGain": 0.39,
        "tahsin": "Jayyid Jiddan", "tahsinNilai": 87,
        "mutqinJuz": "Juz 30", "totalJuz": 3,
        "hafalanTerakhir": "QS. Al-Ma'idah: 1-20 (Hal 106-110)",
    },
    {
        "kode_santri": "S-5d98e16c3477", "nis": "2025005",
        "nama": "Fathir Athallah", "kelas": "Kelas 12",
        "kamar": "Kamar 5", "klaster": "Kuning",
        "guru_id": "deni.s", "nama_guru": "Ust. Deni Supriatna, S.Ag",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 3.2, "LRT2": 3, "LRT3": 3, "LRT4": 3.1, "LRT5": 3.2},
        "scoresPre": {"LRT1": 2.1, "LRT2": 2, "LRT3": 2, "LRT4": 2.1, "LRT5": 2.2},
        "scoresPost": {"LRT1": 3.5, "LRT2": 3.3, "LRT3": 3.4, "LRT4": 3.5, "LRT5": 3.6},
        "nGain": 0.44,
        "tahsin": "Mumtaz", "tahsinNilai": 95,
        "mutqinJuz": "Juz 30, 29, 28", "totalJuz": 5,
        "hafalanTerakhir": "QS. Al-An'am: 1-40 (Hal 128-133)",
    },
    {
        "kode_santri": "S-48b0eb8f62a0", "nis": "2025006",
        "nama": "Muhammad Adlan Dinata", "kelas": "Kelas 12",
        "kamar": "Kamar 5", "klaster": "Kuning",
        "guru_id": "deni.s", "nama_guru": "Ust. Deni Supriatna, S.Ag",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 3, "LRT2": 3.1, "LRT3": 2.9, "LRT4": 3, "LRT5": 3.1},
        "scoresPre": {"LRT1": 2, "LRT2": 2.1, "LRT3": 2, "LRT4": 2.1, "LRT5": 2.1},
        "scoresPost": {"LRT1": 3.3, "LRT2": 3.5, "LRT3": 3.2, "LRT4": 3.4, "LRT5": 3.3},
        "nGain": 0.42,
        "tahsin": "Mumtaz", "tahsinNilai": 92,
        "mutqinJuz": "Juz 30, 29", "totalJuz": 4,
        "hafalanTerakhir": "QS. Al-A'raf: 1-30 (Hal 151-155)",
    },
    {
        "kode_santri": "S-9d8dd243c566", "nis": "2025007",
        "nama": "Muhammad fadil Viotama", "kelas": "Kelas 12",
        "kamar": "Kamar 6", "klaster": "Kuning",
        "guru_id": "nabil.a", "nama_guru": "Ust. Nabil Az-Zubaidi, Lc. M.Pd",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 3.3, "LRT2": 3.1, "LRT3": 3.2, "LRT4": 3.2, "LRT5": 3.3},
        "scoresPre": {"LRT1": 2.2, "LRT2": 2, "LRT3": 2.1, "LRT4": 2.2, "LRT5": 2.2},
        "scoresPost": {"LRT1": 3.6, "LRT2": 3.4, "LRT3": 3.5, "LRT4": 3.5, "LRT5": 3.6},
        "nGain": 0.45,
        "tahsin": "Mumtaz", "tahsinNilai": 96,
        "mutqinJuz": "Juz 30, 29, 28, 27", "totalJuz": 6,
        "hafalanTerakhir": "QS. Al-Anfal: 1-40 (Hal 177-182)",
    },
    {
        "kode_santri": "S-64b618177150", "nis": "2025008",
        "nama": "Muh Rifat Ramadhan P. W", "kelas": "Kelas 12",
        "kamar": "Kamar 5", "klaster": "Kuning",
        "guru_id": "deni.s", "nama_guru": "Ust. Deni Supriatna, S.Ag",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 2.8, "LRT2": 2.9, "LRT3": 2.7, "LRT4": 2.9, "LRT5": 2.9},
        "scoresPre": {"LRT1": 1.8, "LRT2": 2, "LRT3": 1.8, "LRT4": 2, "LRT5": 1.9},
        "scoresPost": {"LRT1": 3.1, "LRT2": 3.2, "LRT3": 3, "LRT4": 3.2, "LRT5": 3.1},
        "nGain": 0.38,
        "tahsin": "Jayyid", "tahsinNilai": 80,
        "mutqinJuz": "Juz 30", "totalJuz": 2,
        "hafalanTerakhir": "QS. At-Taubah: 1-20 (Hal 187-190)",
    },
    {
        "kode_santri": "S-bed244ea63a6", "nis": "2025009",
        "nama": "Razan Al Ghany", "kelas": "Kelas 12",
        "kamar": "Kamar 5", "klaster": "Kuning",
        "guru_id": "deni.s", "nama_guru": "Ust. Deni Supriatna, S.Ag",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 2.9, "LRT2": 3, "LRT3": 2.8, "LRT4": 3, "LRT5": 2.9},
        "scoresPre": {"LRT1": 1.9, "LRT2": 2, "LRT3": 1.8, "LRT4": 2.1, "LRT5": 1.9},
        "scoresPost": {"LRT1": 3.2, "LRT2": 3.3, "LRT3": 3.1, "LRT4": 3.3, "LRT5": 3.2},
        "nGain": 0.4,
        "tahsin": "Jayyid Jiddan", "tahsinNilai": 89,
        "mutqinJuz": "Juz 30, 29", "totalJuz": 4,
        "hafalanTerakhir": "QS. Yunus: 1-25 (Hal 208-211)",
    },
    {
        "kode_santri": "S-4ca053acc8e0", "nis": "2025010",
        "nama": "Rizki Jazillah", "kelas": "Kelas 12",
        "kamar": "Kamar 5", "klaster": "Kuning",
        "guru_id": "deni.s", "nama_guru": "Ust. Deni Supriatna, S.Ag",
        "no_wa_ortu": "-", "kategori_quran": "Tahfidz",
        "scores": {"LRT1": 2.9, "LRT2": 3.1, "LRT3": 2.8, "LRT4": 2.9, "LRT5": 3},
        "scoresPre": {"LRT1": 1.9, "LRT2": 2.2, "LRT3": 1.8, "LRT4": 1.9, "LRT5": 2},
        "scoresPost": {"LRT1": 3.2, "LRT2": 3.5, "LRT3": 3.1, "LRT4": 3.2, "LRT5": 3.3},
        "nGain": 0.41,
        "tahsin": "Jayyid Jiddan", "tahsinNilai": 88,
        "mutqinJuz": "Juz 30", "totalJuz": 3,
        "hafalanTerakhir": "QS. Hud: 1-20 (Hal 221-224)",
    },
]


def seed():
    init_db()
    conn = get_db()
    try:
        if conn.execute("SELECT COUNT(*) FROM santri").fetchone()[0] > 0:
            print("Data sudah ada, seed dilewati.")
            return
        # parameter
        for p in PARAMETERS:
            conn.execute(
                "INSERT OR IGNORE INTO parameter (kode,hewan,aspek,indikator,cara_ukur,skala) "
                "VALUES (?,?,?,?,?,?)",
                (p["kode"], p["hewan"], p["aspek"], p["indikator"], p["cara_ukur"], p["skala"]),
            )
        # santri + nilai + capaian
        for s in SANTRI:
            cur = conn.execute(
                "INSERT INTO santri (kode_santri,nis,nama,kelas,kamar,klaster,guru_id,nama_guru,no_wa_ortu,kategori_quran) "
                "VALUES (?,?,?,?,?,?,?,?,?,?)",
                (s["kode_santri"], s["nis"], s["nama"], s["kelas"], s["kamar"], s["klaster"],
                 s["guru_id"], s["nama_guru"], s["no_wa_ortu"], "Tahfidz"),
            )
            sid = cur.lastrowid
            scores = s.get("scores") or {}
            pre = s.get("scoresPre") or {}
            post = s.get("scoresPost") or {}
            for pk in scores.keys():
                conn.execute(
                    "INSERT OR IGNORE INTO nilai (santri_id,kode_param,pretest,posttest,final) "
                    "VALUES (?,?,?,?,?)",
                    (sid, pk, pre.get(pk, 0), post.get(pk, 0), scores.get(pk, 0)),
                )
            conn.execute(
                "INSERT OR IGNORE INTO capaian_quran "
                "(santri_id,tahsin,jilid,makhraj,tajwid,nilai_tahsin,mutqin_juz,total_juz,hafalan_terakhir) "
                "VALUES (?,?,?,?,?,?,?,?,?)",
                (sid, s.get("tahsin"), "", "", "", s.get("tahsinNilai"),
                 s.get("mutqinJuz"), s.get("totalJuz"), s.get("hafalanTerakhir")),
            )
        conn.commit()
        print(f"Seed selesai: {len(PARAMETERS)} parameter, {len(SANTRI)} santri + nilai + capaian.")
    finally:
        conn.close()


if __name__ == "__main__":
    seed()
