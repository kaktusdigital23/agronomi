/**
 * demo.js — Adaptor Mode Demo Lokal (gas-scale-turbo2 §3.11) untuk pengujian instan tanpa GAS.
 * Otomatis aktif bila GAS_API_URL di config.js belum diisi.
 */
window.DemoServer = (function () {
  var KEY = 'pa_demo_db_v1';
  function todayStr() { return new Date().toISOString().slice(0, 10); }
  function addDays(dStr, n) {
    var d = new Date(dStr + 'T00:00:00');
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function seedDb() {
    var t = todayStr();
    var mIni = t.slice(0, 7);
    var mLalu = addDays(mIni + '-01', -15).slice(0, 7);
    var besok = addDays(t, 1);
    return {
      Master_Karyawan: [
        { id: 'AGR-001', ID_Karyawan: 'AGR-001', NIK: '3201010101900001', Nama_Lengkap: 'Ir. Budi Santoso', TMK: '2020-03-15', Jabatan: 'Kepala Bagian Agronomi', Status_Karyawan: 'Tetap', Jatah_Cuti_Tahunan: 12, Sisa_Cuti: 10, Email: 'budi@agronomi.id', No_HP: '081234567890', Status_Aktif: 'Aktif' },
        { id: 'AGR-002', ID_Karyawan: 'AGR-002', NIK: '3201010505940002', Nama_Lengkap: 'Siti Aminah, S.P.', TMK: '2021-07-01', Jabatan: 'Supervisor Lapangan', Status_Karyawan: 'Tetap', Jatah_Cuti_Tahunan: 12, Sisa_Cuti: 9, Email: 'siti@agronomi.id', No_HP: '081298765432', Status_Aktif: 'Aktif' },
        { id: 'AGR-003', ID_Karyawan: 'AGR-003', NIK: '3201011208980003', Nama_Lengkap: 'Rizky Pratama', TMK: '2023-01-10', Jabatan: 'Agronomis Riset Tanah', Status_Karyawan: 'Tetap', Jatah_Cuti_Tahunan: 12, Sisa_Cuti: 11, Email: 'rizky@agronomi.id', No_HP: '081311223344', Status_Aktif: 'Aktif' },
        { id: 'AGR-004', ID_Karyawan: 'AGR-004', NIK: '3201011903960004', Nama_Lengkap: 'Dewi Lestari, S.P.', TMK: '2022-05-20', Jabatan: 'Analis Hama & Penyakit', Status_Karyawan: 'Tetap', Jatah_Cuti_Tahunan: 12, Sisa_Cuti: 8, Email: 'dewi@agronomi.id', No_HP: '081522334455', Status_Aktif: 'Aktif' },
        { id: 'AGR-005', ID_Karyawan: 'AGR-005', NIK: '3201012411990005', Nama_Lengkap: 'Ahmad Fauzi', TMK: '2024-02-01', Jabatan: 'Mandor Pembibitan', Status_Karyawan: 'Kontrak', Jatah_Cuti_Tahunan: 12, Sisa_Cuti: 12, Email: 'fauzi@agronomi.id', No_HP: '081788990011', Status_Aktif: 'Aktif' },
        { id: 'AGR-006', ID_Karyawan: 'AGR-006', NIK: '3201010709010006', Nama_Lengkap: 'Nadia Putri', TMK: '2025-04-01', Jabatan: 'Staf Admin Agronomi', Status_Karyawan: 'Kontrak', Jatah_Cuti_Tahunan: 12, Sisa_Cuti: 12, Email: 'nadia@agronomi.id', No_HP: '081933445566', Status_Aktif: 'Aktif' }
      ],
      Absensi_Kegiatan: [
        { id: 'ABS-001', ID_Absensi: 'ABS-001', Tanggal: t, ID_Karyawan: 'AGR-001', Nama_Karyawan: 'Ir. Budi Santoso', Status_Kehadiran: 'Hadir', Jam_Catatan: '07:45', Catatan_Kegiatan: 'Review SOP pemupukan blok B2 dan validasi laporan mingguan', Diinput_Oleh: 'admin', Waktu_Input: t + 'T08:00:00Z' },
        { id: 'ABS-002', ID_Absensi: 'ABS-002', Tanggal: t, ID_Karyawan: 'AGR-002', Nama_Karyawan: 'Siti Aminah, S.P.', Status_Kehadiran: 'Hadir (DT)', Jam_Catatan: '08:35', Catatan_Kegiatan: 'Monitoring kelembapan tanah area pembibitan utara', Diinput_Oleh: 'admin', Waktu_Input: t + 'T08:40:00Z' },
        { id: 'ABS-003', ID_Absensi: 'ABS-003', Tanggal: t, ID_Karyawan: 'AGR-003', Nama_Karyawan: 'Rizky Pratama', Status_Kehadiran: 'Cuti', Jam_Catatan: '-', Catatan_Kegiatan: 'Cuti Tahunan — Keperluan keluarga', Diinput_Oleh: 'admin', Waktu_Input: t + 'T07:30:00Z' },
        { id: 'ABS-004', ID_Absensi: 'ABS-004', Tanggal: t, ID_Karyawan: 'AGR-004', Nama_Karyawan: 'Dewi Lestari, S.P.', Status_Kehadiran: 'Hadir', Jam_Catatan: '07:50', Catatan_Kegiatan: 'Pengamatan serangan hama ulat daun pada blok C1', Diinput_Oleh: 'admin', Waktu_Input: t + 'T08:05:00Z' },
        { id: 'ABS-005', ID_Absensi: 'ABS-005', Tanggal: t, ID_Karyawan: 'AGR-005', Nama_Karyawan: 'Ahmad Fauzi', Status_Kehadiran: 'PC', Jam_Catatan: '14:30', Catatan_Kegiatan: 'Selesai penyemaian 1.200 bibit unggul, izin pulang cepat urusan keluarga', Diinput_Oleh: 'admin', Waktu_Input: t + 'T14:35:00Z' },
        { id: 'ABS-006', ID_Absensi: 'ABS-006', Tanggal: addDays(t, -1), ID_Karyawan: 'AGR-001', Nama_Karyawan: 'Ir. Budi Santoso', Status_Kehadiran: 'Hadir', Jam_Catatan: '07:55', Catatan_Kegiatan: 'Rapat koordinasi panen kuartal bersama manajemen kebun', Diinput_Oleh: 'admin', Waktu_Input: t + 'T09:00:00Z' },
        { id: 'ABS-007', ID_Absensi: 'ABS-007', Tanggal: mLalu + '-18', ID_Karyawan: 'AGR-004', Nama_Karyawan: 'Dewi Lestari, S.P.', Status_Kehadiran: 'Sakit', Jam_Catatan: '-', Catatan_Kegiatan: 'Izin sakit demam disertai surat dokter', Diinput_Oleh: 'admin', Waktu_Input: mLalu + '-18T08:00:00Z' }
      ],
      Data_Cuti: [
        { id: 'CUT-001', ID_Cuti: 'CUT-001', ID_Karyawan: 'AGR-003', Nama_Karyawan: 'Rizky Pratama', Jenis_Cuti: 'Cuti Tahunan', Kategori_Khusus: '', Tanggal_Mulai: t, Tanggal_Selesai: t, Tanggal_Masuk_Kembali: besok, Jumlah_Hari: 1, Potong_Jatah: 'YA', Status_Persetujuan: 'Disetujui', Keterangan: 'Keperluan keluarga di luar kota', Diinput_Oleh: 'admin', Waktu_Input: t + 'T07:00:00Z' },
        { id: 'CUT-002', ID_Cuti: 'CUT-002', ID_Karyawan: 'AGR-004', Nama_Karyawan: 'Dewi Lestari, S.P.', Jenis_Cuti: 'Cuti Khusus', Kategori_Khusus: 'Menikah', Tanggal_Mulai: addDays(t, -10), Tanggal_Selesai: addDays(t, -8), Tanggal_Masuk_Kembali: addDays(t, -7), Jumlah_Hari: 3, Potong_Jatah: 'TIDAK', Status_Persetujuan: 'Disetujui', Keterangan: 'Cuti pernikahan karyawan (tidak memotong jatah tahunan)', Diinput_Oleh: 'admin', Waktu_Input: t + 'T07:00:00Z' },
        { id: 'CUT-003', ID_Cuti: 'CUT-003', ID_Karyawan: 'AGR-005', Nama_Karyawan: 'Ahmad Fauzi', Jenis_Cuti: 'Cuti Tahunan', Kategori_Khusus: '', Tanggal_Mulai: addDays(t, 4), Tanggal_Selesai: addDays(t, 5), Tanggal_Masuk_Kembali: addDays(t, 6), Jumlah_Hari: 2, Potong_Jatah: 'YA', Status_Persetujuan: 'Menunggu', Keterangan: 'Rencana pulang kampung', Diinput_Oleh: 'karyawan', Waktu_Input: t + 'T09:15:00Z' }
      ],
      Arsip_Berkas: [
        { id: 'ARS-001', ID_Berkas: 'ARS-001', Target_Karyawan: 'UMUM', Nama_Target: 'Umum Divisi', Kategori_Berkas: 'SOP/Umum', Nama_File: 'SOP_Pemupukan_Agronomi_2026.pdf', Ekstensi: '.pdf', Ukuran_KB: 1240, Drive_File_ID: 'demo_pdf_1', Link_File: '#arsip-demo', Keterangan: 'Panduan standar dosis pemupukan blok A-D', Tanggal_Unggah: t + 'T08:15:00Z', Diunggah_Oleh: 'admin' },
        { id: 'ARS-002', ID_Berkas: 'ARS-002', Target_Karyawan: 'AGR-002', Nama_Target: 'Siti Aminah, S.P.', Kategori_Berkas: 'Kontrak/SK', Nama_File: 'SK_Penugasan_Supervisor_Siti.docx', Ekstensi: '.docx', Ukuran_KB: 480, Drive_File_ID: 'demo_doc_1', Link_File: '#arsip-demo', Keterangan: 'SK Pengangkatan Koordinator Lapangan', Tanggal_Unggah: addDays(t, -3) + 'T10:00:00Z', Diunggah_Oleh: 'admin' },
        { id: 'ARS-003', ID_Berkas: 'ARS-003', Target_Karyawan: 'UMUM', Nama_Target: 'Umum Divisi', Kategori_Berkas: 'Laporan Lapangan', Nama_File: 'Rekap_Produktivitas_Bibit_Q4.xlsx', Ekstensi: '.xlsx', Ukuran_KB: 865, Drive_File_ID: 'demo_xls_1', Link_File: '#arsip-demo', Keterangan: 'Data spreadsheet produksi pembibitan', Tanggal_Unggah: addDays(t, -5) + 'T14:20:00Z', Diunggah_Oleh: 'admin' }
      ],
      DE_Template: [
        { id: 'DET-001', kode: 'SK-CUTI', nama: 'Surat Keterangan Izin Cuti Resmi', modul: 'Cuti', engine: 'docs', fileId: 'demo-doc-tpl-1', bidang: JSON.stringify([{ kunci: 'NAMA_KARYAWAN', label: 'Nama Karyawan', tipe: 'text' }, { kunci: 'JABATAN', label: 'Jabatan', tipe: 'text' }, { kunci: 'PERIODE_CUTI', label: 'Periode Cuti', tipe: 'text' }, { kunci: 'KEPERLUAN', label: 'Keperluan', tipe: 'textarea' }]), slotTtd: JSON.stringify([{ slot: 1, label: 'Kepala Bagian Agronomi' }]), keluaran: 'PDF', versi: 1, aktif: 'YA' }
      ],
      DE_Pejabat: [
        { id: 'PJB-001', nama: 'Ir. Budi Santoso', gelar: 'M.Agr.', nip: '199001012020031001', jabatan: 'Kepala Bagian Agronomi', email: 'budi@agronomi.id', pin: '123456', aktif: 'YA' }
      ],
      DE_Dokumen: [
        { id: 'DOK-001', templateId: 'DET-001', versi: 1, nomor: '001/AGR/XII/2026', status: 'TERBIT', dataIsian: JSON.stringify({ NAMA_KARYAWAN: 'Rizky Pratama', JABATAN: 'Agronomis Riset Tanah', PERIODE_CUTI: t, KEPERLUAN: 'Keperluan keluarga' }), kodeVerifikasi: 'AGR89XKQ27LMN45PQW21', hashPdf: 'e3b0c44298fc1c149afbf4c8996fb924', berkas: JSON.stringify({ pejabat: 'Ir. Budi Santoso', hmac: 'DEMO_HMAC_OK', pdfUrl: '#demo-pdf' }), dibuat: t + 'T07:00:00Z', terbit: t + 'T07:10:00Z', oleh: 'admin' }
      ],
      CRM_Kontak: [
        { id: 'KTK-001', KontakID: 'KTK-001', Nama: 'Ir. Budi Santoso', Email: 'budi@agronomi.id', NoWA: '081234567890', Segmen: 'Karyawan Agronomi', Tag: 'Tetap', StatusWA: 'Terdaftar', OptOut: 'TIDAK', Catatan: 'Pimpinan Divisi' },
        { id: 'KTK-002', KontakID: 'KTK-002', Nama: 'Siti Aminah, S.P.', Email: 'siti@agronomi.id', NoWA: '081298765432', Segmen: 'Karyawan Agronomi', Tag: 'Tetap', StatusWA: 'Terdaftar', OptOut: 'TIDAK', Catatan: '' },
        { id: 'KTK-003', KontakID: 'KTK-003', Nama: 'Ahmad Fauzi', Email: 'fauzi@agronomi.id', NoWA: '081788990011', Segmen: 'Karyawan Agronomi', Tag: 'Kontrak', StatusWA: 'Terdaftar', OptOut: 'TIDAK', Catatan: '' }
      ],
      AntrianNotif: [
        { id: 'ANT-001', AntrianID: 'ANT-001', Kanal: 'WA', Tujuan: '6281311223344', NamaPenerima: 'Rizky Pratama', Subjek: 'Cuti Disetujui', Pesan: 'Pengajuan Cuti Tahunan Anda telah DISETUJUI.', Event: 'CUTI_DISETUJUI', Status: 'Terkirim', DibuatPada: t + 'T07:05:00Z' }
      ],
      BlastWA: [],
      ST_Template: [
        { id: 'ST-DEFAULT', kode: 'TANDA_TERIMA', nama: 'Tanda Terima Agronomi (Bawaan)', jenis: 'STRUK', lebar: 32, versi: 1, aktif: 'YA', isi: '[C][B][2]PORTAL AGRONOMI\n[C]{{INSTITUSI_ALAMAT}}\n[=]\n[LR]No. Bukti||{{NOTA}}\n[LR]Tanggal||{{TANGGAL}} {{JAM}}\n[LR]Petugas||{{PETUGAS}}\n[-]\n[LR]Karyawan||{{NAMA}}\n[LR]Jabatan||{{JABATAN}}\n[LR]Jenis||{{JENIS}}\n{{?PERIODE}}[LR]Periode||{{PERIODE}}{{/PERIODE}}\n{{?JUMLAH_HARI}}[LR]Durasi||{{JUMLAH_HARI}} Hari Kerja{{/JUMLAH_HARI}}\n{{?MASUK_KEMBALI}}[LR]Masuk Lagi||{{MASUK_KEMBALI}}{{/MASUK_KEMBALI}}\n[-]\n[C][BOX]{{STATUS|kapital}}\n{{?CATATAN}}[L]Ket: {{CATATAN}}{{/CATATAN}}\n[QR]{{URL_VERIFIKASI}}\n[BAR]{{NOTA}}\n[C]Scan QR untuk verifikasi keaslian\n[FEED][CUT]' }
      ],
      Pengaturan: [
        { id: 'NAMA_INSTITUSI', kunci: 'NAMA_INSTITUSI', nilai: 'Divisi Agronomi Nusantara', label: 'Nama Divisi / Instansi', publik: 'YA' },
        { id: 'ALAMAT_INSTITUSI', kunci: 'ALAMAT_INSTITUSI', nilai: 'Kebun Riset & Operasional Agronomi', label: 'Alamat Instansi', publik: 'YA' },
        { id: 'HARI_KERJA_SABTU', kunci: 'HARI_KERJA_SABTU', nilai: 'TIDAK', label: 'Sabtu Dihitung Hari Kerja Cuti', publik: 'YA' },
        { id: 'NOTIF_WA_AKTIF', kunci: 'NOTIF_WA_AKTIF', nilai: 'YA', label: 'Aktifkan Antrean WhatsApp (Fonnte)', publik: 'YA' },
        { id: 'NOTIF_EMAIL_AKTIF', kunci: 'NOTIF_EMAIL_AKTIF', nilai: 'YA', label: 'Aktifkan Notifikasi Email', publik: 'YA' }
      ],
      Pengguna_Akses: [
        { id: 'USR-001', ID_User: 'USR-001', Username: 'admin', Nama_Tampil: 'Admin Agronomi', Email: 'admin@agronomi.id', Peran: 'Admin', ID_Karyawan_Terkait: '', Status_Aktif: 'Aktif' },
        { id: 'USR-002', ID_User: 'USR-002', Username: 'supervisor', Nama_Tampil: 'Ir. Budi Santoso', Email: 'budi@agronomi.id', Peran: 'Supervisor', ID_Karyawan_Terkait: 'AGR-001', Status_Aktif: 'Aktif' },
        { id: 'USR-003', ID_User: 'USR-003', Username: 'karyawan', Nama_Tampil: 'Rizky Pratama', Email: 'rizky@agronomi.id', Peran: 'Karyawan', ID_Karyawan_Terkait: 'AGR-003', Status_Aktif: 'Aktif' }
      ],
      Log_Aktivitas: [
        { id: 'LOG-1', Timestamp: t + 'T07:05:00Z', Username: 'admin', Peran: 'Admin', Aksi: 'DEMO_INIT', Modul: 'Sistem', Ringkasan_Perubahan: 'Inisialisasi database demo lokal' }
      ]
    };
  }

  function loadDb() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { }
    var d = seedDb();
    saveDb(d);
    return d;
  }
  function saveDb(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } }

  function calcDays(m, s, sabtu) {
    var d1 = new Date(m + 'T00:00:00'), d2 = new Date(s + 'T00:00:00'), out = [], g = 0;
    while (d1 <= d2 && g < 120) {
      var w = d1.getDay();
      if (w !== 0 && (sabtu || w !== 6)) out.push(d1.toISOString().slice(0, 10));
      d1.setDate(d1.getDate() + 1); g++;
    }
    return out;
  }

  function menuByRole(peran) {
    return [
      { id: 'dashboard', label: 'Dashboard', ikon: 'grid', roles: ['Admin', 'Supervisor', 'Karyawan'] },
      { id: 'arsip', label: 'Arsip Berkas', ikon: 'folder', roles: ['Admin', 'Supervisor', 'Karyawan'] },
      { id: 'absensi', label: 'Absensi & Kegiatan', ikon: 'check', roles: ['Admin', 'Supervisor', 'Karyawan'] },
      { id: 'cuti', label: 'Manajemen Cuti', ikon: 'calendar', roles: ['Admin', 'Supervisor', 'Karyawan'] },
      { id: 'karyawan', label: 'Master Karyawan', ikon: 'users', roles: ['Admin', 'Supervisor', 'Karyawan'] },
      { id: 'laporan', label: 'Pusat Laporan', ikon: 'chart', roles: ['Admin', 'Supervisor', 'Karyawan'] },
      { id: 'dokumen', label: 'Doc Engine QR', ikon: 'doc', roles: ['Admin', 'Supervisor'] },
      { id: 'notifcrm', label: 'Notif WA & CRM', ikon: 'wa', roles: ['Admin', 'Supervisor'] },
      { id: 'struk', label: 'Cetak Thermal', ikon: 'printer', roles: ['Admin', 'Supervisor'] },
      { id: 'pengaturan', label: 'Pengaturan', ikon: 'settings', roles: ['Admin', 'Supervisor', 'Karyawan'] }
    ].filter(function (m) { return m.roles.indexOf(peran) !== -1; });
  }

  function execAction(action, payload, token) {
    var db = loadDb();
    var t = todayStr();
    var user = null;
    if (token && token.indexOf('DEMO:') === 0) {
      try { user = JSON.parse(atob(token.slice(5))); } catch (e) { }
    }
    function needAuth() {
      if (!user) throw { code: 'AUTH_REQUIRED', message: 'Silakan login terlebih dahulu.' };
      return user;
    }
    function filterKar(rows) {
      if (user && user.peran === 'Karyawan' && user.karyawanId) {
        return rows.filter(function (r) { return r.ID_Karyawan === user.karyawanId || r.id === user.karyawanId; });
      }
      return rows;
    }

    if (action === 'auth.config') {
      return { app: 'Portal Agronomi', versi: '1.0.0-demo', googleClientId: '', branding: { NAMA_INSTITUSI: 'Divisi Agronomi Nusantara' } };
    }
    if (action === 'auth.login') {
      var un = String(payload.username || '').toLowerCase().trim();
      var found = db.Pengguna_Akses.filter(function (u) { return u.Username === un; })[0];
      if (!found && un === 'darurat') found = { id: 'USR-DARURAT', Username: 'darurat', Nama_Tampil: 'Admin Darurat', Peran: 'Admin', ID_Karyawan_Terkait: '' };
      if (!found) throw { code: 'AUTH_FAILED', message: 'Username tidak ditemukan (Demo: admin, supervisor, karyawan).' };
      var me = { id: found.id, username: found.Username, nama: found.Nama_Tampil, peran: found.Peran, karyawanId: found.ID_Karyawan_Terkait || '', email: found.Email || '' };
      return { token: 'DEMO:' + btoa(JSON.stringify(me)), me: me };
    }
    if (action === 'auth.boot') {
      needAuth();
      return {
        me: user,
        menu: menuByRole(user.peran),
        branding: { NAMA_INSTITUSI: 'Divisi Agronomi Nusantara', ALAMAT_INSTITUSI: 'Kebun Riset & Operasional Agronomi' },
        badge: {
          cutiMenunggu: db.Data_Cuti.filter(function (c) { return c.Status_Persetujuan === 'Menunggu'; }).length,
          dokumenMenunggu: db.DE_Dokumen.filter(function (d) { return d.status === 'MENUNGGU_TTD'; }).length,
          antrianNotif: db.AntrianNotif.filter(function (a) { return a.Status === 'Antri'; }).length
        },
        struk: { templates: db.ST_Template, printer: { lebar: 58, metode: 'dialog', autoCut: true, rangkap: 1 } }
      };
    }
    if (action === 'dash.ringkasan') {
      needAuth();
      var viewKar = filterKar(db.Master_Karyawan.filter(function (k) { return k.Status_Aktif === 'Aktif'; }));
      var viewAbs = filterKar(db.Absensi_Kegiatan);
      var viewCuti = filterKar(db.Data_Cuti);
      var absToday = viewAbs.filter(function (a) { return a.Tanggal === t; });
      var hadir = absToday.filter(function (a) { return a.Status_Kehadiran === 'Hadir' || a.Status_Kehadiran === 'Hadir (DT)' || a.Status_Kehadiran === 'PC'; });
      var cutiAktif = viewCuti.filter(function (c) { return c.Status_Persetujuan === 'Disetujui' && c.Tanggal_Mulai <= t && c.Tanggal_Selesai >= t; });
      var besok = addDays(t, 1);
      var masukBesok = viewCuti.filter(function (c) { return c.Status_Persetujuan === 'Disetujui' && c.Tanggal_Masuk_Kembali === besok; });
      var dtPc = viewAbs.filter(function (a) { return a.Tanggal.slice(0, 7) === t.slice(0, 7) && (a.Status_Kehadiran === 'Hadir (DT)' || a.Status_Kehadiran === 'PC'); });
      var totalSisa = viewKar.reduce(function (s, k) { return s + Number(k.Sisa_Cuti || 0); }, 0);
      var rata = viewKar.length ? Math.round((totalSisa / viewKar.length) * 10) / 10 : 0;
      var arsip = user.peran === 'Karyawan' ? db.Arsip_Berkas.filter(function (f) { return f.Target_Karyawan === 'UMUM' || f.Target_Karyawan === user.karyawanId; }) : db.Arsip_Berkas;

      var list = viewAbs.slice().sort(function (a, b) { return b.Tanggal.localeCompare(a.Tanggal); });
      if (payload.filter === 'Hadir') list = list.filter(function (a) { return a.Status_Kehadiran === 'Hadir'; });
      else if (payload.filter === 'DT_PC') list = list.filter(function (a) { return a.Status_Kehadiran === 'Hadir (DT)' || a.Status_Kehadiran === 'PC'; });
      else if (payload.filter === 'CUTI_SAKIT') list = list.filter(function (a) { return a.Status_Kehadiran === 'Cuti' || a.Status_Kehadiran === 'Sakit'; });

      var karMap = {};
      db.Master_Karyawan.forEach(function (k) { karMap[k.ID_Karyawan] = k; });
      return {
        today: t,
        kpi: {
          hadirHariIni: hadir.length, totalKaryawan: viewKar.length,
          persenHadir: Math.min(100, Math.round((hadir.length / Math.max(1, viewKar.length)) * 100)),
          avatarHadir: viewKar.slice(0, 4).map(function (k) { return k.Nama_Lengkap; }),
          cutiAktif: cutiAktif.length,
          cutiMenunggu: viewCuti.filter(function (c) { return c.Status_Persetujuan === 'Menunggu'; }).length,
          rataSisaCuti: rata,
          avatarCuti: cutiAktif.map(function (c) { return c.Nama_Karyawan; }),
          totalArsip: arsip.length,
          arsipBulanIni: arsip.length,
          ekstensiRingkas: {
            pdf: arsip.filter(function (f) { return f.Ekstensi === '.pdf'; }).length,
            doc: arsip.filter(function (f) { return /\.docx?$/.test(f.Ekstensi); }).length,
            xls: arsip.filter(function (f) { return /\.xlsx?$/.test(f.Ekstensi); }).length
          }
        },
        spotlight: {
          cutiAktifList: cutiAktif, masukBesokList: masukBesok,
          dtPcCount: dtPc.length,
          dtCount: dtPc.filter(function (a) { return a.Status_Kehadiran === 'Hadir (DT)'; }).length,
          pcCount: dtPc.filter(function (a) { return a.Status_Kehadiran === 'PC'; }).length
        },
        aktivitasTerbaru: list.slice(0, 15).map(function (a) {
          return Object.assign({}, a, { Jabatan: (karMap[a.ID_Karyawan] || {}).Jabatan || 'Staf Agronomi' });
        })
      };
    }
    if (action === 'dash.cari') {
      needAuth();
      var q = String(payload.q || '').toLowerCase();
      return {
        karyawan: filterKar(db.Master_Karyawan).filter(function (k) { return (k.Nama_Lengkap + ' ' + k.NIK + ' ' + k.Jabatan).toLowerCase().indexOf(q) !== -1; }),
        absensi: filterKar(db.Absensi_Kegiatan).filter(function (a) { return (a.Nama_Karyawan + ' ' + a.Catatan_Kegiatan).toLowerCase().indexOf(q) !== -1; }),
        arsip: db.Arsip_Berkas.filter(function (f) { return (f.Nama_File + ' ' + f.Nama_Target).toLowerCase().indexOf(q) !== -1; }),
        cuti: filterKar(db.Data_Cuti).filter(function (c) { return (c.Nama_Karyawan + ' ' + c.Jenis_Cuti).toLowerCase().indexOf(q) !== -1; })
      };
    }
    if (action === 'karyawan.list') {
      needAuth();
      return filterKar(db.Master_Karyawan).map(function (k) {
        var yr = new Date().getFullYear() - Number(String(k.TMK || t).slice(0, 4));
        return Object.assign({}, k, { Masa_Kerja: Math.max(0, yr) + ' thn' });
      });
    }
    if (action === 'karyawan.simpan') {
      needAuth();
      if (payload.id) {
        db.Master_Karyawan = db.Master_Karyawan.map(function (k) { return k.id === payload.id ? Object.assign({}, k, payload) : k; });
      } else {
        var cid = 'AGR-' + String(db.Master_Karyawan.length + 1).padStart(3, '0');
        db.Master_Karyawan.push(Object.assign({}, payload, { id: cid, ID_Karyawan: cid, Sisa_Cuti: Number(payload.Jatah_Cuti_Tahunan || 12), Status_Aktif: 'Aktif' }));
      }
      saveDb(db);
      return { message: 'Data karyawan disimpan (Mode Demo).' };
    }
    if (action === 'karyawan.resetKuota') {
      needAuth();
      db.Master_Karyawan.forEach(function (k) { if (k.Status_Aktif === 'Aktif') k.Sisa_Cuti = Number(k.Jatah_Cuti_Tahunan || 12); });
      saveDb(db);
      return { message: 'Kuota cuti seluruh karyawan aktif berhasil direset.' };
    }
    if (action === 'absensi.list') {
      needAuth();
      return filterKar(db.Absensi_Kegiatan).slice().sort(function (a, b) { return b.Tanggal.localeCompare(a.Tanggal); });
    }
    if (action === 'absensi.simpan') {
      needAuth();
      var kar = db.Master_Karyawan.filter(function (k) { return k.ID_Karyawan === payload.ID_Karyawan; })[0];
      var ex = db.Absensi_Kegiatan.filter(function (a) { return a.ID_Karyawan === payload.ID_Karyawan && a.Tanggal === payload.Tanggal; })[0];
      if (ex && !payload.timpa) throw { code: 'DUPLICATE', message: 'Absensi tanggal ini sudah ada. Centang mode perbarui untuk menimpa.' };
      if (ex) {
        Object.assign(ex, payload);
      } else {
        var aid = 'ABS-' + Math.random().toString(36).slice(2, 7).toUpperCase();
        db.Absensi_Kegiatan.unshift(Object.assign({}, payload, { id: aid, ID_Absensi: aid, Nama_Karyawan: kar ? kar.Nama_Lengkap : '-', Diinput_Oleh: user.username, Waktu_Input: new Date().toISOString() }));
      }
      saveDb(db);
      return { message: 'Absensi tersimpan (Mode Demo).' };
    }
    if (action === 'absensi.simpanMassal') {
      needAuth();
      (payload.items || []).forEach(function (it) {
        var kar = db.Master_Karyawan.filter(function (k) { return k.ID_Karyawan === it.ID_Karyawan; })[0];
        var ex = db.Absensi_Kegiatan.filter(function (a) { return a.ID_Karyawan === it.ID_Karyawan && a.Tanggal === payload.Tanggal; })[0];
        if (ex) Object.assign(ex, it);
        else {
          var aid = 'ABS-' + Math.random().toString(36).slice(2, 7).toUpperCase();
          db.Absensi_Kegiatan.unshift({ id: aid, ID_Absensi: aid, Tanggal: payload.Tanggal, ID_Karyawan: it.ID_Karyawan, Nama_Karyawan: kar ? kar.Nama_Lengkap : '-', Status_Kehadiran: it.Status_Kehadiran, Jam_Catatan: it.Jam_Catatan || '', Catatan_Kegiatan: it.Catatan_Kegiatan || '', Diinput_Oleh: user.username, Waktu_Input: new Date().toISOString() });
        }
      });
      saveDb(db);
      return { message: 'Absensi massal berhasil disimpan (Mode Demo).' };
    }
    if (action === 'absensi.hapus') {
      needAuth();
      db.Absensi_Kegiatan = db.Absensi_Kegiatan.filter(function (a) { return a.id !== payload.id; });
      saveDb(db);
      return { message: 'Catatan absensi dihapus.' };
    }
    if (action === 'cuti.list') {
      needAuth();
      return filterKar(db.Data_Cuti).slice().sort(function (a, b) { return b.Tanggal_Mulai.localeCompare(a.Tanggal_Mulai); });
    }
    if (action === 'cuti.simpan') {
      needAuth();
      var kid = user.peran === 'Karyawan' ? (user.karyawanId || payload.ID_Karyawan) : payload.ID_Karyawan;
      var kObj = db.Master_Karyawan.filter(function (k) { return k.ID_Karyawan === kid; })[0];
      var hari = calcDays(payload.Tanggal_Mulai, payload.Tanggal_Selesai, false);
      var potong = payload.Jenis_Cuti === 'Cuti Tahunan' ? 'YA' : 'TIDAK';
      var st = user.peran === 'Karyawan' ? 'Menunggu' : (payload.Status_Persetujuan || 'Disetujui');
      if (potong === 'YA' && st === 'Disetujui' && kObj.Sisa_Cuti < hari.length) {
        throw { code: 'QUOTA_EXCEEDED', message: 'Sisa cuti tahunan tidak mencukupi.' };
      }
      if (potong === 'YA' && st === 'Disetujui') kObj.Sisa_Cuti -= hari.length;
      var cutId = 'CUT-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      var mk = addDays(payload.Tanggal_Selesai, 1);
      var row = {
        id: cutId, ID_Cuti: cutId, ID_Karyawan: kObj.ID_Karyawan, Nama_Karyawan: kObj.Nama_Lengkap,
        Jenis_Cuti: payload.Jenis_Cuti, Kategori_Khusus: payload.Kategori_Khusus || '',
        Tanggal_Mulai: payload.Tanggal_Mulai, Tanggal_Selesai: payload.Tanggal_Selesai,
        Tanggal_Masuk_Kembali: mk, Jumlah_Hari: hari.length, Potong_Jatah: potong,
        Status_Persetujuan: st, Keterangan: payload.Keterangan || '', Diinput_Oleh: user.username
      };
      db.Data_Cuti.unshift(row);
      if (st === 'Disetujui') {
        hari.forEach(function (tgl) {
          if (!db.Absensi_Kegiatan.some(function (a) { return a.ID_Karyawan === kObj.ID_Karyawan && a.Tanggal === tgl; })) {
            db.Absensi_Kegiatan.unshift({ id: 'ABS-' + Math.random().toString(36).slice(2, 7), Tanggal: tgl, ID_Karyawan: kObj.ID_Karyawan, Nama_Karyawan: kObj.Nama_Lengkap, Status_Kehadiran: 'Cuti', Jam_Catatan: '-', Catatan_Kegiatan: row.Jenis_Cuti });
          }
        });
      }
      saveDb(db);
      return { id: cutId, message: row.Jenis_Cuti + ' (' + hari.length + ' hari) dicatat (' + st + ').' };
    }
    if (action === 'cuti.ubahStatus') {
      needAuth();
      var cObj = db.Data_Cuti.filter(function (c) { return c.id === payload.id; })[0];
      var kC = db.Master_Karyawan.filter(function (k) { return k.ID_Karyawan === cObj.ID_Karyawan; })[0];
      if (cObj.Potong_Jatah === 'YA') {
        if (cObj.Status_Persetujuan !== 'Disetujui' && payload.status === 'Disetujui') kC.Sisa_Cuti -= Number(cObj.Jumlah_Hari);
        if (cObj.Status_Persetujuan === 'Disetujui' && payload.status !== 'Disetujui') kC.Sisa_Cuti += Number(cObj.Jumlah_Hari);
      }
      cObj.Status_Persetujuan = payload.status;
      saveDb(db);
      return { message: 'Status cuti diubah menjadi ' + payload.status };
    }
    if (action === 'arsip.list') {
      needAuth();
      return db.Arsip_Berkas;
    }
    if (action === 'arsip.unggah') {
      needAuth();
      var kTarget = db.Master_Karyawan.filter(function (k) { return k.ID_Karyawan === payload.Target_Karyawan; })[0];
      var fid = 'ARS-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      var ext = (payload.namaFile.match(/(\.[a-z0-9]+)$/i) || ['.pdf'])[1].toLowerCase();
      db.Arsip_Berkas.unshift({
        id: fid, ID_Berkas: fid, Target_Karyawan: payload.Target_Karyawan,
        Nama_Target: kTarget ? kTarget.Nama_Lengkap : 'Umum Divisi',
        Kategori_Berkas: payload.Kategori_Berkas, Nama_File: payload.namaFile,
        Ekstensi: ext, Ukuran_KB: Math.max(12, Math.round(String(payload.base64 || '').length / 1370)),
        Drive_File_ID: 'demo_' + fid, Link_File: '#arsip-demo', Keterangan: payload.Keterangan || '',
        Tanggal_Unggah: new Date().toISOString(), Diunggah_Oleh: user.username
      });
      saveDb(db);
      return { message: 'Berkas "' + payload.namaFile + '" disimpan di simulasi Drive.' };
    }
    if (action === 'arsip.hapus') {
      needAuth();
      db.Arsip_Berkas = db.Arsip_Berkas.filter(function (f) { return f.id !== payload.id; });
      saveDb(db);
      return { message: 'Berkas dihapus.' };
    }
    if (action === 'laporan.rekap') {
      needAuth();
      var absF = filterKar(db.Absensi_Kegiatan).filter(function (a) {
        if (payload.karyawanId && payload.karyawanId !== 'Semua' && a.ID_Karyawan !== payload.karyawanId) return false;
        if (payload.status && payload.status !== 'Semua' && a.Status_Kehadiran !== payload.status) return false;
        if (payload.dari && a.Tanggal < payload.dari) return false;
        if (payload.sampai && a.Tanggal > payload.sampai) return false;
        return true;
      });
      var komp = { 'Hadir': 0, 'Hadir (DT)': 0, 'PC': 0, 'Sakit': 0, 'Cuti': 0 };
      absF.forEach(function (a) { if (komp[a.Status_Kehadiran] !== undefined) komp[a.Status_Kehadiran]++; });
      var trenMap = {};
      filterKar(db.Absensi_Kegiatan).forEach(function (a) {
        var b = a.Tanggal.slice(0, 7);
        if (!trenMap[b]) trenMap[b] = { bulan: b, Hadir: 0, DT: 0, PC: 0, Sakit: 0, Cuti: 0 };
        if (a.Status_Kehadiran === 'Hadir') trenMap[b].Hadir++;
        else if (a.Status_Kehadiran === 'Hadir (DT)') trenMap[b].DT++;
        else if (a.Status_Kehadiran === 'PC') trenMap[b].PC++;
        else if (a.Status_Kehadiran === 'Sakit') trenMap[b].Sakit++;
        else if (a.Status_Kehadiran === 'Cuti') trenMap[b].Cuti++;
      });
      var cutiMap = {};
      filterKar(db.Data_Cuti).filter(function (c) { return c.Status_Persetujuan === 'Disetujui'; }).forEach(function (c) {
        var b = c.Tanggal_Mulai.slice(0, 7);
        if (!cutiMap[b]) cutiMap[b] = { bulan: b, Tahunan: 0, Khusus: 0 };
        if (c.Jenis_Cuti === 'Cuti Tahunan') cutiMap[b].Tahunan += Number(c.Jumlah_Hari);
        else cutiMap[b].Khusus += Number(c.Jumlah_Hari);
      });
      var rekapCuti = filterKar(db.Master_Karyawan).map(function (k) {
        var cs = db.Data_Cuti.filter(function (c) { return c.ID_Karyawan === k.ID_Karyawan && c.Status_Persetujuan === 'Disetujui'; });
        return {
          ID_Karyawan: k.ID_Karyawan, Nama_Lengkap: k.Nama_Lengkap, Jabatan: k.Jabatan,
          Jatah_Cuti_Tahunan: k.Jatah_Cuti_Tahunan,
          Terpakai_Tahunan: cs.filter(function (c) { return c.Jenis_Cuti === 'Cuti Tahunan'; }).reduce(function (s, c) { return s + Number(c.Jumlah_Hari); }, 0),
          Terpakai_Khusus: cs.filter(function (c) { return c.Jenis_Cuti === 'Cuti Khusus'; }).reduce(function (s, c) { return s + Number(c.Jumlah_Hari); }, 0),
          Sisa_Cuti: k.Sisa_Cuti,
          Cuti_Terakhir: cs[0] ? (cs[0].Tanggal_Mulai + ' s/d ' + cs[0].Tanggal_Selesai) : '-',
          Masuk_Kembali: cs[0] ? cs[0].Tanggal_Masuk_Kembali : '-'
        };
      });
      return {
        periode: { dari: payload.dari || t.slice(0, 7) + '-01', sampai: payload.sampai || t },
        komposisi: komp,
        trenBulanan: Object.keys(trenMap).sort().map(function (k) { return trenMap[k]; }),
        trenCuti: Object.keys(cutiMap).sort().map(function (k) { return cutiMap[k]; }),
        rekapAbsensi: absF,
        rekapCuti: rekapCuti
      };
    }
    if (action === 'de.list') {
      needAuth();
      return { templates: db.DE_Template, pejabat: db.DE_Pejabat, dokumen: db.DE_Dokumen };
    }
    if (action === 'de.buatDokumen') {
      needAuth();
      var did = 'DOK-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      var nom = '00' + (db.DE_Dokumen.length + 1) + '/AGR/XII/2026';
      var kv = 'AGR' + Math.random().toString(36).slice(2, 12).toUpperCase();
      db.DE_Dokumen.unshift({ id: did, templateId: payload.templateId, versi: 1, nomor: nom, status: 'MENUNGGU_TTD', dataIsian: JSON.stringify(payload.dataIsian || {}), kodeVerifikasi: kv, hashPdf: '', berkas: '{}', dibuat: new Date().toISOString(), oleh: user.username });
      saveDb(db);
      return { id: did, nomor: nom, message: 'Draf dokumen ' + nom + ' siap ditandatangani.' };
    }
    if (action === 'de.ttdDanTerbitkan') {
      needAuth();
      var dObj = db.DE_Dokumen.filter(function (d) { return d.id === payload.dokumenId; })[0];
      var pObj = db.DE_Pejabat.filter(function (p) { return p.id === payload.pejabatId; })[0];
      if (!payload.bypass && String(payload.pin) !== String(pObj.pin || '123456')) throw { code: 'AUTH_FAILED', message: 'PIN Pejabat salah (Demo PIN: 123456).' };
      dObj.status = 'TERBIT';
      dObj.terbit = new Date().toISOString();
      dObj.hashPdf = 'sha256_' + Math.random().toString(16).slice(2, 18);
      dObj.berkas = JSON.stringify({ pejabat: pObj.nama, hmac: 'DEMO_HMAC_VALID', pdfUrl: '#demo-pdf' });
      saveDb(db);
      return { nomor: dObj.nomor, kodeVerifikasi: dObj.kodeVerifikasi, message: 'Dokumen ' + dObj.nomor + ' diterbitkan ber-QR!' };
    }
    if (action === 'de.verifikasi') {
      var dv = db.DE_Dokumen.filter(function (d) { return d.kodeVerifikasi === String(payload.kode || '').toUpperCase() && d.status === 'TERBIT'; })[0];
      if (!dv) return { valid: false, message: 'Kode verifikasi tidak ditemukan.' };
      var bk = JSON.parse(dv.berkas || '{}');
      return { valid: true, nomor: dv.nomor, terbit: dv.terbit, pejabat: bk.pejabat || '-', hashPdf: dv.hashPdf };
    }
    if (action === 'crm.list') {
      needAuth();
      return { kontak: db.CRM_Kontak, antrian: db.AntrianNotif, blast: db.BlastWA, waAktif: true, emailAktif: true };
    }
    if (action === 'crm.sinkron') {
      needAuth();
      return { message: 'Sinkronisasi CRM selesai (Mode Demo).' };
    }
    if (action === 'crm.blast') {
      needAuth();
      db.BlastWA.unshift({ id: 'BLW-' + Date.now(), BlastID: 'BLW-' + Date.now(), Judul: payload.judul, Sasaran: payload.segmen, Total: db.CRM_Kontak.length, Status: 'Berjalan', Tanggal: new Date().toISOString() });
      saveDb(db);
      return { message: 'Blast WA dimasukkan ke antrean (Mode Demo).' };
    }
    if (action === 'struk.list') {
      needAuth();
      return { templates: db.ST_Template, printer: { lebar: 58, metode: 'dialog', autoCut: true, rangkap: 1 } };
    }
    if (action === 'struk.simpan') {
      needAuth();
      var st0 = db.ST_Template[0];
      st0.isi = payload.isi; st0.versi = (st0.versi || 1) + 1;
      saveDb(db);
      return { message: 'Template struk diperbarui (v' + st0.versi + ').' };
    }
    if (action === 'pengaturan.get') {
      needAuth();
      return {
        pengaturan: db.Pengaturan,
        rahasia: { FONNTE_TOKEN: { label: 'Token Fonnte WA', ada: true, samaran: 'FNT_••••••demo' }, GOOGLE_CLIENT_ID: { label: 'Google Client ID', ada: false, samaran: '' } },
        logs: db.Log_Aktivitas
      };
    }
    if (action === 'pengaturan.simpan' || action === 'pengaturan.simpanRahasia' || action === 'sistem.bersihkanCache') {
      needAuth();
      return { message: 'Pengaturan tersimpan (Mode Demo).' };
    }
    if (action === 'pengguna.list') { needAuth(); return db.Pengguna_Akses; }
    if (action === 'pengguna.simpan') { needAuth(); return { message: 'Data pengguna disimpan (Mode Demo).' }; }
    if (action === 'migrasi.jalankan') {
      needAuth();
      return { dryRun: !!payload.dryRun, sumberNama: 'Spreadsheet_Agronomi_Lama (Simulasi)', hasil: [{ target: 'Master_Karyawan', inserted: 2, updated: 1, skipped: 3 }], message: 'Simulasi migrasi selesai.' };
    }
    throw { code: 'NOT_FOUND', message: 'Aksi demo belum didefinisikan: ' + action };
  }

  function handle(req) {
    var t0 = performance.now();
    return jeda(45 + Math.floor(Math.random() * 40)).then(function () {
      try {
        if (req.action === 'batch') {
          var calls = (req.payload && req.payload.calls) || [];
          return {
            ok: true,
            ms: Math.round(performance.now() - t0),
            v: '1.0.0-demo',
            data: calls.map(function (c) {
              try { return { ok: true, data: execAction(c.action, c.payload || {}, req.token) }; }
              catch (e) { return { ok: false, error: e }; }
            })
          };
        }
        var data = execAction(req.action, req.payload || {}, req.token);
        var res = { ok: true, data: data, ms: Math.round(performance.now() - t0), v: '1.0.0-demo' };
        if (req.payload && req.payload._sesudah) {
          var tok = (data && data.token) || req.token;
          res.sesudah = req.payload._sesudah.map(function (c) {
            try { return { ok: true, data: execAction(c[0], c[1] || {}, tok) }; }
            catch (e) { return { ok: false, error: e }; }
          });
        }
        return res;
      } catch (e) {
        return { ok: false, error: e, ms: Math.round(performance.now() - t0), v: '1.0.0-demo' };
      }
    });
  }

  return { handle: handle };
})();
