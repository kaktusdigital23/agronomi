/**
 * pages.js — Seluruh 10 Halaman SPA Portal Agronomi (Bento Dashboard Neo-Clean + RBAC + Turbo2).
 * Setiap halaman mendeklarasikan muat(q) untuk batching otomatis dan prefetch niat/idle.
 */
(function () {
  var esc = UI.esc;

  function inisialNama(nama) {
    return String(nama || 'AG').split(' ').slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase() || 'AG';
  }

  function avatarStackHtml(list, plusClass, totalEkstra) {
    var items = (list || []).slice(0, 3).map(function (n) {
      return '<div class="av" title="' + esc(n) + '">' + esc(inisialNama(n)) + '</div>';
    }).join('');
    if (!items) items = '<div class="av">AG</div>';
    var sisa = Math.max(0, (totalEkstra || 0) - Math.min(3, (list || []).length));
    if (sisa > 0) items += '<div class="av ' + plusClass + '">+' + sisa + '</div>';
    return '<div class="avatar-stack">' + items + '</div>';
  }

  function badgeStatusAbsen(st) {
    if (st === 'Hadir') return '<span class="status-badge st-hadir">Hadir</span>';
    if (st === 'Hadir (DT)') return '<span class="status-badge st-dt">Hadir (DT)</span>';
    if (st === 'PC') return '<span class="status-badge st-pc">Pulang Cepat (PC)</span>';
    if (st === 'Cuti') return '<span class="status-badge st-cuti">Cuti</span>';
    if (st === 'Sakit') return '<span class="status-badge st-sakit">Sakit</span>';
    return '<span class="status-badge st-info">' + esc(st) + '</span>';
  }

  function isAdmin() { return Sesi.me && Sesi.me.peran === 'Admin'; }
  function isAdminOrSpv() { return Sesi.me && (Sesi.me.peran === 'Admin' || Sesi.me.peran === 'Supervisor'); }

  // =========================================================================
  // 1. DASHBOARD BENTO NEO-CLEAN (Persis Tata Letak Referensi PRD §7)
  // =========================================================================
  Router.daftar('dashboard', {
    muat: function (q) { return [['dash.ringkasan', { filter: (q && q.filter) || HST.dashFilter || 'Semua' }]]; },
    render: function (ctx) {
      var filter = ctx.q.filter || HST.dashFilter || 'Semua';
      HST.dashFilter = filter;
      return Q('dash.ringkasan', { filter: filter }).then(function (d) {
        if (ctx.basi() || !d) return;
        var k = d.kpi || {};
        var sp = d.spotlight || {};
        var pills = [
          ['Semua', 'Semua'],
          ['Hadir', 'Hadir'],
          ['DT_PC', 'DT & PC'],
          ['CUTI_SAKIT', 'Cuti & Sakit']
        ];

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<h1 class="page-title">Ringkasan Operasional</h1>' +
            '<div class="pills">' +
              pills.map(function (p) {
                return '<button type="button" class="pill ' + (filter === p[0] ? 'aktif' : '') + '" data-dash-filter="' + p[0] + '">' + p[1] + '</button>';
              }).join('') +
              '<a href="#/laporan" class="pill">Laporan</a>' +
            '</div>' +
          '</div>' +

          '<section class="bento-3">' +
            // Kartu 1: Kuning Pastel
            '<div class="bento-card bento-yellow">' +
              '<div class="bento-top">' +
                '<span class="tag-pill tag-dark">Absensi Harian</span>' +
                '<span>' + IKON('bookmark', '', true) + '</span>' +
              '</div>' +
              '<div class="bento-mid">' +
                '<h3>Kehadiran Hari Ini</h3>' +
                '<div class="bento-stat">' + k.hadirHariIni + ' / ' + k.totalKaryawan + ' Hadir</div>' +
                '<div class="bento-sub">' + k.persenHadir + '% tingkat kehadiran (' + esc(d.today) + ')</div>' +
                '<div class="progress-track"><div class="progress-fill" style="width:' + k.persenHadir + '%"></div></div>' +
              '</div>' +
              '<div class="bento-foot">' +
                avatarStackHtml(k.avatarHadir, 'av-plus', k.totalKaryawan) +
                '<button type="button" class="btn-coral" onclick="Router.buka(\'absensi\')">' + (isAdmin() ? 'Input Absensi' : 'Lihat Absensi') + '</button>' +
              '</div>' +
            '</div>' +

            // Kartu 2: Lavender Pastel
            '<div class="bento-card bento-lavender">' +
              '<div class="bento-top">' +
                '<span class="tag-pill tag-yellow">Cuti Tahunan & Khusus</span>' +
                '<span>' + IKON('bookmark', '', true) + '</span>' +
              '</div>' +
              '<div class="bento-mid">' +
                '<h3>Manajemen Cuti & Kuota</h3>' +
                '<div class="bento-stat">' + k.cutiAktif + ' Cuti Aktif</div>' +
                '<div class="bento-sub">Rata-rata sisa kuota: ' + k.rataSisaCuti + ' hari · ' + k.cutiMenunggu + ' menunggu</div>' +
                '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, Math.round((k.rataSisaCuti / 12) * 100)) + '%"></div></div>' +
              '</div>' +
              '<div class="bento-foot">' +
                avatarStackHtml(k.avatarCuti, 'av-plus-yellow', k.cutiAktif) +
                '<button type="button" class="btn-coral" onclick="Router.buka(\'cuti\')">Kelola Cuti</button>' +
              '</div>' +
            '</div>' +

            // Kartu 3: Biru Langit Pastel
            '<div class="bento-card bento-sky">' +
              '<div class="bento-top">' +
                '<span class="tag-pill tag-lavender">Dokumen & Arsip</span>' +
                '<span>' + IKON('bookmark', '', false) + '</span>' +
              '</div>' +
              '<div class="bento-mid">' +
                '<h3>Arsip Berkas Digital</h3>' +
                '<div class="bento-stat">' + k.totalArsip + ' Berkas</div>' +
                '<div class="bento-sub">PDF: ' + (k.ekstensiRingkas ? k.ekstensiRingkas.pdf : 0) + ' · Word: ' + (k.ekstensiRingkas ? k.ekstensiRingkas.doc : 0) + ' · Excel: ' + (k.ekstensiRingkas ? k.ekstensiRingkas.xls : 0) + '</div>' +
                '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, k.totalArsip * 12) + '%"></div></div>' +
              '</div>' +
              '<div class="bento-foot">' +
                '<div class="avatar-stack"><div class="av">PDF</div><div class="av">DOC</div><div class="av av-plus-white">XLS</div></div>' +
                '<button type="button" class="btn-coral" onclick="Router.buka(\'arsip\')">Buka Arsip</button>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="bento-bottom">' +
            // Panel Kiri 65%: Tabel Absensi & Kegiatan Terbaru
            '<div class="panel-card">' +
              '<div class="panel-head">' +
                '<h2>Absensi & Kegiatan Terbaru</h2>' +
                '<button type="button" class="link-coral" onclick="Router.buka(\'absensi\')">Lihat semua data →</button>' +
              '</div>' +
              '<div class="tbl-wrap">' +
                '<table class="tbl-clean">' +
                  '<thead><tr><th>Karyawan</th><th>Kegiatan Harian</th><th>Tanggal / Jam</th><th class="td-right">Status</th></tr></thead>' +
                  '<tbody>' +
                    ((d.aktivitasTerbaru || []).length ? d.aktivitasTerbaru.map(function (r) {
                      return '<tr>' +
                        '<td><div style="display:flex;align-items:center;gap:9px;">' +
                          '<div class="avatar-circle" style="width:32px;height:32px;font-size:11px;">' + esc(inisialNama(r.Nama_Karyawan)) + '</div>' +
                          '<div><strong>' + esc(r.Nama_Karyawan) + '</strong><div style="font-size:11.5px;color:var(--muted);">' + esc(r.Jabatan || '') + '</div></div>' +
                        '</div></td>' +
                        '<td style="max-width:260px;">' + esc(r.Catatan_Kegiatan || '-') + '</td>' +
                        '<td style="white-space:nowrap;">' + esc(String(r.Tanggal).slice(0, 10)) + (r.Jam_Catatan && r.Jam_Catatan !== '-' ? '<div style="font-size:11px;color:var(--muted);">Jam: ' + esc(r.Jam_Catatan) + '</div>' : '') + '</td>' +
                        '<td class="td-right">' + badgeStatusAbsen(r.Status_Kehadiran) + '</td>' +
                      '</tr>';
                    }).join('') : '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:24px;">Belum ada data absensi untuk filter ini.</td></tr>') +
                  '</tbody>' +
                '</table>' +
              '</div>' +
            '</div>' +

            // Panel Kanan 35%: Spotlight Gelap
            '<div class="spotlight-card">' +
              '<div>' +
                '<div class="spotlight-label">Perlu Perhatian & Evaluasi</div>' +
                '<div style="margin-top:8px;"><span class="tag-pill tag-yellow">Cuti & Kedisiplinan</span></div>' +
                '<div class="spotlight-headline">' + k.cutiAktif + ' Karyawan Cuti Aktif & ' + (sp.dtPcCount || 0) + ' Catatan DT/PC Bulan Ini</div>' +
                '<div class="spotlight-list" style="margin-top:14px;">' +
                  '<div class="spotlight-item"><span>Masuk kembali besok</span><strong>' + (sp.masukBesokList ? sp.masukBesokList.length : 0) + ' orang</strong></div>' +
                  '<div class="spotlight-item"><span>Datang Terlambat (DT)</span><strong>' + (sp.dtCount || 0) + ' catatan</strong></div>' +
                  '<div class="spotlight-item"><span>Pulang Cepat (PC)</span><strong>' + (sp.pcCount || 0) + ' catatan</strong></div>' +
                '</div>' +
              '</div>' +
              '<div>' +
                '<div style="margin-bottom:12px;">' + avatarStackHtml((sp.cutiAktifList || []).map(function (c) { return c.Nama_Karyawan; }), 'av-plus-yellow', (sp.cutiAktifList || []).length) + '</div>' +
                '<button type="button" class="btn-coral btn-full" onclick="Router.buka(\'laporan\')">Tinjau Detail Laporan</button>' +
              '</div>' +
            '</div>' +
          '</section>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-dash-filter]').forEach(function (b) {
            b.onclick = function () {
              HST.dashFilter = b.getAttribute('data-dash-filter');
              Router.tampilkan();
            };
          });
        });
      });
    }
  });

  // =========================================================================
  // 2. MASTER DATA KARYAWAN
  // =========================================================================
  Router.daftar('karyawan', {
    muat: function () { return [['karyawan.list', {}]]; },
    render: function (ctx) {
      return Q('karyawan.list', {}).then(function (list) {
        if (ctx.basi() || !list) return;
        var stFilter = HST.karStatus || 'Semua';
        var qTxt = (HST.karSearch || '').toLowerCase();
        var filtered = list.filter(function (k) {
          if (stFilter !== 'Semua' && k.Status_Karyawan !== stFilter && k.Status_Aktif !== stFilter) return false;
          if (qTxt && (k.Nama_Lengkap + ' ' + k.NIK + ' ' + k.Jabatan + ' ' + k.ID_Karyawan).toLowerCase().indexOf(qTxt) === -1) return false;
          return true;
        });

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<h1 class="page-title">Master Data Karyawan</h1>' +
            '<div class="pills">' +
              ['Semua', 'Tetap', 'Kontrak', 'Harian', 'Aktif', 'Nonaktif'].map(function (s) {
                return '<button type="button" class="pill ' + (stFilter === s ? 'aktif' : '') + '" data-kar-st="' + s + '">' + s + '</button>';
              }).join('') +
              (isAdmin() ? '<button type="button" class="btn-outline" id="btnResetKuota">Reset Kuota Tahunan</button><button type="button" class="btn-coral" id="btnTambahKar">+ Tambah Karyawan</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="panel-card">' +
            '<div class="panel-head">' +
              '<input id="karSearchInp" type="search" value="' + esc(HST.karSearch || '') + '" placeholder="Cari nama, NIK, atau jabatan..." style="border:1px solid var(--border-light);border-radius:10px;padding:7px 12px;width:min(320px,100%);">' +
              '<span style="color:var(--muted);font-size:12.5px;">Menampilkan ' + filtered.length + ' dari ' + list.length + ' karyawan</span>' +
            '</div>' +
            '<div class="tbl-wrap"><table class="tbl-clean">' +
              '<thead><tr><th>ID / NIK</th><th>Nama & Jabatan</th><th>TMK & Masa Kerja</th><th>Status</th><th>Kuota Cuti</th>' + (isAdmin() ? '<th class="td-right">Aksi</th>' : '') + '</tr></thead>' +
              '<tbody>' + filtered.map(function (k) {
                return '<tr>' +
                  '<td><strong>' + esc(k.ID_Karyawan) + '</strong><div style="font-size:11.5px;color:var(--muted);">' + esc(k.NIK) + '</div></td>' +
                  '<td><strong>' + esc(k.Nama_Lengkap) + '</strong><div style="font-size:11.5px;color:var(--muted);">' + esc(k.Jabatan) + ' · ' + esc(k.No_HP || '-') + '</div></td>' +
                  '<td>' + esc(String(k.TMK).slice(0, 10)) + '<div style="font-size:11.5px;color:var(--muted);">Masa kerja: ' + esc(k.Masa_Kerja) + '</div></td>' +
                  '<td><span class="status-badge ' + (k.Status_Aktif === 'Aktif' ? 'st-hadir' : 'st-bad') + '">' + esc(k.Status_Karyawan) + ' · ' + esc(k.Status_Aktif) + '</span></td>' +
                  '<td><strong>' + esc(k.Sisa_Cuti) + '</strong> / ' + esc(k.Jatah_Cuti_Tahunan) + ' hari</td>' +
                  (isAdmin() ? '<td class="td-right"><button type="button" class="btn-outline" data-edit-kar="' + esc(k.id) + '">Ubah</button></td>' : '') +
                '</tr>';
              }).join('') + '</tbody>' +
            '</table></div>' +
          '</div>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-kar-st]').forEach(function (b) {
            b.onclick = function () { HST.karStatus = b.getAttribute('data-kar-st'); Router.tampilkan(); };
          });
          var inp = document.getElementById('karSearchInp');
          if (inp) inp.oninput = debounce(function () { HST.karSearch = inp.value; Router.tampilkan({ diam: true }); }, 200);

          function bukaFormKar(item) {
            item = item || {};
            UI.modal(item.id ? 'Ubah Data Karyawan' : 'Tambah Karyawan Baru',
              '<form id="formKar" class="form-grid">' +
                '<div class="field"><label>NIK</label><input name="NIK" value="' + esc(item.NIK || '') + '" required></div>' +
                '<div class="field"><label>Nama Lengkap</label><input name="Nama_Lengkap" value="' + esc(item.Nama_Lengkap || '') + '" required></div>' +
                '<div class="field"><label>Tanggal Mulai Kerja (TMK)</label><input type="date" name="TMK" value="' + esc(String(item.TMK || '').slice(0, 10)) + '" required></div>' +
                '<div class="field"><label>Jabatan</label><input name="Jabatan" value="' + esc(item.Jabatan || '') + '" required></div>' +
                '<div class="field"><label>Status Karyawan</label><select name="Status_Karyawan">' +
                  ['Tetap', 'Kontrak', 'Harian', 'Magang'].map(function (s) { return '<option ' + (item.Status_Karyawan === s ? 'selected' : '') + '>' + s + '</option>'; }).join('') +
                '</select></div>' +
                '<div class="field"><label>Status Aktif</label><select name="Status_Aktif">' +
                  ['Aktif', 'Nonaktif'].map(function (s) { return '<option ' + ((item.Status_Aktif || 'Aktif') === s ? 'selected' : '') + '>' + s + '</option>'; }).join('') +
                '</select></div>' +
                '<div class="field"><label>Jatah Cuti Tahunan</label><input type="number" name="Jatah_Cuti_Tahunan" value="' + esc(item.Jatah_Cuti_Tahunan != null ? item.Jatah_Cuti_Tahunan : 12) + '"></div>' +
                '<div class="field"><label>Sisa Cuti Saat Ini</label><input type="number" name="Sisa_Cuti" value="' + esc(item.Sisa_Cuti != null ? item.Sisa_Cuti : 12) + '"></div>' +
                '<div class="field"><label>Email</label><input type="email" name="Email" value="' + esc(item.Email || '') + '"></div>' +
                '<div class="field"><label>No. HP / WhatsApp</label><input name="No_HP" value="' + esc(item.No_HP || '') + '" placeholder="0812..."></div>' +
                '<div class="field full"><button type="submit" class="btn-coral btn-full">Simpan Data Karyawan</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formKar').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = new FormData(e.target), p = {};
                  fd.forEach(function (v, k) { p[k] = v; });
                  if (item.id) p.id = item.id;
                  T('karyawan.simpan', p, { sesudah: [['karyawan.list', {}]] }).then(function (r) {
                    UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                  }).catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          }

          var btnAdd = document.getElementById('btnTambahKar');
          if (btnAdd) btnAdd.onclick = function () { bukaFormKar(null); };
          el.querySelectorAll('[data-edit-kar]').forEach(function (b) {
            b.onclick = function () {
              var id = b.getAttribute('data-edit-kar');
              bukaFormKar(list.filter(function (x) { return x.id === id; })[0]);
            };
          });
          var btnReset = document.getElementById('btnResetKuota');
          if (btnReset) btnReset.onclick = function () {
            if (!confirm('Reset Sisa Cuti seluruh karyawan aktif menjadi sesuai Jatah Cuti Tahunan?')) return;
            T('karyawan.resetKuota', {}, { sesudah: [['karyawan.list', {}]] }).then(function (r) {
              UI.toast(r.message); Router.muatUlang();
            }).catch(function (err) { UI.toast(err.message, true); });
          };
        });
      });
    }
  });

  // =========================================================================
  // 3. MODUL ABSENSI & KEGIATAN HARIAN (Satuan & Massal)
  // =========================================================================
  Router.daftar('absensi', {
    muat: function () { return [['absensi.list', {}], ['karyawan.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('absensi.list', {}), Q('karyawan.list', {})]).then(function (res) {
        if (ctx.basi()) return;
        var abs = res[0] || [], kar = (res[1] || []).filter(function (k) { return k.Status_Aktif === 'Aktif'; });
        var stFilter = HST.absStatus || 'Semua';
        var rows = stFilter === 'Semua' ? abs : abs.filter(function (a) { return a.Status_Kehadiran === stFilter; });

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<h1 class="page-title">Absensi & Kegiatan Harian</h1>' +
            '<div class="pills">' +
              ['Semua', 'Hadir', 'Hadir (DT)', 'PC', 'Cuti', 'Sakit'].map(function (s) {
                return '<button type="button" class="pill ' + (stFilter === s ? 'aktif' : '') + '" data-abs-st="' + s + '">' + s + '</button>';
              }).join('') +
              (isAdmin() ? '<button type="button" class="btn-dark" id="btnAbsenMassal">Input Massal Harian</button><button type="button" class="btn-coral" id="btnAbsenSatuan">+ Catat Absensi</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="panel-card">' +
            '<div class="tbl-wrap"><table class="tbl-clean">' +
              '<thead><tr><th>Tanggal</th><th>Karyawan</th><th>Jam Catatan</th><th>Catatan Kegiatan Harian</th><th>Status</th>' + (isAdmin() ? '<th class="td-right">Aksi</th>' : '') + '</tr></thead>' +
              '<tbody>' + (rows.length ? rows.map(function (r) {
                return '<tr>' +
                  '<td style="white-space:nowrap;"><strong>' + esc(String(r.Tanggal).slice(0, 10)) + '</strong></td>' +
                  '<td><strong>' + esc(r.Nama_Karyawan) + '</strong><div style="font-size:11px;color:var(--muted);">' + esc(r.ID_Karyawan) + '</div></td>' +
                  '<td>' + esc(r.Jam_Catatan || '-') + '</td>' +
                  '<td>' + esc(r.Catatan_Kegiatan || '-') + '</td>' +
                  '<td>' + badgeStatusAbsen(r.Status_Kehadiran) + '</td>' +
                  (isAdmin() ? '<td class="td-right"><button type="button" class="btn-outline" data-hapus-abs="' + esc(r.id) + '">Hapus</button></td>' : '') +
                '</tr>';
              }).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px;">Belum ada catatan absensi.</td></tr>') + '</tbody>' +
            '</table></div>' +
          '</div>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-abs-st]').forEach(function (b) {
            b.onclick = function () { HST.absStatus = b.getAttribute('data-abs-st'); Router.tampilkan(); };
          });
          el.querySelectorAll('[data-hapus-abs]').forEach(function (b) {
            b.onclick = function () {
              if (!confirm('Hapus catatan absensi ini?')) return;
              T('absensi.hapus', { id: b.getAttribute('data-hapus-abs') }, { sesudah: [['absensi.list', {}]] }).then(function (r) {
                UI.toast(r.message); Router.muatUlang();
              }).catch(function (err) { UI.toast(err.message, true); });
            };
          });

          var btn1 = document.getElementById('btnAbsenSatuan');
          if (btn1) btn1.onclick = function () {
            var today = new Date().toISOString().slice(0, 10);
            UI.modal('Input Absensi & Kegiatan Satuan',
              '<form id="formAbs1" class="form-grid">' +
                '<div class="field"><label>Tanggal</label><input type="date" name="Tanggal" value="' + today + '" required></div>' +
                '<div class="field"><label>Karyawan</label><select name="ID_Karyawan">' +
                  kar.map(function (k) { return '<option value="' + esc(k.ID_Karyawan) + '">' + esc(k.Nama_Lengkap) + ' (' + esc(k.Jabatan) + ')</option>'; }).join('') +
                '</select></div>' +
                '<div class="field"><label>Status Kehadiran</label><select name="Status_Kehadiran">' +
                  ['Hadir', 'Hadir (DT)', 'PC', 'Cuti', 'Sakit'].map(function (s) { return '<option>' + s + '</option>'; }).join('') +
                '</select></div>' +
                '<div class="field"><label>Jam Datang / Pulang (wajib bila DT/PC)</label><input name="Jam_Catatan" placeholder="Contoh: 08:30 / 14:15"></div>' +
                '<div class="field full"><label>Catatan Kegiatan Harian</label><textarea name="Catatan_Kegiatan" rows="3" placeholder="Uraikan kegiatan lapangan atau administrasi hari ini..." required></textarea></div>' +
                '<div class="field full"><label style="display:flex;align-items:center;gap:8px;font-weight:500;"><input type="checkbox" name="timpa" value="1" style="width:auto;"> Perbarui otomatis jika absensi tanggal tersebut sudah ada</label></div>' +
                '<div class="field full"><button type="submit" class="btn-coral btn-full">Simpan Absensi</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formAbs1').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = new FormData(e.target), p = {};
                  fd.forEach(function (v, k) { p[k] = v; });
                  p.timpa = !!p.timpa;
                  T('absensi.simpan', p, { sesudah: [['absensi.list', {}], ['dash.ringkasan', { filter: 'Semua' }]] }).then(function (r) {
                    UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                  }).catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          };

          var btnM = document.getElementById('btnAbsenMassal');
          if (btnM) btnM.onclick = function () {
            var today = new Date().toISOString().slice(0, 10);
            UI.modal('Input Absensi Massal Harian',
              '<form id="formAbsMassal">' +
                '<div class="field" style="margin-bottom:12px;"><label>Tanggal Absensi</label><input type="date" id="tglMassal" value="' + today + '" required></div>' +
                '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Karyawan</th><th>Status</th><th>Jam</th><th>Kegiatan Harian</th></tr></thead><tbody>' +
                kar.map(function (k) {
                  return '<tr data-kar-row="' + esc(k.ID_Karyawan) + '">' +
                    '<td><strong>' + esc(k.Nama_Lengkap) + '</strong></td>' +
                    '<td><select class="m-st" style="padding:5px;border:1px solid #ccc;border-radius:8px;">' +
                      ['Hadir', 'Hadir (DT)', 'PC', 'Cuti', 'Sakit'].map(function (s) { return '<option>' + s + '</option>'; }).join('') +
                    '</select></td>' +
                    '<td><input class="m-jam" placeholder="08:00" style="width:70px;padding:5px;border:1px solid #ccc;border-radius:8px;"></td>' +
                    '<td><input class="m-ket" placeholder="Aktivitas..." style="width:100%;padding:5px;border:1px solid #ccc;border-radius:8px;"></td>' +
                  '</tr>';
                }).join('') +
                '</tbody></table></div>' +
                '<div style="margin-top:14px;"><button type="submit" class="btn-coral btn-full">Simpan Semua Absensi (' + kar.length + ' Karyawan)</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formAbsMassal').onsubmit = function (e) {
                  e.preventDefault();
                  var items = [];
                  body.querySelectorAll('[data-kar-row]').forEach(function (tr) {
                    items.push({
                      ID_Karyawan: tr.getAttribute('data-kar-row'),
                      Status_Kehadiran: tr.querySelector('.m-st').value,
                      Jam_Catatan: tr.querySelector('.m-jam').value,
                      Catatan_Kegiatan: tr.querySelector('.m-ket').value
                    });
                  });
                  T('absensi.simpanMassal', { Tanggal: body.querySelector('#tglMassal').value, items: items }, {
                    sesudah: [['absensi.list', {}], ['dash.ringkasan', { filter: 'Semua' }]]
                  }).then(function (r) {
                    UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                  }).catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          };
        });
      });
    }
  });

  // =========================================================================
  // 4. MODUL MANAJEMEN CUTI (Tahunan vs Khusus + Saldo Otomatis + Cetak Struk)
  // =========================================================================
  Router.daftar('cuti', {
    muat: function () { return [['cuti.list', {}], ['karyawan.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('cuti.list', {}), Q('karyawan.list', {})]).then(function (res) {
        if (ctx.basi()) return;
        var cuti = res[0] || [], kar = res[1] || [];
        var stFilter = HST.cutiFilter || 'Semua';
        var rows = stFilter === 'Semua' ? cuti : cuti.filter(function (c) { return c.Status_Persetujuan === stFilter; });

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<h1 class="page-title">Manajemen Cuti (Tahunan & Khusus)</h1>' +
            '<div class="pills">' +
              ['Semua', 'Disetujui', 'Menunggu', 'Ditolak', 'Dibatalkan'].map(function (s) {
                return '<button type="button" class="pill ' + (stFilter === s ? 'aktif' : '') + '" data-cuti-f="' + s + '">' + s + '</button>';
              }).join('') +
              '<button type="button" class="btn-coral" id="btnAjukanCuti">+ Catat / Ajukan Cuti</button>' +
            '</div>' +
          '</div>' +
          '<div class="panel-card">' +
            '<div class="tbl-wrap"><table class="tbl-clean">' +
              '<thead><tr><th>Karyawan</th><th>Jenis & Potong Jatah</th><th>Periode & Masuk Kembali</th><th>Status</th><th class="td-right">Aksi</th></tr></thead>' +
              '<tbody>' + (rows.length ? rows.map(function (c) {
                var stCls = c.Status_Persetujuan === 'Disetujui' ? 'st-hadir' : c.Status_Persetujuan === 'Menunggu' ? 'st-warn' : 'st-bad';
                return '<tr>' +
                  '<td><strong>' + esc(c.Nama_Karyawan) + '</strong><div style="font-size:11.5px;color:var(--muted);">' + esc(c.Keterangan || '-') + '</div></td>' +
                  '<td><strong>' + esc(c.Jenis_Cuti) + '</strong>' + (c.Kategori_Khusus ? ' (' + esc(c.Kategori_Khusus) + ')' : '') +
                    '<div style="font-size:11.5px;color:var(--muted);">Potong Jatah: <b>' + esc(c.Potong_Jatah) + '</b> · ' + esc(c.Jumlah_Hari) + ' hari</div></td>' +
                  '<td>' + esc(String(c.Tanggal_Mulai).slice(0, 10)) + ' s/d ' + esc(String(c.Tanggal_Selesai).slice(0, 10)) +
                    '<div style="font-size:11.5px;color:var(--ok-ink);">Masuk kembali: ' + esc(String(c.Tanggal_Masuk_Kembali).slice(0, 10)) + '</div></td>' +
                  '<td><span class="status-badge ' + stCls + '">' + esc(c.Status_Persetujuan) + '</span></td>' +
                  '<td class="td-right" style="white-space:nowrap;">' +
                    (isAdminOrSpv() && c.Status_Persetujuan === 'Menunggu' ? '<button type="button" class="btn-coral" style="padding:5px 9px;font-size:11.5px;margin-right:4px;" data-cuti-act="Disetujui|' + esc(c.id) + '">Setujui</button><button type="button" class="btn-outline" style="padding:5px 9px;font-size:11.5px;margin-right:4px;" data-cuti-act="Ditolak|' + esc(c.id) + '">Tolak</button>' : '') +
                    (isAdminOrSpv() && c.Status_Persetujuan === 'Disetujui' ? '<button type="button" class="btn-outline" style="padding:5px 9px;font-size:11.5px;margin-right:4px;" data-cuti-act="Dibatalkan|' + esc(c.id) + '">Batalkan</button>' : '') +
                    '<button type="button" class="btn-outline" style="padding:5px 9px;font-size:11.5px;" data-cuti-print="' + esc(c.id) + '">Struk</button>' +
                  '</td>' +
                '</tr>';
              }).join('') : '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px;">Belum ada data cuti.</td></tr>') + '</tbody>' +
            '</table></div>' +
          '</div>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-cuti-f]').forEach(function (b) {
            b.onclick = function () { HST.cutiFilter = b.getAttribute('data-cuti-f'); Router.tampilkan(); };
          });
          el.querySelectorAll('[data-cuti-act]').forEach(function (b) {
            b.onclick = function () {
              var parts = b.getAttribute('data-cuti-act').split('|');
              if (!confirm('Ubah status cuti menjadi "' + parts[0] + '"? Saldo cuti tahunan akan otomatis disesuaikan jika berlaku.')) return;
              T('cuti.ubahStatus', { id: parts[1], status: parts[0] }, {
                sesudah: [['cuti.list', {}], ['karyawan.list', {}], ['dash.ringkasan', { filter: 'Semua' }]]
              }).then(function (r) { UI.toast(r.message); Router.muatUlang(); })
                .catch(function (err) { UI.toast(err.message, true); });
            };
          });
          el.querySelectorAll('[data-cuti-print]').forEach(function (b) {
            b.onclick = function () {
              var c = cuti.filter(function (x) { return x.id === b.getAttribute('data-cuti-print'); })[0];
              if (!c) return;
              HST.strukData = {
                NOTA: c.ID_Cuti,
                TANGGAL: new Date().toISOString().slice(0, 10),
                JAM: new Date().toTimeString().slice(0, 5),
                PETUGAS: (Sesi.me && Sesi.me.nama) || 'Admin',
                NAMA: c.Nama_Karyawan,
                JABATAN: (kar.filter(function (k) { return k.ID_Karyawan === c.ID_Karyawan; })[0] || {}).Jabatan || 'Staf',
                JENIS: c.Jenis_Cuti + (c.Kategori_Khusus ? ' (' + c.Kategori_Khusus + ')' : ''),
                PERIODE: String(c.Tanggal_Mulai).slice(0, 10) + ' s/d ' + String(c.Tanggal_Selesai).slice(0, 10),
                JUMLAH_HARI: c.Jumlah_Hari,
                MASUK_KEMBALI: String(c.Tanggal_Masuk_Kembali).slice(0, 10),
                STATUS: c.Status_Persetujuan,
                CATATAN: c.Keterangan || '-',
                INSTITUSI_ALAMAT: 'Divisi Agronomi Nusantara',
                URL_VERIFIKASI: window.location.origin + '/#verifikasi?kode=' + c.ID_Cuti
              };
              Router.buka('struk');
            };
          });

          document.getElementById('btnAjukanCuti').onclick = function () {
            var today = new Date().toISOString().slice(0, 10);
            UI.modal('Catat / Ajukan Cuti',
              '<form id="formCuti" class="form-grid">' +
                '<div class="field full"><label>Karyawan</label><select name="ID_Karyawan">' +
                  kar.map(function (k) { return '<option value="' + esc(k.ID_Karyawan) + '">' + esc(k.Nama_Lengkap) + ' (Sisa Cuti Tahunan: ' + k.Sisa_Cuti + ' hari)</option>'; }).join('') +
                '</select></div>' +
                '<div class="field"><label>Jenis Cuti</label><select name="Jenis_Cuti" id="selJenisCuti"><option value="Cuti Tahunan">Cuti Tahunan (Potong Jatah)</option><option value="Cuti Khusus">Cuti Khusus (Tidak Potong Jatah)</option></select></div>' +
                '<div class="field hidden" id="wrapKategoriKhusus"><label>Kategori Cuti Khusus</label><select name="Kategori_Khusus"><option>Menikah</option><option>Melahirkan</option><option>Keluarga Inti Meninggal</option><option>Khitanan/Baptis Anak</option><option>Ibadah</option><option>Tugas Khusus</option></select></div>' +
                '<div class="field"><label>Tanggal Mulai</label><input type="date" name="Tanggal_Mulai" value="' + today + '" required></div>' +
                '<div class="field"><label>Tanggal Selesai</label><input type="date" name="Tanggal_Selesai" value="' + today + '" required></div>' +
                (isAdminOrSpv() ? '<div class="field"><label>Status Persetujuan</label><select name="Status_Persetujuan"><option>Disetujui</option><option>Menunggu</option></select></div>' : '') +
                '<div class="field full"><label>Keterangan / Alasan</label><textarea name="Keterangan" rows="2" placeholder="Alasan cuti..."></textarea></div>' +
                '<div class="field full"><button type="submit" class="btn-coral btn-full">Simpan Pengajuan Cuti</button></div>' +
              '</form>',
              function (body) {
                var selJ = body.querySelector('#selJenisCuti'), wrapK = body.querySelector('#wrapKategoriKhusus');
                selJ.onchange = function () { wrapK.classList.toggle('hidden', selJ.value !== 'Cuti Khusus'); };
                body.querySelector('#formCuti').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = new FormData(e.target), p = {};
                  fd.forEach(function (v, k) { p[k] = v; });
                  T('cuti.simpan', p, {
                    sesudah: [['cuti.list', {}], ['karyawan.list', {}], ['dash.ringkasan', { filter: 'Semua' }]]
                  }).then(function (r) {
                    UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                  }).catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          };
        });
      });
    }
  });

  // =========================================================================
  // 5. MODUL ARSIP BERKAS DIGITAL (Google Drive Integration)
  // =========================================================================
  Router.daftar('arsip', {
    muat: function () { return [['arsip.list', {}], ['karyawan.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('arsip.list', {}), Q('karyawan.list', {})]).then(function (res) {
        if (ctx.basi()) return;
        var files = res[0] || [], kar = res[1] || [];
        var kat = HST.arsipKat || 'Semua';
        var rows = kat === 'Semua' ? files : files.filter(function (f) { return f.Kategori_Berkas === kat; });

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<h1 class="page-title">Arsip Berkas Digital (Google Drive)</h1>' +
            '<div class="pills">' +
              ['Semua', 'Kontrak/SK', 'Surat Cuti/Sakit', 'Laporan Lapangan', 'SOP/Umum', 'Lainnya'].map(function (c) {
                return '<button type="button" class="pill ' + (kat === c ? 'aktif' : '') + '" data-arsip-kat="' + c + '">' + c + '</button>';
              }).join('') +
              (isAdmin() ? '<button type="button" class="btn-coral" id="btnUnggahArsip">+ Unggah Berkas</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="panel-card">' +
            '<div class="tbl-wrap"><table class="tbl-clean">' +
              '<thead><tr><th>Nama Berkas</th><th>Target</th><th>Kategori</th><th>Ukuran</th><th class="td-right">Aksi</th></tr></thead>' +
              '<tbody>' + (rows.length ? rows.map(function (f) {
                var tipeCls = /\.pdf$/i.test(f.Ekstensi) ? 'st-bad' : /\.docx?$/i.test(f.Ekstensi) ? 'st-info' : 'st-hadir';
                return '<tr>' +
                  '<td><span class="status-badge ' + tipeCls + '" style="margin-right:6px;">' + esc((f.Ekstensi || '').toUpperCase().replace('.', '')) + '</span><strong>' + esc(f.Nama_File) + '</strong><div style="font-size:11.5px;color:var(--muted);">' + esc(f.Keterangan || '-') + '</div></td>' +
                  '<td>' + esc(f.Nama_Target) + '</td>' +
                  '<td>' + esc(f.Kategori_Berkas) + '</td>' +
                  '<td>' + esc(f.Ukuran_KB) + ' KB</td>' +
                  '<td class="td-right" style="white-space:nowrap;">' +
                    '<a class="btn-outline" style="padding:5px 9px;font-size:11.5px;margin-right:4px;" href="' + esc(f.Link_File) + '" target="_blank" rel="noopener">Pratinjau / Unduh</a>' +
                    (isAdmin() ? '<button type="button" class="btn-outline" style="padding:5px 9px;font-size:11.5px;" data-hapus-arsip="' + esc(f.id) + '">Hapus</button>' : '') +
                  '</td>' +
                '</tr>';
              }).join('') : '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px;">Belum ada berkas tersimpan.</td></tr>') + '</tbody>' +
            '</table></div>' +
          '</div>';

        ctx.nanti(function (el) {
          el.querySelectorAll('[data-arsip-kat]').forEach(function (b) {
            b.onclick = function () { HST.arsipKat = b.getAttribute('data-arsip-kat'); Router.tampilkan(); };
          });
          el.querySelectorAll('[data-hapus-arsip]').forEach(function (b) {
            b.onclick = function () {
              if (!confirm('Hapus berkas ini dari Drive & database?')) return;
              T('arsip.hapus', { id: b.getAttribute('data-hapus-arsip') }, { sesudah: [['arsip.list', {}]] }).then(function (r) {
                UI.toast(r.message); Router.muatUlang();
              }).catch(function (err) { UI.toast(err.message, true); });
            };
          });
          var btnU = document.getElementById('btnUnggahArsip');
          if (btnU) btnU.onclick = function () {
            UI.modal('Unggah Berkas ke Google Drive (Maks 10 MB)',
              '<form id="formUpload" class="form-grid">' +
                '<div class="field"><label>Target Penyimpanan</label><select name="Target_Karyawan"><option value="UMUM">Umum Divisi Agronomi</option>' +
                  kar.map(function (k) { return '<option value="' + esc(k.ID_Karyawan) + '">' + esc(k.Nama_Lengkap) + '</option>'; }).join('') +
                '</select></div>' +
                '<div class="field"><label>Kategori Berkas</label><select name="Kategori_Berkas"><option>Kontrak/SK</option><option>Surat Cuti/Sakit</option><option>Laporan Lapangan</option><option>SOP/Umum</option><option>Lainnya</option></select></div>' +
                '<div class="field full"><label>Pilih File (.pdf, .doc/.docx, .xls/.xlsx, .csv, .png, .jpg, .zip)</label><input type="file" id="inpFileArsip" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.zip" required></div>' +
                '<div class="field full"><label>Keterangan Singkat</label><input name="Keterangan" placeholder="Contoh: SK Pengangkatan 2026"></div>' +
                '<div class="field full"><button type="submit" id="btnKirimFile" class="btn-coral btn-full">Unggah ke Drive</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formUpload').onsubmit = function (e) {
                  e.preventDefault();
                  var file = body.querySelector('#inpFileArsip').files[0];
                  if (!file) return;
                  if (file.size > 10 * 1024 * 1024) { UI.toast('Ukuran file melebihi batas maksimal 10 MB.', true); return; }
                  var btn = body.querySelector('#btnKirimFile');
                  btn.disabled = true; btn.textContent = 'Mengunggah...';
                  var reader = new FileReader();
                  reader.onload = function () {
                    T('arsip.unggah', {
                      Target_Karyawan: body.querySelector('[name=Target_Karyawan]').value,
                      Kategori_Berkas: body.querySelector('[name=Kategori_Berkas]').value,
                      Keterangan: body.querySelector('[name=Keterangan]').value,
                      namaFile: file.name,
                      mimeType: file.type,
                      base64: reader.result
                    }, { sesudah: [['arsip.list', {}], ['dash.ringkasan', { filter: 'Semua' }]] }).then(function (r) {
                      UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                    }).catch(function (err) { UI.toast(err.message, true); btn.disabled = false; btn.textContent = 'Unggah ke Drive'; });
                  };
                  reader.readAsDataURL(file);
                };
              }
            );
          };
        });
      });
    }
  });

  // =========================================================================
  // 6. PUSAT LAPORAN (Grafik Statistik SVG + Tabel Filter + Ekspor Excel/PDF)
  // =========================================================================
  Router.daftar('laporan', {
    muat: function () {
      var today = new Date().toISOString().slice(0, 10);
      var dari = HST.lapDari || today.slice(0, 7) + '-01';
      var sampai = HST.lapSampai || today;
      return [['laporan.rekap', { dari: dari, sampai: sampai, karyawanId: HST.lapKar || 'Semua', status: HST.lapStatus || 'Semua' }], ['karyawan.list', {}]];
    },
    render: function (ctx) {
      var today = new Date().toISOString().slice(0, 10);
      var dari = HST.lapDari || today.slice(0, 7) + '-01';
      var sampai = HST.lapSampai || today;
      var karId = HST.lapKar || 'Semua';
      var st = HST.lapStatus || 'Semua';
      var tab = HST.lapTab || 'absensi';

      return Promise.all([
        Q('laporan.rekap', { dari: dari, sampai: sampai, karyawanId: karId, status: st }),
        Q('karyawan.list', {})
      ]).then(function (res) {
        if (ctx.basi()) return;
        var lap = res[0] || {}, karList = res[1] || [];

        ctx.el.innerHTML =
          '<div class="print-only-kop"><h2>DIVISI AGRONOMI NUSANTARA — LAPORAN REKAPITULASI SDM</h2><p>Periode: ' + esc(dari) + ' s/d ' + esc(sampai) + '</p></div>' +
          '<div class="page-head">' +
            '<h1 class="page-title">Pusat Laporan & Analitik</h1>' +
            '<div class="pills no-print">' +
              '<button type="button" class="btn-outline" id="btnExportExcel">Unduh Excel (.xls)</button>' +
              '<button type="button" class="btn-coral" id="btnPrintPdf">Cetak / Simpan PDF</button>' +
            '</div>' +
          '</div>' +

          '<div class="panel-card no-print">' +
            '<div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));align-items:end;">' +
              '<div class="field"><label>Dari Tanggal</label><input type="date" id="lapDari" value="' + esc(dari) + '"></div>' +
              '<div class="field"><label>Sampai Tanggal</label><input type="date" id="lapSampai" value="' + esc(sampai) + '"></div>' +
              '<div class="field"><label>Karyawan</label><select id="lapKar"><option value="Semua">Semua Karyawan</option>' +
                karList.map(function (k) { return '<option value="' + esc(k.ID_Karyawan) + '" ' + (karId === k.ID_Karyawan ? 'selected' : '') + '>' + esc(k.Nama_Lengkap) + '</option>'; }).join('') +
              '</select></div>' +
              '<div class="field"><label>Status Absensi</label><select id="lapStatus">' +
                ['Semua', 'Hadir', 'Hadir (DT)', 'PC', 'Cuti', 'Sakit'].map(function (s) { return '<option ' + (st === s ? 'selected' : '') + '>' + s + '</option>'; }).join('') +
              '</select></div>' +
              '<div><button type="button" id="btnTerapkanLap" class="btn-dark btn-full">Terapkan Filter</button></div>' +
            '</div>' +
          '</div>' +

          '<div class="bento-bottom">' +
            '<div class="panel-card"><div class="panel-head"><h2>Tren Kehadiran Bulanan</h2></div>' + Charts.stackedBar(lap.trenBulanan || []) + '</div>' +
            '<div class="panel-card"><div class="panel-head"><h2>Komposisi Status Kehadiran</h2></div>' + Charts.doughnut(lap.komposisi || {}) + '</div>' +
          '</div>' +

          '<div class="panel-card"><div class="panel-head"><h2>Pemakaian Cuti Tahunan vs Cuti Khusus</h2></div>' + Charts.groupedCuti(lap.trenCuti || []) + '</div>' +

          '<div class="panel-card">' +
            '<div class="panel-head">' +
              '<div class="pills">' +
                '<button type="button" class="pill ' + (tab === 'absensi' ? 'aktif' : '') + '" data-lap-tab="absensi">Rekap Absensi (' + (lap.rekapAbsensi || []).length + ')</button>' +
                '<button type="button" class="pill ' + (tab === 'cuti' ? 'aktif' : '') + '" data-lap-tab="cuti">Rekap Cuti & Sisa Kuota (' + (lap.rekapCuti || []).length + ')</button>' +
              '</div>' +
            '</div>' +
            (tab === 'absensi'
              ? '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Tanggal</th><th>Karyawan</th><th>Status</th><th>Jam</th><th>Catatan Kegiatan</th></tr></thead><tbody>' +
                ((lap.rekapAbsensi || []).map(function (r) {
                  return '<tr><td>' + esc(String(r.Tanggal).slice(0, 10)) + '</td><td>' + esc(r.Nama_Karyawan) + '</td><td>' + badgeStatusAbsen(r.Status_Kehadiran) + '</td><td>' + esc(r.Jam_Catatan || '-') + '</td><td>' + esc(r.Catatan_Kegiatan || '-') + '</td></tr>';
                }).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted);">Tidak ada data pada filter ini.</td></tr>') +
                '</tbody></table></div>'
              : '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Karyawan</th><th>Jabatan</th><th>Jatah</th><th>Terpakai Tahunan</th><th>Cuti Khusus</th><th>Sisa Akhir</th><th>Masuk Kembali</th></tr></thead><tbody>' +
                ((lap.rekapCuti || []).map(function (r) {
                  return '<tr><td><strong>' + esc(r.Nama_Lengkap) + '</strong></td><td>' + esc(r.Jabatan) + '</td><td>' + esc(r.Jatah_Cuti_Tahunan) + '</td><td>' + esc(r.Terpakai_Tahunan) + ' hr</td><td>' + esc(r.Terpakai_Khusus) + ' hr</td><td><strong>' + esc(r.Sisa_Cuti) + ' hr</strong></td><td>' + esc(r.Masuk_Kembali) + '</td></tr>';
                }).join('')) +
                '</tbody></table></div>'
            ) +
          '</div>';

        ctx.nanti(function (el) {
          document.getElementById('btnTerapkanLap').onclick = function () {
            HST.lapDari = document.getElementById('lapDari').value;
            HST.lapSampai = document.getElementById('lapSampai').value;
            HST.lapKar = document.getElementById('lapKar').value;
            HST.lapStatus = document.getElementById('lapStatus').value;
            Router.tampilkan();
          };
          el.querySelectorAll('[data-lap-tab]').forEach(function (b) {
            b.onclick = function () { HST.lapTab = b.getAttribute('data-lap-tab'); Router.tampilkan(); };
          });
          document.getElementById('btnPrintPdf').onclick = function () { window.print(); };
          document.getElementById('btnExportExcel').onclick = function () {
            Charts.eksporExcel('Laporan_Portal_Agronomi_' + dari + '_' + sampai + '.xls', [
              {
                title: 'Rekap Absensi (' + dari + ' s/d ' + sampai + ')',
                headers: ['Tanggal', 'ID Karyawan', 'Nama Karyawan', 'Status', 'Jam Catatan', 'Catatan Kegiatan'],
                rows: (lap.rekapAbsensi || []).map(function (r) { return [r.Tanggal, r.ID_Karyawan, r.Nama_Karyawan, r.Status_Kehadiran, r.Jam_Catatan, r.Catatan_Kegiatan]; })
              },
              {
                title: 'Rekap Cuti & Sisa Kuota',
                headers: ['ID Karyawan', 'Nama Lengkap', 'Jabatan', 'Jatah Tahunan', 'Terpakai Tahunan', 'Cuti Khusus', 'Sisa Akhir', 'Cuti Terakhir', 'Masuk Kembali'],
                rows: (lap.rekapCuti || []).map(function (r) { return [r.ID_Karyawan, r.Nama_Lengkap, r.Jabatan, r.Jatah_Cuti_Tahunan, r.Terpakai_Tahunan, r.Terpakai_Khusus, r.Sisa_Cuti, r.Cuti_Terakhir, r.Masuk_Kembali]; })
              }
            ]);
          };
        });
      });
    }
  });

  // =========================================================================
  // 7. DOC ENGINE QR (Template Scanner, Form Otomatis, TTD Pejabat + PIN, Verifikasi HMAC)
  // =========================================================================
  Router.daftar('dokumen', {
    muat: function () { return [['de.list', {}]]; },
    render: function (ctx) {
      return Q('de.list', {}).then(function (d) {
        if (ctx.basi() || !d) return;
        var templates = d.templates || [], pejabat = d.pejabat || [], dokumen = d.dokumen || [];

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<h1 class="page-title">Doc Engine — Dokumen Resmi Ber-QR</h1>' +
            '<div class="pills">' +
              (isAdmin() ? '<button type="button" class="btn-outline" id="btnPindaiTpl">+ Pindai Template Drive</button><button type="button" class="btn-outline" id="btnTambahPejabat">+ Pejabat TTD</button>' : '') +
              '<button type="button" class="btn-coral" id="btnBuatDok">+ Buat Dokumen Resmi</button>' +
            '</div>' +
          '</div>' +

          '<div class="grid-2">' +
            '<div class="panel-card">' +
              '<div class="panel-head"><h2>Template Terdaftar (' + templates.length + ')</h2></div>' +
              '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Kode</th><th>Nama Template</th><th>Engine</th></tr></thead><tbody>' +
                templates.map(function (t) {
                  return '<tr><td><strong>' + esc(t.kode) + '</strong></td><td>' + esc(t.nama) + '</td><td><span class="status-badge st-info">' + esc(t.engine) + '</span></td></tr>';
                }).join('') +
              '</tbody></table></div>' +
            '</div>' +
            '<div class="panel-card">' +
              '<div class="panel-head"><h2>Verifikasi Keaslian Dokumen (Publik HMAC)</h2></div>' +
              '<form id="formVerifDe" style="display:flex;gap:8px;">' +
                '<input id="inpKodeVerif" placeholder="Masukkan Kode Verifikasi 20 karakter..." style="flex:1;padding:8px 11px;border:1px solid var(--border-light);border-radius:10px;">' +
                '<button type="submit" class="btn-dark">Cek QR</button>' +
              '</form>' +
              '<div id="hasilVerifDe" style="font-size:12.5px;color:var(--muted);">Pejabat aktif: ' + pejabat.map(function (p) { return esc(p.nama); }).join(', ') + '</div>' +
            '</div>' +
          '</div>' +

          '<div class="panel-card">' +
            '<div class="panel-head"><h2>Daftar Dokumen (' + dokumen.length + ')</h2></div>' +
            '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Nomor & Kode QR</th><th>Status</th><th>Waktu</th><th class="td-right">Aksi</th></tr></thead><tbody>' +
              dokumen.map(function (dok) {
                var stCls = dok.status === 'TERBIT' ? 'st-hadir' : 'st-warn';
                return '<tr>' +
                  '<td><strong>' + esc(dok.nomor) + '</strong><div style="font-size:11.5px;color:var(--muted);">Kode: ' + esc(dok.kodeVerifikasi) + '</div></td>' +
                  '<td><span class="status-badge ' + stCls + '">' + esc(dok.status) + '</span></td>' +
                  '<td>' + esc(String(dok.dibuat).slice(0, 10)) + '</td>' +
                  '<td class="td-right">' +
                    (dok.status !== 'TERBIT' ? '<button type="button" class="btn-coral" style="padding:5px 10px;font-size:11.5px;" data-ttd-dok="' + esc(dok.id) + '">TTD & Terbitkan</button>' : '<button type="button" class="btn-outline" style="padding:5px 10px;font-size:11.5px;" data-qr-dok="' + esc(dok.kodeVerifikasi) + '">Lihat QR</button>') +
                  '</td>' +
                '</tr>';
              }).join('') +
            '</tbody></table></div>' +
          '</div>';

        ctx.nanti(function (el) {
          document.getElementById('formVerifDe').onsubmit = function (e) {
            e.preventDefault();
            var kode = document.getElementById('inpKodeVerif').value.trim();
            Q('de.verifikasi', { kode: kode }).then(function (v) {
              var box = document.getElementById('hasilVerifDe');
              box.innerHTML = v.valid
                ? '<span class="status-badge st-hadir">VALID & ASLI</span> Nomor: <b>' + esc(v.nomor) + '</b> · Penanda tangan: ' + esc(v.pejabat)
                : '<span class="status-badge st-bad">TIDAK VALID</span> ' + esc(v.message || 'Dokumen tidak ditemukan.');
            });
          };

          el.querySelectorAll('[data-qr-dok]').forEach(function (b) {
            b.onclick = function () {
              var kode = b.getAttribute('data-qr-dok');
              UI.modal('QR Verifikasi Dokumen Resmi',
                '<div style="text-align:center;display:grid;gap:10px;place-items:center;">' +
                QRGen.toSvg(window.location.origin + '/#verifikasi?kode=' + kode, 160) +
                '<div><strong>Kode Verifikasi:</strong> <code>' + esc(kode) + '</code></div></div>'
              );
            };
          });

          el.querySelectorAll('[data-ttd-dok]').forEach(function (b) {
            b.onclick = function () {
              var did = b.getAttribute('data-ttd-dok');
              UI.modal('Persetujuan Tanda Tangan Pejabat',
                '<form id="formTtdDe" class="form-grid">' +
                  '<div class="field full"><label>Pejabat Penanda Tangan</label><select name="pejabatId">' +
                    pejabat.map(function (pj) { return '<option value="' + esc(pj.id) + '">' + esc(pj.nama) + ' (' + esc(pj.jabatan) + ')</option>'; }).join('') +
                  '</select></div>' +
                  '<div class="field full"><label>PIN Pejabat (6 Digit)</label><input type="password" name="pin" maxlength="6" placeholder="Demo PIN: 123456" required></div>' +
                  '<div class="field full"><button type="submit" class="btn-coral btn-full">Tandatangani & Terbitkan PDF Ber-QR</button></div>' +
                '</form>',
                function (body) {
                  body.querySelector('#formTtdDe').onsubmit = function (e) {
                    e.preventDefault();
                    T('de.ttdDanTerbitkan', {
                      dokumenId: did,
                      pejabatId: body.querySelector('[name=pejabatId]').value,
                      pin: body.querySelector('[name=pin]').value
                    }, { sesudah: [['de.list', {}]] }).then(function (r) {
                      UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                    }).catch(function (err) { UI.toast(err.message, true); });
                  };
                }
              );
            };
          });

          document.getElementById('btnBuatDok').onclick = function () {
            var tpl = templates[0];
            if (!tpl) { UI.toast('Pindai template terlebih dahulu.', true); return; }
            var fields = [];
            try { fields = JSON.parse(tpl.bidang || '[]'); } catch (e) { }
            UI.modal('Buat Dokumen dari Template (' + tpl.nama + ')',
              '<form id="formBuatDok" class="form-grid">' +
                '<div class="field full"><label>Template</label><select name="templateId">' +
                  templates.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.nama) + '</option>'; }).join('') +
                '</select></div>' +
                fields.map(function (f) {
                  return '<div class="field full"><label>' + esc(f.label) + '</label>' +
                    (f.tipe === 'textarea' ? '<textarea name="f_' + esc(f.kunci) + '" rows="2" required></textarea>' : '<input type="' + esc(f.tipe || 'text') + '" name="f_' + esc(f.kunci) + '" required>') +
                    '</div>';
                }).join('') +
                '<div class="field full"><button type="submit" class="btn-coral btn-full">Buat Dokumen & Ajukan TTD</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formBuatDok').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = new FormData(e.target), dataIsian = {};
                  fd.forEach(function (v, k) { if (k.indexOf('f_') === 0) dataIsian[k.slice(2)] = v; });
                  T('de.buatDokumen', { templateId: body.querySelector('[name=templateId]').value, dataIsian: dataIsian, ajukanTtd: true }, {
                    sesudah: [['de.list', {}]]
                  }).then(function (r) { UI.tutupModal(); UI.toast(r.message); Router.muatUlang(); })
                    .catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          };

          var btnPindai = document.getElementById('btnPindaiTpl');
          if (btnPindai) btnPindai.onclick = function () {
            UI.modal('Pindai Template Google Docs / Sheets / Slides',
              '<form id="formPindai" class="form-grid">' +
                '<div class="field"><label>Kode Template</label><input name="kode" placeholder="SK-CUTI" required></div>' +
                '<div class="field"><label>Nama Template</label><input name="nama" placeholder="Surat Tugas Lapangan" required></div>' +
                '<div class="field full"><label>URL atau File ID Google Docs/Sheets/Slides</label><input name="fileId" placeholder="https://docs.google.com/document/d/..." required></div>' +
                '<div class="field full"><button type="submit" class="btn-coral btn-full">Pindai Placeholder {{...}}</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formPindai').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = new FormData(e.target), p = {};
                  fd.forEach(function (v, k) { p[k] = v; });
                  T('de.pindaiTemplate', p, { sesudah: [['de.list', {}]] }).then(function (r) {
                    UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                  }).catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          };

          var btnPj = document.getElementById('btnTambahPejabat');
          if (btnPj) btnPj.onclick = function () {
            UI.modal('Tambah Pejabat Penanda Tangan',
              '<form id="formPjb" class="form-grid">' +
                '<div class="field"><label>Nama Pejabat</label><input name="nama" required></div>' +
                '<div class="field"><label>Gelar</label><input name="gelar" placeholder="M.Agr."></div>' +
                '<div class="field"><label>NIP</label><input name="nip"></div>' +
                '<div class="field"><label>Jabatan</label><input name="jabatan" required></div>' +
                '<div class="field"><label>Email Google</label><input type="email" name="email"></div>' +
                '<div class="field"><label>PIN TTD (6 Digit)</label><input type="password" name="pin" maxlength="6" required></div>' +
                '<div class="field full"><button type="submit" class="btn-coral btn-full">Simpan Pejabat</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formPjb').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = new FormData(e.target), p = {};
                  fd.forEach(function (v, k) { p[k] = v; });
                  T('de.pejabatSimpan', p, { sesudah: [['de.list', {}]] }).then(function (r) {
                    UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                  }).catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          };
        });
      });
    }
  });

  // =========================================================================
  // 8. NOTIFIKASI WA (FONNTE), EMAIL, BLAST MASSAL & CRM KONTAK
  // =========================================================================
  Router.daftar('notifcrm', {
    muat: function () { return [['crm.list', {}]]; },
    render: function (ctx) {
      return Q('crm.list', {}).then(function (d) {
        if (ctx.basi() || !d) return;
        var kontak = d.kontak || [], antrian = d.antrian || [];

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<h1 class="page-title">Notifikasi WA (Fonnte) & CRM Kontak</h1>' +
            '<div class="pills">' +
              (isAdmin() ? '<button type="button" class="btn-outline" id="btnSyncCrm">Sinkron Karyawan → CRM</button><button type="button" class="btn-outline" id="btnValWa">Validasi Nomor WA</button><button type="button" class="btn-dark" id="btnKurasAntrian">Proses Antrean</button><button type="button" class="btn-coral" id="btnBlastWa">+ Blast WA Massal</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="panel-card"><div class="panel-head"><h2>Kontak CRM (' + kontak.length + ')</h2><span class="status-badge ' + (d.waAktif ? 'st-hadir' : 'st-warn') + '">WA ' + (d.waAktif ? 'Aktif' : 'Nonaktif') + '</span></div>' +
              '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Nama</th><th>No. WA</th><th>Status WA</th><th>Opt-Out</th></tr></thead><tbody>' +
                kontak.map(function (k) {
                  return '<tr><td><strong>' + esc(k.Nama) + '</strong><div style="font-size:11px;color:var(--muted);">' + esc(k.Tag || k.Segmen) + '</div></td><td>' + esc(k.NoWA || '-') + '</td><td><span class="status-badge st-info">' + esc(k.StatusWA) + '</span></td><td>' + esc(k.OptOut) + '</td></tr>';
                }).join('') +
              '</tbody></table></div>' +
            '</div>' +
            '<div class="panel-card"><div class="panel-head"><h2>Antrean Notifikasi Non-Blocking (' + antrian.length + ')</h2></div>' +
              '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Penerima</th><th>Kanal</th><th>Event</th><th>Status</th></tr></thead><tbody>' +
                antrian.map(function (a) {
                  var cls = a.Status === 'Terkirim' ? 'st-hadir' : a.Status === 'Gagal' ? 'st-bad' : 'st-warn';
                  return '<tr><td><strong>' + esc(a.NamaPenerima) + '</strong><div style="font-size:11px;color:var(--muted);">' + esc(a.Tujuan) + '</div></td><td>' + esc(a.Kanal) + '</td><td>' + esc(a.Event) + '</td><td><span class="status-badge ' + cls + '">' + esc(a.Status) + '</span></td></tr>';
                }).join('') +
              '</tbody></table></div>' +
            '</div>' +
          '</div>';

        ctx.nanti(function () {
          var bSync = document.getElementById('btnSyncCrm');
          if (bSync) bSync.onclick = function () {
            T('crm.sinkron', {}, { sesudah: [['crm.list', {}]] }).then(function (r) { UI.toast(r.message); Router.muatUlang(); }).catch(function (e) { UI.toast(e.message, true); });
          };
          var bVal = document.getElementById('btnValWa');
          if (bVal) bVal.onclick = function () {
            T('crm.validasiWa', {}, { sesudah: [['crm.list', {}]] }).then(function (r) { UI.toast(r.message); Router.muatUlang(); }).catch(function (e) { UI.toast(e.message, true); });
          };
          var bKuras = document.getElementById('btnKurasAntrian');
          if (bKuras) bKuras.onclick = function () {
            API.panggil('notif.kuras', {}).then(function (r) { UI.toast('Antrean diproses: ' + (r.terkirim || 0) + ' terkirim.'); Router.muatUlang(); }).catch(function (e) { UI.toast(e.message, true); });
          };
          var bBlast = document.getElementById('btnBlastWa');
          if (bBlast) bBlast.onclick = function () {
            UI.modal('Broadcast / Blast WhatsApp Ber-Batch',
              '<form id="formBlast" class="form-grid">' +
                '<div class="field"><label>Judul Broadcast</label><input name="judul" placeholder="Info Jadwal Pemupukan" required></div>' +
                '<div class="field"><label>Sasaran Segmen/Tag</label><select name="segmen"><option value="Semua">Semua Kontak Aktif (Non Opt-Out)</option><option value="Tetap">Karyawan Tetap</option><option value="Kontrak">Karyawan Kontrak</option></select></div>' +
                '<div class="field full"><label>Isi Pesan (Gunakan {nama} untuk sapaan otomatis)</label><textarea name="pesan" rows="4" required>Halo {nama},\nMohon perhatikan pengumuman terbaru dari Divisi Agronomi.</textarea></div>' +
                '<div class="field full"><button type="submit" class="btn-coral btn-full">Masukkan ke Antrean Blast</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formBlast').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = new FormData(e.target), p = {};
                  fd.forEach(function (v, k) { p[k] = v; });
                  T('crm.blast', p, { sesudah: [['crm.list', {}]] }).then(function (r) {
                    UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                  }).catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          };
        });
      });
    }
  });

  // =========================================================================
  // 9. CETAK THERMAL STRUK & RESI (58/80mm, Web Bluetooth, RawBT, Browser, Editor)
  // =========================================================================
  Router.daftar('struk', {
    muat: function () { return [['struk.list', {}]]; },
    render: function (ctx) {
      return Q('struk.list', {}).then(function (d) {
        if (ctx.basi() || !d) return;
        var tpl = (d.templates && d.templates[0]) || { id: 'ST-DEFAULT', nama: 'Tanda Terima Agronomi', lebar: 32, isi: '[C][B]PORTAL AGRONOMI' };
        var printer = d.printer || { lebar: 58 };
        var data = HST.strukData || {
          NOTA: 'TRM-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-01',
          TANGGAL: new Date().toISOString().slice(0, 10),
          JAM: new Date().toTimeString().slice(0, 5),
          PETUGAS: (Sesi.me && Sesi.me.nama) || 'Admin Agronomi',
          NAMA: 'Rizky Pratama',
          JABATAN: 'Agronomis Riset Tanah',
          JENIS: 'Tanda Terima Berkas & Surat Izin',
          PERIODE: new Date().toISOString().slice(0, 10),
          JUMLAH_HARI: '1',
          MASUK_KEMBALI: 'Besok',
          STATUS: 'TERVERIFIKASI',
          CATATAN: 'Dokumen diserahkan lengkap ke administrasi',
          INSTITUSI_ALAMAT: 'Divisi Agronomi Nusantara',
          URL_VERIFIKASI: window.location.origin + '/#verifikasi?kode=TRM01'
        };

        ctx.el.innerHTML =
          '<div class="page-head">' +
            '<h1 class="page-title">Cetak Struk & Tanda Terima Thermal</h1>' +
            '<div class="pills">' +
              '<button type="button" class="pill ' + (printer.lebar === 58 ? 'aktif' : '') + '" data-lebar="58">58 mm (32 col)</button>' +
              '<button type="button" class="pill ' + (printer.lebar === 80 ? 'aktif' : '') + '" data-lebar="80">80 mm (48 col)</button>' +
              '<button type="button" class="btn-outline" id="btnCetakBt">Web Bluetooth</button>' +
              '<button type="button" class="btn-outline" id="btnCetakRawBt">RawBT Android</button>' +
              '<button type="button" class="btn-coral" id="btnCetakBrowser">Dialog Cetak Browser</button>' +
            '</div>' +
          '</div>' +

          '<div class="grid-2">' +
            '<div class="panel-card">' +
              '<div class="panel-head"><h2>Pratinjau Skala 1:1 (' + printer.lebar + ' mm)</h2></div>' +
              '<div id="strukPreview">' + StrukPrinter.renderHtml(tpl.isi, data, printer.lebar) + '</div>' +
            '</div>' +
            '<div class="panel-card">' +
              '<div class="panel-head"><h2>Editor Direktif Template (' + esc(tpl.nama) + ')</h2></div>' +
              '<textarea id="editorStrukIsi" rows="15" style="font-family:monospace;font-size:12.5px;padding:10px;border:1px solid var(--border-light);border-radius:10px;">' + esc(tpl.isi) + '</textarea>' +
              '<div style="display:flex;gap:8px;justify-content:space-between;align-items:center;">' +
                '<small style="color:var(--muted);">Direktif: [C], [LR]a||b, [B], [2], [BOX], [-], [=], [QR], [BAR]</small>' +
                (isAdmin() ? '<button type="button" id="btnSimpanStrukTpl" class="btn-dark">Simpan Template</button>' : '') +
              '</div>' +
            '</div>' +
          '</div>';

        ctx.nanti(function (el) {
          var lebarAktif = printer.lebar || 58;
          var editor = document.getElementById('editorStrukIsi');
          editor.oninput = function () {
            document.getElementById('strukPreview').innerHTML = StrukPrinter.renderHtml(editor.value, data, lebarAktif);
          };
          el.querySelectorAll('[data-lebar]').forEach(function (b) {
            b.onclick = function () {
              lebarAktif = Number(b.getAttribute('data-lebar'));
              el.querySelectorAll('[data-lebar]').forEach(function (x) { x.classList.toggle('aktif', x === b); });
              document.getElementById('strukPreview').innerHTML = StrukPrinter.renderHtml(editor.value, data, lebarAktif);
            };
          });
          document.getElementById('btnCetakBrowser').onclick = function () {
            StrukPrinter.cetakBrowser(StrukPrinter.renderHtml(editor.value, data, lebarAktif), lebarAktif);
          };
          document.getElementById('btnCetakRawBt').onclick = function () {
            StrukPrinter.cetakRawBT(editor.value, data, lebarAktif);
          };
          document.getElementById('btnCetakBt').onclick = function () {
            StrukPrinter.cetakBluetooth(editor.value, data, lebarAktif).then(function () {
              UI.toast('Struk dikirim ke printer Bluetooth.');
            }).catch(function (err) { UI.toast(err.message, true); });
          };
          var btnSave = document.getElementById('btnSimpanStrukTpl');
          if (btnSave) btnSave.onclick = function () {
            T('struk.simpan', { id: tpl.id, kode: tpl.kode, nama: tpl.nama, lebar: lebarAktif === 80 ? 48 : 32, isi: editor.value }, {
              sesudah: [['struk.list', {}]]
            }).then(function (r) { UI.toast(r.message); }).catch(function (e) { UI.toast(e.message, true); });
          };
        });
      });
    }
  });

  // =========================================================================
  // 10. PENGATURAN, KEAMANAN SCRIPT PROPERTIES, PENGGUNA & MIGRASI DATABASE
  // =========================================================================
  Router.daftar('pengaturan', {
    muat: function () {
      var calls = [['pengaturan.get', {}]];
      if (isAdmin()) calls.push(['pengguna.list', {}]);
      return calls;
    },
    render: function (ctx) {
      var calls = [Q('pengaturan.get', {})];
      if (isAdmin()) calls.push(Q('pengguna.list', {}));
      return Promise.all(calls).then(function (res) {
        if (ctx.basi()) return;
        var cfg = res[0] || {}, users = res[1] || [];
        var settings = cfg.pengaturan || [], rahasia = cfg.rahasia || {}, logs = cfg.logs || [];

        ctx.el.innerHTML =
          '<div class="page-head"><h1 class="page-title">Pengaturan, Keamanan & Migrasi</h1></div>' +

          '<div class="grid-2">' +
            // Ubah PIN Pribadi
            '<div class="panel-card">' +
              '<div class="panel-head"><h2>Profil & Ubah PIN Pribadi</h2></div>' +
              '<form id="formGantiPin" class="form-grid">' +
                '<div class="field full"><label>PIN Lama</label><input type="password" name="pinLama" required></div>' +
                '<div class="field full"><label>PIN Baru (Min. 4 karakter)</label><input type="password" name="pinBaru" required></div>' +
                '<div class="field full"><button type="submit" class="btn-dark">Perbarui PIN Pribadi</button></div>' +
              '</form>' +
            '</div>' +

            // Pengaturan Umum (Admin)
            (isAdmin() ? '<div class="panel-card">' +
              '<div class="panel-head"><h2>Pengaturan Aplikasi</h2><button type="button" class="link-coral" id="btnClearCache">Bersihkan Cache Server</button></div>' +
              '<form id="formSettings" style="display:grid;gap:8px;">' +
                settings.map(function (s) {
                  return '<div class="field"><label>' + esc(s.label || s.kunci) + '</label><input data-set-key="' + esc(s.kunci) + '" value="' + esc(s.nilai) + '"></div>';
                }).join('') +
                '<button type="submit" class="btn-coral">Simpan Pengaturan</button>' +
              '</form>' +
            '</div>' : '') +
          '</div>' +

          (isAdmin() ? '<div class="grid-2">' +
            // Rahasia Script Properties (Masked)
            '<div class="panel-card">' +
              '<div class="panel-head"><h2>Rahasia Kritis (Script Properties)</h2></div>' +
              '<p style="font-size:12px;color:var(--muted);">Token & Client ID disimpan terenkripsi di Script Properties, tidak pernah dikirim mentah ke browser.</p>' +
              Object.keys(rahasia).map(function (k) {
                var r = rahasia[k];
                return '<div style="display:flex;gap:8px;align-items:end;margin-top:6px;">' +
                  '<div class="field" style="flex:1;"><label>' + esc(r.label) + ' <small style="color:var(--ok-ink);">' + (r.ada ? esc(r.samaran) : 'Belum diisi') + '</small></label>' +
                  '<input type="password" data-rah-inp="' + esc(k) + '" placeholder="Isi nilai baru (kosong = tetap, __HAPUS__ = hapus)"></div>' +
                  '<button type="button" class="btn-dark" data-rah-save="' + esc(k) + '">Simpan</button></div>';
              }).join('') +
            '</div>' +

            // Utilitas Migrasi Database Aman (gas-migrasi-database)
            '<div class="panel-card">' +
              '<div class="panel-head"><h2>Migrasi & Delta-Sync Spreadsheet</h2></div>' +
              '<p style="font-size:12px;color:var(--muted);">Impor data dari Spreadsheet lama secara read-only berbasis nama header & upsert idempoten tanpa menyentuh file lama.</p>' +
              '<div class="field"><label>URL atau ID Spreadsheet Sumber (Lama)</label><input id="inpMigSrc" placeholder="https://docs.google.com/spreadsheets/d/..."></div>' +
              '<div style="display:flex;gap:8px;">' +
                '<button type="button" id="btnMigDry" class="btn-outline" style="flex:1;justify-content:center;">1. Pindai (Dry-Run)</button>' +
                '<button type="button" id="btnMigRun" class="btn-coral" style="flex:1;justify-content:center;">2. Jalankan Migrasi</button>' +
              '</div>' +
              '<div id="hasilMig" style="font-size:12px;color:var(--muted);"></div>' +
            '</div>' +
          '</div>' : '') +

          (isAdmin() ? '<div class="panel-card">' +
            '<div class="panel-head"><h2>Manajemen Pengguna & Hak Akses RBAC (' + users.length + ')</h2><button type="button" class="btn-coral" id="btnTambahUser">+ Pengguna</button></div>' +
            '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Username</th><th>Nama</th><th>Peran</th><th>Status</th></tr></thead><tbody>' +
              users.map(function (u) {
                return '<tr><td><strong>' + esc(u.Username) + '</strong></td><td>' + esc(u.Nama_Tampil) + '</td><td><span class="status-badge st-info">' + esc(u.Peran) + '</span></td><td>' + esc(u.Status_Aktif) + '</td></tr>';
              }).join('') +
            '</tbody></table></div>' +
          '</div>' : '') +

          (isAdmin() && logs.length ? '<div class="panel-card"><div class="panel-head"><h2>Log Audit Terbaru (Redaksi Otomatis)</h2></div>' +
            '<div class="tbl-wrap"><table class="tbl-clean"><thead><tr><th>Waktu</th><th>User</th><th>Aksi</th><th>Ringkasan</th></tr></thead><tbody>' +
              logs.slice(0, 12).map(function (l) {
                return '<tr><td style="white-space:nowrap;">' + esc(String(l.Timestamp).slice(0, 19).replace('T', ' ')) + '</td><td>' + esc(l.Username) + '</td><td>' + esc(l.Aksi) + '</td><td>' + esc(l.Ringkasan_Perubahan) + '</td></tr>';
              }).join('') +
            '</tbody></table></div></div>' : '');

        ctx.nanti(function (el) {
          document.getElementById('formGantiPin').onsubmit = function (e) {
            e.preventDefault();
            var fd = new FormData(e.target);
            T('auth.gantiPin', { pinLama: fd.get('pinLama'), pinBaru: fd.get('pinBaru') }).then(function (r) {
              UI.toast(r.message); e.target.reset();
            }).catch(function (err) { UI.toast(err.message, true); });
          };
          var fSet = document.getElementById('formSettings');
          if (fSet) fSet.onsubmit = function (e) {
            e.preventDefault();
            var items = [];
            fSet.querySelectorAll('[data-set-key]').forEach(function (inp) {
              items.push({ kunci: inp.getAttribute('data-set-key'), nilai: inp.value });
            });
            T('pengaturan.simpan', { items: items }, { sesudah: [['pengaturan.get', {}], ['auth.boot', {}]] }).then(function (r) {
              UI.toast(r.message);
            }).catch(function (err) { UI.toast(err.message, true); });
          };
          var bClr = document.getElementById('btnClearCache');
          if (bClr) bClr.onclick = function () {
            API.panggil('sistem.bersihkanCache', {}).then(function (r) { Data.hapusSemua(); UI.toast(r.message); Router.muatUlang(); });
          };
          el.querySelectorAll('[data-rah-save]').forEach(function (b) {
            b.onclick = function () {
              var k = b.getAttribute('data-rah-save');
              var v = el.querySelector('[data-rah-inp="' + k + '"]').value;
              T('pengaturan.simpanRahasia', { key: k, value: v }, { sesudah: [['pengaturan.get', {}]] }).then(function (r) {
                UI.toast(r.message); Router.muatUlang();
              }).catch(function (err) { UI.toast(err.message, true); });
            };
          });
          var bMigDry = document.getElementById('btnMigDry'), bMigRun = document.getElementById('btnMigRun');
          if (bMigDry) {
            function runMig(dry) {
              var src = document.getElementById('inpMigSrc').value;
              T('migrasi.jalankan', { sourceId: src, dryRun: dry }).then(function (r) {
                document.getElementById('hasilMig').innerHTML = '<strong>' + esc(r.message) + '</strong><br>' +
                  (r.hasil || []).map(function (h) { return esc(h.target) + ': +' + h.inserted + ' baru, ' + h.updated + ' update, ' + h.skipped + ' lewati'; }).join('<br>');
                UI.toast(r.message);
              }).catch(function (err) { UI.toast(err.message, true); });
            }
            bMigDry.onclick = function () { runMig(true); };
            bMigRun.onclick = function () { if (confirm('Jalankan migrasi / delta-sync nyata ke database Portal Agronomi?')) runMig(false); };
          }
          var bUser = document.getElementById('btnTambahUser');
          if (bUser) bUser.onclick = function () {
            UI.modal('Tambah Akun Pengguna Portal',
              '<form id="formNewUser" class="form-grid">' +
                '<div class="field"><label>Username</label><input name="Username" required></div>' +
                '<div class="field"><label>Nama Tampil</label><input name="Nama_Tampil" required></div>' +
                '<div class="field"><label>Email (untuk Login Google)</label><input type="email" name="Email"></div>' +
                '<div class="field"><label>Peran RBAC</label><select name="Peran"><option>Admin</option><option>Supervisor</option><option>Karyawan</option></select></div>' +
                '<div class="field"><label>ID Karyawan Terkait (jika Karyawan)</label><input name="ID_Karyawan_Terkait" placeholder="AGR-003"></div>' +
                '<div class="field"><label>PIN Awal (Min 4 karakter)</label><input type="password" name="PIN_Baru" value="123456" required></div>' +
                '<div class="field full"><button type="submit" class="btn-coral btn-full">Buat Akun Pengguna</button></div>' +
              '</form>',
              function (body) {
                body.querySelector('#formNewUser').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = new FormData(e.target), p = {};
                  fd.forEach(function (v, k) { p[k] = v; });
                  T('pengguna.simpan', p, { sesudah: [['pengguna.list', {}]] }).then(function (r) {
                    UI.tutupModal(); UI.toast(r.message); Router.muatUlang();
                  }).catch(function (err) { UI.toast(err.message, true); });
                };
              }
            );
          };
        });
      });
    }
  });
})();
