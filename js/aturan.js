/* aturan.js = Aturan.gs · aturan murni: terbilang, tanggal, kalimat baku, hitungan, pemeriksaan, pembaca SPT.
   Berkas ini sama persis di server, di browser, dan di uji. Tidak memakai layanan Google atau DOM. */
var ATURAN = (function () {
  'use strict';
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  var MAKS_I = 15, MAKS_II = 5;

  /* ---------- angka & tanggal */
  function angka(v) { if (typeof v === 'number') return v; var s = String(v == null ? '' : v).replace(/[^\d-]/g, ''); return s && s !== '-' ? Number(s) : 0; }
  function ribu(n) { n = Math.round(angka(n)); return (n < 0 ? '-' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function rp(n) { return 'Rp ' + ribu(n); }
  function terbilang(n) {
    n = Math.round(Math.abs(angka(n)));
    var S = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
    function w(x) {
      if (x < 12) return S[x]; if (x < 20) return S[x - 10] + ' Belas';
      if (x < 100) return (S[Math.floor(x / 10)] + ' Puluh ' + S[x % 10]).trim();
      return ((x < 200 ? 'Seratus' : S[Math.floor(x / 100)] + ' Ratus') + ' ' + w(x % 100)).trim();
    }
    if (!n) return '###Nol Rupiah###';
    var o = [], t = Math.floor(n / 1e12), m = Math.floor(n / 1e9) % 1000, j = Math.floor(n / 1e6) % 1000, r = Math.floor(n / 1e3) % 1000, s = n % 1000;
    if (t) o.push(w(t) + ' Triliun'); if (m) o.push(w(m) + ' Miliar'); if (j) o.push(w(j) + ' Juta'); if (r) o.push(r === 1 ? 'Seribu' : w(r) + ' Ribu'); if (s) o.push(w(s));
    return '###' + o.join(' ') + ' Rupiah###';
  }
  function pecah(iso) { var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(iso || '')); return m ? { y: +m[1], m: +m[2], d: m[3] ? +m[3] : 0 } : null; }
  function tgl(iso) { var p = pecah(iso); return p ? (p.d ? p.d + ' ' : '') + BULAN[p.m - 1] + ' ' + p.y : ''; }
  function rentang(a, b) {
    var x = pecah(a), y = pecah(b || a); if (!x || !y) return '';
    if (a === b || !b) return tgl(a);
    if (x.y !== y.y) return tgl(a) + ' - ' + tgl(b);
    if (x.m !== y.m) return x.d + ' ' + BULAN[x.m - 1] + ' - ' + tgl(b);
    return x.d + '-' + y.d + ' ' + BULAN[y.m - 1] + ' ' + y.y;
  }
  function hariAntara(a, b) { var x = Date.parse(a + 'T00:00:00Z'), y = Date.parse(b + 'T00:00:00Z'); return isNaN(x) || isNaN(y) ? 0 : Math.round((y - x) / 864e5) + 1; }
  function romawi(b) { return ROMAWI[b - 1] || ''; }
  function tambahHari(iso, n) { return new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function rapiNip(v) { v = String(v || '').replace(/\D/g, ''); return v.length === 18 ? v.slice(0, 8) + ' ' + v.slice(8, 14) + ' ' + v.slice(14, 15) + ' ' + v.slice(15) : v; }
  function identitas(jenis, no) { return jenis === 'NIP' && no ? 'NIP. ' + rapiNip(no) : jenis === 'NIK' && no ? 'NIK. ' + String(no).replace(/\D/g, '') : ''; }

  /* ---------- kalimat baku "Untuk Pembayaran" */
  function kalimatSkema(daftar) {
    return (daftar || []).filter(function (s) { return s.skema; }).map(function (s) {
      var p = (s.paket || []).filter(function (x) { return x.no || x.tempat; }), ada = p.some(function (x) { return x.no; });
      return 'skema ' + s.skema + (ada ? ' lulusan pelatihan ' : p.length ? ' ' : '') + p.map(function (x) { return (x.no ? 'paket ' + x.no + ' ' : '') + (x.tempat ? 'di ' + x.tempat : ''); }).map(function (t) { return t.trim(); }).join(' dan ');
    }).join(' dan ');
  }
  function kalimat(d) {
    var isi = d.pola === 2 || d.pola === '2'
      ? (d.kegiatan || '[kegiatan]') + (d.tempat ? ' di ' + d.tempat : '')
      : 'melaksanakan pengujian sertifikasi ' + (kalimatSkema(d.skema) || '[skema]');
    return 'Biaya perjalanan dinas dari ' + (d.kota || 'Medan') + ' ke ' + (d.tujuan || '[tujuan]') + ' selama ' + (d.hari || '[lama]') + ' hari pada tanggal ' + (rentang(d.mulai, d.selesai) || '[tanggal]') +
      ' dalam rangka ' + isi + ', berdasarkan Surat Tugas Nomor: ' + (d.no_surat || '[nomor surat]') + ', tanggal ' + (tgl(d.tgl_surat) || '[tanggal surat]') + ' dan sesuai rincian biaya perjalanan dinas terlampir.';
  }

  /* ---------- rincian & hitungan */
  function uraian(r) {
    if (r.jenis === 'Hotel') return ('Biaya Penginapan ' + (r.volume ? r.volume + ' malam ' : '') + (r.vendor || '')).trim();
    return String(r.uraian || '').trim();
  }
  function isiBaris(r) { return angka(r.jumlah) > 0 || !!(r.jenis === 'Hotel' ? r.vendor : r.uraian); }
  function hitung(rincian) {
    var o = { tiket: 0, hotel: 0, harian: 0, lokal: 0, murni: 0, total: 0, pegawai: 0, vendor: 0 };
    (rincian || []).forEach(function (r) {
      var j = angka(r.jumlah);
      if (r.jenis === 'Tiket') o.tiket += j; else if (r.jenis === 'Hotel') o.hotel += j; else if (r.jenis === 'Harian') o.harian += j; else o.lokal += j;
      if ((r.jenis === 'Tiket' || r.jenis === 'Hotel') && r.pembayar !== 'Pegawai') o.vendor += j; else o.pegawai += j;
    });
    o.murni = o.harian + o.lokal; o.total = o.tiket + o.hotel + o.murni; return o;
  }
  function susunRincian(rincian) {
    var a = [], b = [];
    (rincian || []).forEach(function (r) { if (isiBaris(r)) (r.jenis === 'Hotel' || r.jenis === 'Harian' ? b : a).push(r); });
    b.sort(function (x, y) { return (x.jenis === 'Hotel' ? 0 : 1) - (y.jenis === 'Hotel' ? 0 : 1); });
    return { I: a, II: b };
  }

  /* ---------- pemeriksaan. salah = menahan, ingat = peringatan saja */
  function nomorJadi(no) { var u = String(no || '').split('/'); return u.length >= 4 && /^\d+$/.test(u[1].trim()) && !/X{3,}|\.{3}|_{2}/i.test(no); }
  function periksa(d, tahap) {
    var salah = [], ingat = [], S = function (k, t) { salah.push({ isian: k, pesan: t }); }, I = function (k, t) { ingat.push({ isian: k, pesan: t }); };
    var aju = tahap === 'ajukan' || tahap === 'final';
    if (aju || tahap === 'data') {
      if (!String(d.nama || '').trim()) S('nama', 'Nama pelaksana belum diisi.');
      if (!d.no_surat) S('no_surat', 'Nomor SPT belum diisi.');
      if (!d.tgl_surat) S('tgl_surat', 'Tanggal SPT belum diisi.');
      if (!d.mulai) S('mulai', 'Tanggal mulai belum diisi.'); if (!d.selesai) S('selesai', 'Tanggal selesai belum diisi.');
      if (!d.tujuan) S('tujuan', 'Kota tujuan belum diisi.');
      if (d.pola == 2) { if (!d.kegiatan) S('kegiatan', 'Kegiatan belum diisi.'); } else if (!(d.skema || []).some(function (s) { return s.skema; })) S('skema', 'Skema belum diisi.');
    }
    if (d.no_surat && !nomorJadi(d.no_surat)) (aju ? S : I)('no_surat', 'Nomor SPT belum lengkap (masih berisi XXX, titik, atau kosong).');
    if (d.no_surat && d.tgl_surat && nomorJadi(d.no_surat)) { var u = d.no_surat.split('/'), p = pecah(d.tgl_surat), rm = u[u.length - 2].trim(), th = u[u.length - 1].trim(); if (ROMAWI.indexOf(rm) >= 0 && (rm !== romawi(p.m) || +th !== p.y)) I('no_surat', 'Bulan atau tahun pada nomor SPT berbeda dari tanggal suratnya.'); }
    if (d.mulai && d.selesai) {
      if (d.selesai < d.mulai) S('selesai', 'Tanggal selesai lebih awal dari tanggal mulai.');
      else if (angka(d.hari) !== hariAntara(d.mulai, d.selesai)) I('hari', 'Jumlah hari (' + (d.hari || 0) + ') berbeda dari rentang tanggalnya (' + hariAntara(d.mulai, d.selesai) + ' hari).');
    }
    var no = String(d.no_id || '').replace(/\D/g, '');
    if (d.jenis_id === 'NIP' && no.length !== 18) S('no_id', 'NIP harus 18 angka.');
    if (d.jenis_id === 'NIK' && no.length !== 16) S('no_id', 'NIK harus 16 angka.');
    if (aju && ['NIP', 'NIK', 'Kosong'].indexOf(d.jenis_id) < 0) S('no_id', 'Pilih identitas: NIP, NIK, atau Kosong.');
    var s = susunRincian(d.rincian);
    if (s.I.length > MAKS_I) S('rincian', 'Biaya transportasi paling banyak 15 baris. Gabungkan baris yang sejenis.');
    if (s.II.length > MAKS_II) S('rincian', 'Uang harian dan penginapan paling banyak 5 baris. Gabungkan baris yang sejenis.');
    (d.rincian || []).forEach(function (r) {
      var j = r.jumlah; if (j === '' || j == null) j = 0;
      if (typeof j === 'string' ? !/^\d+$/.test(j.replace(/\./g, '')) : (j < 0 || j !== Math.floor(j))) S('rincian', 'Jumlah rupiah harus angka bulat dan tidak boleh minus.');
      if (angka(j) > 0 && !uraian(r)) S('rincian', 'Ada biaya tanpa uraian.');
      if (uraian(r).length > 75) S('rincian', 'Uraian "' + uraian(r).slice(0, 24) + '…" terlalu panjang (maks. 75 huruf).');
      if (r.jenis === 'Hotel' && angka(j) > 0) { if (!r.vendor) S('rincian', 'Nama hotel belum diisi.'); if (angka(r.volume) >= angka(d.hari) && angka(d.hari) > 0) I('rincian', 'Jumlah malam hotel sama dengan atau melebihi lama hari.'); }
    });
    if (String(d.nama || '').length > 45) S('nama', 'Nama terlalu panjang (maks. 45 huruf).');
    if (kalimat(d).length > 620) S('kegiatan', 'Kalimat "Untuk Pembayaran" terlalu panjang. Ringkas kegiatan, skema, atau tempatnya.');
    if (String(d.nota || '').length > 45 || String(d.mak || '').length > 40) S('nota', 'Isian nota atau MAK terlalu panjang.');
    if (angka(d.semula) < 0) S('semula', 'Telah dibayar semula tidak boleh minus.');
    if (aju) {
      if (hitung(d.rincian).total <= 0) S('rincian', 'Biaya belum diisi.');
      if (!d.mak) (tahap === 'final' ? S : I)('mak', 'MAK masih kosong.');
      if (!(d.foto || []).length) I('foto', 'Belum ada foto laporan.');
      if (!d.ppk_nama || !d.ben_nama) (tahap === 'final' ? S : I)('ppk', 'Nama PPK atau Bendahara belum diisi di Pengaturan.');
    }
    (d.foto || []).forEach(function (f) { if (String(f.ket || '').length > 60) S('foto', 'Keterangan foto paling panjang 60 huruf.'); });
    return { salah: salah, ingat: ingat };
  }

  /* ---------- pembaca SPT dari teks (tanpa AI) */
  function barisTeks(items) {                                   // potongan teks PDF → baris; potongan yang menempel tidak diberi spasi
    var L = [];
    items.forEach(function (t) {
      if (!t.str || !t.str.trim()) return; var x = t.transform[4], y = t.transform[5], b = null;
      for (var i = 0; i < L.length; i++) if (Math.abs(L[i].y - y) <= 4) { b = L[i]; break; }
      if (!b) { b = { y: y, k: [] }; L.push(b); } b.k.push({ x: x, w: t.width || 0, s: t.str, h: Math.abs(t.transform[3]) || 10 });
    });
    return L.sort(function (a, b) { return b.y - a.y; }).map(function (b) {
      var o = '', akhir = null; b.k.sort(function (a, c) { return a.x - c.x; }).forEach(function (k) { o += (akhir !== null && k.x - akhir > k.h * 0.12 && !/\s$/.test(o) && !/^\s/.test(k.s) ? ' ' : '') + k.s; akhir = k.x + k.w; }); return o.replace(/\s+/g, ' ').trim();
    }).join('\n');
  }
  var IDX = {}; BULAN.forEach(function (b, i) { IDX[b.toLowerCase()] = i + 1; });
  var B = BULAN.join('|');
  function rap(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function iso(y, m, d) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); }
  function rapiHuruf(s) {                                       // LPK ROMA SIANTAR → LPK Roma Siantar; singkatan tetap
    s = rap(s).replace(/[;.]+$/, ''); if (/[a-z]/.test(s.replace(/\b(di|dan|s\.d)\b/g, ''))) return s;
    return s.split(' ').map(function (k) { return /^(LPK|LPKS|BPVP|BBPVP|BLK|UPTD|UPT|SMK|PT|CV|UJK|TUK|LSP|II|III|IV)$/.test(k.replace(/[^A-Z]/g, '')) ? k : k.charAt(0) + k.slice(1).toLowerCase(); }).join(' ');
  }
  function bacaSPT(t) {
    t = String(t || '').replace(/\r/g, '').replace(/[–—]/g, '-'); var r = { orang: [], skema: [], pola: 2, ragu: [] };
    if (!/surat\s*(tugas|perintah)/i.test(t)) return { gagal: true, orang: [], skema: [], ragu: ['Berkas ini tidak terlihat seperti SPT.'] };
    var kop = t.match(/SURAT\s+(?:PERINTAH\s+)?(?:TUGAS|PERINTAH)\s*\n?\s*NOMOR\s*:?\s*([^\n]+)/i);
    r.no_surat = kop ? kop[1].replace(/\s/g, '') : '';
    var ttd = t.match(new RegExp('Ditetapkan\\s+di\\s*:?\\s*(\\S+)[\\s\\S]{0,200}?pada\\s+tanggal\\s*:?\\s*(\\d{1,2})\\s+(' + B + ')\\s+(\\d{4})', 'i'));
    r.tgl_surat = ttd ? iso(ttd[4], IDX[ttd[3].toLowerCase()], ttd[2]) : '';
    var iK = t.search(/Kepada\s*:/i), iU = t.search(/Untuk\s*:/i), kep = iK >= 0 ? t.slice(iK, iU > iK ? iU : undefined) : '';
    kep.split(/nama\s*:/i).slice(1).forEach(function (x) {
      var nama = rap(x.split('\n')[0]); if (!nama) return;
      var gel = nama.split(','), depan = gel.shift().toUpperCase(), no = ((x.match(/NIP(?:\s*\/\s*NIK)?\s*:[ \t]*([\d \t.]*)/i) || [])[1] || '').replace(/\D/g, '');
      r.orang.push({ nama: [depan].concat(gel).join(',').trim(), jenis_id: no.length === 18 ? 'NIP' : no.length === 16 ? 'NIK' : '', no_id: no.length === 18 || no.length === 16 ? no : '' });
    });
    var unt = rap(iU >= 0 ? t.slice(iU, t.search(/Demikian\s+Surat/i) > iU ? t.search(/Demikian\s+Surat/i) : undefined) : ''), p2 = unt.search(/;?\s2\.\s/), b1 = p2 > 0 ? unt.slice(0, p2) : unt;
    var w = b1.match(new RegExp('(?:selama\\s+(\\d+)\\s*(?:\\([^)]*\\))?\\s*hari[^\\d]{0,40})?tanggal\\s+(\\d{1,2})\\s*(' + B + ')?\\s*(\\d{4})?\\s*(?:s\\s*\\.?\\s*\\/?\\s*d\\.?|sampai\\s+dengan|-)\\s*(\\d{1,2})\\s+(' + B + ')\\s+(\\d{4})', 'i'));
    if (w) { r.mulai = iso(w[4] || w[7], IDX[(w[3] || w[6]).toLowerCase()], w[2]); r.selesai = iso(w[7], IDX[w[6].toLowerCase()], w[5]); r.hari = w[1] ? +w[1] : hariAntara(r.mulai, r.selesai); }
    else { var w1 = b1.match(new RegExp('tanggal\\s+(\\d{1,2})\\s+(' + B + ')\\s+(\\d{4})', 'i')); if (w1) { r.mulai = r.selesai = iso(w1[3], IDX[w1[2].toLowerCase()], w1[1]); r.hari = 1; } }
    r.pola = /uji\s+kompetensi|pengujian|asesor|sertifikasi/i.test(b1) ? 1 : 2;
    var iM = t.search(/bahwa|Sehubungan/i), iD = t.search(/1\.\s*(?:Peraturan|Undang)/i), men = rap(iM >= 0 ? t.slice(iM, iD > iM ? iD : iK) : '').replace(/,+/g, ',');
    if (r.pola === 1) {
      var re = /(?:skema\s+((?:(?!paket|skema).)+?)\s*(?=\bpaket|,|\blulusan))|(?:paket\s+(\d+)\s+di\s+(.+?)(?=\s+dan\s+(?:skema|paket)|,|;|$))/gi, m;
      while ((m = re.exec(men))) { if (m[1]) r.skema.push({ skema: rapiHuruf(m[1]), paket: [] }); else if (r.skema.length) r.skema[r.skema.length - 1].paket.push({ no: m[2], tempat: rapiHuruf(m[3]) }); }
    }
    if (r.pola === 1 && r.skema.length === 1 && !r.skema[0].paket.length) { var tk = men.match(/\bdi\s+(.+?)\s*(?:,|;|$)/i); if (tk) r.skema[0].paket = tk[1].split(/\s+dan\s+/).slice(0, 4).map(function (x) { return { no: '', tempat: rapiHuruf(x) }; }); }
    /* kota tujuan & kegiatan: tulisannya bebas, selalu perlu diperiksa pengisi */
    var kota = [], kr = /\b(?:Kota|Kabupaten|Kab\.)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/g, k1; while ((k1 = kr.exec(b1))) { var kn = k1[1].replace(/\s+Selama$/, ''); if (kn !== 'Medan' && kota.indexOf(kn) < 0) kota.push(kn); }
    if (!kota.length && r.pola === 1) r.skema.forEach(function (x) { x.paket.forEach(function (q) { var kt = String(q.tempat || '').split(' ').pop(); if (/^[A-Z][a-z]{3,}$/.test(kt) && kota.indexOf(kt) < 0) kota.push(kt); }); });
    r.tujuan = kota.join(' dan '); r.kegiatan = ''; r.tempat = '';
    if (r.pola === 2) {
      var isi = b1.replace(/^Untuk\s*:\s*(1\.\s*)?/i, ''), pt = isi.search(/\s*,|\s+(?:selama|pada\s+tanggal)\s|\s+di\s+(?=[A-Z])/i), kg = (pt > 0 ? isi.slice(0, pt) : isi).slice(0, 200);
      r.kegiatan = kg.charAt(0).toLowerCase() + kg.slice(1);
      var tp = isi.match(/\b((?:BBPVP|BPVP|Hotel|Kantor|Kementerian|Direktorat)\s+[A-Z]\w+(?:\s[A-Z]\w+)*)/); r.tempat = tp ? tp[1] : ''; if (r.tempat && !r.tujuan) r.tujuan = r.tempat.split(' ').pop();
    }
    if (!nomorJadi(r.no_surat)) r.ragu.push('no_surat'); if (!r.tgl_surat) r.ragu.push('tgl_surat'); if (!r.orang.length) r.ragu.push('nama'); if (!r.mulai) r.ragu.push('mulai', 'selesai', 'hari');
    r.ragu.push('tujuan'); if (r.pola === 1 && !r.skema.length) r.ragu.push('skema'); if (r.pola === 2) r.ragu.push('kegiatan');
    if (r.mulai && r.hari !== hariAntara(r.mulai, r.selesai)) r.ragu.push('hari');
    r.konsep = !/ditandatangani\s+secara\s+elektronik|\bBSrE\b|sertifikat\s+elektronik/i.test(t);
    return r;
  }

  return { BULAN: BULAN, ROMAWI: ROMAWI, MAKS_I: MAKS_I, MAKS_II: MAKS_II, angka: angka, ribu: ribu, rp: rp, terbilang: terbilang, pecah: pecah, tgl: tgl, rentang: rentang, hariAntara: hariAntara, tambahHari: tambahHari, romawi: romawi, rapiNip: rapiNip, identitas: identitas, kalimat: kalimat, kalimatSkema: kalimatSkema, uraian: uraian, hitung: hitung, susunRincian: susunRincian, nomorJadi: nomorJadi, periksa: periksa, bacaSPT: bacaSPT, barisTeks: barisTeks, rapiHuruf: rapiHuruf };
})();
if (typeof module !== 'undefined') module.exports = ATURAN;
