/**
 * api.js — Mesin Kecepatan Frontend Portal Agronomi (gas-scale-turbo2):
 * - API: POST text/plain;charset=utf-8 (tanpa preflight CORS), retry baca & SERVER_BUSY, sliding token
 * - Data: Cache SWR 30 detik, dedupe inflight, epoch tulis, batcher per tik (maks 10), prefetch idle & niat
 * - Sesi: Login 1 panggilan (_sesudah), F5 0-menunggu dari sessionStorage, polling adaptif
 * - Router: Skeleton tertunda 90ms, penjaga seq, segarkanDiam tanpa kedip, delegasi event
 */

window.UI = (function () {
  var _onClose = null;
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function toast(msg, err) {
    var wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    var el = document.createElement('div');
    el.className = 'toast-msg' + (err ? ' err' : '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  }
  function modal(judul, htmlBody, onMount) {
    var root = document.getElementById('modalRoot');
    root.innerHTML = '<div class="modal-backdrop" id="modalBackdrop"><div class="modal-box" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><h3>' + esc(judul) + '</h3><button type="button" class="pill" id="btnCloseModal">Tutup ✕</button></div>' +
      '<div id="modalBody">' + htmlBody + '</div></div></div>';
    document.getElementById('btnCloseModal').onclick = tutupModal;
    document.getElementById('modalBackdrop').onclick = function (e) { if (e.target.id === 'modalBackdrop') tutupModal(); };
    if (onMount) onMount(document.getElementById('modalBody'));
  }
  function tutupModal() {
    var root = document.getElementById('modalRoot');
    if (root) root.innerHTML = '';
    if (_onClose) { _onClose(); _onClose = null; }
  }
  return { esc: esc, toast: toast, modal: modal, tutupModal: tutupModal };
})();

function hashData(d) {
  var s = JSON.stringify(d || ''), h = 5381;
  for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return h;
}
function debounce(fn, ms) {
  var t;
  return function () {
    var a = arguments, s = this;
    clearTimeout(t);
    t = setTimeout(function () { fn.apply(s, a); }, ms);
  };
}

var Muat = {
  n: 0,
  mulai: function () {
    this.n++;
    var b = document.getElementById('topProgress');
    if (b) { b.classList.remove('selesai'); b.classList.add('aktif'); }
  },
  selesai: function () {
    this.n = Math.max(0, this.n - 1);
    if (this.n === 0) {
      var b = document.getElementById('topProgress');
      if (b) {
        b.classList.remove('aktif');
        b.classList.add('selesai');
        setTimeout(function () { b.classList.remove('selesai'); }, 260);
      }
    }
  }
};

// Daftar aksi BACA (aman diulang & digabung ke batch)
var BACA = {};
[
  'auth.config', 'auth.boot', 'dash.ringkasan', 'dash.cari',
  'karyawan.list', 'absensi.list', 'cuti.list', 'arsip.list',
  'laporan.rekap', 'de.list', 'de.verifikasi', 'crm.list',
  'struk.list', 'struk.verifikasi', 'pengaturan.get', 'pengguna.list', 'notif.kuras'
].forEach(function (a) { BACA[a] = 1; });

function ApiError(code, message, fields) {
  this.code = code || 'SERVER';
  this.message = message || 'Terjadi kesalahan.';
  this.fields = fields || null;
}
ApiError.prototype = Object.create(Error.prototype);
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

function isDemoMode() {
  var cfg = window.CONFIG || {};
  return !!cfg.USE_MOCK || !cfg.GAS_API_URL || cfg.GAS_API_URL.indexOf('TEMPEL_URL') === 0 || cfg.GAS_API_URL.indexOf('https://') !== 0;
}

var API = {
  token: '',
  lastMs: 0,
  versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this;
    var req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();

    var runner = isDemoMode() && window.DemoServer
      ? window.DemoServer.handle(req)
      : this._kirim(req, o, 0);

    return runner.then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) {
        self.lastMs = res.ms;
        var pp = document.getElementById('perfPill');
        if (pp) pp.textContent = (isDemoMode() ? 'Demo · ' : 'API · ') + res.ms + ' ms' + (res.cached ? ' (cache)' : '');
      }
      if (res.v) self.versiServer = res.v;
      if (res.nq > 0 && !isDemoMode()) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this;
    var ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch((window.CONFIG || {}).GAS_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // simple request tanpa preflight CORS
      body: JSON.stringify(req),
      redirect: 'follow',
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(batas);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (t) {
      try { return JSON.parse(t); } catch (e) { throw new Error('Respons server bukan JSON. Pastikan URL /exec dan akses "Anyone".'); }
    }).then(function (res) {
      if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) {
        return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
      }
      return res;
    }, function (err) {
      clearTimeout(batas);
      if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
      throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu).' : 'Tidak dapat terhubung ke server.');
    });
  },
  hangatkan: function (lingkup) {
    if (isDemoMode()) return;
    try {
      var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0;
      if (Date.now() - t < 240000) return;
      sessionStorage.setItem(k, String(Date.now()));
      fetch((window.CONFIG || {}).GAS_API_URL + '?w=' + encodeURIComponent(lingkup), { mode: 'no-cors' }).catch(function () { });
    } catch (e) { }
  }
};

var kurasNotif = debounce(function () {
  API.panggil('notif.kuras', {}, { diam: true }).catch(function () { });
}, 600);

// =========================================================================
// LAPISAN DATA: SWR 30s + DEDUPE + EPOCH + BATCHER + PREFETCH + SESSION
// =========================================================================
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {};
    var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) {
      if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
      return Promise.resolve(e.d);
    }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h };
      self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) {
      delete self.inflight[k];
      if (latar) return null;
      throw er;
    });
    this.inflight[k] = pr;
    return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) {
        self.antre = [];
        setTimeout(function () { self._kirimAntre(); }, 0);
      }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) {
        var j = paket[0];
        API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal);
        continue;
      }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, {
          diam: paket.every(function (j) { return j.diam; })
        }).then(function (hasil) {
          paket.forEach(function (j, i) {
            var r = hasil[i] || {};
            if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
            if (r.ok) j.ok(r.data);
            else {
              if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message);
              j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message));
            }
          });
        }, function (er) {
          paket.forEach(function (j) { j.gagal(er); });
        });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++;
    var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) {
      var q = minta && minta[i];
      if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) };
    });
    this.simpanSesi();
  },
  hapusSemua: function () {
    this.c = {}; this.inflight = {}; this.epoch++;
    try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { }
  },
  prefetch: function (daftar, segera) {
    var self = this;
    var f = function () {
      (daftar || []).forEach(function (x) {
        var k = self.kunci(x[0], x[1] || {});
        if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true);
      });
    };
    if (segera) f();
    else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 });
    else setTimeout(f, 800);
  },
  simpanSesi: debounce(function () {
    try {
      var o = {};
      Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) {
        o[k] = Data.c[k];
      });
      sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o));
    } catch (e) { }
  }, 1000),
  pulihkanSesi: function () {
    try {
      var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}');
      Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; });
    } catch (e) { }
  }
};

window.Q = function (a, p, o) { return Data.ambil(a, p, o); };
window.T = function (a, p, o) { return API.panggil(a, p, o); };

// =========================================================================
// SESI PENGGUNA (SessionStorage per Tab, F5 0-Wait)
// =========================================================================
var Sesi = {
  uid: 'anon',
  me: null,
  boot: null,
  simpan: function (token, me) {
    this.me = me;
    this.uid = (me && me.id) || 'anon';
    API.token = token;
    try {
      sessionStorage.setItem('pa_sesi', JSON.stringify({ token: token, me: me }));
    } catch (e) { }
  },
  simpanToken: function (token) {
    API.token = token;
    try {
      var raw = JSON.parse(sessionStorage.getItem('pa_sesi') || '{}');
      raw.token = token;
      sessionStorage.setItem('pa_sesi', JSON.stringify(raw));
    } catch (e) { }
  },
  muatLokal: function () {
    try {
      var raw = JSON.parse(sessionStorage.getItem('pa_sesi') || 'null');
      if (raw && raw.token && raw.me) {
        API.token = raw.token;
        this.me = raw.me;
        this.uid = raw.me.id || 'anon';
        return true;
      }
    } catch (e) { }
    return false;
  },
  terapkanBoot: function (b) {
    this.boot = b;
    if (b && b.me) this.me = b.me;
    try { sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) { }
    if (b && b.struk && window.StrukPrinter) {
      window.StrukPrinter.pasang({ templates: b.struk.templates || [], server: b.struk.printer || {}, appUrl: window.location.origin });
    }
  },
  bootTersimpan: function () {
    try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null'); } catch (e) { return null; }
  },
  hapus: function () {
    try {
      sessionStorage.removeItem('pa_sesi');
      sessionStorage.removeItem('boot_' + this.uid);
    } catch (e) { }
    Data.hapusSemua();
    API.token = '';
    this.me = null;
    this.boot = null;
    this.uid = 'anon';
  },
  berakhir: function (msg) {
    this.hapus();
    UI.toast(msg || 'Sesi berakhir. Silakan login kembali.', true);
    if (window.App && window.App.tampilkanLogin) window.App.tampilkanLogin();
  }
};

// =========================================================================
// ROUTER INSTAN (Skeleton >90ms, penjaga seq, segarkanDiam)
// =========================================================================
window.Halaman = {};
window.HST = {};
var Router = {
  seq: 0,
  halamanAktif: 'dashboard',
  daftar: function (id, def) { window.Halaman[id] = def; },
  buka: function (id, q) {
    location.hash = '#/' + id + (q ? '?' + new URLSearchParams(q).toString() : '');
  },
  parseHash: function () {
    var h = (location.hash || '#/dashboard').replace(/^#\/?/, '');
    var parts = h.split('?');
    var id = parts[0] || 'dashboard';
    var q = {};
    if (parts[1]) new URLSearchParams(parts[1]).forEach(function (v, k) { q[k] = v; });
    return { id: id, q: q };
  },
  tampilkan: function (opsi) {
    opsi = opsi || {};
    var root = document.getElementById('pageRoot');
    if (!root) return;
    var parsed = this.parseHash();
    var id = window.Halaman[parsed.id] ? parsed.id : 'dashboard';
    this.halamanAktif = id;
    var def = window.Halaman[id];
    var mySeq = ++this.seq;

    // Tandai menu aktif di rail
    document.querySelectorAll('.rail-link[data-page]').forEach(function (el) {
      el.classList.toggle('aktif', el.getAttribute('data-page') === id);
    });

    var skelTimer = null;
    if (!opsi.diam) {
      skelTimer = setTimeout(function () {
        if (mySeq === Router.seq) {
          root.innerHTML = '<div class="skel-box"></div><div class="skel-box" style="margin-top:14px;height:240px;"></div>';
        }
      }, 90);
    }

    var elTemp = document.createElement('div');
    var ctx = {
      id: id,
      q: parsed.q,
      el: elTemp,
      basi: function () { return mySeq !== Router.seq; },
      nantiFns: [],
      nanti: function (fn) { this.nantiFns.push(fn); }
    };

    Promise.resolve(def.render(ctx)).then(function () {
      clearTimeout(skelTimer);
      if (ctx.basi()) return;
      var scrollY = window.scrollY;
      root.classList.remove('memuat-ulang');
      root.innerHTML = '';
      root.appendChild(elTemp);
      ctx.nantiFns.forEach(function (fn) { try { fn(elTemp); } catch (e) { console.error(e); } });
      if (opsi.diam) window.scrollTo(0, scrollY);
    }).catch(function (err) {
      clearTimeout(skelTimer);
      if (ctx.basi()) return;
      root.classList.remove('memuat-ulang');
      root.innerHTML = '<div class="panel-card"><h3>Gagal Memuat Halaman</h3><p style="color:var(--muted);">' +
        UI.esc((err && err.message) || 'Terjadi kesalahan.') + '</p><div><button class="btn-coral" onclick="Router.tampilkan()">Coba Lagi</button></div></div>';
    });
  },
  muatUlang: function () {
    var root = document.getElementById('pageRoot');
    if (root) root.classList.add('memuat-ulang');
    this.tampilkan({ diam: true });
  },
  segarkanDiam: debounce(function () {
    Router.tampilkan({ diam: true });
  }, 120)
};
