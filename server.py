"""
server.py — HTTP server tipis (hanya routing).

Tidak ada logika bisnis di sini. Setiap route hanya memanggil fungsi di
queries.py (READ) atau commands.py (WRITE), lalu mengirim JSON.
Tujuannya: file ini tetap kecil & mudah dibaca.

Endpoint:
  GET  /api/ringkasan
  GET  /api/modul
  GET  /api/parameter?modul_id=
  GET  /api/santri
  GET  /api/skor?modul_id=&kode_santri=&jenis=
  GET  /api/n_gain?modul_id=
  GET  /api/ayat?modul_id=
  GET  /api/hafalan?modul_id=&kode_santri=
  POST /api/parameter         {modul_id, nama, ...}
  POST /api/santri            {kode_santri, nama, ...}
  POST /api/skor              {sesi_id, parameter_id, nilai, bukti}
  POST /api/hafalan           {kode_santri, ayat_id, ...}
"""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

import queries
import commands

# Folder web (HTML/CSS/JS) — dilayani apa adanya.
import os
WEB_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")


class Handler(BaseHTTPRequestHandler):
    # ---------- util ----------
    def _send_json(self, data, code=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _err(self, code, msg):
        self._send_json({"error": msg}, code)

    def _qs(self):
        return parse_qs(urlparse(self.path).query)

    def _body(self):
        length = int(self.headers.get("Content-Length", 0))
        if not length:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def _serve_static(self, path):
        # hanya file di dalam WEB_DIR; default index.html
        rel = path.lstrip("/") or "index.html"
        full = os.path.normpath(os.path.join(WEB_DIR, rel))
        if not full.startswith(WEB_DIR) or not os.path.isfile(full):
            self._err(404, "not found")
            return
        ext = os.path.splitext(full)[1]
        ctype = {".html": "text/html", ".css": "text/css",
                 ".js": "application/javascript", ".svg": "image/svg+xml"}.get(ext, "text/plain")
        with open(full, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    # ---------- routing ----------
    def do_GET(self):
        p = urlparse(self.path).path
        q = self._qs()

        if p.startswith("/api/"):
            return self._route_get(p, q)
        return self._serve_static(p)

    def _route_get(self, p, q):
        if p == "/api/ringkasan":
            return self._send_json(queries.ringkasan())
        if p == "/api/modul":
            return self._send_json(queries.list_modul())
        if p == "/api/parameter":
            return self._send_json(queries.get_parameter(int(q["modul_id"][0])))
        if p == "/api/santri":
            return self._send_json(queries.list_santri())
        if p == "/api/skor":
            return self._send_json(queries.get_skor(
                int(q["modul_id"][0]), q["kode_santri"][0], q["jenis"][0]))
        if p == "/api/n_gain":
            return self._send_json(queries.get_n_gain(int(q["modul_id"][0])))
        if p == "/api/ayat":
            return self._send_json(queries.get_ayat(int(q["modul_id"][0])))
        if p == "/api/hafalan":
            return self._send_json(queries.get_hafalan(
                int(q["modul_id"][0]), q["kode_santri"][0]))
        return self._err(404, "endpoint tidak dikenal")

    def do_POST(self):
        p = urlparse(self.path).path
        if not p.startswith("/api/"):
            return self._err(404, "not found")
        try:
            b = self._body()
            return self._route_post(p, b)
        except json.JSONDecodeError:
            return self._err(400, "body JSON tidak valid")
        except Exception as e:  # constraint DB (CHECK/trigger) → 400
            return self._err(400, str(e))

    def _route_post(self, p, b):
        if p == "/api/parameter":
            commands.tambah_parameter(int(b["modul_id"]), b["nama"],
                                      b.get("cara_ukur", ""), int(b.get("skala_min", 0)),
                                      int(b.get("skala_max", 4)))
            return self._send_json({"ok": True})
        if p == "/api/santri":
            commands.tambah_santri(b["kode_santri"], b["nama"], b.get("kelas", ""),
                                   b.get("level_program", ""), b.get("level_imam", ""))
            return self._send_json({"ok": True})
        if p == "/api/skor":
            commands.simpan_skor(int(b["sesi_id"]), int(b["parameter_id"]),
                                 int(b["nilai"]), b["bukti"])
            return self._send_json({"ok": True})
        if p == "/api/hafalan":
            commands.set_hafalan(b["kode_santri"], int(b["ayat_id"]),
                                 int(b.get("hafal", 0)), int(b.get("paham_makna", 0)),
                                 int(b.get("ditadaburi", 0)), int(b.get("dipraktikkan", 0)),
                                 b.get("tanggal", ""))
            return self._send_json({"ok": True})
        return self._err(404, "endpoint tidak dikenal")

    # biar log rapi
    def log_message(self, fmt, *args):
        pass


def main(port=8091):
    init = queries  # memastikan modul termuat
    from database import init_db
    init_db()
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Ma'had 5.0 (versi rapi) jalan di http://127.0.0.1:{port}")
    srv.serve_forever()


if __name__ == "__main__":
    main()