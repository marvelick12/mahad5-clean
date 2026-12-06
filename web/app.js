// app.js — frontend data-driven (render penuh dari API)
(function () {
  'use strict';
  var API = '/api';
  var state = { modul: null };

  function get(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // ---- ringkasan header ----
  function loadRingkasan() {
    get(API + '/ringkasan').then(function (d) {
      el('ringkasan').innerHTML =
        '<div class="stat"><b>' + d.modul + '</b>Modul</div>' +
        '<div class="stat"><b>' + d.santri + '</b>Santri</div>' +
        '<div class="stat"><b>' + d.parameter + '</b>Parameter</div>' +
        '<div class="stat"><b>' + d.skor + '</b>Skor</div>';
    });
  }

  // ---- daftar modul ----
  function loadModul() {
    get(API + '/modul').then(function (rows) {
      if (!rows.length) { el('modulList').innerHTML = '<div class="empty">Belum ada modul aktif.</div>'; return; }
      el('modulList').innerHTML = rows.map(function (m) {
        return '<div class="modul-card" data-id="' + m.id + '">' +
          '<div class="kasus">' + esc(m.studi_kasus) + '</div>' +
          '<div class="tujuan">' + esc(m.tujuan) + '</div>' +
          '<div class="ayat-pangkal">' + esc(m.ayat_pangkal || '-') + '</div>' +
          '<span class="badge">v' + m.versi + ' &middot; ' + esc(m.status) + '</span>' +
          '</div>';
      }).join('');
      document.querySelectorAll('.modul-card').forEach(function (c) {
        c.addEventListener('click', function () { bukaModul(parseInt(c.dataset.id, 10)); });
      });
    });
  }

  // ---- buka detail modul ----
  function bukaModul(id) {
    state.modul = id;
    el('detailPanel').hidden = false;
    get(API + '/modul').then(function (rows) {
      var m = rows.filter(function (x) { return x.id === id; })[0];
      el('detailTitle').textContent = m ? (m.studi_kasus + ' — ' + m.tujuan) : 'Detail Modul';
    });
    loadParameter(); loadAyat(); loadSantri(); loadNGain();
    el('detailPanel').scrollIntoView({ behavior: 'smooth' });
  }

  // ---- tab: parameter ----
  function loadParameter() {
    get(API + '/parameter?modul_id=' + state.modul).then(function (rows) {
      el('tab-parameter').innerHTML = tabel(
        ['Urutan', 'Parameter', 'Cara Ukur', 'Skala'],
        rows.map(function (p) {
          return [p.urutan, esc(p.nama), esc(p.cara_ukur || '-'), p.skala_min + '–' + p.skala_max];
        }));
    });
  }

  // ---- tab: ayat ----
  function loadAyat() {
    get(API + '/ayat?modul_id=' + state.modul).then(function (rows) {
      el('tab-ayat').innerHTML = tabel(
        ['Surah', 'Ayat', 'Tema'],
        rows.map(function (a) { return [esc(a.surah), esc(a.ayat_ke), esc(a.tema)]; }));
    });
  }

  // ---- tab: santri & skor ----
  function loadSantri() {
    get(API + '/santri').then(function (rows) {
      el('tab-santri').innerHTML = tabel(
        ['Kode', 'Nama', 'Kelas', 'Program', 'Imam'],
        rows.map(function (s) {
          return [esc(s.kode_santri), esc(s.nama), esc(s.kelas || '-'),
                  esc(s.level_program || '-'), esc(s.level_imam || '-')];
        }));
    });
  }

  // ---- tab: N-Gain ----
  function loadNGain() {
    get(API + '/n_gain?modul_id=' + state.modul).then(function (rows) {
      if (!rows.length) { el('tab-ngain').innerHTML = '<div class="empty">Belum ada data N-Gain (butuh pretest & posttest).</div>'; return; }
      el('tab-ngain').innerHTML = tabel(
        ['Santri', 'Parameter', 'Pre', 'Post', 'N-Gain'],
        rows.map(function (n) {
          return [esc(n.kode_santri), esc(n.parameter), n.skor_pre, n.skor_post,
                  '<span class="pill">' + n.g + '</span>'];
        }));
    });
  }

  // ---- helper tabel ----
  function tabel(headers, rows) {
    if (!rows.length) return '<div class="empty">Tidak ada data.</div>';
    return '<table><thead><tr>' + headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  // ---- tab switching ----
  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.remove('active'); });
      document.querySelectorAll('.tab-body').forEach(function (x) { x.hidden = true; });
      t.classList.add('active');
      el('tab-' + t.dataset.tab).hidden = false;
    });
  });

  loadRingkasan();
  loadModul();
})();