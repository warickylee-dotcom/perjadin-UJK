/* cetak.js · mesin form resmi. Satu peta (PETA_FORM) → pratinjau SVG, PDF, dan Excel.
   Format terkunci: berkas ini hanya mengisi sel, tidak menyediakan cara mengubah garis, huruf, atau ukuran. */
var CETAK = (function () {
  'use strict';
  var A = ATURAN, P = PETA_FORM, LEMBAR = ['Kuitansi', 'Rincian Biaya', 'SPBY', 'Laporan Foto'];
  var spasi = function (n) { return new Array(n + 1).join('\u00a0'); };
  function kolom(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n; }
  function huruf(n) { return String.fromCharCode(64 + n); }
  function ref(r) { var m = /^([A-Z]+)(\d+)$/.exec(r); return { c: kolom(m[1]), r: +m[2] }; }

  /* ---------- data form → isi sel. Isian merah di Excel = nilai di sini */
  function hariBulan(hari, bulan, jarak) { var p = A.pecah(bulan); return p ? (hari ? Number(hari) + ' ' : spasi(jarak || 9).slice(1)) + A.BULAN[p.m - 1] + ' ' + p.y : ''; }
  function isi(d) {
    d = d || {}; var kosong = !!d._kosong, H = A.hitung(d.rincian), tot = kosong ? '' : H.total, tb = kosong ? '' : A.terbilang(H.total);
    var id = A.identitas(d.jenis_id, d.no_id), bk = d.bulan_kuitansi, kota = d.kota || 'Medan', kt = kota + ', ' + hariBulan(d.hari_kuitansi, bk);
    var nip = function (n) { return n ? 'NIP. ' + A.rapiNip(n) : ''; }, no = function (v, n) { return v ? String(v) : spasi(n); };
    var semula = A.angka(d.semula), kal = kosong ? '' : A.kalimat(d);
    var K = { K2: ': ' + (d.ta || ''), K3: ': ' + no(d.no_bukti, 12) + (kosong ? '' : '/' + (d.bulan_bukti || '') + '/' + (d.tahun_bukti || '')), K4: ': ' + (d.mak || ''), F14: tot, F16: tb, F18: kal, J23: kt, J28: d.nama || '', J29: id,
      C46: d.ppk_nama || '', C47: nip(d.ppk_nip), J46: d.ben_nama || '', J47: nip(d.ben_nip), J40: 'Lunas dibayar tanggal, ' + hariBulan(d.hari_lunas, bk) };
    var R = { F3: d.no_surat || '', F4: A.tgl(d.tgl_surat), K29: tot, B30: tb, K32: kt, C35: tot, K35: tot, C41: d.ben_nama || '', C42: nip(d.ben_nip), K41: d.nama || '', K42: id, K47: tot, K48: kosong ? '' : semula, G49: tot !== '' && tot - semula < 0 ? 'Pengembalian' : 'Sisa kurang', K49: tot === '' ? '' : Math.abs(tot - semula), L48: semula || kosong ? '' : '-', K55: d.ppk_nama || '', K56: nip(d.ppk_nip) };
    var gaya = [], sembunyi = {}, s = A.susunRincian(d.rincian);
    function bagian(daftar, awal, akhir, min) {                  // baris pertama & terakhir memakai garisnya sendiri; tengah seragam
      var n = Math.max(min, daftar.length), tampil = []; for (var i = awal; i <= akhir; i++) if (i < awal + n - 1 || i === akhir) tampil.push(i);
      for (i = awal; i <= akhir; i++) {
        var u = tampil.indexOf(i), r = u >= 0 ? daftar[u] : null; sembunyi[i] = u < 0;
        gaya.push([i, u === 0 ? (awal === 8 ? 13 : 24) : i === akhir ? akhir : (awal === 8 ? 14 : 14)]);
        R['C' + i] = r ? '-' : ''; R['D' + i] = r ? A.uraian(r) : ''; R['K' + i] = r ? A.angka(r.jumlah) : ''; R['L' + i] = r ? r.ket || '' : '';
      }
    }
    bagian(s.I, 8, 22, 6); bagian(s.II, 24, 28, 2);
    var S = { F4: hariBulan(d.hari_spby, bk), J4: (d.no_spby ? spasi(6) + d.no_spby + spasi(4) : spasi(15)) + '/' + spasi(8) + (kosong ? spasi(3) : d.bulan_bukti || '') + spasi(8) + '/' + spasi(8) + (d.tahun_bukti || ''), B8: tot, B10: tb, D13: d.nama || '', D14: kal, G20: d.bukti || (kosong ? '' : 'SPM'), G21: d.nota || '-', G22: d.no_surat || '', G23: d.tgl_surat ? 'Tanggal ' + A.tgl(d.tgl_surat) : '', E27: ': ' + (d.mak || ''),
      J32: kota + ', ' + hariBulan(d.hari_spby || d.hari_kuitansi, bk, 8), B34: 'Setuju/lunas dibayar, tanggal ' + hariBulan(d.hari_lunas, bk, 6), F34: 'Diterima tanggal ' + hariBulan(d.hari_terima, bk), B39: d.ben_nama || '', B40: nip(d.ben_nip), F39: d.nama || '', F40: id, J39: d.ppk_nama || '', J40: nip(d.ppk_nip) };
    var o = [{ sheet: 'Kuitansi', nilai: K, gaya: [], sembunyi: {} }, { sheet: 'Rincian Biaya', nilai: R, gaya: gaya, sembunyi: sembunyi }, { sheet: 'SPBY', nilai: S, gaya: [], sembunyi: {} }];
    var foto = d.foto || [], nL = Math.max(1, Math.ceil(foto.length / 4));
    for (var l = 0; l < nL; l++) o.push(lembarFoto(d, foto.slice(l * 4, l * 4 + 4), l === nL - 1, id, kt, foto.length === 0));
    return o;
  }
  function lembarFoto(d, f, ttd, id, kt, contoh) {
    var n = contoh ? 4 : f.length, V = { E4: d.nama ? d.nama + (id ? ' / ' + id.replace(/^NI[PK]\. /, '') : '') : '', E5: d.no_surat ? d.no_surat + ' / ' + A.tgl(d.tgl_surat) : '', E6: d.tujuan || '', E7: A.rentang(d.mulai, d.selesai), H15: ttd ? kt : '', H16: ttd ? 'Yang melaksanakan,' : '', H20: ttd ? d.nama || '' : '', H21: ttd ? id : '' };
    var L = { sheet: 'Laporan Foto', nilai: V, gaya: [], sembunyi: {}, gabung: [], gayaSel: [], gambar: [] }, tempat;
    if (n === 1) { L.gabung.push(9); L.sembunyi = { 11: true, 12: true, 13: true }; tempat = ['C9']; }
    else if (n === 2) { L.gabung.push(9, 12); tempat = ['C9', 'C12']; }
    else if (n === 3) { L.gabung.push(12); tempat = ['C9', 'G9', 'C12']; }
    else tempat = ['C9', 'G9', 'C12', 'G12'];
    ['C9', 'G9', 'C12', 'G12', 'C10', 'G10', 'C13', 'G13'].forEach(function (k) { V[k] = ''; });
    L.gabung.forEach(function (r) { ['E', 'F', 'G'].forEach(function (c) { L.gayaSel.push([c + r, 'D' + r]); L.gayaSel.push([c + (r + 1), 'D' + (r + 1)]); }); });
    f.forEach(function (x, i) { var t = ref(tempat[i]); V[huruf(t.c) + (t.r + 1)] = x.ket || ''; L.gambar.push({ sel: tempat[i], src: x.src, w: x.w, h: x.h }); });
    return L;
  }

  /* ---------- peta + isi → garis, teks, gambar dalam satuan pt (asal kiri atas) */
  var F = P.skala, A4 = [595.28, 841.89], KUAT = { 0: 0, 3: 1, 1: 2, 2: 3, 4: 4 }, TIPIS = 0.54, JRK = 0.72;
  function lebar(t, k, sz) { var T = P.lebar[k], w = 0; for (var i = 0; i < t.length; i++) w += T[t[i]] || T[t[i] === '\u00a0' ? ' ' : 'n']; return w * sz / 1000; }
  function tata(L) {
    var S = P.sheet[L.sheet], G = P.gaya, nK = S.kol.length, i, c, r;
    var sel = {}, sumber = {}; L.gaya.forEach(function (g) { sumber[g[0]] = g[1]; }); var gs = {}; (L.gayaSel || []).forEach(function (g) { gs[g[0]] = g[1]; });
    function gayaDari(k) { var q = ref(k); var a = gs[k] || (sumber[q.r] ? huruf(q.c) + sumber[q.r] : k); return G[(S.sel[a] || S.sel[k] || [0])[0]]; }
    var tot = S.kol.reduce(function (a, b) { return a + b; }, 0) * F, x = [S.tengah ? (A4[0] - tot) / 2 : S.ml], y = [S.mt], baris = [];
    for (c = 0; c < nK; c++) x.push(x[c] + S.kol[c] * F);
    S.baris.forEach(function (b, i) { var n = i + 1, h = n in L.sembunyi ? L.sembunyi[n] : b[1]; if (h) return; baris.push(n); y.push(y[y.length - 1] + b[0] * F); });
    var pos = {}; baris.forEach(function (n, i) { pos[n] = i; });
    var gab = S.gabung.map(function (g) { var a = g.split(':'), p = ref(a[0]), q = ref(a[1]); return [p.r, p.c, q.r, q.c]; });
    (L.gabung || []).forEach(function (r) { gab = gab.filter(function (g) { return !(g[0] >= r && g[0] <= r + 1); }); gab.push([r, 3, r, 8], [r + 1, 3, r + 1, 8]); });
    var ind = {}; gab.forEach(function (g) { for (var a = g[0]; a <= g[2]; a++) for (var b = g[1]; b <= g[3]; b++) ind[huruf(b) + a] = g; });
    var Hz = {}, Vt = {}, o = { garis: [], teks: [], gambar: [] };
    function pasang(M, k, t) { if (KUAT[t] > KUAT[M[k] || 0]) M[k] = t; }
    baris.forEach(function (n, i) { for (c = 1; c <= nK; c++) { var g = gayaDari(huruf(c + 1) + n); pasang(Hz, i + ',' + (c - 1), g[9]); pasang(Vt, i + ',' + c, g[10]); pasang(Hz, (i + 1) + ',' + (c - 1), g[11]); pasang(Vt, i + ',' + (c - 1), g[12]); } });
    /* garis sejajar yang bersambung dijadikan satu */
    function vd(i, c) { return Vt[i + ',' + c] === 4; } function hd(i, c) { return Hz[i + ',' + c] === 4; }
    function ganda(t, a, b, tetap, awalDua, awalA, akhirDua, akhirA, tegak) {   // dua garis tipis; sudutnya bertemu rapi
      [-1, 1].forEach(function (s) {
        var p = awalA === 0 ? 0 : awalA === 2 ? JRK : -s * awalA * -1 * JRK, q = akhirA === 0 ? 0 : akhirA === 2 ? -JRK : 0;
        if (awalA === 1) p = s < 0 ? -JRK : JRK; if (awalA === -1) p = s < 0 ? JRK : -JRK; if (akhirA === 1) q = s < 0 ? JRK : -JRK; if (akhirA === -1) q = s < 0 ? -JRK : JRK;
        o.garis.push(tegak ? [tetap + s * JRK, a + p, tetap + s * JRK, b + q, TIPIS, 0] : [a + p, tetap + s * JRK, b + q, tetap + s * JRK, TIPIS, 0]);
      });
    }
    for (i = 0; i <= baris.length; i++) for (c = 0; c < nK;) {
      var t = Hz[i + ',' + c] || 0; if (!t) { c++; continue; } var e = c; while (e < nK && Hz[i + ',' + e] === t) e++;
      var u = function (k) { var at = vd(i - 1, k), bw = vd(i, k); return at && bw ? 2 : bw ? 1 : at ? -1 : 0; }, k0 = u(c), k1 = u(e);
      if (t === 4) ganda(t, x[c], x[e], y[i], 0, k0, 0, k1, false); else o.garis.push([x[c] + (k0 ? JRK : 0), y[i], x[e] - (k1 ? JRK : 0), y[i], t === 2 ? 1.08 : TIPIS, t === 3 ? 1 : 0]);
      c = e;
    }
    for (c = 0; c <= nK; c++) for (i = 0; i < baris.length;) {
      t = Vt[i + ',' + c] || 0; if (!t) { i++; continue; } e = i; while (e < baris.length && Vt[e + ',' + c] === t) e++;
      u = function (k) { var kr = hd(k, c - 1), kn = hd(k, c); return kr && kn ? 2 : kn ? 1 : kr ? -1 : 0; }; k0 = u(i); k1 = u(e);
      if (t === 4) ganda(t, y[i], y[e], x[c], 0, k0, 0, k1, true); else o.garis.push([x[c], y[i] + (k0 ? JRK : 0), x[c], y[e] - (k1 ? JRK : 0), t === 2 ? 1.08 : TIPIS, t === 3 ? 1 : 0]);
      i = e;
    }
    /* teks */
    Object.keys(S.sel).forEach(function (k) {
      var q = ref(k), g0 = ind[k]; if (!(q.r in pos) || (g0 && (g0[0] !== q.r || g0[1] !== q.c))) return;
      var v = k in L.nilai ? L.nilai[k] : S.sel[k][1]; if (v === undefined || v === null || v === '' || v === '=' || /^\{\w+\}$/.test(v)) return;
      var g = gayaDari(k), sz = g[1] * F, f = g[0] === 'M' ? 'judul' : g[2] && g[3] ? 'bi' : g[2] ? 'b' : g[3] ? 'i' : 'r', q2 = g0 ? g0[3] : q.c, r2 = g0 ? g0[2] : q.r;
      var x0 = x[q.c - 2], x1 = x[q2 - 1], y0 = y[pos[q.r]], y1 = y[pos[r2] + 1], pd = Vt[pos[q.r] + ',' + (q.c - 2)] === 4 && L.sheet === 'SPBY' ? 2 : 0.6, w = x1 - x0 - 2 * pd, tg = 1.149 * sz;
      var asc = 0.905 * sz, des = 0.212 * sz, by = function (n) { var h = n * tg; return g[6] === 't' || g[5] === 'j' ? y0 + 0.4 + asc : g[6] === 'c' ? y0 + (y1 - y0 - h) / 2 + asc : y1 - 0.4 - des - (n - 1) * tg; };
      if (g[13] && typeof v === 'number') {                      // format akuntansi: Rp di kiri, angka di kanan
        var b0 = by(1), m = lebar('-', f, sz), tx = v === 0 && L.sheet === 'Rincian Biaya' && k === 'K48' ? '-' : A.ribu(v);
        o.teks.push({ x: x0 + pd + m, y: b0, s: 'Rp', f: f, z: sz }); o.teks.push({ x: x1 - pd - m - lebar(tx, f, sz), y: b0, s: tx, f: f, z: sz }); return;
      }
      v = String(v); var L1 = g[7] ? bungkus(v, f, sz, w) : [{ k: [v], akhir: true }], y9 = by(L1.length);
      if (!g[7] && g[8]) { var lw = lebar(v, f, sz); if (lw > w) { sz = sz * Math.max(0.55, w / lw); } }
      L1.forEach(function (ln, i) {
        var s = ln.k.join(' '), lw = lebar(s, f, sz), yy = y9 + i * tg;
        if (g[5] === 'j' && !ln.akhir && ln.k.length > 1) { var sela = (w - lebar(ln.k.join(''), f, sz)) / (ln.k.length - 1), px = x0 + pd; ln.k.forEach(function (kt) { o.teks.push({ x: px, y: yy, s: kt, f: f, z: sz }); px += lebar(kt, f, sz) + sela; }); return; }
        var xx = g[5] === 'c' ? (x0 + x1 - lw) / 2 : g[5] === 'r' ? x1 - pd - lw : x0 + pd;
        o.teks.push({ x: xx, y: yy, s: s, f: f, z: sz, tengah: f === 'judul' ? (x0 + x1) / 2 : 0 });
        if (g[4]) o.garis.push([xx, yy + 1.1, xx + lw, yy + 1.1, 0.6, 0]);
      });
    });
    (L.gambar || []).forEach(function (m) { var q = ref(m.sel), g = null; gab.forEach(function (z) { if (z[0] === q.r && z[1] === q.c) g = z; }); var a = x[q.c - 2], b = x[g[3] - 1], p = y[pos[q.r]], r = y[pos[q.r] + 1]; o.gambar.push({ x: a + 2, y: p + 2, w: b - a - 4, h: r - p - 4, src: m.src, gw: m.w, gh: m.h }); });
    o.tinggi = y[y.length - 1]; return o;
  }
  function bungkus(t, f, sz, w) {
    var o = [], k = []; t.split(' ').forEach(function (kt) { if (k.length && lebar(k.concat(kt).join(' '), f, sz) > w + 0.01) { o.push({ k: k }); k = []; } k.push(kt); }); o.push({ k: k, akhir: true }); return o;
  }
  function pas(g) { var a = (g.gw || 4) / (g.gh || 3), w = g.w, h = w / a; if (h > g.h) { h = g.h; w = h * a; } return { x: g.x + (g.w - w) / 2, y: g.y + (g.h - h) / 2, w: w, h: h }; }

  /* ---------- pratinjau SVG */
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }, b2 = function (n) { return Math.round(n * 100) / 100; };
  function svg(L, op) {
    op = op || {}; var t = tata(L), s = '<svg class="a4" viewBox="0 0 595.28 841.89" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pratinjau ' + esc(L.sheet) + '"><rect width="595.28" height="841.89" fill="#fff"/>';
    if (op.cap) s += '<text x="297" y="430" font-size="120" font-weight="700" fill="#000" fill-opacity=".07" text-anchor="middle" transform="rotate(-38 297 420)" font-family="FormCetak">' + esc(op.cap) + '</text>';
    t.gambar.forEach(function (g) { if (g.src) { var p = pas(g); s += '<image href="' + esc(g.src) + '" x="' + b2(p.x) + '" y="' + b2(p.y) + '" width="' + b2(p.w) + '" height="' + b2(p.h) + '" preserveAspectRatio="xMidYMid meet"/>'; } });
    t.garis.forEach(function (g) { s += '<path d="M' + b2(g[0]) + ' ' + b2(g[1]) + 'L' + b2(g[2]) + ' ' + b2(g[3]) + '" stroke="#000" stroke-width="' + g[4] + '"' + (g[5] ? ' stroke-dasharray="1.1 1.1"' : '') + '/>'; });
    t.teks.forEach(function (x) { s += '<text x="' + b2(x.tengah || x.x) + '" y="' + b2(x.y) + '" font-size="' + b2(x.z) + '"' + (x.tengah ? ' text-anchor="middle"' : '') + ' class="fc-' + x.f + '" xml:space="preserve">' + esc(x.s) + '</text>'; });
    return s + '</svg>';
  }
  function pratinjau(d, op) { op = op || {}; return isi(d).filter(function (L) { return !op.lembar || op.lembar === L.sheet; }).map(function (L) { return svg(L, op); }); }

  /* ---------- PDF */
  function biner(src) { if (src instanceof Uint8Array) return src; var b = atob(String(src).split(',').pop()), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  async function pdf(daftar, huruf, op) {                        // daftar: 1 form atau lebih → satu berkas PDF
    op = op || {}; var L = PDFLib, dok = await L.PDFDocument.create(), f = {}, k; dok.registerFontkit(fontkit);
    for (k in huruf) f[k] = await dok.embedFont(huruf[k], { subset: false });
    dok.setTitle(op.judul || 'Perjadin'); dok.setCreator('Perjadin UJK'); var hitam = L.rgb(0, 0, 0), simpan = {};
    for (var i = 0; i < daftar.length; i++) {
      var d = daftar[i], cap = op.cap || (d.status === 'Draf' || d.status === 'Dikembalikan' ? 'DRAF' : '');
      var lembar = isi(d).filter(function (x) { return !op.lembar || op.lembar === x.sheet; });
      for (var n = 0; n < lembar.length; n++) {
        var t = tata(lembar[n]), pg = dok.addPage(A4), Y = function (v) { return A4[1] - v; };
        if (cap) pg.drawText(cap, { x: 297 - f.b.widthOfTextAtSize(cap, 120) * 0.39, y: 250, size: 120, font: f.b, color: hitam, opacity: 0.07, rotate: L.degrees(38) });
        for (var g = 0; g < t.gambar.length; g++) { var m = t.gambar[g]; if (!m.src) continue; var im = simpan[m.src]; if (!im) { var by = biner(m.src); im = simpan[m.src] = by[0] === 0x89 ? await dok.embedPng(by) : await dok.embedJpg(by); } m.gw = im.width; m.gh = im.height; var p = pas(m); pg.drawImage(im, { x: p.x, y: Y(p.y + p.h), width: p.w, height: p.h }); }
        t.garis.forEach(function (z) { pg.drawLine({ start: { x: z[0], y: Y(z[1]) }, end: { x: z[2], y: Y(z[3]) }, thickness: z[4], color: hitam, dashArray: z[5] ? [1.1, 1.1] : undefined }); });
        t.teks.forEach(function (z) { var s = z.s.replace(/[^\u0020-\u017f\u2013\u2014\u2018\u2019\u201c\u201d\u2026]/g, '?'); pg.drawText(s, { x: z.tengah ? z.tengah - f[z.f].widthOfTextAtSize(s, z.z) / 2 : z.x, y: Y(z.y), size: z.z, font: f[z.f], color: hitam }); });
      }
    }
    return dok.save();
  }

  /* ---------- Excel: salinan templat resmi, hanya isi sel yang ditulis. Rumus tetap hidup */
  async function excel(d, templat) {
    var z = await JSZip.loadAsync(templat), ps = new DOMParser(), sr = new XMLSerializer(), NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    var no = { Kuitansi: 1, 'Rincian Biaya': 2, SPBY: 3, 'Laporan Foto': 4 }, semua = isi(d), nFoto = 0;
    async function buka(n) { return ps.parseFromString(await z.file('xl/worksheets/sheet' + n + '.xml').async('string'), 'application/xml'); }
    function tulis(dok, c, v, hapusRumus) {
      if (!c) return; var f = c.getElementsByTagName('f')[0]; while (c.firstChild) c.removeChild(c.firstChild); c.removeAttribute('t');
      if (f && hapusRumus && v === '') f = null; if (f) c.appendChild(f); if (v === '' || v == null) { if (!f) return; v = ''; }
      if (typeof v === 'number') { var e = dok.createElementNS(NS, 'v'); e.textContent = String(v); c.appendChild(e); return; }
      v = v.replace(/\u00a0/g, ' ');
      if (f) { c.setAttribute('t', 'str'); e = dok.createElementNS(NS, 'v'); e.textContent = v; c.appendChild(e); }
      else { c.setAttribute('t', 'inlineStr'); var is = dok.createElementNS(NS, 'is'), t = dok.createElementNS(NS, 't'); t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve'); t.textContent = v; is.appendChild(t); c.appendChild(is); }
    }
    function terapkan(dok, L) {
      var S = {}, G = {}, R = {}; [].forEach.call(dok.getElementsByTagName('row'), function (r) { R[r.getAttribute('r')] = r; }); [].forEach.call(dok.getElementsByTagName('c'), function (c) { S[c.getAttribute('r')] = c; G[c.getAttribute('r')] = c.getAttribute('s'); });
      L.gaya.forEach(function (g) { for (var c = 2; c <= 13; c++) { var a = huruf(c) + g[0], b = huruf(c) + g[1]; if (S[a] && G[b]) S[a].setAttribute('s', G[b]); } });
      (L.gayaSel || []).forEach(function (g) { if (S[g[0]] && G[g[1]]) S[g[0]].setAttribute('s', G[g[1]]); });
      Object.keys(L.sembunyi).forEach(function (r) { if (!R[r]) return; if (L.sembunyi[r]) R[r].setAttribute('hidden', '1'); else R[r].removeAttribute('hidden'); });
      Object.keys(L.nilai).forEach(function (k) { tulis(dok, S[k], L.sheet === 'Kuitansi' && L.nilai[k] === '' ? ' ' : L.nilai[k], L.sheet === 'Laporan Foto'); });
      if (L.gabung && L.gabung.length) { var mc = dok.getElementsByTagName('mergeCells')[0]; L.gabung.forEach(function (r) { [].slice.call(mc.childNodes).forEach(function (m) { if (new RegExp('^[A-Z]+(' + r + '|' + (r + 1) + '):').test(m.getAttribute('ref'))) mc.removeChild(m); }); ['C' + r + ':H' + r, 'C' + (r + 1) + ':H' + (r + 1)].forEach(function (q) { var m = dok.createElementNS(NS, 'mergeCell'); m.setAttribute('ref', q); mc.appendChild(m); }); }); mc.setAttribute('count', mc.childNodes.length); }
    }
    async function gambarFoto(dok, L, nS) {
      var g = L.gambar.filter(function (m) { return m.src; }); if (!g.length) return; var kol = [].map.call(dok.getElementsByTagName('col'), function (c) { return Math.floor((256 * +c.getAttribute('width') + 18) / 256 * 7); }), EM = 9525, anc = '', rel = '', bar = P.sheet['Laporan Foto'].baris;
      g.forEach(function (m) {
        nFoto++; var q = ref(m.sel), wide = L.gabung.indexOf(q.r) >= 0, c2 = wide ? 8 : q.c === 3 ? 5 : 8, w = 0; for (var c = q.c; c <= c2; c++) w += kol[c - 1]; var h = bar[q.r - 1][0] / 0.75, by = biner(m.src), png = by[0] === 0x89, p = pas({ x: 4, y: 4, w: w - 8, h: h - 8, gw: m.w, gh: m.h });
        var cc = q.c - 1, ox = p.x; while (ox >= kol[cc]) { ox -= kol[cc]; cc++; }
        z.file('xl/media/foto' + nFoto + (png ? '.png' : '.jpeg'), by); rel += '<Relationship Id="rId' + nFoto + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/foto' + nFoto + (png ? '.png' : '.jpeg') + '"/>';
        anc += '<xdr:oneCellAnchor><xdr:from><xdr:col>' + cc + '</xdr:col><xdr:colOff>' + Math.round(ox * EM) + '</xdr:colOff><xdr:row>' + (q.r - 1) + '</xdr:row><xdr:rowOff>' + Math.round(p.y * EM) + '</xdr:rowOff></xdr:from><xdr:ext cx="' + Math.round(p.w * EM) + '" cy="' + Math.round(p.h * EM) + '"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + (nFoto + 1) + '" name="Foto ' + nFoto + '"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId' + nFoto + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + Math.round(p.w * EM) + '" cy="' + Math.round(p.h * EM) + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>';
      });
      z.file('xl/drawings/drawing' + nS + '.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' + anc + '</xdr:wsDr>');
      z.file('xl/drawings/_rels/drawing' + nS + '.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rel + '</Relationships>');
      z.file('xl/worksheets/_rels/sheet' + nS + '.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing' + nS + '.xml"/></Relationships>');
      var dr = dok.createElementNS(NS, 'drawing'); dr.setAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'r:id', 'rId1'); dok.documentElement.appendChild(dr);
      tipe += '<Override PartName="/xl/drawings/drawing' + nS + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
    }
    var tipe = '', fotoAsli = await z.file('xl/worksheets/sheet4.xml').async('string'), dobel = semua.length > 4;
    for (var i = 0; i < semua.length; i++) {
      var L = semua[i], nS = i < 3 ? no[L.sheet] : i === 3 ? 4 : 7, dok = i === 4 ? ps.parseFromString(fotoAsli, 'application/xml') : await buka(nS); terapkan(dok, L);
      if (L.sheet === 'Laporan Foto') await gambarFoto(dok, L, nS); z.file('xl/worksheets/sheet' + nS + '.xml', sr.serializeToString(dok));
    }
    var tot = A.hitung(d.rincian).total, h = await buka(5), D = { D1: tot, D2: Math.floor(tot / 1e9) % 1000, D3: Math.floor(tot / 1e6) % 1000, D4: Math.floor(tot / 1e3) % 1000, D5: tot % 1000, E1: A.terbilang(tot) };
    [].forEach.call(h.getElementsByTagName('c'), function (c) { var k = c.getAttribute('r'); if (k in D) tulis(h, c, D[k]); }); z.file('xl/worksheets/sheet5.xml', sr.serializeToString(h));
    var ct = await z.file('[Content_Types].xml').async('string'), wb = await z.file('xl/workbook.xml').async('string'), rl = await z.file('xl/_rels/workbook.xml.rels').async('string');
    if (dobel) {
      tipe += '<Override PartName="/xl/worksheets/sheet7.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
      wb = wb.replace('<sheet name="Terbilang"', '<sheet name="Laporan Foto 2" sheetId="7" r:id="rId70"/><sheet name="Terbilang"').replace('</definedNames>', '<definedName name="_xlnm.Print_Area" localSheetId="4">\'Laporan Foto 2\'!$B$1:$I$23</definedName></definedNames>');
      rl = rl.replace('</Relationships>', '<Relationship Id="rId70" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet7.xml"/></Relationships>');
    }
    z.file('[Content_Types].xml', ct.replace('<Default Extension="xml"', '<Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Default Extension="xml"').replace('</Types>', tipe + '</Types>')); z.file('xl/workbook.xml', wb); z.file('xl/_rels/workbook.xml.rels', rl);
    return z.generateAsync({ type: 'uint8array', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function namaBerkas(d, akhiran) { var b = function (s) { return String(s || '').replace(/,.*$/, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, ''); }; return 'Perjadin_' + b(d.nama) + '_' + b(d.tujuan) + '_' + (d.mulai || '') + '.' + akhiran; }
  return { LEMBAR: LEMBAR, isi: isi, tata: tata, svg: svg, pratinjau: pratinjau, pdf: pdf, excel: excel, namaBerkas: namaBerkas, lebar: lebar };
})();
if (typeof module !== 'undefined') module.exports = CETAK;
