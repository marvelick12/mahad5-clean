"""
server.py — HTTP server SmartMahad (routing saja, tipis).

- Menyajikan frontend React (folder frontend/dist) untuk semua path non-/api.
- Meneruskan /api/* ke queries.py (GET) atau commands.py (POST).
Tidak ada logika bisnis di file ini.
"""
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

import queries
import commands

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIST_DIR = os.path.join(os.path.dirname(BASE_DIR), "frontend", "dist")


class Handler(BaseHTTPRequestHandler):
    def _json(self, data, code=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _err(self, code, msg):
        self._json({"error": msg}, code)

    def _body(self):
        n = int(self.headers.get("Content-Length", 0))
        return json.loads(self.rfile.read(n).decode("utf-8")) if n else {}

    def _static(self, path):
        rel = path.lstrip("/") or "index.html"
        full = os.path.normpath(os.path.join(DIST_DIR, rel))
        if not full.startswith(DIST_DIR) or not os.path.isfile(full):
            # SPA fallback -> index.html
            full = os.path.join(DIST_DIR, "index.html")
        ext = os.path.splitext(full)[1]
        ctype = {".html": "text/html", ".js": "application/javascript",
                 ".css": "text/css", ".svg": "image/svg+xml"}.get(ext, "application/octet-stream")
        with open(full, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    # ---------- GET ----------
    def do_GET(self):
        u = urlparse(self.path); p = u.path; q = parse_qs(u.query)
        if not p.startswith("/api/"):
            return self._static(p)
        try:
            return self._get(p, q)
        except Exception as e:
            return self._err(500, str(e))

    def _get(self, p, q):
        g = lambda k, d=None: (q.get(k, [d])[0])
        if p == "/api/me":            return self._json(queries.me())
        if p == "/api/santri":        return self._json(queries.santri_lengkap())
        if p == "/api/parameter":     return self._json(queries.list_parameter())
        if p == "/api/capaian_quran": return self._json(queries.list_capaian_quran())
        if p == "/api/prestasi":      return self._json(queries.list_prestasi())
        if p == "/api/pelanggaran":   return self._json(queries.list_pelanggaran())
        if p == "/api/rapor":         return self._json(queries.get_rapor(g("kode_santri"), g("nis")))
        if p == "/api/periode_tersedia": return self._json(queries.periode_tersedia())
        if p == "/api/laporan/grafik":
            return self._json(queries.laporan_grafik(g("start"), g("end"), g("kode_santri"), g("kelas"), g("kamar")))
        if p == "/api/monitoring_musyrif": return self._json(queries.monitoring_musyrif())
        if p == "/api/pbq/riwayat":   return self._json(queries.pbq_riwayat())
        if p == "/api/audit":         return self._json(queries.audit_list())
        if p == "/api/presensi/pekanan": return self._json([])
        if p == "/api/presensi":      return self._json([])
        return self._err(404, "endpoint tidak dikenal: " + p)

    # ---------- POST ----------
    def do_POST(self):
        u = urlparse(self.path); p = u.path
        if not p.startswith("/api/"):
            return self._err(404, "not found")
        try:
            b = self._body()
            return self._post(p, b)
        except Exception as e:
            return self._err(400, str(e))

    def _post(self, p, b):
        if p == "/api/logout":        return self._json({"ok": True})
        if p == "/api/santri":
            sid = commands.tambah_santri(b.get("nama",""), b.get("nis",""), b.get("kelas","Kelas 12"),
                                         b.get("kamar","Kamar 5"), b.get("klaster","Kuning"),
                                         b.get("guru_id",""), b.get("nama_guru",""), b.get("no_wa_ortu",""))
            return self._json({"ok": True, "id": sid})
        if p == "/api/santri/update":
            commands.update_santri(int(b["id"]), **b); return self._json({"ok": True})
        if p in ("/api/santri/hapus", "/api/santri/delete"):
            commands.hapus_santri(int(b["id"])); return self._json({"ok": True})
        if p == "/api/santri/klaster":
            commands.set_klaster(int(b["id"]), b["klaster"]); return self._json({"ok": True})
        if p == "/api/santri/kategori":
            commands.kategori_quran(int(b["id"]), b["kategori"]); return self._json({"ok": True})
        if p == "/api/prestasi":
            pid = commands.tambah_prestasi(int(b["santri_id"]), b.get("jenis","prestasi"),
                                           b.get("judul",""), b.get("keterangan",""))
            return self._json({"ok": True, "id": pid})
        if p == "/api/prestasi/hapus":
            commands.hapus_prestasi(int(b["id"])); return self._json({"ok": True})
        if p == "/api/pelanggaran":
            pid = commands.tambah_prestasi(int(b["santri_id"]), "pelanggaran", b.get("judul",""), b.get("keterangan",""))
            return self._json({"ok": True, "id": pid})
        if p == "/api/pelanggaran/hapus":
            commands.hapus_prestasi(int(b["id"])); return self._json({"ok": True})
        if p == "/api/capaian_quran":
            commands.tambah_capaian(int(b["santri_id"]), **b); return self._json({"ok": True})
        if p == "/api/presensi":
            commands.catat_habituasi(int(b["santri_id"]), b["tanggal"], **b); return self._json({"ok": True})
        if p == "/api/pbq/rekomendasi":  return self._json({"ok": True, "kandidat": []})
        if p == "/api/pbq/pilih":        return self._json({"ok": True})
        if p == "/api/upload_excel":     return self._json({"ok": True, "import": 0})
        if p == "/api/santri/sync_sheets": return self._json({"ok": True})
        return self._err(404, "endpoint tidak dikenal: " + p)

    def log_message(self, *a):
        pass


def main(port=8092):
    from database import init_db
    init_db()
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"SmartMahad 5.0 ( PAS ) jalan di http://127.0.0.1:{port}")
    print(f"Frontend: {DIST_DIR}")
    srv.serve_forever()


if __name__ == "__main__":
    main()