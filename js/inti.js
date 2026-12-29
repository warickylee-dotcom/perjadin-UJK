/* inti.js · alat dasar, jaringan, lapisan data (cache + segarkan di latar), sesi, dan komponen layar */
var KUNCI = 'perjadin_', VERSI = '1.1.0', A = ATURAN;
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function debounce(f, ms) { var t; var g = function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { t = 0; f.apply(null, a); }, ms); }; g.batal = function () { clearTimeout(t); t = 0; }; g.nunggu = function () { return !!t; }; return g; }
function jeda(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var Simpan = { l: function (k) { try { return JSON.parse(localStorage.getItem(KUNCI + k)); } catch (e) { return null; } }, s: function (k, v) { try { localStorage.setItem(KUNCI + k, JSON.stringify(v)); } catch (e) { } }, sl: function (k) { try { return JSON.parse(sessionStorage.getItem(KUNCI + k)); } catch (e) { return null; } }, ss: function (k, v) { try { if (v === null) sessionStorage.removeItem(KUNCI + k); else sessionStorage.setItem(KUNCI + k, JSON.stringify(v)); } catch (e) { } } };

/* ---------- alamat halaman. Dalam bingkai yang membatasi alamat (pratinjau demo, sebagian iframe) dipakai alamat di memori */
var Rute = { memori: !!window.RUTE_MEMORI, h: '', kini: function () { return this.memori ? this.h : location.hash; }, ke: function (h) { if (!this.memori) { location.hash = h; return; } if (this.h === h) return; this.h = h; setTimeout(function () { Router.tampil(); }, 0); }, ganti: function (h) { if (this.memori) this.h = h; else history.replaceState(null, '', h); } };
document.addEventListener('click', function (e) { var a = Rute.memori && e.target.closest('a[href^="#/"]'); if (a) { e.preventDefault(); Rute.ke(a.getAttribute('href')); } });
document.addEventListener('submit', function (e) { e.preventDefault(); });   // Enter di dalam isian tidak memuat ulang halaman
/* ---------- pesan & jendela */
function roti(t, jenis) { var dl = jenis === 'salah' && $$('dialog[open]').pop(), b = $('.roti'); if (dl) { b = $('.roti', dl); if (!b) { b = document.createElement('div'); b.className = 'roti'; dl.appendChild(b); } } var e = document.createElement('div'); e.className = 'rt ' + (jenis || ''); e.setAttribute('role', jenis === 'salah' ? 'alert' : 'status'); e.innerHTML = ikon(jenis === 'ok' ? 'cekb' : jenis === 'salah' || jenis === 'awas' ? 'awas' : 'info') + '<span>' + esc(t) + '</span>'; b.appendChild(e); setTimeout(function () { e.remove(); }, jenis === 'salah' ? 6500 : 3600); }
function jendela(o) {                                             // o: judul, isi, tombol:[{l,k,a}], lebar → dialog
  var d = document.createElement('dialog'); d.className = o.lebar ? 'lebar' : ''; d.setAttribute('aria-label', o.judul);
  d.innerHTML = '<div class="dk"><h2>' + esc(o.judul) + '</h2><button class="btn t i" data-tutup aria-label="Tutup">' + ikon('silang') + '</button></div><form class="di" novalidate>' + o.isi + '</form>' + (o.tombol ? '<div class="da">' + o.tombol.map(function (t, i) { return '<button class="btn ' + (t.k || '') + '" data-t="' + i + '">' + (t.i ? ikon(t.i) : '') + esc(t.l) + '</button>'; }).join('') + '</div>' : '');
  document.body.appendChild(d); var tutup = function () { if (d.open) d.close(); };
  d.addEventListener('close', function () { d.remove(); if (o.tutup) o.tutup(); });
  d.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) return tutup(); var b = e.target.closest('[data-t]'); if (!b) return; e.preventDefault(); var t = o.tombol[b.dataset.t]; if (!t.a) return tutup(); sibuk(b, function () { return t.a(nilaiForm(d), d, tutup); }); });
  $('form', d).addEventListener('submit', function (e) { e.preventDefault(); var b = $$('.da .btn', d).pop(); if (b) b.click(); });
  d.showModal(); var f = $('.di input:not([type=hidden]),.di select,.di textarea', d); if (f && !o.tanpaFokus) f.focus(); if (o.siap) o.siap(d, tutup); return { el: d, tutup: tutup };
}
function sibuk(b, f) { if (b.classList.contains('tunggu')) return; var r; try { r = f(); } catch (e) { galatLayar(e); return; } if (!r || !r.then) return r; b.classList.add('tunggu'); b.setAttribute('aria-busy', 'true'); var s = function () { b.classList.remove('tunggu'); b.removeAttribute('aria-busy'); }; return r.then(function (x) { s(); return x; }, function (e) { s(); galatLayar(e, b.closest('dialog,.lk,.panel')); }); }
function galatLayar(e, akar) {
  if (e && e.code === 'AUTH_REQUIRED') return; if (!(e instanceof ApiError)) console.error(e); roti(e && e.message || 'Terjadi kesalahan.', 'salah');
  if (e && e.fields && akar) { $$('.f.salah', akar).forEach(function (x) { x.classList.remove('salah'); }); $$('.err', akar).forEach(function (x) { x.remove(); }); e.fields.forEach(function (f, i) { var x = $('[data-f="' + f.isian + '"]', akar); if (!x) return; x.classList.add('salah'); x.insertAdjacentHTML('beforeend', '<span class="err">' + esc(f.pesan) + '</span>'); if (!i) x.scrollIntoView({ block: 'center' }); }); }
}
function yakin(judul, isi, label, a, bahaya) { return jendela({ judul: judul, isi: '<p>' + isi + '</p>', tombol: [{ l: 'Batal', k: 'g' }, { l: label, k: bahaya ? 'mm' : '', a: function (v, d, t) { return Promise.resolve(a()).then(function () { t(); }); } }] }); }
function nilaiForm(r) { var o = {}; $$('[name]', r).forEach(function (e) { if (e.type === 'checkbox') o[e.name] = e.checked ? 'Ya' : ''; else if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; } else o[e.name] = e.dataset.rp !== undefined ? A.angka(e.value) : e.value.trim(); }); return o; }
function isian(o) {                                               // isian standar dengan label yang selalu terlihat
  var at = ' id="' + (o.id || 'i_' + o.n) + '" ' + (o.d ? 'data-i="' + o.d + '"' : 'name="' + o.n + '"') + (o.mati ? ' disabled' : '') + (o.maks ? ' maxlength="' + o.maks + '"' : '') + (o.x ? ' ' + o.x : ''), v = o.v == null ? '' : o.v, h;
  if (o.t === 'select') h = '<select class="in"' + at + '>' + o.p.map(function (p) { var k = Array.isArray(p) ? p[0] : p, l = Array.isArray(p) ? p[1] : p; return '<option value="' + esc(k) + '"' + (String(k) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>';
  else if (o.t === 'area') h = '<textarea class="in"' + at + ' placeholder="' + esc(o.ph) + '">' + esc(v) + '</textarea>';
  else if (o.t === 'rp') h = '<div class="rpi"><input class="in" inputmode="numeric" autocomplete="off" data-rp' + at + ' value="' + (v ? A.ribu(v) : '') + '" placeholder="0"></div>';
  else h = '<input class="in" type="' + (o.t || 'text') + '"' + at + ' value="' + esc(v) + '" placeholder="' + esc(o.ph) + '"' + (o.dl ? ' list="' + o.dl + '" autocomplete="off"' : '') + '>';
  return '<div class="f' + (o.ragu ? ' ragu' : '') + '" data-f="' + (o.f || o.d || o.n) + '"><label for="' + (o.id || 'i_' + o.n) + '">' + esc(o.l) + '</label>' + h + (o.ragu ? '<small class="r">Periksa lagi isian ini</small>' : '') + (o.k ? '<small>' + o.k + '</small>' : '') + '</div>';
}
function daftarPilih(id, a) { return '<datalist id="' + id + '">' + a.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>'; }
document.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.rp !== undefined) { var n = A.angka(e.target.value.replace(/-/g, '')); e.target.value = n ? A.ribu(n) : ''; } });

/* ---------- jaringan */
function ApiError(c, m, f) { this.code = c || 'SERVER'; this.message = m || 'Terjadi kesalahan.'; this.fields = f || null; } ApiError.prototype = Object.create(Error.prototype);
var BACA = {}; 'auth.boot dasbor.data form.daftar form.rinci form.linkPribadi link.daftar link.ambil link.buka isi.buka tagihan.daftar tagihan.riwayat rekap.data master.daftar arsip.daftar pesan.kontak atur.semua log.daftar berkas.isi huruf.ambil publik.tampil migrasi.pindai dasbor.tahun form.banyak data.info data.periksa'.split(' ').forEach(function (a) { BACA[a] = 1; });
var DEMO = !(window.CONFIG && window.CONFIG.GAS_URL);
var Muat = { n: 0, mulai: function () { this.n++; this.g(); }, selesai: function () { this.n = Math.max(0, this.n - 1); this.g(); }, g: function () { var p = $('.progres'); if (p) p.classList.toggle('on', this.n > 0); } };
var API = {
  token: '', n: 0, v: '',
  panggil: function (aksi, isi, o) {
    o = o || {}; var self = this, req = { action: aksi, token: this.token, payload: Object.assign({}, isi) }; if (o.sesudah) req.payload._sesudah = o.sesudah; if (!BACA[aksi] && aksi !== 'batch' && !req.payload._kid) req.payload._kid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    if (!o.diam) Muat.mulai(); this.n++;
    return this._kirim(req, 0).then(function (r) {
      if (!o.diam) Muat.selesai(); if (r.nq > 0) kuras(); if (r.v) self.v = r.v;
      if (!r.ok) { var e = r.error || {}; if (e.code === 'AUTH_REQUIRED' && Sesi.me && req.token === self.token) Sesi.berakhir(e.message); throw new ApiError(e.code, e.message, e.fields); }
      if (!BACA[aksi] && aksi !== 'batch' && !o.netral) Data.setelahTulis(o.sesudah, r.sesudah, req.payload, r.data); return o.lengkap ? r : r.data;
    }, function (e) { if (!o.diam) Muat.selesai(); throw e instanceof ApiError ? e : new ApiError('JARINGAN', 'Koneksi gagal.'); });
  },
  _kirim: function (req, k) {
    if (DEMO) return DemoServer.kirim(req); var self = this, c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, 60000), ulang = BACA[req.action] || req.action === 'batch';
    return fetch(window.CONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c ? c.signal : undefined }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (x) { clearTimeout(t); try { return JSON.parse(x); } catch (e) { throw new Error('bukan JSON'); } })
      .then(function (r) { if (!r.ok && r.error && r.error.code === 'SERVER_BUSY' && k < 3) return jeda(700 * (k + 1)).then(function () { return self._kirim(req, k + 1); }); return r; }, function (e) {
        clearTimeout(t); if ((ulang || req.payload._kid) && k < 2) return jeda(700 * (k + 1)).then(function () { return self._kirim(req, k + 1); });   // tulis aman diulang karena membawa _kid
        throw new ApiError('JARINGAN', navigator.onLine === false ? 'Perangkat sedang tidak terhubung ke internet.' : 'Tidak dapat terhubung ke server. Periksa koneksi atau alamat server.');
      });
  },
  hangatkan: function () { if (DEMO) return; var t = Simpan.sl('hangat') || 0; if (Date.now() - t < 240000) return; Simpan.ss('hangat', Date.now()); try { fetch(window.CONFIG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(function () { }); } catch (e) { } }
};
var kuras = debounce(function () { API.panggil('antre.kuras', {}, { diam: true, netral: true }).catch(function () { }); }, 800);

/* ---------- data: tampil seketika dari cache, disegarkan di latar; satu klik paling banyak satu perjalanan */
function sidikData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
var Data = {
  c: {}, jalan: {}, masa: 0, menulis: 0, antre: null, SEGAR: 30000, k: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ada: function (a, p) { var e = this.c[this.k(a, p)]; return e && !e.tulis ? e.d : undefined; },
  ambil: function (a, p, o) { o = o || {}; var k = this.k(a, p), e = this.c[k]; if (e && !o.paksa && !e.tulis) { if (this.menulis) return Promise.resolve(e.d); if (e.basi || Date.now() - e.t > this.SEGAR) this._net(a, p, k, true); return Promise.resolve(e.d); } return this._net(a, p, k, !!o.latar); },
  _net: function (a, p, k, latar) {
    var self = this, m = this.masa; if (this.jalan[k]) return latar ? this.jalan[k] : this.jalan[k].then(function (d) { return d === null ? self._net(a, p, k, false) : d; });
    var j = this._antre(a, p, latar).then(function (d) {
      if (self.jalan[k] === j) delete self.jalan[k]; var telat = m !== self.masa; if (telat && (latar || self.c[k])) return self.c[k] ? self.c[k].d : d;   // jawaban dari sebelum penyimpanan tidak menimpa data baru
      self.isi(a, p, d, latar); if (telat) self.c[k].basi = true; return d;
    }, function (e) { if (self.jalan[k] === j) delete self.jalan[k]; if (latar) return null; throw e; }); return (this.jalan[k] = j);
  },
  isi: function (a, p, d, latar) {                                 // menyimpan satu hasil; hasil setahun dipecah menjadi hasil per bulan
    var k = this.k(a, p), l = this.c[k], h = sidikData(d), s = this; this.c[k] = { d: d, t: Date.now(), h: h }; this.simpan(); if (latar && l && l.h !== h) Router.segarkanDiam();
    var B = function (t, b) { return { dari: t + '-' + b + '-01', sampai: t + '-' + b + '-31' }; }, T = p && p.dari && p.dari.slice(5) === '01-01' && p.sampai.slice(5) === '12-31' ? p.dari.slice(0, 4) : '';
    if (a === 'form.banyak') d.forEach(function (f) { s.isi('form.rinci', { id: f.id }, f, true); });
    if (a === 'dasbor.tahun') Object.keys(d).forEach(function (b) { s.isi('dasbor.data', b === '00' ? { dari: p.tahun + '-01-01', sampai: p.tahun + '-12-31' } : B(p.tahun, b), b === '00' ? d[b] : Object.assign({}, d[b], { bulan: d['00'].bulan }), true); });
    if (a === 'rekap.data' && T) for (var i = 1; i <= 12; i++) (function (r) { s.isi(a, r, d.filter(function (x) { return x.mulai >= r.dari && x.mulai <= r.sampai; }), true); })(B(T, ('0' + i).slice(-2)));
  },
  _antre: function (a, p, diam) { var s = this; return new Promise(function (ok, no) { if (!s.antre) { s.antre = []; setTimeout(function () { s._lepas(); }, 0); } s.antre.push({ a: a, p: p || {}, ok: ok, no: no, diam: diam }); }); },
  _lepas: function () {
    var q = this.antre; this.antre = null; while (q.length) (function (b) {
      if (b.length === 1) { API.panggil(b[0].a, b[0].p, { diam: b[0].diam }).then(b[0].ok, b[0].no); return; }
      var tk = API.token; API.panggil('batch', { calls: b.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: b.every(function (j) { return j.diam; }) }).then(function (h) { b.forEach(function (j, i) { var r = h[i] || {}; if (r.ok) j.ok(r.data); else { var e = r.error || {}; if (e.code === 'AUTH_REQUIRED' && Sesi.me && tk === API.token) Sesi.berakhir(e.message); j.no(new ApiError(e.code, e.message)); } }); }, function (e) { b.forEach(function (j) { j.no(e); }); });
    })(q.splice(0, 10));
  },
  /* setelah menyimpan: data lain tetap tampil lalu disegarkan di latar; hanya form yang disentuh yang wajib diambil baru */
  setelahTulis: function (minta, hasil, isi, balas) { this.masa++; this.jalan = {}; var c = this.c, s = this, x = JSON.stringify([isi, balas], function (k, v) { return k === 'b64' || k === 'src' ? undefined : v; }); Object.keys(c).forEach(function (k) { c[k].basi = true; if (k.indexOf('form.rinci') === 0 && x.indexOf(JSON.parse(k.slice(11)).id) >= 0) c[k].tulis = true; }); (hasil || []).forEach(function (r, i) { if (r && r.ok) { s.isi(minta[i][0], minta[i][1], r.data); } }); this.simpan(); this.segarkanUtama(); },
  segarkanUtama: debounce(function () { if (!Sesi.me || !Shell.siap || Sesi.me.wajib_ganti === 'Ya' || Isi.aktif || Data.menulis || ED) return; var t = hariIni().slice(0, 4), q = []; Object.keys(Data.c).forEach(function (k) { if (!Data.c[k].basi || !/^(link\.daftar|form\.daftar|tagihan\.daftar)/.test(k)) return; var i = k.indexOf('|'); q.push([k.slice(0, i), JSON.parse(k.slice(i + 1))]); }); if (Sesi.boleh('dasbor')) q.push(['dasbor.tahun', { tahun: t }]); if (Sesi.boleh('rekap')) q.push(['rekap.data', { dari: t + '-01-01', sampai: t + '-12-31' }]); q.slice(0, 10).forEach(function (x) { Data._net(x[0], x[1], Data.k(x[0], x[1]), true); }); }, 350),
  ubah: function (a, p, f) { var e = this.c[this.k(a, p)]; if (!e) return null; var l = e.d; e.d = f(JSON.parse(JSON.stringify(l))); return function () { e.d = l; }; },   // perubahan langsung di layar; kembalikan bila server menolak
  dulu: function (d, segera) { var s = this, f = function () { d.forEach(function (x) { var k = s.k(x[0], x[1]); if (!s.c[k] && !s.jalan[k]) s._net(x[0], x[1], k, true); }); }; if (segera) f(); else (window.requestIdleCallback || function (g) { setTimeout(g, 600); })(f, { timeout: 2000 }); },
  simpan: debounce(function () { if (!Sesi.me) return; var o = {}, n = 0; Object.keys(Data.c).sort(function (a, b) { var r = function (k) { return k.indexOf('form.rinci') === 0; }; return r(a) - r(b) || Data.c[b].t - Data.c[a].t; }).slice(0, 60).forEach(function (k) { if (/^(atur|log|pesan|data|form\.banyak|dasbor\.tahun)/.test(k) || Data.c[k].tulis) return; var z = JSON.stringify(Data.c[k].d).length; if (n + z > 2e6) return; n += z; o[k] = Data.c[k]; }); Simpan.ss('swr_' + Sesi.me.id, o); }, 1000),
  pulih: function () { var o = Simpan.sl('swr_' + (Sesi.me || {}).id) || {}; Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); }, kosongkan: function () { this.c = {}; this.jalan = {}; this.masa++; this.menulis = 0; this.simpan.batal(); }
};
function Q(a, p, o) { return Data.ambil(a, p, o); } function T(a, p, o) { return API.panggil(a, p, o); }

/* ---------- pustaka & aset dimuat hanya saat dibutuhkan */
var Pustaka = { j: {}, muat: function (u, cek) { if (window[cek]) return Promise.resolve(); var t = document.getElementById(u); if (t) { var x = document.createElement('script'); x.textContent = t.textContent.replace(/<\\\/script/g, '</script'); document.head.appendChild(x); return Promise.resolve(); } return this.j[u] || (this.j[u] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u + '?v=' + VERSI; s.onload = ok; s.onerror = function () { delete Pustaka.j[u]; no(new ApiError('ASET', 'Komponen cetak gagal dimuat. Periksa koneksi.')); }; document.head.appendChild(s); })); }, pdf: function () { var s = this; return Promise.all([s.muat('vendor/pdf-lib.min.js', 'PDFLib'), s.muat('vendor/fontkit.umd.min.js', 'fontkit')]); }, zip: function () { return this.muat('vendor/jszip.min.js', 'JSZip'); }, baca: function () { var s = this; return s.muat('vendor/pdf.worker.min.js', 'pdfjsWorker').then(function () { return s.muat('vendor/pdf.min.js', 'pdfjsLib'); }); } };
function b64u8(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
var _aset = {}; function aset(u) { if (window.ASET && window.ASET[u]) return Promise.resolve(b64u8(window.ASET[u])); return _aset[u] || (_aset[u] = fetch(u + '?v=' + VERSI).then(function (r) { if (!r.ok) throw new ApiError('ASET', 'Berkas huruf atau templat tidak ditemukan.'); return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); })); }
/* huruf judul kantor hanya diunduh sekali per perangkat, diunduh lagi bila diganti */
function idHuruf() { return Sesi.me ? Sesi.atur.huruf : Isi.s && Isi.s.link ? Isi.s.link.huruf : ''; }
var _ah = {}; function ambilHuruf() { var i = idHuruf(), l; if (i === '') return Promise.resolve({}); l = i && Simpan.l('huruf'); if (l && l.id === i) return Promise.resolve(l); return _ah[i] || (_ah[i] = T('huruf.ambil', {}, { diam: true }).then(function (r) { if (i && r.b64) Simpan.s('huruf', { id: i, b64: r.b64 }); return r; }, function (e) { delete _ah[i]; throw e; })); }
var _huruf; function hurufForm() { return _huruf || (_huruf = Promise.all(['r', 'b', 'i', 'bi', 'judul'].map(function (k) { return aset('huruf/form-' + k + '.ttf'); }).concat(DEMO ? null : ambilHuruf().catch(function () { return null; }))).then(function (h) { return { r: h[0], b: h[1], i: h[2], bi: h[3], judul: h[5] && h[5].b64 ? b64u8(h[5].b64) : h[4] }; })); }

/* ---------- foto form */
var Foto = { m: {}, src: function (fid, link) { if (this.m[fid]) return Promise.resolve(this.m[fid]); var s = this; return T('berkas.isi', link ? { file_id: fid, link: link } : { file_id: fid, sesi: API.token }, { diam: true }).then(function (r) { return (s.m[fid] = 'data:' + r.mime + ';base64,' + r.b64); }); }, lengkapi: function (d, link) { var s = this; return Promise.all((d.foto || []).map(function (f) { return f.src ? f : s.src(f.file_id, link).then(function (x) { Object.defineProperty(f, 'src', { value: x, enumerable: false, configurable: true, writable: true }); }, function () { }); })).then(function () { return d; }); } };
function isianSaja(d) { var o = {}; Object.keys(d).forEach(function (k) { if (k[0] !== '_' && (typeof d[k] !== 'object' || k === 'skema')) o[k] = d[k]; }); return o; }   // yang dikirim hanya isian, bukan foto
function kecilkan(file, maks, mutu) {                              // foto diperkecil di HP sebelum dikirim
  return new Promise(function (ok, no) { var u = URL.createObjectURL(file), i = new Image(); i.onload = function () { var s = Math.min(1, maks / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); var d = c.toDataURL('image/jpeg', mutu || 0.8); ok({ src: d, b64: d.split(',')[1], mime: 'image/jpeg', w: c.width, h: c.height }); }; i.onerror = function () { URL.revokeObjectURL(u); no(new ApiError('FOTO', 'Foto tidak bisa dibaca. Gunakan JPG atau PNG.')); }; i.src = u; });
}
function bacaB64(file) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = no; r.readAsDataURL(file); }); }
function teksPdf(file) { return Pustaka.baca().then(function () { return file.arrayBuffer(); }).then(function (b) { return pdfjsLib.getDocument({ data: new Uint8Array(b), verbosity: 0, isEvalSupported: false }).promise; }).then(function (d) { var h = []; for (var i = 1; i <= Math.min(6, d.numPages); i++) h.push(d.getPage(i).then(function (p) { return p.getTextContent(); }).then(function (c) { return A.barisTeks(c.items); })); return Promise.all(h); }).then(function (h) { return h.join('\n'); }).catch(function () { return ''; }); }

/* ---------- unduh & cetak */
function unduh(b, nama, mime) { if (window.UNDUH_KHUSUS && window.UNDUH_KHUSUS(b, nama, mime)) return; if (DEMO && window.top !== window.self) roti('Pratinjau demo ini bisa memblokir unduhan. Bila berkas tidak muncul, buka demo.html dari zip.', 'awas'); var u = URL.createObjectURL(new Blob([b], { type: mime })), a = document.createElement('a'); a.href = u; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
var MIME = { pdf: 'application/pdf', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', zip: 'application/zip' };
function buatPdf(daftar, op, link) { return Promise.all([Pustaka.pdf(), hurufForm()].concat(daftar.map(function (d) { return Foto.lengkapi(d, link); }))).then(function (h) { return CETAK.pdf(daftar, h[1], op); }); }
function cetakPdf(b, nama) {                                       // laptop: langsung dialog cetak. HP: buka/simpan PDF
  if (matchMedia('(pointer:coarse)').matches || window.top !== window.self) { unduh(b, nama, MIME.pdf); return; }
  var u = URL.createObjectURL(new Blob([b], { type: MIME.pdf })), l = $('#cetak'); if (l) l.remove(); var f = document.createElement('iframe'); f.id = 'cetak'; f.style.cssText = 'position:fixed;width:1px;height:1px;right:0;bottom:0;border:0;opacity:0'; f.onload = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { unduh(b, nama, MIME.pdf); } }; f.src = u; document.body.appendChild(f); roti('Di dialog cetak pilih kertas A4 dan skala 100%.');
}
function buatExcel(d) { return Promise.all([Pustaka.zip(), aset('templat/form-v1.xlsx'), Foto.lengkapi(d)]).then(function (h) { return CETAK.excel(d, h[1]); }); }
/* tabel rekap → Excel sederhana */
function excelTabel(nama, kepala, baris, judul) {
  return Pustaka.zip().then(function () {
    var z = new JSZip(), k = function (i) { var s = ''; i++; while (i) { s = String.fromCharCode(65 + (i - 1) % 26) + s; i = Math.floor((i - 1) / 26); } return s; }, x = function (s) { return esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }, sel = function (v, r, c, st) { return typeof v === 'number' ? '<c r="' + k(c) + r + '" s="2"><v>' + v + '</v></c>' : '<c r="' + k(c) + r + '" t="inlineStr"' + (st ? ' s="' + st + '"' : '') + '><is><t xml:space="preserve">' + x(v) + '</t></is></c>'; }, H = 3;
    var rows = '<row r="1">' + sel(judul || nama, 1, 0, 3) + '</row><row r="' + H + '">' + kepala.map(function (h, i) { return sel(h, H, i, 1); }).join('') + '</row>' + baris.map(function (b, r) { return '<row r="' + (H + 1 + r) + '">' + b.map(function (v, i) { return sel(v == null ? '' : v, H + 1 + r, i); }).join('') + '</row>'; }).join(''), lb = kepala.map(function (h, i) { var m = String(h).length; baris.slice(0, 200).forEach(function (b) { m = Math.max(m, String(b[i] == null ? '' : typeof b[i] === 'number' ? A.ribu(b[i]) : b[i]).length); }); return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + Math.min(52, m + 3) + '" customWidth="1"/>'; }).join(''), N = 'http://schemas.openxmlformats.org/', hd = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    z.file('[Content_Types].xml', hd + '<Types xmlns="' + N + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>');
    z.file('_rels/.rels', hd + '<Relationships xmlns="' + N + 'package/2006/relationships"><Relationship Id="r1" Type="' + N + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    z.file('xl/workbook.xml', hd + '<workbook xmlns="' + N + 'spreadsheetml/2006/main" xmlns:r="' + N + 'officeDocument/2006/relationships"><sheets><sheet name="' + x(nama.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 30)) + '" sheetId="1" r:id="r1"/></sheets></workbook>');
    z.file('xl/_rels/workbook.xml.rels', hd + '<Relationships xmlns="' + N + 'package/2006/relationships"><Relationship Id="r1" Type="' + N + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Type="' + N + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    z.file('xl/styles.xml', hd + '<styleSheet xmlns="' + N + 'spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="13"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0A1445"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf fontId="0" applyFont="1"/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="3" fontId="0" applyFont="1" applyNumberFormat="1"/><xf fontId="2" applyFont="1"/></cellXfs></styleSheet>');
    z.file('xl/worksheets/sheet1.xml', hd + '<worksheet xmlns="' + N + 'spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="' + H + '" topLeftCell="A' + (H + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + lb + '</cols><sheetData>' + rows + '</sheetData><autoFilter ref="A' + H + ':' + k(kepala.length - 1) + (H + baris.length) + '"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>');
    return z.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  }).then(function (b) { unduh(b, nama.replace(/[^\w -]+/g, '') + '.xlsx', MIME.xlsx); });
}
function pdfTabel(nama, kepala, baris, ket) {                      // rekap → PDF A4 mendatar
  return Promise.all([Pustaka.pdf(), hurufForm()]).then(async function (h) {
    var d = await PDFLib.PDFDocument.create(); d.registerFontkit(fontkit); var r = await d.embedFont(h[1].r), b = await d.embedFont(h[1].b), W = 841.89, H = 595.28, M = 28, sz = 7.5, c = PDFLib.rgb(0, 0, 0), t = function (v) { return (typeof v === 'number' ? A.ribu(v) : String(v == null ? '' : v)).replace(/[^\u0020-\u017f\u2013\u2014]/g, ''); }, lb = kepala.map(function (k, i) { var m = b.widthOfTextAtSize(t(k), sz); baris.slice(0, 300).forEach(function (x) { m = Math.max(m, r.widthOfTextAtSize(t(x[i]), sz)); }); return Math.min(170, m + 8); }), s = lb.reduce(function (a, x) { return a + x; }, 0), f = Math.min(1.6, (W - 2 * M) / s), pg, y; lb = lb.map(function (x) { return x * f; });
    var pas = function (v, w, ft) { v = t(v); while (v && ft.widthOfTextAtSize(v, sz) > w - 5) v = v.slice(0, -1); return v; }, garis = function (yy) { pg.drawLine({ start: { x: M, y: yy }, end: { x: M + lb.reduce(function (a, x) { return a + x; }, 0), y: yy }, thickness: .5, color: c }); }, baru = function () { pg = d.addPage([W, H]); y = H - M - 10; pg.drawText(t(nama), { x: M, y: y, size: 12, font: b }); y -= 13; pg.drawText(t(ket), { x: M, y: y, size: 8, font: r }); y -= 14; tulis(kepala, b); garis(y + 10.5); }, tulis = function (x, ft) { var xx = M; x.forEach(function (v, i) { var tx = pas(v, lb[i], ft), kn = typeof v === 'number'; pg.drawText(tx, { x: kn ? xx + lb[i] - 4 - ft.widthOfTextAtSize(tx, sz) : xx + 2, y: y, size: sz, font: ft }); xx += lb[i]; }); y -= 12.5; };
    baru(); baris.forEach(function (x, i) { if (y < M + 8) baru(); tulis(x, x._tebal ? b : r); }); garis(y + 9); return d.save();
  }).then(function (b) { unduh(b, nama.replace(/[^\w -]+/g, '') + '.pdf', MIME.pdf); });
}
