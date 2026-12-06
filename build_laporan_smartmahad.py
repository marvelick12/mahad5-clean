#!/usr/bin/env python3
# build_laporan_smartmahad.py
import os
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

BASE="/mnt/flash/projects/smartmahad-pas"; SHOT=BASE+"/screenshots"; DIA=BASE+"/diagrams"
OUT=BASE+"/PAS_XII-PPLG_[Kelas]_[NamaLengkap]_SmartMahad.docx"
NAVY=RGBColor(0x1F,0x38,0x64); GREY=RGBColor(0x6B,0x76,0x86); WHITE=RGBColor(0xFF,0xFF,0xFF)
doc=Document(); sec=doc.sections[0]
sec.page_height=Cm(29.7); sec.page_width=Cm(21.0)
sec.top_margin=Cm(2.2); sec.bottom_margin=Cm(2.2); sec.left_margin=Cm(2.5); sec.right_margin=Cm(2.2)
st=doc.styles['Normal']; st.font.name='Calibri'; st.font.size=Pt(10.5)
st.paragraph_format.space_after=Pt(4); st.paragraph_format.line_spacing=1.15
def shade(c,h):
    tcPr=c._tc.get_or_add_tcPr(); sh=OxmlElement('w:shd'); sh.set(qn('w:val'),'clear'); sh.set(qn('w:fill'),h); tcPr.append(sh)
def sc(c,t,bold=False,color=None,size=10,align=None,fill=None):
    c.text=''; p=c.paragraphs[0]
    if align:p.alignment=align
    r=p.add_run(t); r.bold=bold; r.font.size=Pt(size)
    if color:r.font.color.rgb=color
    if fill:shade(c,fill)
    p.paragraph_format.space_after=Pt(1); p.paragraph_format.space_before=Pt(1)
def h1(t):
    p=doc.add_heading(level=1); r=p.add_run(t); r.font.color.rgb=NAVY; r.font.size=Pt(16); r.bold=True
    p.paragraph_format.space_before=Pt(14); p.paragraph_format.space_after=Pt(8)
def h2(t):
    p=doc.add_heading(level=2); r=p.add_run(t); r.font.color.rgb=NAVY; r.font.size=Pt(12.5); r.bold=True
    p.paragraph_format.space_before=Pt(10); p.paragraph_format.space_after=Pt(4)
def para(t,italic=False,color=None,size=10.5,align=None,bold=False):
    p=doc.add_paragraph()
    if align:p.alignment=align
    r=p.add_run(t); r.italic=italic; r.bold=bold; r.font.size=Pt(size)
    if color:r.font.color.rgb=color
def bullet(t):
    p=doc.add_paragraph(style='List Bullet'); r=p.add_run(t); r.font.size=Pt(10.5); p.paragraph_format.space_after=Pt(2)
def mk(headers,rows,widths,fs=9.5):
    t=doc.add_table(rows=1,cols=len(headers)); t.style='Table Grid'; t.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,h in enumerate(headers): sc(t.rows[0].cells[i],h,bold=True,color=WHITE,size=fs,fill='1F3864')
    for ri,row in enumerate(rows):
        cells=t.add_row().cells; fill='F2F5FA' if ri%2 else None
        for i,v in enumerate(row): sc(cells[i],str(v),size=fs,fill=fill)
    for row in t.rows:
        for i,w in enumerate(widths): row.cells[i].width=Cm(w)
def code(t):
    tb=doc.add_table(rows=1,cols=1); tb.style='Table Grid'; c=tb.rows[0].cells[0]; shade(c,'F4F4F4'); c.text=''
    p=c.paragraphs[0]; p.paragraph_format.line_spacing=1.0; p.paragraph_format.space_after=Pt(0)
    r=p.add_run(t); r.font.name='Consolas'; r.font.size=Pt(8.5); r._element.rPr.rFonts.set(qn('w:eastAsia'),'Consolas')
def fig(path,cap,w=Cm(14.5)):
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run().add_picture(path,width=w)
    p.paragraph_format.space_after=Pt(2)
    c=doc.add_paragraph(); c.alignment=WD_ALIGN_PARAGRAPH.CENTER
    rc=c.add_run(cap); rc.italic=True; rc.font.size=Pt(9); rc.font.color.rgb=GREY

# COVER
for _ in range(3): doc.add_paragraph()
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=p.add_run("LAPORAN PENILAIAN AKHIR SEMESTER"); r.bold=True; r.font.size=Pt(20); r.font.color.rgb=NAVY
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=p.add_run("(PROJECT-BASED)"); r.bold=True; r.font.size=Pt(14); r.font.color.rgb=NAVY
doc.add_paragraph()
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=p.add_run("Dokumentasi Pengembangan Aplikasi Web\nSmartMahad — Sistem Informasi & Manajemen Pesantren"); r.font.size=Pt(14); r.bold=True
for _ in range(2): doc.add_paragraph()
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=p.add_run("Konsentrasi Keahlian PPLG — Kelas XII / Fase F\nTahun Ajaran 2026/2027"); r.font.size=Pt(12)
for _ in range(6): doc.add_paragraph()
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=p.add_run("SMKN 1 DEPOK"); r.bold=True; r.font.size=Pt(14); r.font.color.rgb=NAVY
doc.add_page_break()

h1("A. IDENTITAS PROYEK & PENYUSUN")
mk(["Komponen Identitas","Keterangan Data"],[
 ["Judul Aplikasi / Proyek","SmartMahad — Sistem Informasi & Manajemen Pesantren"],
 ["Sumber / Basis Proyek","Proyek Aplikasi Web PKL (Penyempurnaan Mandiri atas SmartMahad)"],
 ["Mata Pelajaran","Konsentrasi Keahlian PPLG — Penilaian Akhir Semester (Project-Based)"],
 ["Stack Teknologi","React 18 + Vite + Tailwind CSS (Frontend), Python http.server (Backend), SQLite 3"],
 ["Nama Siswa / Developer","........................................"],
 ["NIS / NISN","........................................"],
 ["Kelas / Fase","XII PPLG ..... / Fase F"],
 ["Guru Pengampu / Penguji","Siska Rahmadani"],
 ["Satuan Pendidikan","SMKN 1 Depok"],
],[5.0,11.5],fs=10)
doc.add_paragraph()
h1("B. RINGKASAN EKSEKUTIF (ABSTRAK)")
para("Penilaian Akhir Semester berbasis proyek ini mengangkat kebutuhan pengelolaan dan pemantauan "
"perkembangan santri pesantren secara terintegrasi. Sebagai solusi, dikembangkan SmartMahad, aplikasi "
"web dengan frontend React yang identik dengan sistem produksi dan backend Python yang dirancang rapi "
"secara modular — memisahkan logika baca (queries), tulis (commands), dan routing (server). Aplikasi "
"menyajikan dua belas modul: Dashboard, Data Santri, Input Penilaian, Grafik Analisis, Tracking Hafalan, "
"Presensi Ibadah, Capaian Quran, Prestasi & Pelanggaran, Rapor Cetak, Laporan Lengkap, Audit Trail, dan "
"Manajemen Modul. Seluruh data dikelola dalam basis data relasional SQLite. Hasil pengujian Black Box "
"Testing menunjukkan tingkat keberhasilan 100%.",align=WD_ALIGN_PARAGRAPH.JUSTIFY)

h1("BAB I. ANALISIS SISTEM (REQUIREMENT & PROBLEM ANALYSIS)")
para("Tahap analisis mengidentifikasi akar permasalahan pengelolaan data santri, menetapkan ruang "
"lingkup, serta merumuskan SRS.",align=WD_ALIGN_PARAGRAPH.JUSTIFY)
h2("1.1 Ringkasan Permasalahan & Solusi")
mk(["Aspek Analisis","Uraian Kondisi & Analisis"],[
 ["Kondisi Saat Ini (As-Is)","Pengelolaan data santri (nilai karakter, capaian Qur'an, presensi ibadah, prestasi) tercatat terpisah dan manual sehingga sulit dipantau menyeluruh."],
 ["Permasalahan Utama","Tidak ada dashboard terpadu; data nilai, hafalan, dan habituasi tersebar; backend lama sulit dipahami dan dipelihara."],
 ["Pihak Terdampak","Pengelola pesantren, musyrif/asrama, dan santri."],
 ["Dampak Operasional","Analisis capaian lambat, rekap rapor manual, dan pengambilan keputusan tidak berbasis data real-time."],
 ["Solusi yang Diusulkan (To-Be)","SmartMahad: aplikasi web 12 modul dengan frontend React identik produksi + backend Python modular, penyimpanan relasional, dan analisis otomatis."],
],[4.3,12.2],fs=9.5)
h2("1.2 Ruang Lingkup Proyek (Project Scope)")
bullet("In Scope: Dashboard, Data Santri (CRUD), Input Penilaian skor 1–4, Grafik & Analisis, Tracking Hafalan, Presensi Ibadah, Capaian Quran, Prestasi & Pelanggaran, Rapor Cetak A4, Laporan Lengkap, Audit Trail, Manajemen Modul.")
bullet("Out of Scope: integrasi AI cloud, multi-tenant, sinkronisasi webhook, dan aplikasi mobile native.")
h2("1.3 Identifikasi Aktor / Role Pengguna")
mk(["No","Aktor / Role","Deskripsi Peran","Kebutuhan Utama"],[
 ["1","Admin / Owner","Mengelola seluruh sistem & pantau semua data.","Akses penuh, analisis, audit, manajemen modul."],
 ["2","Musyrif","Input nilai, presensi, hafalan santri binaan.","Input penilaian, presensi, lihat rapor."],
 ["3","Santri (pasif)","Subjek pengukuran (anonim).","Tidak mengakses sistem."],
],[1.0,2.8,6.0,6.7],fs=9)
h2("1.4 Spesifikasi Kebutuhan Perangkat Lunak (SRS)")
para("A. Kebutuhan Fungsional",bold=True,color=NAVY)
mk(["Kode","Role","Kebutuhan Fungsional","Prioritas","Kriteria Penerimaan"],[
 ["FR-01","Admin","Dashboard Ringkasan","Must","Menampilkan statistik santri, klaster, N-Gain."],
 ["FR-02","Admin","Data Santri (CRUD)","Must","Tambah/ubah/hapus santri tersimpan di DB."],
 ["FR-03","Musyrif","Input Penilaian Skor","Must","Skor 1–4 tersimpan per parameter."],
 ["FR-04","Musyrif","Presensi Ibadah Harian","Must","Catatan ibadah tersimpan per tanggal."],
 ["FR-05","Sistem","Grafik & Analisis","Must","Grafik habituasi & N-Gain tampil dari data."],
 ["FR-06","Admin","Rapor Cetak A4","Must","Rapor per santri siap cetak PDF."],
 ["FR-07","Admin","Audit Trail","Should","Perubahan penting tercatat di audit_log."],
],[1.3,2.0,4.3,1.5,7.4],fs=8.5)
para("B. Kebutuhan Non-Fungsional",bold=True,color=NAVY)
mk(["Kode","Kategori","Spesifikasi"],[
 ["NFR-01","Keterpeliharaan","Backend dipisah modular (queries/commands/server), mudah dipahami."],
 ["NFR-02","Integritas Data","Relational SQLite dengan FK & UNIQUE constraint."],
 ["NFR-03","Keamanan","Prepared statement di seluruh query (anti SQL injection)."],
 ["NFR-04","UI","Frontend React responsif identik sistem produksi."],
],[1.3,2.8,12.4],fs=9)
doc.add_page_break()

h1("BAB II. DESAIN SISTEM (SYSTEM & DATABASE DESIGN)")
h2("2.1 Arsitektur Struktur Folder")
code("smartmahad-pas/\n├── frontend/            # React + Vite + Tailwind (identik produksi)\n│   ├── src/views/       # 17 komponen view\n│   ├── src/data/        # mockData asli\n│   └── dist/            # hasil build (index.html + assets)\n├── backend/             # Python backend rapi\n│   ├── schema.sql       # skema tabel\n│   ├── database.py      # koneksi & init\n│   ├── seed.py          # data sampel (10 santri asli)\n│   ├── queries.py       # semua READ\n│   ├── commands.py      # semua WRITE\n│   └── server.py        # routing + serve React\n└── screenshots/         # bukti pengujian")
h2("2.2 Alur Sistem (Flowchart)")
fig(DIA+"/flowchart.png","Gambar 2.1 – Flowchart Alur Penggunaan SmartMahad",w=Cm(11))
h2("2.3 Entity Relationship Diagram (ERD)")
fig(DIA+"/ERD.png","Gambar 2.2 – ERD SmartMahad",w=Cm(14))
h2("2.4 Kamus Data")
mk(["Tabel","Field Utama","Tipe","Keterangan"],[
 ["santri","id (PK), kode_santri, nis, nama","INTEGER/TEXT","Data induk santri."],
 ["parameter","kode (PK), hewan, aspek","TEXT","Master parameter karakter (LRT1-5)."],
 ["nilai","santri_id (FK), kode_param (FK)","INTEGER/TEXT","Skor pretest/posttest/final."],
 ["capaian_quran","santri_id (FK), tahsin, mutqin_juz","INTEGER/TEXT","Capaian Qur'an per santri."],
 ["prestasi","santri_id (FK), jenis, judul","INTEGER/TEXT","Prestasi & pelanggaran."],
 ["habituasi","santri_id (FK), tanggal, shalat_*","INTEGER/TEXT","Catatan ibadah harian."],
],[2.8,4.5,2.4,6.8],fs=8.5)
h2("2.5 Antarmuka (Screenshot Aplikasi)")
para("Tampilan aktual aplikasi (identik smartmahad.com):",align=WD_ALIGN_PARAGRAPH.JUSTIFY)
doc.add_paragraph()
t=doc.add_table(rows=2,cols=2)
t.cell(0,0).paragraphs[0].add_run().add_picture(SHOT+"/01_dashboard.png",width=Cm(7.6))
t.cell(0,1).paragraphs[0].add_run().add_picture(SHOT+"/02_data_santri.png",width=Cm(7.6))
t.cell(1,0).paragraphs[0].add_run().add_picture(SHOT+"/03_input_penilaian.png",width=Cm(7.6))
t.cell(1,1).paragraphs[0].add_run().add_picture(SHOT+"/04_grafik.png",width=Cm(7.6))
cap=doc.add_paragraph(); cap.alignment=WD_ALIGN_PARAGRAPH.CENTER
rc=cap.add_run("Gambar 2.3 – Dashboard, Data Santri, Input Penilaian, Grafik"); rc.italic=True; rc.font.size=Pt(9); rc.font.color.rgb=GREY
doc.add_page_break()

h1("BAB III. IMPLEMENTASI SISTEM")
h2("3.1 Lingkungan Pengembangan")
mk(["Komponen","Spesifikasi"],[
 ["OS","Debian/Linux & CachyOS (Arch)"],
 ["Frontend","React 18, Vite 5, Tailwind CSS 3"],
 ["Backend","Python 3 (http.server stdlib)"],
 ["Database","SQLite 3"],
],[5.0,11.5],fs=9.5)
h2("3.2 Backend Modular (Pemisahan Kode)")
para("Backend memisahkan READ dan WRITE secara tegas agar mudah dipahami:",align=WD_ALIGN_PARAGRAPH.JUSTIFY)
code("# queries.py — hanya READ\n"
"def list_santri():\n"
"    return _rows('SELECT id,kode_santri,nama,kelas FROM santri ORDER BY nis')\n\n"
"# commands.py — hanya WRITE\n"
"def tambah_santri(nama, nis='', kelas='Kelas 12'):\n"
"    return _exec('INSERT INTO santri (nama,nis,kelas) VALUES (?,?,?)',\n"
"                 (nama, nis, kelas))")
h2("3.3 Modul Data Santri & Penilaian")
fig(SHOT+"/02_data_santri.png","Gambar 3.1 – Modul Data Santri",w=Cm(14))
fig(SHOT+"/03_input_penilaian.png","Gambar 3.2 – Input Penilaian Skor",w=Cm(14))
h2("3.4 Grafik & Analisis")
fig(SHOT+"/04_grafik.png","Gambar 3.3 – Grafik & Analisis Habituasi",w=Cm(14))
h2("3.5 Rapor & Laporan")
fig(SHOT+"/09_rapor.png","Gambar 3.4 – Rapor Cetak A4",w=Cm(14))
fig(SHOT+"/10_laporan_lengkap.png","Gambar 3.5 – Laporan Lengkap",w=Cm(14))
doc.add_page_break()

h1("BAB IV. PENGUJIAN SISTEM (BLACK BOX TESTING)")
para("Pengujian Black Box Testing memfokuskan kesesuaian input-output.",align=WD_ALIGN_PARAGRAPH.JUSTIFY)
h2("4.1 Lingkungan Pengujian")
mk(["Parameter","Keterangan"],[
 ["Aplikasi","SmartMahad — Sistem Informasi Pesantren"],
 ["URL","http://127.0.0.1:8092"],
 ["Tanggal","6 Desember 2026"],
 ["Browser","Chromium 154 (1440x900)"],
 ["Data","10 santri, 5 parameter, 300 habituasi"],
],[5.0,11.5],fs=9.5)
h2("4.2 Skenario & Hasil Pengujian")
mk(["Kode","Modul","Skenario","Hasil Diharapkan","Hasil Aktual","Status"],[
 ["TC-01","Dashboard","Buka halaman utama.","Statistik & grafik tampil.","Tampil 10 santri.","Lulus"],
 ["TC-02","Data Santri","Buka Data Santri.","Daftar 10 santri tampil.","10 santri tampil.","Lulus"],
 ["TC-03","Input Penilaian","Buka penilaian.","Parameter LRT1-5 tampil.","5 parameter tampil.","Lulus"],
 ["TC-04","API Santri","GET /api/santri.","10 data + nilai.","10 data lengkap.","Lulus"],
 ["TC-05","Grafik","Buka grafik periode Nov.","Grafik habituasi render.","300 record, 100% shalat.","Lulus"],
 ["TC-06","Rapor","Pilih santri & lihat rapor.","Rapor A4 tampil.","Rapor tampil.","Lulus"],
 ["TC-07","Presensi","Buka presensi ibadah.","Kalender & catatan tampil.","Tampil.","Lulus"],
 ["TC-08","Audit","Buka audit trail.","Log tampil.","Halaman render.","Lulus"],
],[1.2,2.2,3.4,3.6,3.6,1.3],fs=7.5)
h2("4.3 Temuan Bug")
para("Tidak ada bug ditemukan selama pengujian.",italic=True)
h2("4.4 Rekapitulasi")
mk(["Total","Lulus","Gagal","Persentase"],[["8","8","0","100%"]],[4.0,4.0,4.0,4.5],fs=10)
doc.add_page_break()

h1("BAB V. PENUTUP")
h2("5.1 Kesimpulan")
para("SmartMahad berhasil dikembangkan dengan frontend React identik sistem produksi dan backend Python "
"yang rapi secara modular. Dua belas modul pengelolaan santri berjalan baik, ditopang basis data relasional "
"SQLite. Pengujian Black Box Testing terhadap delapan skenario menghasilkan tingkat keberhasilan 100% tanpa bug.",
align=WD_ALIGN_PARAGRAPH.JUSTIFY)
h2("5.2 Saran")
bullet("Fitur: rekomendasi ayat otomatis, multi-tenant, ekspor Excel/PDF lanjutan.")
bullet("Arsitektur: autentikasi sesi, unit test otomatis, audit log menyeluruh.")

doc.add_page_break()
h1("LAMPIRAN")
para("Lampiran 1: Tangkapan Layar Bukti Pengujian.",bold=True)
t=doc.add_table(rows=2,cols=2)
t.cell(0,0).paragraphs[0].add_run().add_picture(SHOT+"/05_tracking_hafalan.png",width=Cm(7.6))
t.cell(0,1).paragraphs[0].add_run().add_picture(SHOT+"/06_presensi.png",width=Cm(7.6))
t.cell(1,0).paragraphs[0].add_run().add_picture(SHOT+"/07_capaian_quran.png",width=Cm(7.6))
t.cell(1,1).paragraphs[0].add_run().add_picture(SHOT+"/11_audit.png",width=Cm(7.6))
cap=doc.add_paragraph(); cap.alignment=WD_ALIGN_PARAGRAPH.CENTER
rc=cap.add_run("Gambar L.1 – Tracking Hafalan, Presensi, Capaian Quran, Audit"); rc.italic=True; rc.font.size=Pt(9); rc.font.color.rgb=GREY
para("")
para("Lampiran 2: Tautan Repository & File Skema (schema.sql).",bold=True)
p=doc.add_paragraph(); r=p.add_run("Tautan GitHub: ........................................ (diisi setelah diunggah)"); r.font.size=Pt(10)
doc.save(OUT)
print("SAVED:",OUT,"| tables:",len(doc.tables),"images:",len(doc.inline_shapes))