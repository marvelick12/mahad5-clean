"""
seed.py — isi data sampel (idempoten).

Jalankan sekali setelah init_db() untuk mengisi contoh modul pembinaan,
parameter, santri, sesi ukur, dan skor. Aman dijalankan berulang.
"""
from database import get_db, init_db

# Contoh 2 modul pembinaan dengan parameter & ayat.
MODUL = [
    {
        "studi_kasus": "Shalat Khusyuk",
        "tujuan": "Kedisiplinan",
        "ayat_pangkal": "QS. Al-Mu'minun: 1-2",
        "parameter": ["Fokus pandangan", "Ketenangan gerak", "Kesadaran waktu"],
        "ayat": [("Al-Mu'minun", "1-2", "Disiplin dalam ibadah")],
    },
    {
        "studi_kasus": "Tahfizh Qur'an",
        "tujuan": "Kepemimpinan",
        "ayat_pangkal": "QS. Al-Baqarah: 286",
        "parameter": ["Ketepatan hafalan", "Tartil bacaan", "Pemahaman makna"],
        "ayat": [("Al-Baqarah", "286", "Tanggung jawab & kepemimpinan")],
    },
]

SANTRI = [
    ("S-001", "Santri A", "Kelas 7", "Pemula", "Ibtida'i"),
    ("S-002", "Santri B", "Kelas 8", "Menengah", "Mutawassit"),
    ("S-003", "Santri C", "Kelas 7", "Pemula", "Ibtida'i"),
]


def seed():
    init_db()
    conn = get_db()
    try:
        # cegah dobel-seed
        if conn.execute("SELECT COUNT(*) FROM modul").fetchone()[0] > 0:
            print("Data sudah ada, seed dilewati.")
            return

        for m in MODUL:
            cur = conn.execute(
                "INSERT INTO modul (studi_kasus, tujuan, ayat_pangkal, status) VALUES (?,?,?,'aktif')",
                (m["studi_kasus"], m["tujuan"], m["ayat_pangkal"]),
            )
            mid = cur.lastrowid

            for i, nama in enumerate(m["parameter"], start=1):
                conn.execute(
                    "INSERT INTO parameter (modul_id, urutan, nama, cara_ukur, skala_min, skala_max) "
                    "VALUES (?,?,?,?,0,4)",
                    (mid, i, nama, "Observasi terstruktur"),
                )

            for surah, ke, tema in m["ayat"]:
                conn.execute(
                    "INSERT INTO ayat (modul_id, surah, ayat_ke, tema) VALUES (?,?,?,?)",
                    (mid, surah, ke, tema),
                )

            # satu kelompok per modul
            kg = conn.execute(
                "INSERT INTO kelompok (modul_id, nama, perlakuan) VALUES (?,?,1)",
                (mid, "Kelompok Utama"),
            ).lastrowid

            # santri + sesi pretest untuk tiap santri
            for kode, nama, kelas, prog, imam in SANTRI:
                conn.execute(
                    "INSERT OR IGNORE INTO santri (kode_santri, nama, kelas, kelompok_id, level_program, level_imam) "
                    "VALUES (?,?,?,?,?,?)",
                    (kode, nama, kelas, kg, prog, imam),
                )
                conn.execute(
                    "INSERT OR IGNORE INTO sesi_ukur (modul_id, kode_santri, jenis, tanggal) "
                    "VALUES (?,?,'pretest','2026-11-01')",
                    (mid, kode),
                )

        conn.commit()
        print("Seed selesai: 2 modul, 3 santri, sesi pretest dibuat.")
    finally:
        conn.close()


if __name__ == "__main__":
    seed()