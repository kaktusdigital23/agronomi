/**
 * app.js — Bootstrap Portal Agronomi (gas-scale-turbo2 + gas-pwa-github + gas-rahasia-script-properties).
 * - Registrasi Service Worker & tombol Install PWA
 * - Login 1 panggilan (_sesudah: auth.boot + halaman awal)
 * - F5 tanpa menunggu (render instan dari sessionStorage boot + SWR, lalu verifikasi latar)
 * - Prefetch per peran saat idle + prefetch niat (mouseover/touchstart/focusin)
 * - Global Search Modal & Polling adaptif
 */
window.App = (function () {
  var _installPrompt = null;

  function daftarPwa() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () { });
      });
    }
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      _installPrompt = e;
      var btn = document.getElementById('btnInstallPwa');
      if (btn) btn.classList.remove('hidden');
    });
    var btnInstall = document.getElementById('btnInstallPwa');
    if (btnInstall) {
      btnInstall.onclick = function () {
        if (!_installPrompt) return;
        _installPrompt.prompt();
        _installPrompt.userChoice.then(function () {
          _installPrompt = null;
          btnInstall.classList.add('hidden');
        });
      };
    }
  }

  function tampilkanLogin() {
    document.getElementById('appShell').classList.add('hidden');
    document.getElementById('loginView').classList.remove('hidden');
    var demoBox = document.getElementById('demoQuickBox');
    var badge = document.getElementById('modeBadge');
    if (isDemoMode()) {
      demoBox.classList.remove('hidden');
      badge.textContent = 'Mode Demo';
    } else {
      demoBox.classList.add('hidden');
      badge.textContent = 'GAS REST API';
      API.hangatkan('login');
      API.panggil('auth.config', {}, { diam: true }).then(function (cfg) {
        if (cfg && cfg.googleClientId) {
          document.getElementById('googleLoginWrap').classList.remove('hidden');
          // GIS dimuat hanya bila admin mengaktifkan Google Client ID
          if (!window.google) {
            var s = document.createElement('script');
            s.src = 'https://accounts.google.com/gsi/client';
            s.async = true;
            s.onload = function () { initGis(cfg.googleClientId); };
            document.head.appendChild(s);
          } else {
            initGis(cfg.googleClientId);
          }
        }
      }).catch(function () { });
    }
  }

  function initGis(clientId) {
    if (!window.google || !google.accounts || !google.accounts.id) return;
    google.accounts.id.initialize({
      client_id: clientId,
      callback: function (resp) {
        if (!resp || !resp.credential) return;
        var tujuan = Router.parseHash().id || 'dashboard';
        var def = window.Halaman[tujuan] || window.Halaman.dashboard;
        var muat = def && def.muat ? def.muat({}) : [];
        T('auth.google', { idToken: resp.credential }, {
          lengkap: true,
          sesudah: [['auth.boot', {}]].concat(muat)
        }).then(selesaiLogin).catch(function (e) { UI.toast(e.message, true); });
      }
    });
    google.accounts.id.renderButton(document.getElementById('g_id_signin'), { theme: 'outline', size: 'large', width: 320 });
  }

  function selesaiLogin(res) {
    Sesi.simpan(res.data.token, res.data.me);
    var boot = res.sesudah && res.sesudah[0];
    if (boot && boot.ok) {
      // Simpan hasil _sesudah halaman awal ke cache SWR agar 0 panggilan tambahan
      var tujuan = Router.parseHash().id || 'dashboard';
      var def = window.Halaman[tujuan] || window.Halaman.dashboard;
      var muat = def && def.muat ? def.muat({}) : [];
      muat.forEach(function (m, i) {
        var r = res.sesudah[i + 1];
        if (r && r.ok) Data.c[Data.kunci(m[0], m[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) };
      });
      masukShell(boot.data);
    } else {
      T('auth.boot', {}).then(masukShell).catch(function (e) { UI.toast(e.message, true); });
    }
  }

  function masukShell(boot) {
    Sesi.terapkanBoot(boot);
    document.getElementById('loginView').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    renderShell(boot);
    Router.tampilkan();
    aktifkanPrefetch(boot.menu || []);
  }

  function renderShell(boot) {
    var me = (boot && boot.me) || Sesi.me || {};
    var nama = me.nama || 'Pengguna';
    var inisial = nama.split(' ').slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase() || 'PA';
    document.getElementById('userAvatar').textContent = inisial;
    document.getElementById('userName').textContent = nama;
    document.getElementById('userSub').textContent = '@' + (me.username || 'user') + ' · ' + (me.peran || '');

    var badge = (boot && boot.badge) || {};
    var hasBell = (badge.cutiMenunggu || 0) + (badge.dokumenMenunggu || 0) + (badge.antrianNotif || 0) > 0;
    document.getElementById('bellDot').classList.toggle('hidden', !hasBell);

    var rail = document.getElementById('railMenu');
    var brandHtml = '<a href="#/dashboard" class="rail-brand" title="Portal Agronomi">' + IKON('leaf') + '</a>';
    var menuHtml = (boot.menu || []).map(function (m) {
      var bCount = m.id === 'cuti' ? badge.cutiMenunggu : m.id === 'dokumen' ? badge.dokumenMenunggu : 0;
      var dot = bCount > 0 ? '<span class="badge-dot">' + bCount + '</span>' : '';
      return '<a href="#/' + m.id + '" class="rail-link" data-page="' + m.id + '" data-tip="' + UI.esc(m.label) + '">' + IKON(m.ikon) + dot + '</a>';
    }).join('');
    rail.innerHTML = brandHtml + menuHtml;

    // Tandai aktif saat ini
    var cur = Router.parseHash().id;
    document.querySelectorAll('.rail-link[data-page]').forEach(function (el) {
      el.classList.toggle('aktif', el.getAttribute('data-page') === cur);
    });
  }

  function aktifkanPrefetch(menu) {
    // 1. Idle prefetch 3-5 menu teratas milik peran
    var daftar = (menu || []).slice(0, 5).reduce(function (acc, m) {
      var h = window.Halaman[m.id];
      return h && h.muat ? acc.concat(h.muat({})) : acc;
    }, []);
    Data.prefetch(daftar, false);

    // 2. Intent prefetch saat kursor mendekat / touchstart / focusin
    if (!window._niatBound) {
      window._niatBound = true;
      var terakhir = {};
      ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
        document.addEventListener(ev, function (e) {
          var a = e.target && e.target.closest && e.target.closest('a[href^="#/"]');
          if (!a) return;
          var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0];
          var d = window.Halaman[id];
          if (!d || !d.muat || Date.now() - (terakhir[id] || 0) < 30000) return;
          terakhir[id] = Date.now();
          Data.prefetch(d.muat({}), true);
        }, { passive: true });
      });
    }
  }

  function ikatEventGlobal() {
    window.addEventListener('hashchange', function () {
      if (Sesi.me) Router.tampilkan();
    });

    document.getElementById('formLogin').onsubmit = function (e) {
      e.preventDefault();
      var u = document.getElementById('loginUser').value.trim();
      var pin = document.getElementById('loginPin').value;
      var btn = document.getElementById('btnLoginSubmit');
      btn.disabled = true; btn.textContent = 'Memeriksa...';

      Data.hapusSemua();
      var tujuan = Router.parseHash().id || 'dashboard';
      var def = window.Halaman[tujuan] || window.Halaman.dashboard;
      var muat = def && def.muat ? def.muat({}) : [];
      T('auth.login', { username: u, pin: pin }, {
        lengkap: true,
        sesudah: [['auth.boot', {}]].concat(muat)
      }).then(selesaiLogin).catch(function (err) {
        UI.toast(err.message || 'Gagal masuk.', true);
      }).finally(function () {
        btn.disabled = false; btn.textContent = 'Masuk ke Portal';
      });
    };

    document.querySelectorAll('[data-demo-login]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-demo-login').split('|');
        document.getElementById('loginUser').value = parts[0];
        document.getElementById('loginPin').value = parts[1];
        document.getElementById('formLogin').dispatchEvent(new Event('submit'));
      };
    });

    document.getElementById('btnLogout').onclick = function () {
      Sesi.hapus();
      tampilkanLogin();
      UI.toast('Anda telah keluar dari Portal Agronomi.');
    };

    document.getElementById('btnRefreshData').onclick = function () {
      Data.hapusSemua();
      API.panggil('auth.boot', { _fresh: true }, { diam: true }).then(function (b) {
        Sesi.terapkanBoot(b);
        renderShell(b);
      }).catch(function () { });
      Router.muatUlang();
      UI.toast('Menyegarkan data terbaru dari server...');
    };

    document.getElementById('formGlobalSearch').onsubmit = function (e) {
      e.preventDefault();
      var q = document.getElementById('globalSearchInput').value.trim();
      if (!q) return;
      Q('dash.cari', { q: q }).then(function (r) {
        var html = '<div style="display:grid;gap:12px;">' +
          '<div><strong>Karyawan (' + r.karyawan.length + ')</strong><div style="font-size:12.5px;color:var(--muted);">' + (r.karyawan.map(function (x) { return UI.esc(x.Nama_Lengkap) + ' — ' + UI.esc(x.Jabatan); }).join('<br>') || 'Tidak ada') + '</div></div>' +
          '<div><strong>Absensi & Kegiatan (' + r.absensi.length + ')</strong><div style="font-size:12.5px;color:var(--muted);">' + (r.absensi.map(function (x) { return UI.esc(x.Tanggal) + ' · ' + UI.esc(x.Nama_Karyawan) + ' (' + UI.esc(x.Status_Kehadiran) + ')'; }).join('<br>') || 'Tidak ada') + '</div></div>' +
          '<div><strong>Cuti (' + r.cuti.length + ')</strong><div style="font-size:12.5px;color:var(--muted);">' + (r.cuti.map(function (x) { return UI.esc(x.Nama_Karyawan) + ' · ' + UI.esc(x.Jenis_Cuti) + ' (' + UI.esc(x.Tanggal_Mulai) + ')'; }).join('<br>') || 'Tidak ada') + '</div></div>' +
          '<div><strong>Arsip Berkas (' + r.arsip.length + ')</strong><div style="font-size:12.5px;color:var(--muted);">' + (r.arsip.map(function (x) { return UI.esc(x.Nama_File) + ' · ' + UI.esc(x.Nama_Target); }).join('<br>') || 'Tidak ada') + '</div></div>' +
          '</div>';
        UI.modal('Hasil Pencarian: "' + q + '"', html);
      });
    };

    document.getElementById('btnNotifBell').onclick = function () {
      var b = (Sesi.boot && Sesi.boot.badge) || {};
      UI.modal('Ringkasan Notifikasi & Antrean',
        '<div style="display:grid;gap:10px;">' +
        '<div class="panel-card" style="padding:12px;"><strong>Pengajuan Cuti Menunggu Persetujuan:</strong> ' + (b.cutiMenunggu || 0) + ' pengajuan <button class="link-coral" onclick="UI.tutupModal();Router.buka(\'cuti\')">Buka Cuti →</button></div>' +
        '<div class="panel-card" style="padding:12px;"><strong>Dokumen Menunggu Tanda Tangan QR:</strong> ' + (b.dokumenMenunggu || 0) + ' dokumen <button class="link-coral" onclick="UI.tutupModal();Router.buka(\'dokumen\')">Buka Doc Engine →</button></div>' +
        '<div class="panel-card" style="padding:12px;"><strong>Antrean Notifikasi WA/Email:</strong> ' + (b.antrianNotif || 0) + ' pesan</div>' +
        '</div>'
      );
    };

    document.getElementById('btnUserProfile').onclick = function () {
      Router.buka('pengaturan');
    };

    // Polling adaptif ringan (60 detik saat aktif, hanya saat tab terlihat)
    setInterval(function () {
      if (document.hidden || !Sesi.me || isDemoMode()) return;
      API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
        if (hashData(b) !== hashData(Sesi.boot)) {
          Sesi.terapkanBoot(b);
          renderShell(b);
        }
      }).catch(function () { });
    }, 60000);
  }

  function init() {
    daftarPwa();
    ikatEventGlobal();

    // F5 tanpa menunggu: langsung tampilkan dari boot tersimpan & cache SWR
    if (Sesi.muatLokal()) {
      var bootLama = Sesi.bootTersimpan();
      if (bootLama) {
        Data.pulihkanSesi();
        masukShell(bootLama);
        API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
          if (hashData(b) !== hashData(bootLama)) {
            Sesi.terapkanBoot(b);
            renderShell(b);
          }
        }).catch(function () { });
        return;
      }
      API.panggil('auth.boot', {}).then(masukShell).catch(tampilkanLogin);
      return;
    }
    tampilkanLogin();
  }

  document.addEventListener('DOMContentLoaded', init);
  return { tampilkanLogin: tampilkanLogin, renderShell: renderShell };
})();
