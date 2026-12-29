/* logika.js = Logika.gs · seluruh aturan bisnis & hak akses. Murni: hanya memakai CC.env (adaptor server, demo, atau uji). */
var CC = { A: {}, env: null };
(function () {
  'use strict';
  var A = ATURAN, E = function () { return CC.env; }, DB = function () { return CC.env.db; };
  var MODUL = ['dasbor', 'link', 'form', 'formadmin', 'tagihan', 'rekap', 'excel', 'studio', 'master', 'arsip', 'pesan', 'log', 'atur', 'akun'];
  CC.MODUL = MODUL;
  CC.TABEL = {
    PENGGUNA: ['id', 'nip', 'nama', 'peran', 'hash', 'garam', 'wajib_ganti', 'aktif', 'dibuat_pada'],
    PERAN: ['id', 'nama', 'izin', 'tetap'],
    PEGAWAI: ['id', 'nama', 'nip', 'wa', 'email', 'aktif'],
    PEJABAT: ['id', 'jabatan', 'nama', 'nip', 'mulai', 'sampai'],
    MAK: ['id', 'kode', 'tahun', 'uraian', 'aktif'],
    PENYEDIA: ['id', 'nama', 'jenis', 'kontak', 'aktif'],
    PILIHAN_SPBY: ['id', 'nama', 'urutan', 'aktif'],
    LINK: ['id', 'nama', 'wa', 'email', 'mak', 'kunci', 'status', 'berlaku', 'spt_file_id', 'spt', 'orang', 'baca', 'dibuat_oleh', 'dibuat_pada', 'dibuka_pada', 'diisi_pada'],
    PERJADIN: ['id', 'versi_format', 'status', 'link_id', 'pengisi', 'spt_file_id', 'ta', 'no_bukti', 'bulan_bukti', 'tahun_bukti', 'mak', 'nama', 'jenis_id', 'no_id', 'pola', 'skema', 'kegiatan', 'tempat', 'tujuan', 'mulai', 'selesai', 'hari', 'no_surat', 'tgl_surat', 'bulan_kuitansi', 'hari_kuitansi', 'no_spby', 'hari_spby', 'hari_lunas', 'hari_terima', 'bukti', 'nota', 'kota', 'semula', 'ppk_nama', 'ppk_nip', 'ben_nama', 'ben_nip', 'kamar', 'sharing_dengan', 'total', 'tiket', 'hotel', 'harian', 'lokal', 'nama_hotel', 'catatan', 'lunas', 'lunas_pada', 'diajukan_pada', 'final_pada', 'diubah_admin', 'versi', 'dibuat_oleh', 'dibuat_pada', 'diubah_pada'],
    RINCIAN: ['id', 'perjadin_id', 'bagian', 'urutan', 'jenis', 'uraian', 'volume', 'jumlah', 'ket', 'vendor', 'pembayar'],
    TAGIHAN: ['id', 'perjadin_id', 'rincian_id', 'penerima', 'jenis', 'vendor', 'uraian', 'nilai', 'terbayar', 'status', 'tgl_terbit', 'tgl_bayar', 'aktif'],
    PEMBAYARAN: ['id', 'tagihan_id', 'perjadin_id', 'grup', 'tanggal', 'jumlah', 'cara', 'ref', 'bukti_id', 'status', 'alasan_batal', 'dicatat_oleh', 'dicatat_pada'],
    FOTO: ['id', 'perjadin_id', 'urutan', 'file_id', 'ket', 'w', 'h', 'diunggah_pada'],
    BERKAS: ['id', 'perjadin_id', 'link_id', 'jenis', 'file_id', 'nama', 'periode', 'status', 'url', 'diarsipkan_pada'],
    ANTREAN: ['id', 'jenis', 'tujuan', 'isi', 'status', 'coba', 'dibuat_pada', 'keterangan'],
    PENGATURAN: ['id', 'nilai', 'diubah_oleh', 'diubah_pada'],
    LOG: ['waktu', 'pengguna', 'peran', 'tindakan', 'objek_id', 'objek', 'isian', 'sebelum', 'sesudah', 'alasan', 'sorot']
  };
  CC.ANGKA = { urutan: 1, baca: 1, hari: 1, pola: 1, ta: 1, tahun_bukti: 1, semula: 1, total: 1, tiket: 1, hotel: 1, harian: 1, lokal: 1, versi: 1, volume: 1, jumlah: 1, nilai: 1, terbayar: 1, w: 1, h: 1, coba: 1 };
  CC.TAMBAH_SAJA = { LOG: 1 };
  var semua = MODUL.map(function (m) { return m + ':LTUH'; }).join(';');
  CC.PERAN_AWAL = [
    { id: 'ADMIN', nama: 'Admin', izin: semua, tetap: 'Ya' },
    { id: 'OPERATOR', nama: 'Operator', izin: 'dasbor:L;link:LTUH;form:LTU;tagihan:LT;rekap:L;excel:L;studio:L;master:LTUH;arsip:L;pesan:LT', tetap: 'Ya' },
    { id: 'BENDAHARA', nama: 'Bendahara', izin: 'dasbor:L;link:LTUH;form:LU;tagihan:LTUH;rekap:L;excel:L;studio:L;arsip:L;log:L', tetap: 'Ya' },
    { id: 'PPK', nama: 'PPK', izin: 'dasbor:L;form:L;tagihan:L;rekap:L;studio:L;log:L', tetap: 'Ya' }];
  CC.ATUR_AWAL = { nama_app: 'Perjadin UJK', lembaga: 'BBPVP Medan', kota: 'Medan', hari_link: '14', bulan_arsip: '6', versi_format: 'v1', ai_aktif: 'Tidak', ai_model: 'gemini-3.1-flash-lite', wa_aktif: 'Tidak', email_aktif: 'Tidak', wa_batch: '20', n_link: 'Ya', n_kembali: 'Ya', n_bayar: 'Ya', n_ingat: 'Ya', tema: '{"warna":0,"corak":0}', logo: '', alamat_app: '' };
  var ATUR_BOLEH = Object.keys(CC.ATUR_AWAL);

  /* ---------- alat kecil */
  function galat(kode, pesan, isian) { var e = new Error(pesan); e.code = kode; e.fields = isian; return e; }
  CC.galat = galat;
  function gagal(p) { throw galat('VALIDATION', p); }
  function id() { return E().uuid().replace(/-/g, '').slice(0, 12); }
  function contoh(i) { return String(i).indexOf('zz') === 0; } CC.contoh = contoh;   // data contoh dikenali dari id-nya, tidak menambah kolom
  function kini() { return E().now(); }                          // 'yyyy-MM-dd HH:mm'
  function hariIni() { return kini().slice(0, 10); }
  function J(v, d) { try { return v ? (typeof v === 'string' ? JSON.parse(v) : v) : d; } catch (e) { return d; } }
  function teks(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n || 200); }
  function peta(rows, k) { var o = {}; rows.forEach(function (r) { (o[r[k]] = o[r[k]] || []).push(r); }); return o; }
  function atur(k) { var r = DB().get('PENGATURAN', k); return r ? r.nilai : CC.ATUR_AWAL[k]; } CC.atur = atur;
  function pejabat(j) { var t = hariIni(), d = DB().all('PEJABAT').filter(function (r) { return r.jabatan === j && (!r.mulai || r.mulai <= t) && (!r.sampai || r.sampai >= t); }); return d[d.length - 1] || { nama: '', nip: '' }; }
  function log(ctx, tindakan, obj, isian, sebelum, sesudah, alasan, sorot) {
    DB().tambahSaja('LOG', [{ waktu: kini(), pengguna: ctx.u ? ctx.u.nama : ctx.pelaku || 'Pelaksana', peran: ctx.u ? ctx.u.peran : 'Pelaksana', tindakan: tindakan, objek_id: obj && obj.id || '', objek: obj ? obj.nama ? teks(obj.nama, 60) + (obj.no_surat ? ', ' + obj.no_surat : '') : obj.teks || '' : '', isian: isian || '', sebelum: String(sebelum == null ? '' : sebelum).slice(0, 300), sesudah: String(sesudah == null ? '' : sesudah).slice(0, 300), alasan: alasan || '', sorot: sorot ? 'Ya' : '' }]);
  }
  /* ---------- izin */
  function izin(peran) { var r = DB().get('PERAN', peran), o = {}; if (!r) return o; String(peran === 'ADMIN' ? semua : r.izin).split(';').forEach(function (x) { var a = x.split(':'); if (a[1]) o[a[0]] = a[1]; }); return o; }
  function boleh(u, modul, aksi) { return String(izin(u.peran)[modul] || '').indexOf(aksi) >= 0; } CC.boleh = boleh;

  /* ---------- sandi & sesi (HMAC, tanpa penyimpanan sesi) */
  function hashSandi(s, g) { var h = String(s); for (var i = 0; i < 300; i++) h = E().hmacDgn(h + g, g); return h; } CC.hashSandi = hashSandi;
  function sama(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
  function sidik(h) { return String(h).slice(0, 8); }
  function buatToken(u) { var b = E().b64({ u: u.id, s: sidik(u.hash), x: E().ms() + 6 * 3600e3 }); return b + '.' + E().hmac(b); }
  CC.verifikasiToken = function (t) {
    var p = String(t || '').split('.'); if (p.length !== 2 || !sama(E().hmac(p[0]), p[1])) return null;
    var d; try { d = E().db64(p[0]); } catch (e) { return null; } if (!d.x || d.x < E().ms()) return null;
    var u = DB().get('PENGGUNA', d.u); return u && u.aktif === 'Ya' && sidik(u.hash) === d.s ? u : null;   // sandi diganti = semua sesi lama gugur
  };
  function sandiAcak() { return E().acak(10); }
  function cekSandi(s) { s = String(s || ''); if (s.length < 8 || !/[A-Za-z]/.test(s) || !/\d/.test(s) || s === '12345678') gagal('Sandi minimal 8 karakter dan memuat huruf serta angka.'); }
  function pub(u) { return { id: u.id, nip: u.nip, nama: u.nama, peran: u.peran, nama_peran: (DB().get('PERAN', u.peran) || {}).nama || u.peran, aktif: u.aktif, wajib_ganti: u.wajib_ganti }; }

  /* ---------- pintu tunggal */
  CC.handle = function (req) {
    var a = CC.A[req.action], p = req.payload || {}, ctx = {};
    try {
      if (!a) throw galat('NOT_FOUND', 'Aksi tidak dikenal.');
      if (!a.publik) {
        ctx.u = CC.verifikasiToken(req.token); if (!ctx.u) throw galat('AUTH_REQUIRED', 'Sesi berakhir. Silakan masuk lagi.');
        if (ctx.u.wajib_ganti === 'Ya' && req.action !== 'auth.sandi' && req.action !== 'auth.boot') throw galat('SANDI', 'Ganti sandi dulu sebelum memakai aplikasi.');
        if (a.izin && !boleh(ctx.u, a.izin[0], a.izin[1])) throw galat('FORBIDDEN', 'Anda tidak punya izin untuk tindakan ini.');
      }
      if (a.pra) ctx.pra = a.pra(ctx, p);                          // kerja Drive dilakukan di luar kunci
      var kid = p._kid && a.tulis ? 'kid_' + p._kid : null;
      var data = a.tulis ? E().lock(function () {
        var ada = kid && E().cache.get(kid); if (ada) return ada;  // klik ganda / kiriman ulang: jawaban lama, bukan data kembar
        return a.fn(ctx, p);
      }, function (r) { if (kid) E().cache.put(kid, r === undefined ? {} : r, 900); }) : a.fn(ctx, p);
      if (a.pasca) a.pasca(ctx, p, data);
      return { ok: true, data: data === undefined ? {} : data };
    } catch (e) {
      if (!e.code) { if (E().catat) E().catat(e); return { ok: false, error: { code: 'SERVER', message: 'Terjadi kesalahan di server. Coba lagi.', rinci: String(e.message || e).slice(0, 160) } }; }
      return { ok: false, error: { code: e.code, message: e.message, fields: e.fields } };
    }
  };
  var aksi = function (nama, op, fn) { op.fn = fn; CC.A[nama] = op; };

  /* ================= masuk & kerangka */
  aksi('auth.masuk', { publik: true }, function (ctx, p) {
    var nip = teks(p.nip, 40).replace(/\s/g, '').toLowerCase(), k = 'gagal_' + nip, g = E().cache.get(k) || { n: 0 };
    if (g.n >= 5) throw galat('TERKUNCI', 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.');
    var u = DB().all('PENGGUNA').filter(function (r) { return String(r.nip).toLowerCase() === nip && r.aktif === 'Ya'; })[0];
    if (!u || !sama(hashSandi(p.sandi, u.garam), u.hash)) { g.n++; E().cache.put(k, g, 900); throw galat('VALIDATION', 'NIP atau kata sandi salah. Sisa ' + (5 - g.n) + ' percobaan.'); }
    if (g.n) E().cache.del(k); return { token: buatToken(u), me: pub(u) };
  });
  aksi('auth.boot', {}, function (ctx) {
    var L = DB().all('LINK'), t = hariIni(); return { me: pub(ctx.u), izin: izin(ctx.u.peran), atur: aturUmum(), pilihan: pilihan(), lencana: { form: DB().all('PERJADIN').filter(function (r) { return r.status === 'Diajukan'; }).length, link: L.filter(function (r) { return r.status === 'Aktif' && r.berlaku >= t && !r.diisi_pada; }).length } };
  });
  function aturUmum() { var o = {}; ['nama_app', 'lembaga', 'kota', 'hari_link', 'bulan_arsip', 'versi_format', 'tema', 'logo', 'alamat_app', 'ai_aktif'].forEach(function (k) { o[k] = atur(k); }); var a = pejabat('PPK'), b = pejabat('Bendahara'); o.ppk_nama = a.nama; o.ppk_nip = a.nip; o.ben_nama = b.nama; o.ben_nip = b.nip; o.huruf = E().hurufId ? E().hurufId() : ''; return o; }
  function aktif(t) { return DB().all(t).filter(function (r) { return r.aktif === 'Ya'; }); }
  function pilihan() { return { mak: aktif('MAK').map(function (r) { return { kode: r.kode, uraian: r.uraian }; }), penyedia: aktif('PENYEDIA').map(function (r) { return { nama: r.nama, jenis: r.jenis }; }), pegawai: aktif('PEGAWAI').map(function (r) { return { nama: r.nama, nip: r.nip }; }), bukti: aktif('PILIHAN_SPBY').sort(function (a, b) { return a.urutan - b.urutan; }).map(function (r) { return r.nama; }) }; }
  aksi('auth.sandi', { tulis: true }, function (ctx, p) {
    var u = ctx.u = DB().get('PENGGUNA', ctx.u.id); if (!sama(hashSandi(p.lama, u.garam), u.hash)) gagal('Sandi lama tidak cocok.'); cekSandi(p.baru); if (p.baru === p.lama) gagal('Sandi baru harus berbeda.');
    var g = E().acak(16); DB().update('PENGGUNA', u.id, { garam: g, hash: hashSandi(p.baru, g), wajib_ganti: '' }); log(ctx, 'Mengganti sandi sendiri', { id: u.id, nama: u.nama }); return { token: buatToken(DB().get('PENGGUNA', u.id)) };
  });
  aksi('publik.tampil', { publik: true }, function () { return { nama_app: atur('nama_app'), lembaga: atur('lembaga'), tema: atur('tema'), logo: atur('logo') }; });

  /* ================= token link */
  function sah(jenis, i, kunci) { return jenis + i + '-' + E().hmac('link|' + jenis + i + '|' + kunci).replace(/[^A-Za-z0-9]/g, '').slice(0, 32); }
  function bukaToken(t, jenis) {
    var m = /^([LP])([a-z0-9]{12})-([A-Za-z0-9]{20,40})$/.exec(String(t || '')), l = null, f = null;
    if (m && m[1] === jenis) { if (jenis === 'L') l = DB().get('LINK', m[2]); else { f = DB().all('PERJADIN').filter(function (r) { return r.pengisi === m[2]; }); if (f.length) l = DB().get('LINK', f[0].link_id); } }
    if (!l || !sama(sah(jenis, m[2], l.kunci), t)) throw galat('LINK', 'Link tidak dikenal. Hubungi operator untuk meminta link baru.');
    if (l.status === 'Dicabut') throw galat('LINK', 'Link sudah dicabut. Hubungi operator untuk meminta link baru.');
    if (l.berlaku < hariIni() && !(f && f.every(function (r) { return r.status !== 'Draf' && r.status !== 'Dikembalikan'; }))) throw galat('LINK', 'Link sudah kedaluwarsa. Hubungi operator untuk meminta link baru.');
    return { link: l, form: f, pengisi: m[2] };
  }
  function keadaanLink(l) {
    var o = J(l.orang, []), isi = o.filter(function (x) { return x.perjadin_id; }).length, s = l.status === 'Dicabut' ? 'Dicabut' : l.berlaku < hariIni() && !(isi && isi === o.length) ? 'Kedaluwarsa' : !l.dibuka_pada ? 'Belum dibuka' : !isi ? 'Dibuka' : isi < o.length ? 'Terisi sebagian' : 'Terisi';
    return { id: l.id, nama: l.nama, wa: l.wa, email: l.email, mak: l.mak, berlaku: l.berlaku, status: s, isi: isi, dari: o.length, dibuat_oleh: l.dibuat_oleh, dibuat_pada: l.dibuat_pada, dibuka_pada: l.dibuka_pada, orang: o.map(function (x) { return x.nama; }) };
  }
  function nomorWa(v) { v = String(v || '').replace(/\D/g, ''); return !v ? '' : v.indexOf('62') === 0 ? v : v[0] === '0' ? '62' + v.slice(1) : v[0] === '8' ? '62' + v : v; }
  function pesanLink(l, alamat) { return 'Yth. ' + l.nama + ',\n\nSilakan isi berkas perjalanan dinas UJK melalui link berikut:\n' + alamat + '\n\nSiapkan SPT, rincian biaya, dan foto kegiatan. Link berlaku sampai ' + A.tgl(l.berlaku) + '.\n\nTerima kasih.\n' + atur('lembaga'); }
  function alamat(t) { var a = atur('alamat_app'); return (a || '').replace(/[#?].*$/, '').replace(/\/$/, '') + '/#/isi/' + t; }
  aksi('link.daftar', { izin: ['link', 'L'] }, function () { return DB().all('LINK').map(keadaanLink).reverse().slice(0, 1500); });
  aksi('link.buat', { izin: ['link', 'T'], tulis: true }, function (ctx, p) {
    var d = (p.penerima || []).slice(0, 100).filter(function (x) { return teks(x.nama); }); if (!d.length) gagal('Nama penerima belum diisi.');
    var n = Math.max(1, Math.min(90, A.angka(p.hari) || A.angka(atur('hari_link')))), rows = d.map(function (x) { return { id: id(), nama: teks(x.nama, 80), wa: nomorWa(x.wa), email: teks(x.email, 80), mak: teks(x.mak || p.mak, 40), kunci: E().acak(12), status: 'Aktif', berlaku: A.tambahHari(hariIni(), n), spt_file_id: '', spt: '', orang: '[]', baca: 0, dibuat_oleh: ctx.u.nama, dibuat_pada: kini(), dibuka_pada: '', diisi_pada: '' }; });
    DB().insert('LINK', rows); log(ctx, 'Membuat link', { teks: rows.length === 1 ? rows[0].nama : rows.length + ' link' });
    return rows.map(function (l) { var t = sah('L', l.id, l.kunci); if (p.kirim && atur('n_link') === 'Ya') kabari(l.wa, l.email, 'Link pengisian perjalanan dinas', pesanLink(l, alamat(t))); return { id: l.id, nama: l.nama, wa: l.wa, token: t, berlaku: l.berlaku }; });
  });
  aksi('link.ambil', { izin: ['link', 'L'] }, function (ctx, p) { var l = DB().get('LINK', p.id); if (!l) gagal('Link tidak ditemukan.'); return { id: l.id, nama: l.nama, wa: l.wa, token: sah('L', l.id, l.kunci), berlaku: l.berlaku }; });
  aksi('link.ubah', { izin: ['link', 'U'], tulis: true }, function (ctx, p) {
    var l = DB().get('LINK', p.id); if (!l) gagal('Link tidak ditemukan.');
    if (p.cabut) { if (!boleh(ctx.u, 'link', 'H')) throw galat('FORBIDDEN', 'Anda tidak punya izin mencabut link.'); DB().update('LINK', l.id, { status: 'Dicabut' }); log(ctx, 'Mencabut link', { id: l.id, teks: l.nama }); }
    else { var lama = l.berlaku, b = A.tambahHari(l.berlaku > hariIni() ? l.berlaku : hariIni(), A.angka(p.hari) || A.angka(atur('hari_link'))); DB().update('LINK', l.id, { status: 'Aktif', berlaku: b }); log(ctx, 'Memperpanjang link', { id: l.id, teks: l.nama }, 'Berlaku sampai', lama, b); }
    return keadaanLink(DB().get('LINK', l.id));
  });

  aksi('link.edit', { izin: ['link', 'U'], tulis: true }, function (ctx, p) {
    var l = DB().get('LINK', p.id), d = p.data || {}; if (!l) gagal('Link tidak ditemukan.'); var o = { nama: teks(d.nama, 80), wa: nomorWa(d.wa), email: teks(d.email, 80), mak: teks(d.mak, 40), berlaku: teks(d.berlaku, 10) }, b = A.pecah(o.berlaku); if (!o.nama) gagal('Nama penerima belum diisi.'); if (!b || !b.d) gagal('Tanggal berlaku belum benar.');
    var u = Object.keys(o).filter(function (k) { return String(o[k]) !== String(l[k]); }); if (u.length) { log(ctx, 'Mengubah link', { id: l.id, teks: l.nama }, u.join(', '), u.map(function (k) { return l[k]; }).join(' | '), u.map(function (k) { return o[k]; }).join(' | ')); DB().update('LINK', l.id, o); } return keadaanLink(DB().get('LINK', l.id));
  });
  aksi('link.hapus', { izin: ['link', 'H'], tulis: true }, function (ctx, p) {
    var d = (p.ids || []).slice(0, 300).map(function (i) { return DB().get('LINK', i); }).filter(Boolean); if (!d.length) gagal('Link tidak ditemukan atau sudah dihapus.'); var M = {}; d.forEach(function (l) { M[l.id] = 1; }); var f = DB().all('PERJADIN').filter(function (r) { return M[r.link_id]; });
    if (p.dengan_form && f.length) CC.A['form.hapusTetap'].fn(ctx, { ids: f.map(function (r) { return r.id; }), alasan: p.alasan }); else f.forEach(function (r) { DB().update('PERJADIN', r.id, { link_id: '' }); });
    var fl = d.map(function (l) { return l.spt_file_id; }); d.slice(0, 60).forEach(function (l) { log(ctx, 'Menghapus link', { id: l.id, teks: l.nama }, 'Form di dalamnya', f.length, p.dengan_form ? 'ikut dihapus' : 'tetap ada'); }); DB().hapusBanyak('LINK', d.map(function (l) { return l.id; })); buangBerkas(fl); return { jumlah: d.length, form: f.length };
  });

  /* ================= pengisian lewat link */
  function untukLink(l) { var P = pilihan(); return { nama: l.nama, mak: l.mak, berlaku: l.berlaku, spt: J(l.spt, null), spt_file_id: l.spt_file_id, sisa_baca: 5 - (l.baca || 0), kota: atur('kota'), app: atur('nama_app'), lembaga: atur('lembaga'), ai: atur('ai_aktif') === 'Ya', huruf: E().hurufId ? E().hurufId() : '', mak_pilihan: P.mak, hotel: P.penyedia.filter(function (x) { return x.jenis === 'Hotel'; }).map(function (x) { return x.nama; }), orang: J(l.orang, []).map(function (o) { var f = o.perjadin_id && DB().get('PERJADIN', o.perjadin_id); return { nama: o.nama, status: f ? (f.status === 'Draf' ? 'Sedang diisi' : f.status === 'Dikembalikan' ? 'Perlu diperbaiki' : 'Sudah diisi') : 'Belum diisi' }; }) }; }
  aksi('link.buka', { publik: true }, function (ctx, p) { return untukLink(bukaToken(p.token, 'L').link); });
  aksi('link.dibuka', { publik: true, tulis: true }, function (ctx, p) { var l = bukaToken(p.token, 'L').link; if (!l.dibuka_pada) DB().update('LINK', l.id, { dibuka_pada: kini() }); return {}; });
  var JENIS_BERKAS = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
  function cekBerkas(b) { if (!b || !b.b64 || !JENIS_BERKAS[b.mime]) gagal('Berkas harus PDF, JPG, atau PNG.'); if (b.b64.length > 5.2 * 1024 * 1024 * 4 / 3) gagal('Ukuran berkas paling besar 5 MB.'); var k = b.b64.slice(0, 8), cocok = b.mime === 'application/pdf' ? k.indexOf('JVBER') === 0 : b.mime === 'image/png' ? k.indexOf('iVBOR') === 0 : k.indexOf('/9j/') === 0; if (!cocok) gagal('Isi berkas tidak sesuai jenisnya.'); }
  aksi('link.unggah', {
    publik: true, tulis: true, pra: function (ctx, p) {
      var l = bukaToken(p.token, 'L').link; if ((l.baca || 0) >= 5) gagal('Pembacaan SPT dibatasi 5 kali per link. Lanjutkan dengan isi manual.'); cekBerkas(p.berkas);
      var f = E().berkas.simpan(p.berkas.b64, p.berkas.mime, 'SPT - ' + l.nama + ' - ' + l.id + '.' + JENIS_BERKAS[p.berkas.mime], 'SPT'), t = teks(p.teks, 30000) ? String(p.teks).slice(0, 30000) : '';
      if (t.replace(/\s/g, '').length < 200) { try { t = E().berkas.ocr(p.berkas.b64, p.berkas.mime); } catch (e) { t = ''; } }
      var h = A.bacaSPT(t); if ((h.gagal || h.ragu.length > 3) && t && atur('ai_aktif') === 'Ya' && E().ai) { try { var x = E().ai(t); if (x) { ['no_surat', 'tgl_surat', 'mulai', 'selesai', 'tujuan', 'kegiatan', 'tempat'].forEach(function (k) { if (!h[k] && x[k]) { h[k] = teks(x[k], 200); if (h.ragu.indexOf(k) < 0) h.ragu.push(k); } }); if (!h.orang.length && x.orang) h.orang = x.orang; h.gagal = false; } } catch (e2) { } }
      return { f: f, hasil: h };
    }
  }, function (ctx, p) {
    var l = bukaToken(p.token, 'L').link; DB().update('LINK', l.id, { baca: (l.baca || 0) + 1, spt_file_id: ctx.pra.f.id });
    DB().insert('BERKAS', [{ id: id(), perjadin_id: '', link_id: l.id, jenis: 'SPT', file_id: ctx.pra.f.id, nama: ctx.pra.f.nama, periode: '', status: 'Aktif', url: ctx.pra.f.url || '', diarsipkan_pada: '' }]);
    return { file_id: ctx.pra.f.id, hasil: ctx.pra.hasil };
  });
  /* data umum SPT dibersihkan di satu tempat */
  function bersihSpt(s) {
    s = s || {}; return { no_surat: teks(s.no_surat, 60).replace(/\s/g, ''), tgl_surat: teks(s.tgl_surat, 10), mulai: teks(s.mulai, 10), selesai: teks(s.selesai, 10), hari: A.angka(s.hari) || (s.mulai && s.selesai ? A.hariAntara(s.mulai, s.selesai) : 0), tujuan: teks(s.tujuan, 60), pola: Number(s.pola) === 2 ? 2 : 1, kegiatan: teks(s.kegiatan, 200), tempat: teks(s.tempat, 80), mak: teks(s.mak, 40),
      skema: (J(s.skema, []) || []).slice(0, 5).map(function (x) { return { skema: teks(x.skema, 90), paket: (x.paket || []).slice(0, 6).map(function (q) { return { no: teks(q.no, 12), tempat: teks(q.tempat, 90) }; }) }; }) };
  }
  function bersihOrang(o) { var j = ['NIP', 'NIK', 'Kosong'].indexOf(o.jenis_id) >= 0 ? o.jenis_id : ''; return { nama: teks(o.nama, 60), jenis_id: j, no_id: j === 'Kosong' ? '' : teks(o.no_id, 24).replace(/\D/g, '') }; }
  function formBaru(s, o, tambahan) {
    var t = hariIni(), b = Number(t.slice(5, 7)), r = { id: id(), versi_format: atur('versi_format'), status: 'Draf', link_id: '', pengisi: '', spt_file_id: '', ta: Number(t.slice(0, 4)), no_bukti: '', bulan_bukti: A.romawi(b), tahun_bukti: Number(t.slice(0, 4)), kegiatan: '', tempat: '', hari_kuitansi: '', bulan_kuitansi: (s.selesai || t).slice(0, 7), no_spby: '', hari_spby: '', hari_lunas: '', hari_terima: '', bukti: pilihan().bukti[0] || 'SPM', nota: '-', semula: 0, kamar: 'Sendiri', sharing_dengan: '', total: 0, tiket: 0, hotel: 0, harian: 0, lokal: 0, nama_hotel: '', catatan: '', lunas: '', lunas_pada: '', diajukan_pada: '', final_pada: '', diubah_admin: '', versi: 1, dibuat_pada: kini(), diubah_pada: kini() };
    Object.keys(s).forEach(function (k) { r[k] = k === 'skema' ? JSON.stringify(s.skema) : s[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); salinPejabat(r); for (var k in tambahan) r[k] = tambahan[k]; return r;
  }
  function salinPejabat(r) { var a = pejabat('PPK'), b = pejabat('Bendahara'); r.ppk_nama = a.nama; r.ppk_nip = a.nip; r.ben_nama = b.nama; r.ben_nip = b.nip; r.kota = atur('kota'); return r; }
  aksi('link.mulai', { publik: true, tulis: true }, function (ctx, p) {
    var l = bukaToken(p.token, 'L').link, s = bersihSpt(p.spt), daftar = J(l.orang, []), pilih = p.untuk || [];
    if (!s.mak) s.mak = l.mak; ctx.pelaku = l.nama;
    if (!daftar.some(function (o) { return o.perjadin_id; })) daftar = (p.orang || []).slice(0, 12).map(bersihOrang).filter(function (o) { return o.nama; }); else { s = J(l.spt, s); (p.orang || []).forEach(function (o, i) { if (daftar[i] && !daftar[i].perjadin_id) daftar[i] = bersihOrang(o); }); }
    if (!daftar.length) gagal('Nama pelaksana belum diisi.'); if (!pilih.length) gagal('Pilih dulu untuk siapa form ini diisi.');
    var png = id(), rows = [], ingat = [];
    pilih.forEach(function (i) {
      var o = daftar[i]; if (!o) return; if (o.perjadin_id) gagal(o.nama + ' sudah diisi orang lain lewat link ini.');
      var d = {}, k; for (k in s) d[k] = s[k]; for (k in o) d[k] = o[k]; var c = A.periksa(d, 'data'); if (c.salah.length) throw galat('VALIDATION', c.salah[0].pesan, c.salah);
      var tm = DB().all('PERJADIN').filter(function (x) { return x.link_id === l.id && x.kamar === 'Sharing' && x.sharing_dengan === o.nama; })[0];
      var r = formBaru(s, { nama: o.nama, jenis_id: o.jenis_id, no_id: o.no_id }, { link_id: l.id, pengisi: png, spt_file_id: l.spt_file_id, dibuat_oleh: 'Link: ' + l.nama, kamar: tm ? 'Ikut' : 'Sendiri', sharing_dengan: tm ? tm.nama : '' }); ingat = ingat.concat(kembar(r)); o.perjadin_id = r.id; rows.push(r);
    });
    DB().insert('PERJADIN', rows); DB().update('LINK', l.id, { orang: JSON.stringify(daftar), spt: JSON.stringify(s), diisi_pada: l.diisi_pada || kini(), dibuka_pada: l.dibuka_pada || kini() });
    rows.forEach(function (r) { log(ctx, 'Mulai mengisi form', r, 'Status', 'Link Dikirim', 'Draf'); });
    return { token: sah('P', png, l.kunci), form: rows.map(lengkap), ingat: ingat };
  });
  function kembar(r) {
    var o = []; DB().all('PERJADIN').forEach(function (x) { if (x.id === r.id || !(r.no_id ? x.no_id === r.no_id : x.nama === r.nama)) return; if (x.no_surat === r.no_surat) o.push('Nomor SPT ini sudah pernah dipakai untuk ' + r.nama + '.'); else if (x.mulai <= r.selesai && x.selesai >= r.mulai) o.push(r.nama + ' sudah punya form lain pada tanggal yang beririsan (' + A.rentang(x.mulai, x.selesai) + ').'); });
    var pg = r.no_id && DB().all('PEGAWAI').filter(function (x) { return x.nip === r.no_id; })[0]; if (pg && pg.nama.split(',')[0].toLowerCase() !== r.nama.split(',')[0].toLowerCase()) o.push('Nama dan NIP tidak cocok dengan daftar pegawai (' + pg.nama + ').'); return o;
  }
  /* form lengkap untuk layar & cetak */
  function lengkap(r) {
    var o = {}; for (var k in r) if (k !== '__i') o[k] = r[k]; o.skema = J(r.skema, []);
    if (r.status === 'Draf' || r.status === 'Dikembalikan') salinPejabat(o);
    o.rincian = DB().by('RINCIAN', 'perjadin_id', r.id).sort(function (a, b) { return a.urutan - b.urutan; }); o.foto = DB().by('FOTO', 'perjadin_id', r.id).sort(function (a, b) { return a.urutan - b.urutan; }); return o;
  }
  aksi('isi.buka', { publik: true }, function (ctx, p) { var b = bukaToken(p.token, 'P'), l = untukLink(b.link); return { link: l, token_link: sah('L', b.link.id, b.link.kunci), form: b.form.map(lengkap) }; });
  function milik(p) { var b = bukaToken(p.token, 'P'), f = b.form.filter(function (r) { return r.id === p.id; })[0]; if (!f) throw galat('FORBIDDEN', 'Form ini bukan milik link Anda.'); return f; }
  function terbuka(f) { if (f.status !== 'Draf' && f.status !== 'Dikembalikan') throw galat('TERKUNCI', 'Form sudah diajukan dan terkunci.'); }
  function cekVersi(f, v) { if (v !== undefined && Number(v) !== Number(f.versi)) throw galat('BENTROK', 'Form ini baru saja diubah orang lain. Muat ulang dulu.'); }

  var ISIAN = { nama: 'Nama', jenis_id: 'Jenis identitas', no_id: 'Nomor identitas', no_surat: 'Nomor SPT', tgl_surat: 'Tanggal SPT', mulai: 'Tanggal mulai', selesai: 'Tanggal selesai', hari: 'Jumlah hari', tujuan: 'Tujuan', pola: 'Jenis kegiatan', skema: 'Skema dan paket', kegiatan: 'Kegiatan', tempat: 'Tempat', mak: 'MAK', no_bukti: 'Nomor bukti', no_spby: 'Nomor SPBY', bukti: 'Bukti pembelian', nota: 'Nota/bukti penerimaan', semula: 'Telah dibayar semula', bulan_kuitansi: 'Bulan kuitansi', hari_kuitansi: 'Tanggal kuitansi', hari_spby: 'Tanggal SPBY', hari_lunas: 'Tanggal lunas dibayar', hari_terima: 'Tanggal diterima', kamar: 'Kamar', sharing_dengan: 'Sharing dengan' };
  CC.ISIAN = ISIAN;
  function saringPatch(d, daftar) {
    var o = {}; daftar.forEach(function (k) { if (!d || d[k] === undefined) return; var v = d[k]; if (k === 'skema') v = JSON.stringify(bersihSpt({ skema: v }).skema); else if (CC.ANGKA[k]) v = A.angka(v); else if (k.indexOf('hari_') === 0) { v = A.angka(v); v = v >= 1 && v <= 31 ? String(v) : ''; } else if (k === 'no_id') v = String(v).replace(/\D/g, ''); else v = teks(v, 200); o[k] = v; });
    if (o.jenis_id === 'Kosong') o.no_id = ''; return o;
  }
  var DATA = ['nama', 'jenis_id', 'no_id', 'no_surat', 'tgl_surat', 'mulai', 'selesai', 'hari', 'tujuan', 'pola', 'skema', 'kegiatan', 'tempat', 'mak', 'bulan_kuitansi', 'hari_kuitansi', 'no_bukti', 'kamar', 'sharing_dengan'], LENGKAPI = ['mak', 'no_bukti', 'no_spby', 'bukti', 'nota', 'semula', 'bulan_kuitansi', 'hari_kuitansi', 'hari_spby', 'hari_lunas', 'hari_terima'];
  /* rincian: baris lama dipertahankan id-nya agar tagihan & pembayaran tetap menempel */
  function simpanRincian(f, daftar, bolehPembayar) {
    var lama = DB().by('RINCIAN', 'perjadin_id', f.id), L = {}, pakai = {}, baru = []; lama.forEach(function (r) { L[r.id] = r; });
    daftar = (daftar || []).slice(0, 25).filter(function (r) { return A.angka(r.jumlah) || teks(r.uraian) || teks(r.vendor); });
    daftar.forEach(function (r, i) {
      var j = ['Tiket', 'Hotel', 'Transport', 'Harian'].indexOf(r.jenis) >= 0 ? r.jenis : 'Transport', x = L[r.id];
      if (typeof r.jumlah === 'number' && r.jumlah !== Math.floor(r.jumlah)) gagal('Jumlah rupiah harus angka bulat.');
      var o = { bagian: j === 'Hotel' || j === 'Harian' ? 'II' : 'I', urutan: i + 1, jenis: j, uraian: teks(r.uraian, 90), volume: A.angka(r.volume), jumlah: A.angka(r.jumlah), ket: teks(r.ket, 24), vendor: j === 'Hotel' || j === 'Tiket' ? teks(r.vendor, 60) : '', pembayar: j === 'Tiket' || j === 'Hotel' ? (bolehPembayar && r.pembayar ? (r.pembayar === 'Pegawai' ? 'Pegawai' : 'Vendor') : x && (x.jenis === 'Tiket' || x.jenis === 'Hotel') ? x.pembayar : 'Vendor') : 'Pegawai' };
      if (x) { pakai[x.id] = 1; var beda = Object.keys(o).some(function (k) { return String(o[k]) !== String(x[k]); }); if (beda) DB().update('RINCIAN', x.id, o); } else { o.id = id(); o.perjadin_id = f.id; baru.push(o); }
    });
    lama.forEach(function (r) { if (!pakai[r.id]) DB().hapus('RINCIAN', r.id); }); if (baru.length) DB().insert('RINCIAN', baru);
    return angkaForm(f.id);
  }
  function angkaForm(fid) { var r = DB().by('RINCIAN', 'perjadin_id', fid), h = A.hitung(r); return { total: h.total, tiket: h.tiket, hotel: h.hotel, harian: h.harian, lokal: h.lokal, nama_hotel: r.filter(function (x) { return x.jenis === 'Hotel' && x.vendor; }).map(function (x) { return x.vendor; }).join(', ') }; }
  function perbarui(f, patch) { patch.versi = Number(f.versi) + 1; patch.diubah_pada = kini(); DB().update('PERJADIN', f.id, patch); return DB().get('PERJADIN', f.id); }
  function simpanIsi(f, p) {
    terbuka(f); cekVersi(f, p.versi); var patch = saringPatch(p.data, DATA); if (p.rincian) { var h = simpanRincian(f, p.rincian); for (var k in h) patch[k] = h[k]; }
    var g = {}; for (k in f) g[k] = f[k]; for (k in patch) g[k] = patch[k]; g.skema = J(g.skema, []); g.rincian = DB().by('RINCIAN', 'perjadin_id', f.id);
    var c = A.periksa(g, 'draf').salah.filter(function (s) { return s.isian === 'rincian' && !/belum diisi|tanpa uraian/.test(s.pesan) || s.isian === 'selesai'; }); if (c.length) throw galat('VALIDATION', c[0].pesan, c);
    if (f.kamar === 'Sharing' && f.sharing_dengan && (patch.kamar === 'Sendiri' || patch.sharing_dengan !== undefined && patch.sharing_dengan !== f.sharing_dengan)) lepasSharing(f);
    if (patch.kamar === 'Sharing' && patch.sharing_dengan) pasangSharing(f, patch.sharing_dengan);
    return lengkap(perbarui(f, patch));
  }
  function pasangSharing(f, nama) {                                // teman sekamar: bagian penginapannya dikunci, biaya hanya sekali
    DB().all('PERJADIN').filter(function (r) { return r.id !== f.id && f.link_id && r.link_id === f.link_id && r.nama === nama && (r.status === 'Draf' || r.status === 'Dikembalikan') && r.kamar !== 'Ikut'; }).forEach(function (r) {
      DB().by('RINCIAN', 'perjadin_id', r.id).filter(function (x) { return x.jenis === 'Hotel'; }).forEach(function (x) { DB().hapus('RINCIAN', x.id); }); var h = angkaForm(r.id); h.kamar = 'Ikut'; h.sharing_dengan = f.nama; perbarui(r, h);
    });
  }
  function lepasSharing(f) { DB().all('PERJADIN').forEach(function (r) { if (r.id !== f.id && f.link_id && r.link_id === f.link_id && r.kamar === 'Ikut' && r.sharing_dengan === f.nama && (r.status === 'Draf' || r.status === 'Dikembalikan')) perbarui(r, { kamar: 'Sendiri', sharing_dengan: '' }); }); }
  aksi('isi.simpan', { publik: true, tulis: true }, function (ctx, p) { return simpanIsi(milik(p), p); });
  /* foto: satu unggahan bisa dipakai beberapa form */
  function tambahFoto(forms, berkas, ket, f) {
    var o = {}; forms.forEach(function (r) { var ada = DB().by('FOTO', 'perjadin_id', r.id); if (ada.length >= 8) gagal('Foto paling banyak 8 lembar per form.'); var x = { id: id(), perjadin_id: r.id, urutan: ada.reduce(function (m, y) { return Math.max(m, y.urutan); }, 0) + 1, file_id: f.id, ket: teks(ket, 60), w: A.angka(berkas.w), h: A.angka(berkas.h), diunggah_pada: kini() }; DB().insert('FOTO', [x]); o[r.id] = x; });
    DB().insert('BERKAS', [{ id: id(), perjadin_id: forms[0].id, link_id: forms[0].link_id, jenis: 'Foto', file_id: f.id, nama: f.nama, periode: String(forms[0].selesai).slice(0, 7), status: 'Aktif', url: f.url || '', diarsipkan_pada: '' }]); return o;
  }
  function pilihForm(ctx, p) { var fs = p.token ? bukaToken(p.token, 'P').form : DB().all('PERJADIN'); if (!p.token) { if (!ctx.u || !boleh(ctx.u, 'form', 'T')) throw galat('FORBIDDEN', 'Anda tidak punya izin.'); } fs = fs.filter(function (r) { return (p.ids || [p.id]).indexOf(r.id) >= 0; }); if (!fs.length) throw galat('FORBIDDEN', 'Form tidak ditemukan.'); fs.forEach(terbuka); return fs; }
  function simpanFoto(ctx, p) { var fs = pilihForm(ctx, p); cekBerkas(p.berkas); if (p.berkas.b64.length > 1.6e6) gagal('Foto terlalu besar.'); return E().berkas.simpan(p.berkas.b64, p.berkas.mime, 'Foto - ' + fs[0].nama + ' - ' + id() + '.jpg', 'Foto'); }
  function ubahFoto(ctx, p) {
    var fs = pilihForm(ctx, p), f = fs[0]; (p.foto || []).forEach(function (x, i) { var r = DB().get('FOTO', x.id); if (!r || r.perjadin_id !== f.id) return; if (x.hapus) DB().hapus('FOTO', r.id); else if (r.ket !== teks(x.ket, 60) || r.urutan !== i + 1) DB().update('FOTO', r.id, { ket: teks(x.ket, 60), urutan: i + 1 }); });
    return lengkap(perbarui(f, {}));
  }
  aksi('isi.foto', { publik: true, tulis: true, pra: simpanFoto }, function (ctx, p) { return tambahFoto(pilihForm(ctx, p), p.berkas, p.ket, ctx.pra); });
  aksi('isi.fotoUbah', { publik: true, tulis: true }, ubahFoto);
  aksi('form.foto', { izin: ['form', 'T'], tulis: true, pra: simpanFoto }, function (ctx, p) { return tambahFoto(pilihForm(ctx, p), p.berkas, p.ket, ctx.pra); });
  aksi('form.fotoUbah', { izin: ['form', 'T'], tulis: true }, ubahFoto);
  function ajukan(ctx, fs, paham) {
    var ingat = []; fs.forEach(function (f) { terbuka(f); var c = A.periksa(lengkap(f), 'ajukan'); if (c.salah.length) throw galat('VALIDATION', f.nama + ': ' + c.salah[0].pesan, c.salah); if (f.kamar === 'Sharing' && !f.sharing_dengan) gagal(f.nama + ': teman sekamar belum dipilih.'); c.ingat.forEach(function (x) { ingat.push(f.nama + ': ' + x.pesan); }); });
    if (ingat.length && !paham) return { perlu: ingat };
    fs.forEach(function (f) { var pt = salinPejabat({}); pt.status = 'Diajukan'; pt.diajukan_pada = kini(); pt.catatan = ''; log(ctx, 'Mengajukan form', f, 'Status', f.status, 'Diajukan'); perbarui(f, pt); });
    return { form: fs.map(function (f) { return lengkap(DB().get('PERJADIN', f.id)); }) };
  }
  aksi('isi.ajukan', { publik: true, tulis: true }, function (ctx, p) { var b = bukaToken(p.token, 'P'); ctx.pelaku = b.link.nama; return ajukan(ctx, b.form.filter(function (r) { return r.status === 'Draf' || r.status === 'Dikembalikan'; }), p.paham); });

  /* berkas (foto/SPT/bukti) diambil lewat pemeriksaan hak */
  aksi('berkas.isi', { publik: true }, function (ctx, p) {
    var fid = teks(p.file_id, 80), b = DB().all('BERKAS').filter(function (r) { return r.file_id === fid; })[0]; if (!b) gagal('Berkas tidak ditemukan.');
    if (p.link) { var k = bukaToken(p.link, String(p.link)[0]), ok = k.form ? k.form.some(function (f) { return f.spt_file_id === fid || DB().by('FOTO', 'perjadin_id', f.id).some(function (x) { return x.file_id === fid; }); }) : k.link.spt_file_id === fid; if (!ok) throw galat('FORBIDDEN', 'Berkas ini bukan milik link Anda.'); }
    else { var u = CC.verifikasiToken(p.sesi); if (!u || !boleh(u, 'form', 'L')) throw galat('AUTH_REQUIRED', 'Sesi berakhir. Silakan masuk lagi.'); }
    if (b.status === 'Arsip') throw galat('ARSIP', 'Berkas sudah diarsipkan dan hanya bisa dibuka di Google Drive.'); return E().berkas.ambil(fid);
  });

  /* ================= form untuk petugas */
  function keadaan(r) { return r.status === 'Final' ? (r.lunas === 'Ya' ? 'Selesai' : 'Final') : r.status; } CC.keadaan = keadaan;
  function ringkas(r) { return { id: r.id, nama: r.nama, no_surat: r.no_surat, tujuan: r.tujuan, mulai: r.mulai, selesai: r.selesai, hari: r.hari, total: r.total, status: keadaan(r), mak: r.mak, diubah_admin: r.diubah_admin, diajukan_pada: r.diajukan_pada, spt: r.spt_file_id ? 1 : 0 }; }
  aksi('form.daftar', { izin: ['form', 'L'] }, function (ctx, p) { var t = String(p.tahun || hariIni().slice(0, 4)); return DB().all('PERJADIN').filter(function (r) { return t === 'semua' || String(r.mulai || r.dibuat_pada).slice(0, 4) === t; }).map(ringkas).reverse(); });
  function ambilForm(i) { var f = DB().get('PERJADIN', i); if (!f) gagal('Form tidak ditemukan.'); return f; }
  aksi('form.rinci', { izin: ['form', 'L'] }, function (ctx, p) { var f = ambilForm(p.id), o = lengkap(f); o.keadaan = keadaan(f); o.tagihan = DB().by('TAGIHAN', 'perjadin_id', f.id).filter(function (t) { return t.aktif === 'Ya'; }); o.pembayaran = DB().by('PEMBAYARAN', 'perjadin_id', f.id); return o; });
  aksi('form.banyak', { izin: ['form', 'L'] }, function (ctx, p) { return (p.ids || []).slice(0, 30).filter(function (i) { return DB().get('PERJADIN', i); }).map(function (i) { return CC.A['form.rinci'].fn(ctx, { id: i }); }); });
  aksi('form.simpan', { izin: ['form', 'T'], tulis: true }, function (ctx, p) {
    if (p.id) return simpanIsi(ambilForm(p.id), p);
    var s = bersihSpt(p.data), o = bersihOrang(p.data || {}), r = formBaru(s, o, { dibuat_oleh: ctx.u.nama, spt_file_id: '' }); if (!r.nama) gagal('Nama pelaksana belum diisi.'); DB().insert('PERJADIN', [r]); log(ctx, 'Membuat form', r);
    if (p.rincian) perbarui(r, simpanRincian(r, p.rincian)); var h = lengkap(DB().get('PERJADIN', r.id)); h.ingat = kembar(r); return h;
  });
  aksi('form.salin', { izin: ['form', 'T'], tulis: true }, function (ctx, p) {
    var f = ambilForm(p.id), s = bersihSpt({ no_surat: f.no_surat, tgl_surat: f.tgl_surat, mulai: f.mulai, selesai: f.selesai, hari: f.hari, tujuan: f.tujuan, pola: f.pola, kegiatan: f.kegiatan, tempat: f.tempat, mak: f.mak, skema: J(f.skema, []) });
    var rows = (p.orang || []).slice(0, 20).map(bersihOrang).filter(function (o) { return o.nama; }).map(function (o) { return formBaru(s, o, { dibuat_oleh: ctx.u.nama, spt_file_id: f.spt_file_id }); }); if (!rows.length) gagal('Pilih pegawai tujuan salinan.'); DB().insert('PERJADIN', rows); rows.forEach(function (r) { log(ctx, 'Menyalin form', r); }); return rows.map(ringkas);
  });
  /* menghapus form beserta biaya, foto, tagihan, dan pembayarannya. Berkas Drive masuk Sampah lewat antrean (bisa dipulihkan 30 hari) */
  function buangForm(daftar) {
    var ids = {}, fl = [], L = {}; daftar.forEach(function (f) { ids[f.id] = 1; });
    daftar.forEach(function (f) { if (f.kamar === 'Sharing') lepasSharing(f); if (f.spt_file_id) fl.push(f.spt_file_id); if (f.link_id) (L[f.link_id] = L[f.link_id] || []).push(f.id); });
    ['FOTO', 'RINCIAN', 'TAGIHAN', 'PEMBAYARAN'].forEach(function (t) { var h = []; daftar.forEach(function (f) { h = h.concat(DB().by(t, 'perjadin_id', f.id)); }); h.forEach(function (r) { if (r.file_id) fl.push(r.file_id); if (r.bukti_id) fl.push(r.bukti_id); }); DB().hapusBanyak(t, h.map(function (r) { return r.id; })); });
    DB().hapusBanyak('PERJADIN', daftar.map(function (f) { return f.id; }));
    Object.keys(L).forEach(function (i) { var l = DB().get('LINK', i); if (!l) return; var o = J(l.orang, []); o.forEach(function (x) { if (ids[x.perjadin_id]) x.perjadin_id = ''; }); DB().update('LINK', i, { orang: JSON.stringify(o), diisi_pada: o.some(function (x) { return x.perjadin_id; }) ? l.diisi_pada : '' }); });
    buangBerkas(fl);
  }
  function buangBerkas(fl) {                                       // berkas yang masih dipakai form atau link lain tidak ikut dibuang
    if (!fl.length) return; var pakai = {}; DB().all('PERJADIN').forEach(function (f) { pakai[f.spt_file_id] = 1; }); DB().all('LINK').forEach(function (l) { pakai[l.spt_file_id] = 1; }); DB().all('FOTO').forEach(function (f) { pakai[f.file_id] = 1; }); DB().all('PEMBAYARAN').forEach(function (b) { pakai[b.bukti_id] = 1; });
    fl = fl.filter(function (x, i) { return x && !pakai[x] && fl.indexOf(x) === i; }); if (!fl.length) return; var M = {}; fl.forEach(function (x) { M[x] = 1; });
    DB().hapusBanyak('BERKAS', DB().all('BERKAS').filter(function (b) { return M[b.file_id]; }).map(function (b) { return b.id; })); for (var i = 0; i < fl.length; i += 100) kerja('buangBerkas', fl.slice(i, i + 100).join(','));
  }
  aksi('form.hapus', { izin: ['form', 'L'], tulis: true }, function (ctx, p) { return CC.A['form.hapusTetap'].fn(ctx, { ids: [p.id], alasan: p.alasan }); });
  aksi('form.hapusTetap', { izin: ['form', 'L'], tulis: true }, function (ctx, p) {
    var d = (p.ids || []).slice(0, 300).map(function (i) { return DB().get('PERJADIN', i); }).filter(Boolean), berat = d.filter(function (f) { return f.status !== 'Draf'; }), al = teks(p.alasan, 200); if (!d.length) gagal('Form tidak ditemukan atau sudah dihapus.');
    if (!boleh(ctx.u, 'form', 'H') && (berat.length || !boleh(ctx.u, 'form', 'T'))) throw galat('FORBIDDEN', 'Anda hanya bisa menghapus form Draf. Minta Admin untuk menghapus form lain.'); if (berat.some(function (f) { return !contoh(f.id); }) && al.length < 5) gagal('Alasan menghapus wajib diisi.');
    d.slice(0, 60).forEach(function (f) { log(ctx, 'Menghapus form', f, 'Status ' + keadaan(f), A.rp(f.total), '-', al, f.status !== 'Draf'); }); buangForm(d); return { jumlah: d.length };
  });
  aksi('form.ajukan', { izin: ['form', 'T'], tulis: true }, function (ctx, p) { return ajukan(ctx, [ambilForm(p.id)], p.paham); });
  aksi('form.lengkapi', { izin: ['form', 'U'], tulis: true }, function (ctx, p) {
    var f = ambilForm(p.id); cekVersi(f, p.versi); if (f.status === 'Final') gagal('Form sudah Final. Gunakan Edit sebagai admin.'); var pt = saringPatch(p.data, LENGKAPI); if (pt.semula < 0) gagal('Telah dibayar semula tidak boleh minus.');
    Object.keys(pt).forEach(function (k) { if (String(pt[k]) !== String(f[k])) log(ctx, 'Melengkapi form', f, ISIAN[k], f[k], pt[k], '', k === 'semula'); }); return lengkap(perbarui(f, pt));
  });
  aksi('form.kembali', { izin: ['form', 'U'], tulis: true }, function (ctx, p) {
    var f = ambilForm(p.id), c = teks(p.catatan, 400); if (!c) gagal('Catatan perbaikan wajib diisi.'); if (f.status !== 'Diajukan') gagal('Hanya form Diajukan yang bisa dikembalikan.');
    log(ctx, 'Mengembalikan form', f, 'Status', 'Diajukan', 'Dikembalikan', c); perbarui(f, { status: 'Dikembalikan', catatan: c }); var l = f.link_id && DB().get('LINK', f.link_id);
    if (l) { if (l.berlaku < hariIni()) DB().update('LINK', l.id, { berlaku: A.tambahHari(hariIni(), 7) }); if (atur('n_kembali') === 'Ya') kabari(l.wa, l.email, 'Form perjalanan dinas perlu diperbaiki', 'Yth. ' + f.nama + ',\n\nForm perjalanan dinas ke ' + f.tujuan + ' dikembalikan untuk diperbaiki.\nCatatan: ' + c + '\n\nBuka: ' + alamat(sah('P', f.pengisi, l.kunci))); }
    return lengkap(DB().get('PERJADIN', f.id));
  });
  aksi('form.linkPribadi', { izin: ['link', 'L'] }, function (ctx, p) { var f = ambilForm(p.id), l = f.link_id && DB().get('LINK', f.link_id); if (!l) gagal('Form ini tidak dibuat lewat link.'); return { token: sah('P', f.pengisi, l.kunci), wa: l.wa }; });
  aksi('form.final', { izin: ['form', 'U'], tulis: true }, function (ctx, p) {
    var f = ambilForm(p.id); if (f.status !== 'Diajukan') gagal('Hanya form Diajukan yang bisa difinalkan.'); var c = A.periksa(lengkap(f), 'final'); if (c.salah.length) throw galat('VALIDATION', c.salah[0].pesan, c.salah);
    log(ctx, 'Memfinalkan form', f, 'Status', 'Diajukan', 'Final'); perbarui(f, { status: 'Final', final_pada: kini() }); sinkronTagihan(f.id); return CC.A['form.rinci'].fn(ctx, { id: f.id });
  });

  /* ---------- edit sebagai admin: semua status, wajib alasan, disorot di log */
  aksi('form.editAdmin', { izin: ['formadmin', 'U'], tulis: true }, function (ctx, p) {
    var f = ambilForm(p.id), al = teks(p.alasan, 300); if (al.length < 5) gagal('Alasan perubahan wajib diisi.'); cekVersi(f, p.versi);
    var pt = saringPatch(p.data, DATA.concat(LENGKAPI)), rl = DB().by('RINCIAN', 'perjadin_id', f.id).map(function (r) { return { id: r.id, u: A.uraian(r), j: r.jumlah, p: r.pembayar }; }), beda = [];
    Object.keys(pt).forEach(function (k) { if (String(pt[k]) !== String(f[k])) beda.push([ISIAN[k], k === 'skema' ? A.kalimatSkema(J(f[k], [])) : k === 'semula' ? A.rp(f[k]) : f[k], k === 'skema' ? A.kalimatSkema(J(pt[k], [])) : k === 'semula' ? A.rp(pt[k]) : pt[k]]); });
    if (p.rincian) { var h = simpanRincian(f, p.rincian, true), rb = DB().by('RINCIAN', 'perjadin_id', f.id), M = {}; for (var k in h) pt[k] = h[k]; rl.forEach(function (r) { M[r.id] = r; });
      rb.forEach(function (r) { var o = M[r.id]; delete M[r.id]; if (!o) beda.push(['Baris baru: ' + A.uraian(r), '-', A.rp(r.jumlah)]); else { if (o.j !== r.jumlah) beda.push([A.uraian(r), A.rp(o.j), A.rp(r.jumlah)]); if (o.u !== A.uraian(r)) beda.push(['Uraian', o.u, A.uraian(r)]); if (o.p !== r.pembayar) beda.push([A.uraian(r) + ', dibayarkan ke', o.p, r.pembayar]); } }); Object.keys(M).forEach(function (i) { beda.push(['Baris dihapus: ' + M[i].u, A.rp(M[i].j), '-']); }); }
    if (!beda.length) gagal('Belum ada yang berubah.');
    var g = lengkap(f); for (k in pt) g[k] = pt[k]; g.skema = J(g.skema, []); g.rincian = DB().by('RINCIAN', 'perjadin_id', f.id); var c = A.periksa(g, f.status === 'Final' ? 'final' : f.status === 'Diajukan' ? 'ajukan' : 'draf'); if (c.salah.length) throw galat('VALIDATION', c.salah[0].pesan, c.salah);
    beda.forEach(function (b) { log(ctx, 'Mengubah kuitansi', f, b[0], b[1], b[2], al, true); }); if (pt.total !== undefined && pt.total !== f.total) log({ u: { nama: 'Sistem', peran: 'Sistem' } }, 'Menghitung ulang', f, 'Total kuitansi', A.rp(f.total), A.rp(pt.total), 'Akibat perubahan di atas', true);
    pt.diubah_admin = kini(); perbarui(f, pt); if (f.status === 'Final') sinkronTagihan(f.id); return CC.A['form.rinci'].fn(ctx, { id: f.id });
  });

  /* ================= tagihan & pembayaran */
  function statusTagihan(n, b) { return b <= 0 ? (n > 0 ? 'Belum' : 'Nihil') : b < n ? 'Sebagian' : b === n ? 'Lunas' : 'Lebih'; }
  function sinkronTagihan(fid) {
    var f = DB().get('PERJADIN', fid), r = DB().by('RINCIAN', 'perjadin_id', fid), ada = {}, mau = {}, pg = 0;
    DB().by('TAGIHAN', 'perjadin_id', fid).forEach(function (t) { ada[t.rincian_id] = t; });
    r.forEach(function (x) { if (!x.jumlah) return; if ((x.jenis === 'Tiket' || x.jenis === 'Hotel') && x.pembayar !== 'Pegawai') mau[x.id] = { penerima: 'Vendor', jenis: x.jenis, vendor: x.vendor || (x.jenis === 'Tiket' ? 'Vendor tiket' : 'Hotel'), uraian: A.uraian(x), nilai: x.jumlah }; else pg += x.jumlah; });
    if (pg) mau.PEGAWAI = { penerima: 'Pegawai', jenis: 'Pegawai', vendor: '', uraian: 'Uang harian, transport, dan biaya yang dibayar ke pegawai', nilai: pg };
    var baru = []; Object.keys(mau).forEach(function (k) { var m = mau[k], t = ada[k]; delete ada[k]; if (t) { m.status = statusTagihan(m.nilai, t.terbayar); m.aktif = 'Ya'; if (Object.keys(m).some(function (q) { return String(m[q]) !== String(t[q]); })) DB().update('TAGIHAN', t.id, m); } else { m.id = id(); m.perjadin_id = fid; m.rincian_id = k; m.terbayar = 0; m.status = statusTagihan(m.nilai, 0); m.tgl_terbit = hariIni(); m.tgl_bayar = ''; m.aktif = 'Ya'; baru.push(m); } });
    Object.keys(ada).forEach(function (k) { var t = ada[k]; DB().update('TAGIHAN', t.id, { nilai: 0, aktif: t.terbayar > 0 ? 'Ya' : '', status: t.terbayar > 0 ? 'Lebih' : 'Nihil' }); }); if (baru.length) DB().insert('TAGIHAN', baru);
    cekLunas(f.id);
  }
  function cekLunas(fid) { var f = DB().get('PERJADIN', fid), t = DB().by('TAGIHAN', 'perjadin_id', fid).filter(function (x) { return x.aktif === 'Ya'; }), l = t.length && t.every(function (x) { return x.status === 'Lunas' || x.status === 'Nihil'; }) ? 'Ya' : ''; if (l !== f.lunas) { DB().update('PERJADIN', fid, { lunas: l, lunas_pada: l ? kini() : '' }); } return l; }
  function barisTagihan(t, F) { return { id: t.id, fid: t.perjadin_id, nama: F.nama, tujuan: F.tujuan, mulai: F.mulai, selesai: F.selesai, no_surat: F.no_surat, penerima: t.penerima, jenis: t.jenis, vendor: t.vendor, uraian: t.uraian, nilai: t.nilai, terbayar: t.terbayar, sisa: t.nilai - t.terbayar, status: t.status, tgl_bayar: t.tgl_bayar }; }
  CC.cekTiket = function (u) { return cekTiket(u); };
  aksi('tagihan.daftar', { izin: ['tagihan', 'L'] }, function (ctx, p) { var b = p.semua ? '' : A.tambahHari(hariIni(), -90); return DB().all('TAGIHAN').filter(function (t) { return t.aktif === 'Ya' && (t.status !== 'Lunas' || t.tgl_bayar >= b); }).map(function (t) { return barisTagihan(t, DB().get('PERJADIN', t.perjadin_id) || {}); }).reverse().concat(p.tunggu ? belumTagih().reverse() : []); });
  function belumTagih() {
    var o = []; DB().all('PERJADIN').forEach(function (f) {
      var fin = f.status === 'Final', pg = 0, B = function (id, x) { var t = barisTagihan(Object.assign({ id: id, perjadin_id: f.id, penerima: 'Vendor', terbayar: 0, tgl_bayar: '' }, x), f); t.ket = fin ? 'pegawai' : 'tunggu'; t.keadaan = f.status; o.push(t); }; if (fin && !(f.tiket + f.hotel)) return;
      DB().by('RINCIAN', 'perjadin_id', f.id).forEach(function (r) { if (!r.jumlah) return; var v = r.jenis === 'Tiket' || r.jenis === 'Hotel'; if (v && r.pembayar === 'Pegawai') { pg += r.jumlah; B('r' + r.id, { jenis: r.jenis, vendor: r.vendor, uraian: A.uraian(r), nilai: r.jumlah, status: 'Pegawai', penerima: 'Pegawai' }); if (!fin) o[o.length - 1].ket = 'pegawai'; } else if (v) { if (!fin) B('r' + r.id, { jenis: r.jenis, vendor: r.vendor || (r.jenis === 'Tiket' ? 'Vendor tiket' : 'Hotel'), uraian: A.uraian(r), nilai: r.jumlah, status: 'Tunggu' }); } else pg += r.jumlah; });
      if (!fin && pg) B('p' + f.id, { jenis: 'Pegawai', penerima: 'Pegawai', vendor: '', uraian: '', nilai: pg, status: 'Tunggu' });
    }); return o;
  }
  aksi('tagihan.riwayat', { izin: ['tagihan', 'L'] }, function (ctx, p) { return DB().by('PEMBAYARAN', 'tagihan_id', p.id); });
  aksi('bayar.tandai', { izin: ['tagihan', 'T'], tulis: true, pra: function (ctx, p) { if (!p.berkas) return null; cekBerkas(p.berkas); return E().berkas.simpan(p.berkas.b64, p.berkas.mime, 'Bukti bayar ' + id() + '.' + JENIS_BERKAS[p.berkas.mime], 'Bukti'); } }, function (ctx, p) {
    var ids = (p.ids || []).slice(0, 200), g = id(), t0 = teks(p.tanggal, 10), pakai = {}, hasil = []; if (!ids.length) gagal('Pilih tagihan yang dibayar.'); if (!A.pecah(t0) || !A.pecah(t0).d) gagal('Tanggal bayar belum diisi.');
    ids.forEach(function (i) {
      if (pakai[i]) return; pakai[i] = 1; var t = DB().get('TAGIHAN', i); if (!t || t.aktif !== 'Ya') gagal('Tagihan tidak ditemukan.'); var sisa = t.nilai - t.terbayar, j = ids.length === 1 && p.jumlah !== undefined && p.jumlah !== '' ? A.angka(p.jumlah) : sisa, f = DB().get('PERJADIN', t.perjadin_id);
      if (sisa <= 0) gagal('Tagihan ' + f.nama + ' sudah dibayarkan.'); if (j <= 0) gagal('Jumlah bayar harus lebih dari nol.'); if (j > sisa) gagal('Jumlah bayar melebihi sisa tagihan (' + A.rp(sisa) + ').');
      DB().insert('PEMBAYARAN', [{ id: id(), tagihan_id: t.id, perjadin_id: t.perjadin_id, grup: g, tanggal: t0, jumlah: j, cara: teks(p.cara, 30), ref: teks(p.ref, 60), bukti_id: ctx.pra ? ctx.pra.id : '', status: 'Sah', alasan_batal: '', dicatat_oleh: ctx.u.nama, dicatat_pada: kini() }]);
      var b = t.terbayar + j, st = statusTagihan(t.nilai, b); log(ctx, 'Tandai dibayarkan', f, t.penerima === 'Pegawai' ? 'Bagian pegawai' : t.jenis + ', ' + t.vendor, A.rp(t.terbayar), A.rp(b), '', ctx.u.peran !== 'BENDAHARA'); DB().update('TAGIHAN', t.id, { terbayar: b, status: st, tgl_bayar: t0 }); cekLunas(t.perjadin_id);
      if (t.penerima === 'Pegawai' && st === 'Lunas') { kerja('namaBerkas', t.perjadin_id); var l = f.link_id && DB().get('LINK', f.link_id); if (l && atur('n_bayar') === 'Ya') kabari(l.wa, l.email, 'Biaya perjalanan dinas sudah dibayarkan', 'Yth. ' + f.nama + ',\n\nBiaya perjalanan dinas ke ' + f.tujuan + ' (' + A.rentang(f.mulai, f.selesai) + ') sebesar ' + A.rp(b) + ' sudah dibayarkan pada ' + A.tgl(t0) + '.\n\n' + atur('lembaga')); }
      hasil.push(barisTagihan(DB().get('TAGIHAN', t.id), f));
    });
    if (ctx.pra) DB().insert('BERKAS', [{ id: id(), perjadin_id: hasil[0].fid, link_id: '', jenis: 'Bukti', file_id: ctx.pra.id, nama: ctx.pra.nama, periode: String(hasil[0].selesai).slice(0, 7), status: 'Aktif', url: ctx.pra.url || '', diarsipkan_pada: '' }]);
    return hasil;
  });
  aksi('bayar.batal', { izin: ['tagihan', 'H'], tulis: true }, function (ctx, p) {
    var b = DB().get('PEMBAYARAN', p.id), al = teks(p.alasan, 200); if (!b || b.status !== 'Sah') gagal('Pembayaran tidak ditemukan atau sudah dibatalkan.'); if (al.length < 5) gagal('Alasan pembatalan wajib diisi.');
    var t = DB().get('TAGIHAN', b.tagihan_id), f = DB().get('PERJADIN', b.perjadin_id), lm = t.terbayar, n = lm - b.jumlah; DB().update('PEMBAYARAN', b.id, { status: 'Batal', alasan_batal: al }); DB().update('TAGIHAN', t.id, { terbayar: n, status: statusTagihan(t.nilai, n), tgl_bayar: n > 0 ? t.tgl_bayar : '' }); cekLunas(f.id);
    log(ctx, 'Membatalkan pembayaran', f, t.penerima === 'Pegawai' ? 'Bagian pegawai' : t.jenis + ', ' + t.vendor, A.rp(lm), A.rp(n), al, true); return barisTagihan(DB().get('TAGIHAN', t.id), f);
  });
  aksi('tagihan.penerima', { izin: ['tagihan', 'T'], tulis: true }, function (ctx, p) {
    if (['ADMIN', 'BENDAHARA'].indexOf(ctx.u.peran) < 0 && !boleh(ctx.u, 'formadmin', 'U')) throw galat('FORBIDDEN', 'Hanya admin atau bendahara yang bisa mengubah penerima.');
    var r = DB().get('RINCIAN', p.rincian_id); if (!r || (r.jenis !== 'Tiket' && r.jenis !== 'Hotel')) gagal('Hanya tiket dan hotel yang bisa diubah.'); var t = DB().by('TAGIHAN', 'perjadin_id', r.perjadin_id).filter(function (x) { return x.aktif === 'Ya' && (x.rincian_id === r.id || x.rincian_id === 'PEGAWAI') && x.terbayar > 0; }); if (t.length) gagal('Batalkan dulu pembayaran yang sudah dicatat.');
    var f = DB().get('PERJADIN', r.perjadin_id), ke = p.ke === 'Pegawai' ? 'Pegawai' : 'Vendor'; log(ctx, 'Mengubah penerima pembayaran', f, A.uraian(r), r.pembayar, ke, '', true); DB().update('RINCIAN', r.id, { pembayar: ke }); perbarui(f, {}); if (f.status === 'Final') sinkronTagihan(f.id); return CC.A['form.rinci'].fn(ctx, { id: f.id });
  });

  /* ================= rekap & dasbor (hanya form Final untuk biaya) */
  function dalam(r, p) { return (!p.dari || r.mulai >= p.dari) && (!p.sampai || r.mulai <= p.sampai); }
  aksi('rekap.data', { izin: ['rekap', 'L'] }, function (ctx, p) {
    var T = peta(DB().all('TAGIHAN').filter(function (t) { return t.aktif === 'Ya'; }), 'perjadin_id'), R = null;
    return DB().all('PERJADIN').filter(function (r) { return r.status === 'Final' && dalam(r, p); }).map(function (r) {
      var o = ringkas(r), pg = 0, vn = 0, pb = 0, vb = 0; ['tiket', 'hotel', 'harian', 'lokal', 'nama_hotel'].forEach(function (k) { o[k] = r[k]; }); o.skema = r.pola === 2 ? r.kegiatan : J(r.skema, []).map(function (s) { return s.skema; }).join(', ');
      o.t = (T[r.id] || []).map(function (t) { if (t.penerima === 'Pegawai') { pg += t.nilai; pb += t.terbayar; } else { vn += t.nilai; vb += t.terbayar; } return { id: t.id, p: t.penerima, j: t.jenis, v: t.vendor, u: t.uraian, n: t.nilai, b: t.terbayar, s: t.status, d: t.tgl_bayar }; });
      R = DB().by('RINCIAN', 'perjadin_id', r.id); o.malam = R.filter(function (x) { return x.jenis === 'Hotel'; }).reduce(function (a, x) { return a + x.volume; }, 0); o.kepeg = R.filter(function (x) { return (x.jenis === 'Tiket' || x.jenis === 'Hotel') && x.pembayar === 'Pegawai'; }).map(function (x) { return { j: x.jenis, u: A.uraian(x), v: x.vendor, n: x.jumlah }; });
      o.pegawai = pg; o.vendor = vn; o.pegawai_bayar = pb; o.vendor_bayar = vb; return o;
    });
  });
  function urut(rows, k, n) { var o = {}; rows.forEach(function (r) { String(r[k] || '').split(', ').forEach(function (v) { if (k === 'nama') v = r.nama; if (v) o[v] = (o[v] || 0) + 1; }); }); if (k === 'nama') Object.keys(o).forEach(function (x) { o[x] = rows.filter(function (r) { return r.nama === x; }).length; }); return Object.keys(o).map(function (x) { return [x, o[x]]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).slice(0, n); }
  aksi('dasbor.data', { izin: ['dasbor', 'L'] }, function (ctx, p) { return hitungDasbor(p); });
  aksi('dasbor.tahun', { izin: ['dasbor', 'L'] }, function (ctx, p) { var t = String(p.tahun || hariIni().slice(0, 4)).slice(0, 4), o = { '00': hitungDasbor({ dari: t + '-01-01', sampai: t + '-12-31' }) }; for (var i = 1; i <= 12; i++) { var b = ('0' + i).slice(-2); o[b] = hitungDasbor({ dari: t + '-' + b + '-01', sampai: t + '-' + b + '-31' }); delete o[b].bulan; } return o; });
  function hitungDasbor(p) {
    var t = hariIni(), dari = p.dari || t.slice(0, 8) + '01', sampai = p.sampai || t.slice(0, 8) + '31', q = { dari: dari, sampai: sampai }, F = DB().all('PERJADIN'), f = F.filter(function (r) { return dalam(r, q); }), aju = f.filter(function (r) { return r.status === 'Diajukan' || r.status === 'Final'; }), fin = aju.filter(function (r) { return r.status === 'Final'; }), ok = {}, sls = 0;
    fin.forEach(function (r) { ok[r.id] = r; if (r.lunas === 'Ya') sls++; });
    var L = DB().all('LINK').filter(function (l) { return l.status === 'Aktif' && String(l.dibuat_pada).slice(0, 10) >= dari && String(l.dibuat_pada).slice(0, 10) <= sampai; });
    var b = { tiket: [0, 0], hotel: [0, 0], pegawai: [0, 0], murni: [0, 0] }; DB().all('TAGIHAN').forEach(function (x) { var r = ok[x.perjadin_id]; if (!r || x.aktif !== 'Ya') return; var k = x.penerima === 'Pegawai' ? 'pegawai' : x.jenis === 'Hotel' ? 'hotel' : 'tiket'; b[k][0] += x.nilai; b[k][1] += x.terbayar; if (k === 'pegawai') { var m = r.harian + r.lokal; b.murni[0] += m; b.murni[1] += Math.min(x.terbayar, m); } });
    var thn = sampai.slice(0, 4), bl = []; for (var i = 1; i <= 12; i++) { var k = thn + '-' + ('0' + i).slice(-2), w = F.filter(function (r) { return String(r.mulai).slice(0, 7) === k && (r.status === 'Diajukan' || r.status === 'Final'); }), h = { b: i, n: w.length, tiket: 0, hotel: 0, murni: 0 }; w.forEach(function (r) { if (r.status === 'Final') { h.tiket += r.tiket; h.hotel += r.hotel; h.murni += r.harian + r.lokal; } }); bl.push(h); }
    return { dari: dari, sampai: sampai, tahun: thn, pengajuan: aju.length, selesai: sls, proses: aju.length - sls, link_belum: L.filter(function (l) { return !l.diisi_pada; }).length, belum_lengkap: f.filter(function (r) { return r.status === 'Draf' || r.status === 'Dikembalikan'; }).length, bayar: b, bulan: bl, sering: urut(aju, 'nama', 5), tujuan: urut(aju, 'tujuan', 5), hotel: urut(aju, 'nama_hotel', 5), biaya: { tiket: fin.reduce(function (a, r) { return a + r.tiket; }, 0), hotel: fin.reduce(function (a, r) { return a + r.hotel; }, 0), murni: fin.reduce(function (a, r) { return a + r.harian + r.lokal; }, 0) }, terbaru: aju.slice(-6).reverse().map(ringkas) };
  }

  /* ================= data master */
  var MASTER = { PEGAWAI: ['nama', 'nip', 'wa', 'email'], MAK: ['kode', 'tahun', 'uraian'], PENYEDIA: ['nama', 'jenis', 'kontak'] };
  aksi('master.daftar', { izin: ['master', 'L'] }, function (ctx, p) { if (!MASTER[p.tabel]) gagal('Tabel tidak dikenal.'); return DB().all(p.tabel); });
  function bersihMaster(t, d) { var o = {}; MASTER[t].forEach(function (k) { o[k] = teks(d[k], 120); }); if (t === 'PEGAWAI') { o.nip = o.nip.replace(/\D/g, ''); o.wa = nomorWa(o.wa); if (o.nip && o.nip.length !== 18 && o.nip.length !== 16) gagal('NIP ' + o.nama + ' harus 18 angka (atau NIK 16 angka).'); } if (t === 'PENYEDIA' && o.jenis !== 'Hotel') o.jenis = 'Tiket'; if (!o[MASTER[t][0]]) gagal('Isian pertama wajib diisi.'); return o; }
  aksi('master.simpan', { izin: ['master', 'T'], tulis: true }, function (ctx, p) {
    var t = p.tabel; if (!MASTER[t]) gagal('Tabel tidak dikenal.'); var k = t === 'PEGAWAI' ? 'nip' : t === 'MAK' ? 'kode' : 'nama', ada = {}, n = 0, u = 0, baru = []; DB().all(t).forEach(function (r) { if (r[k]) ada[String(r[k]).toLowerCase()] = r; });
    (p.baris || []).slice(0, 2000).forEach(function (d) { var o = bersihMaster(t, d), x = d.id ? DB().get(t, d.id) : ada[String(o[k]).toLowerCase()]; if (x) { if (!boleh(ctx.u, 'master', 'U')) throw galat('FORBIDDEN', 'Anda tidak punya izin mengubah data.'); if (d.aktif !== undefined) o.aktif = d.aktif === 'Ya' ? 'Ya' : ''; DB().update(t, x.id, o); u++; } else { o.id = id(); o.aktif = 'Ya'; ada[String(o[k]).toLowerCase()] = o; baru.push(o); n++; } });
    if (baru.length) DB().insert(t, baru); log(ctx, 'Mengubah data master', { teks: t + ': ' + n + ' baru, ' + u + ' diperbarui' }); return { baru: n, ubah: u };
  });

  /* ================= pengaturan, akun, peran */
  aksi('atur.semua', { izin: ['atur', 'L'] }, function (ctx) { var o = {}; ATUR_BOLEH.forEach(function (k) { o[k] = atur(k); }); return { atur: o, pejabat: DB().all('PEJABAT'), bukti: DB().all('PILIHAN_SPBY').sort(function (a, b) { return a.urutan - b.urutan; }), peran: DB().all('PERAN').map(function (r) { return { id: r.id, nama: r.nama, tetap: r.tetap, izin: r.id === 'ADMIN' ? semua : r.izin }; }), akun: DB().all('PENGGUNA').map(pub), rahasia: E().rahasia ? E().rahasia() : {} }; });
  aksi('atur.simpan', { izin: ['atur', 'U'], tulis: true }, function (ctx, p) {
    Object.keys(p.nilai || {}).forEach(function (k) { if (ATUR_BOLEH.indexOf(k) < 0) return; var v = k === 'logo' ? String(p.nilai[k]).slice(0, 45000) : teks(p.nilai[k], 400), l = atur(k); if (v === l) return; if (k === 'logo' && v && !/^data:image\/(png|jpeg|webp);base64,/.test(v)) gagal('Logo harus gambar.'); if ((k === 'hari_link' || k === 'bulan_arsip') && !(A.angka(v) >= 1)) gagal('Angka harus 1 atau lebih.'); var r = { nilai: v, diubah_oleh: ctx.u.nama, diubah_pada: kini() }; if (DB().get('PENGATURAN', k)) DB().update('PENGATURAN', k, r); else { r.id = k; DB().insert('PENGATURAN', [r]); } if (k !== 'logo') log(ctx, 'Mengubah pengaturan', { teks: k }, k, l, v); });
    (p.pejabat || []).forEach(function (d) { var j = d.jabatan === 'PPK' ? 'PPK' : 'Bendahara', l = pejabat(j), n = teks(d.nama, 60), nip = teks(d.nip, 30).replace(/\D/g, ''); if (nip && nip.length !== 18) gagal('NIP ' + j + ' harus 18 angka.'); if (l.nama === n && l.nip === nip) return; if (l.id) DB().update('PEJABAT', l.id, { sampai: A.tambahHari(hariIni(), -1) }); DB().insert('PEJABAT', [{ id: id(), jabatan: j, nama: n, nip: nip, mulai: hariIni(), sampai: '' }]); log(ctx, 'Mengganti pejabat', { teks: j }, 'Nama', l.nama, n, '', true); });
    if (p.bukti) p.bukti.slice(0, 30).forEach(function (b, i) { var n = teks(b.nama, 40); if (!n) return; if (b.id) DB().update('PILIHAN_SPBY', b.id, { nama: n, urutan: i + 1, aktif: b.aktif === 'Ya' ? 'Ya' : '' }); else DB().insert('PILIHAN_SPBY', [{ id: id(), nama: n, urutan: i + 1, aktif: 'Ya' }]); });
    return {};
  });
  aksi('akun.simpan', { izin: ['akun', 'U'], tulis: true }, function (ctx, p) {
    var d = p.akun || {}, nip = teks(d.nip, 40).replace(/\s/g, ''), nm = teks(d.nama, 60); if (!nip || !nm) gagal('NIP dan nama wajib diisi.'); if (!DB().get('PERAN', d.peran)) gagal('Peran tidak dikenal.');
    if (DB().all('PENGGUNA').some(function (u) { return String(u.nip).toLowerCase() === nip.toLowerCase() && u.id !== d.id; })) gagal('NIP atau nama pengguna sudah dipakai.'); var u = d.id && DB().get('PENGGUNA', d.id), s = null, g;
    if (u) { var adm = DB().all('PENGGUNA').filter(function (x) { return x.peran === 'ADMIN' && x.aktif === 'Ya' && x.id !== u.id; }); if (u.peran === 'ADMIN' && !adm.length && (d.peran !== 'ADMIN' || d.aktif !== 'Ya')) gagal('Harus ada paling sedikit satu Admin aktif.'); var pt = { nip: nip, nama: nm, peran: d.peran, aktif: d.aktif === 'Ya' ? 'Ya' : '' }; if (d.reset) { s = sandiAcak(); g = E().acak(16); pt.garam = g; pt.hash = hashSandi(s, g); pt.wajib_ganti = 'Ya'; } DB().update('PENGGUNA', u.id, pt); }
    else { s = sandiAcak(); g = E().acak(16); DB().insert('PENGGUNA', [{ id: id(), nip: nip, nama: nm, peran: d.peran, garam: g, hash: hashSandi(s, g), wajib_ganti: 'Ya', aktif: 'Ya', dibuat_pada: kini() }]); }
    log(ctx, u ? 'Mengubah akun' : 'Membuat akun', { teks: nm + ' (' + d.peran + ')' }, '', '', '', '', true); return { sandi: s };
  });
  aksi('peran.simpan', { izin: ['akun', 'U'], tulis: true }, function (ctx, p) {
    var d = p.peran || {}, iz = MODUL.map(function (m) { var v = String((d.izin || {})[m] || '').replace(/[^LTUH]/g, ''); return v ? m + ':' + v : ''; }).filter(Boolean).join(';'), r = d.id && DB().get('PERAN', d.id); if (d.id === 'ADMIN') gagal('Hak Admin tidak bisa diubah.'); if (!teks(d.nama)) gagal('Nama peran wajib diisi.');
    if (r) DB().update('PERAN', r.id, { nama: teks(d.nama, 40), izin: iz }); else DB().insert('PERAN', [{ id: id(), nama: teks(d.nama, 40), izin: iz, tetap: '' }]); log(ctx, 'Mengubah hak akses', { teks: d.nama }, 'Izin', r ? r.izin : '', iz, '', true); return {};
  });
  aksi('log.daftar', { izin: ['log', 'L'] }, function (ctx, p) { return DB().akhir('LOG', Math.min(3000, A.angka(p.n) || 400)).reverse(); });
  aksi('log.unduhan', { izin: ['excel', 'L'], tulis: true }, function (ctx, p) { (p.ids || []).slice(0, 100).forEach(function (i) { var f = DB().get('PERJADIN', i); if (f) log(ctx, 'Mengunduh Excel', f); }); return {}; });

  /* ================= arsip, pesan, antrean */
  function kerja(jenis, isi) { DB().insert('ANTREAN', [{ id: id(), jenis: 'KERJA', tujuan: jenis, isi: String(isi), status: 'Antre', coba: 0, dibuat_pada: kini(), keterangan: '' }]); }
  function kabari(wa, email, judul, isi) {
    var r = [], b = function (j, t, x) { r.push({ id: id(), jenis: j, tujuan: t, isi: x, status: 'Antre', coba: 0, dibuat_pada: kini(), keterangan: judul }); }; if (wa && atur('wa_aktif') === 'Ya') b('WA', nomorWa(wa), isi); if (email && atur('email_aktif') === 'Ya') b('EMAIL', email, isi); if (r.length) DB().insert('ANTREAN', r); return r.length;
  }
  CC.kabari = kabari; CC.kerja = kerja; CC.sah = sah; CC.alamat = alamat; CC.log = log; CC.id = id;
  aksi('pesan.kontak', { izin: ['pesan', 'L'] }, function () { var o = {}; aktif('PEGAWAI').forEach(function (r) { if (r.wa || r.email) o[r.wa || r.email] = { nama: r.nama, wa: r.wa, email: r.email, asal: 'Pegawai' }; }); DB().all('LINK').forEach(function (l) { if ((l.wa || l.email) && !o[l.wa || l.email]) o[l.wa || l.email] = { nama: l.nama, wa: l.wa, email: l.email, asal: 'Penerima link' }; }); return { kontak: Object.keys(o).map(function (k) { return o[k]; }), antrean: DB().all('ANTREAN').filter(function (r) { return r.jenis !== 'KERJA'; }).slice(-60).reverse(), aktif: { wa: atur('wa_aktif'), email: atur('email_aktif') } }; });
  aksi('pesan.kirim', { izin: ['pesan', 'T'], tulis: true }, function (ctx, p) { var isi = String(p.isi || '').trim().slice(0, 2000), n = 0; if (!isi) gagal('Isi pesan masih kosong.'); if (atur('wa_aktif') !== 'Ya' && atur('email_aktif') !== 'Ya') gagal('WhatsApp dan email masih dimatikan di Pengaturan.'); (p.tujuan || []).slice(0, 200).forEach(function (k) { n += kabari(k.wa, k.email, teks(p.judul, 80) || atur('nama_app'), isi.replace(/\{nama\}/g, teks(k.nama, 80))); }); log(ctx, 'Mengirim pesan', { teks: n + ' pesan' }); return { jumlah: n }; });
  function siapArsip(b, batas) { var fs = b.perjadin_id ? [DB().get('PERJADIN', b.perjadin_id)] : DB().all('PERJADIN').filter(function (f) { return f.spt_file_id === b.file_id; }); fs = fs.filter(Boolean); return fs.length && fs.every(function (f) { return f.lunas === 'Ya' && f.selesai && (!batas || f.selesai < batas); }) ? fs : null; } CC.siapArsip = siapArsip;
  CC.batasArsip = function () { var p = A.pecah(hariIni()), m = p.m - A.angka(atur('bulan_arsip')), y = p.y; while (m < 1) { m += 12; y--; } return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + p.d).slice(-2); };
  aksi('arsip.daftar', { izin: ['arsip', 'L'] }, function () { return DB().all('BERKAS').map(function (b) { var f = b.perjadin_id ? DB().get('PERJADIN', b.perjadin_id) : DB().all('PERJADIN').filter(function (x) { return x.spt_file_id === b.file_id; })[0]; f = f || {}; return { id: b.id, jenis: b.jenis, nama: b.nama, file_id: b.file_id, status: b.status, url: b.url, orang: f.nama || '-', tujuan: f.tujuan || '', periode: b.periode || String(f.selesai || '').slice(0, 7), lunas: f.lunas || '' }; }).reverse(); });
  aksi('arsip.ekstrak', { izin: ['arsip', 'U'], tulis: true }, function (ctx, p) { if (!/^\d{4}-\d{2}$/.test(p.periode || '')) gagal('Pilih periode dulu.'); kerja('arsip', p.periode); log(ctx, 'Mengekstrak arsip', { teks: p.periode }); return {}; });
  aksi('sistem.segarkan', { izin: ['atur', 'U'] }, function () { E().cache.bersih(); return {}; });
  CC.namaSpt = function (f) { var a = A.pecah(f.mulai), b = A.pecah(f.selesai), t = DB().by('TAGIHAN', 'perjadin_id', f.id).filter(function (x) { return x.penerima === 'Pegawai' && x.status === 'Lunas'; })[0], d = t && A.pecah(t.tgl_bayar), z = function (n) { return ('0' + n).slice(-2); }; if (!a || !b) return ''; return (f.mulai === f.selesai ? z(a.d) : z(a.d) + '-' + z(b.d)) + '/' + A.romawi(b.m) + '/' + b.y + ' - ' + f.nama.split(',')[0].toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }) + '/' + f.tujuan + '/' + f.hari + ' Hari/' + (d ? 'dibayar ' + z(d.d) + '/' + A.romawi(d.m) + '/' + d.y : 'belum dibayar'); };
  /* pengingat link yang hampir habis (pemicu malam) */
  CC.ingatkan = function () { var t = A.tambahHari(hariIni(), 3), n = 0; if (atur('n_ingat') !== 'Ya') return 0; DB().all('LINK').forEach(function (l) { if (l.status === 'Aktif' && !l.diisi_pada && l.berlaku === t) n += kabari(l.wa, l.email, 'Pengingat link perjalanan dinas', pesanLink(l, alamat(sah('L', l.id, l.kunci)))); }); return n; };
  /* ================= data contoh, pemeriksa data, hapus semua (Pengaturan, Data & Cadangan) */
  function khususAdmin(ctx) { if (ctx.u.peran !== 'ADMIN') throw galat('FORBIDDEN', 'Hanya Admin yang bisa melakukan ini.'); }
  function idz() { return 'zz' + id().slice(0, 10); }
  aksi('data.info', { izin: ['atur', 'L'] }, function () { var n = function (t, f) { return DB().all(t).filter(f || function () { return true; }).length; }, z = function (r) { return contoh(r.id); }; return { form: n('PERJADIN'), link: n('LINK'), tagihan: n('TAGIHAN'), foto: n('FOTO'), berkas: n('BERKAS'), pegawai: n('PEGAWAI'), mak: n('MAK'), vendor: n('PENYEDIA'), contoh_form: n('PERJADIN', z), contoh_link: n('LINK', z) }; });
  aksi('contoh.tambah', { izin: ['atur', 'U'], tulis: true }, function (ctx, p) {
    khususAdmin(ctx); var n = Math.floor(A.angka(p.form)), nl = Math.floor(A.angka(p.link)); if (n < 0 || nl < 0 || n > 300 || nl > 100) gagal('Paling banyak 300 form dan 100 link sekali tambah.'); if (!n && !nl) gagal('Isi jumlah data contoh dulu.');
    var th = /^\d{4}$/.test(p.tahun || '') ? p.tahun : hariIni().slice(0, 4), bl = /^\d{2}$/.test(p.bulan || '') ? p.bulan : '', Rn = function (m) { return Math.floor(Math.random() * m); }, pil = function (a) { return a[Rn(a.length)]; }, mk = (aktif('MAK')[0] || {}).kode || '0000.CONTOH';
    var NM = ['ANGGA', 'BUNGA', 'CITRA', 'DIMAS', 'ELOK', 'FARHAN', 'GITA', 'HANIF', 'INTAN', 'JAKA', 'KIRANA', 'LUTFI'], KT = [['Belitung', 'BPVP Belitung', 5320050], ['Batam', 'LPK Contoh Batam', 2400000], ['Bandung', 'BBPVP Bandung', 3650000], ['Banda Aceh', 'BPVP Banda Aceh', 1900000], ['Padang', 'BPVP Padang', 1750000]], SK = ['Pelayanan Perjalanan Wisata', 'Penata Rambut Junior', 'Manual Brewing', 'Merias Wajah'], ST = ['Selesai', 'Final', 'Diajukan', 'Final', 'Selesai', 'Draf'];
    var F = [], RC = [], TG = [], PB = [];
    for (var i = 0; i < n; i++) {
      var k = pil(KT), hr = 2 + Rn(3), b = bl || ('0' + (1 + Rn(th === hariIni().slice(0, 4) ? Number(hariIni().slice(5, 7)) : 12))).slice(-2), m = th + '-' + b + '-' + ('0' + (1 + Rn(24))).slice(-2), sl = A.tambahHari(m, hr - 1), st = ST[i % ST.length], fid = idz();
      var f = formBaru({ no_surat: '2.8/' + (100 + Rn(899)) + '/LP.05/' + A.romawi(Number(b)) + '/' + th, tgl_surat: A.tambahHari(m, -1), mulai: m, selesai: sl, hari: hr, tujuan: k[0], pola: 1, mak: mk, skema: [{ skema: pil(SK), paket: [{ no: String(50 + Rn(400)), tempat: k[1] }] }] }, { nama: pil(NM) + ' CONTOH ' + (i + 1), jenis_id: 'Kosong', no_id: '' }, { id: fid, dibuat_oleh: 'Data contoh', status: st === 'Selesai' ? 'Final' : st });
      var ht = pil(['Hotel Contoh Melati', 'Hotel Contoh Samudra']), r = [['I', 'Tiket', 'Tiket Pesawat Medan - ' + k[0] + ' (PP)', 0, k[2] + Rn(50) * 1000, pil(['Travel Contoh A', 'Travel Contoh B']), 'Vendor'], ['I', 'Transport', 'Biaya at cost perjalanan tempat kedudukan - Bandara Kualanamu Medan', 0, 188000, '', 'Pegawai'], ['I', 'Transport', 'Biaya at cost Bandara Kualanamu Medan - perjalanan tempat kedudukan', 0, 205500, '', 'Pegawai'], ['II', 'Hotel', '', hr - 1, (hr - 1) * (450000 + Rn(4) * 50000), ht, 'Vendor'], ['II', 'Harian', 'Uang Harian Wilayah ' + k[0] + ' selama ' + hr + ' hari', 0, hr * 410000, '', 'Pegawai']].map(function (x, j) { return { id: idz(), perjadin_id: fid, bagian: x[0], urutan: j + 1, jenis: x[1], uraian: x[2], volume: x[3], jumlah: x[4], ket: '', vendor: x[5], pembayar: x[6] }; });
      var h = A.hitung(r); f.total = h.total; f.tiket = h.tiket; f.hotel = h.hotel; f.harian = h.harian; f.lokal = h.lokal; f.nama_hotel = ht; if (st !== 'Draf') f.diajukan_pada = sl + ' 09:00';
      if (f.status === 'Final') { f.final_pada = sl + ' 13:00'; var ls = st === 'Selesai', tb = A.tambahHari(sl, 5); if (tb > hariIni()) tb = hariIni(); if (ls) { f.lunas = 'Ya'; f.lunas_pada = tb + ' 10:00'; }
        [[r[0].id, 'Vendor', 'Tiket', r[0].vendor, r[0].uraian, h.tiket], [r[3].id, 'Vendor', 'Hotel', ht, A.uraian(r[3]), h.hotel], ['PEGAWAI', 'Pegawai', 'Pegawai', '', 'Uang harian, transport, dan biaya yang dibayar ke pegawai', h.murni]].forEach(function (x) { var t = { id: idz(), perjadin_id: fid, rincian_id: x[0], penerima: x[1], jenis: x[2], vendor: x[3], uraian: x[4], nilai: x[5], terbayar: ls ? x[5] : 0, status: ls ? 'Lunas' : 'Belum', tgl_terbit: sl, tgl_bayar: ls ? tb : '', aktif: 'Ya' }; TG.push(t); if (ls) PB.push({ id: idz(), tagihan_id: t.id, perjadin_id: fid, grup: idz(), tanggal: tb, jumlah: x[5], cara: 'Transfer', ref: 'CONTOH', bukti_id: '', status: 'Sah', alasan_batal: '', dicatat_oleh: 'Data contoh', dicatat_pada: kini() }); }); }
      F.push(f); RC = RC.concat(r);
    }
    if (F.length) { DB().insert('PERJADIN', F); DB().insert('RINCIAN', RC); } if (TG.length) DB().insert('TAGIHAN', TG); if (PB.length) DB().insert('PEMBAYARAN', PB);
    if (nl) { var L = []; for (i = 0; i < nl; i++) L.push({ id: idz(), nama: pil(NM) + ' CONTOH ' + (i + 1), wa: '', email: '', mak: mk, kunci: E().acak(12), status: 'Aktif', berlaku: A.tambahHari(hariIni(), A.angka(atur('hari_link'))), spt_file_id: '', spt: '', orang: '[]', baca: 0, dibuat_oleh: 'Data contoh', dibuat_pada: kini(), dibuka_pada: '', diisi_pada: '' }); DB().insert('LINK', L); }
    log(ctx, 'Menambah data contoh', { teks: n + ' form, ' + nl + ' link' }); return { form: n, link: nl };
  });
  aksi('contoh.hapus', { izin: ['atur', 'U'], tulis: true }, function (ctx, p) {
    khususAdmin(ctx); var f = DB().all('PERJADIN').filter(function (r) { return contoh(r.id); }), n = p.semua ? f.length : Math.min(f.length, Math.floor(A.angka(p.jumlah))), l = p.semua ? DB().all('LINK').filter(function (r) { return contoh(r.id); }) : []; if (n <= 0 && !l.length) gagal('Tidak ada data contoh yang dihapus.');
    if (n > 0) buangForm(f.slice(-n)); if (l.length) { var M = {}; l.forEach(function (x) { M[x.id] = 1; }); DB().all('PERJADIN').forEach(function (r) { if (M[r.link_id]) DB().update('PERJADIN', r.id, { link_id: '' }); }); DB().hapusBanyak('LINK', l.map(function (x) { return x.id; })); } log(ctx, 'Menghapus data contoh', { teks: n + ' form, ' + l.length + ' link' }); return { form: n, link: l.length };
  });
  /* pemeriksa: hanya membaca; perbaikan dilakukan bila Admin menekan tombolnya */
  function cekTiket(u) { return /^\s*tiket\b|tiket\s+pesawat/i.test(u) && !/kereta|\bbus\b|kapal|ferry|damri|travel/i.test(u); }
  function temuan() {
    var o = [], sg = {}; DB().akhir('LOG', 3000).forEach(function (g) { if (g.tindakan === 'Mengubah penerima pembayaran' || /dibayarkan ke$/.test(g.isian)) sg[g.objek_id] = 1; });
    DB().all('PERJADIN').forEach(function (f) {
      var r = DB().by('RINCIAN', 'perjadin_id', f.id), h = A.hitung(r), P = function (j, t, x) { o.push({ jenis: j, fid: f.id, nama: f.nama, tujuan: f.tujuan, status: keadaan(f), rid: x ? x.id : '', nilai: x ? x.jumlah : f.total, pesan: t }); };
      r.forEach(function (x) { if (!x.jumlah) return; if (x.jenis === 'Transport' && cekTiket(x.uraian)) P('jenis', '"' + x.uraian + '" tercatat sebagai Transport Lokal, jadi tidak masuk tagihan tiket pesawat.', x); else if ((x.jenis === 'Tiket' || x.jenis === 'Hotel') && x.pembayar === 'Pegawai' && !sg[f.id]) P('penerima', '"' + A.uraian(x) + '" tercatat dibayar ke pegawai, jadi tidak masuk tagihan vendor.', x); });
      if (h.total !== f.total || h.tiket !== f.tiket || h.hotel !== f.hotel || h.harian !== f.harian || h.lokal !== f.lokal) P('hitung', 'Total tersimpan ' + A.rp(f.total) + ' berbeda dari rinciannya ' + A.rp(h.total) + '.');
      if (f.status === 'Final') { var t = DB().by('TAGIHAN', 'perjadin_id', f.id).filter(function (x) { return x.aktif === 'Ya'; }).reduce(function (a, x) { return a + x.nilai; }, 0); if (t !== h.total) P('hitung', 'Jumlah tagihan ' + A.rp(t) + ' berbeda dari total form ' + A.rp(h.total) + '.'); }
    }); return o;
  }
  aksi('data.periksa', { izin: ['atur', 'L'] }, function () { return { jumlah: DB().all('PERJADIN').length, temuan: temuan() }; });
  aksi('data.perbaiki', { izin: ['atur', 'U'], tulis: true }, function (ctx, p) {
    khususAdmin(ctx); var mau = {}, n = 0, lewat = []; (p.item || []).forEach(function (x) { mau[x.jenis + x.fid + x.rid] = 1; });
    temuan().forEach(function (x) { if (!mau[x.jenis + x.fid + x.rid]) return; var f = DB().get('PERJADIN', x.fid), r = x.rid && DB().get('RINCIAN', x.rid);
      if (r && DB().by('TAGIHAN', 'perjadin_id', f.id).some(function (t) { return t.rincian_id === 'PEGAWAI' && t.terbayar > 0; })) { lewat.push(f.nama + ': bagian pegawai sudah dibayar. Batalkan pembayarannya dulu, lalu periksa lagi.'); return; }
      if (r) { log(ctx, 'Memperbaiki data', f, A.uraian(r), r.jenis + ', dibayar ke ' + r.pembayar, (x.jenis === 'jenis' ? 'Tiket' : r.jenis) + ', dibayar ke Vendor', 'Pemeriksa data', true); DB().update('RINCIAN', r.id, { jenis: x.jenis === 'jenis' ? 'Tiket' : r.jenis, bagian: r.jenis === 'Hotel' ? 'II' : 'I', pembayar: 'Vendor' }); } else log(ctx, 'Memperbaiki data', f, 'Hitungan', x.pesan, 'Dihitung ulang', 'Pemeriksa data', true);
      perbarui(f, angkaForm(f.id)); if (f.status === 'Final') sinkronTagihan(f.id); n++; }); return { jumlah: n, lewat: lewat };
  });
  aksi('data.hapusSemua', { izin: ['atur', 'U'], tulis: true, pra: function (ctx, p) {
    khususAdmin(ctx); if (p.ketik !== 'HAPUS SEMUA') gagal('Ketik HAPUS SEMUA persis seperti contoh.'); if (!sama(hashSandi(p.sandi, ctx.u.garam), ctx.u.hash)) gagal('Kata sandi salah.'); return E().cadangkan ? E().cadangkan() : '';
  } }, function (ctx, p) {
    khususAdmin(ctx); var T = ['PERJADIN', 'RINCIAN', 'FOTO', 'TAGIHAN', 'PEMBAYARAN', 'BERKAS', 'LINK', 'ANTREAN']; if (p.master) T = T.concat(['PEGAWAI', 'MAK', 'PENYEDIA']); if (p.log) T.push('LOG'); var n = DB().all('PERJADIN').length, l = DB().all('LINK').length; T.forEach(function (t) { DB().kosongkan(t); });
    log(ctx, 'MENGHAPUS SEMUA DATA', { teks: n + ' form, ' + l + ' link' + (p.master ? ', data master' : '') + (p.log ? ', audit log' : '') }, 'Cadangan', '', ctx.pra, '', true); if (p.berkas) kerja('buangFolder', 'SPT,Foto,Bukti,Arsip'); return { form: n, link: l, cadangan: ctx.pra };
  });
  /* data awal */
  CC.siapkan = function (admin) {
    if (!DB().all('PERAN').length) DB().insert('PERAN', CC.PERAN_AWAL.map(function (r) { return Object.assign({}, r); }));
    if (!DB().all('PILIHAN_SPBY').length) DB().insert('PILIHAN_SPBY', ['SPM', 'Kuitansi', 'Bukti transfer'].map(function (n, i) { return { id: id(), nama: n, urutan: i + 1, aktif: 'Ya' }; }));
    var s = null; if (!DB().all('PENGGUNA').length) { s = admin || sandiAcak(); var g = E().acak(16); DB().insert('PENGGUNA', [{ id: id(), nip: 'admin', nama: 'Admin Utama', peran: 'ADMIN', garam: g, hash: hashSandi(s, g), wajib_ganti: 'Ya', aktif: 'Ya', dibuat_pada: kini() }]); } return s;
  };
})();
if (typeof module !== 'undefined') module.exports = CC;
