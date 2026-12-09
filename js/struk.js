/**
 * struk.js — Mesin Cetak Thermal 58/80 mm di sisi klien (gas-struk-resi-printer).
 * Mendukung direktif teks [C], [L], [R], [B], [2], [LR], [BOX], [-], [=], [QR], [BAR], [FEED], [CUT],
 * serta 3 metode cetak: Web Bluetooth ESC/POS, RawBT Android, & Dialog Cetak Browser.
 */
window.StrukPrinter = (function () {
  var _cfg = { templates: [], server: { lebar: 58, metode: 'dialog', autoCut: true, rangkap: 1 }, appUrl: window.location.origin };

  function pasang(opts) {
    _cfg = Object.assign(_cfg, opts || {});
  }

  function isiData(tpl, data) {
    var s = String(tpl || '');
    // Blok kondisional {{?KUNCI}}...{{/KUNCI}}
    s = s.replace(/\{\{\?(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, function (_, k, body) {
      return data[k] ? body : '';
    });
    // Variabel {{KUNCI}} atau {{KUNCI|mod}}
    s = s.replace(/\{\{(\w+)(?:\|([^}]+))?\}\}/g, function (_, k, mod) {
      var v = data[k] !== undefined && data[k] !== null ? String(data[k]) : '';
      if (!mod) return v;
      mod.split('|').forEach(function (m) {
        m = m.trim().toLowerCase();
        if (m === 'kapital') v = v.toUpperCase();
        else if (m === 'kecil') v = v.toLowerCase();
        else if (m === 'rp') v = 'Rp ' + Number(v || 0).toLocaleString('id-ID');
        else if (m === 'angka') v = Number(v || 0).toLocaleString('id-ID');
      });
      return v;
    });
    return s;
  }

  function renderHtml(tplIsi, data, lebarMm) {
    var kolom = lebarMm === 80 ? 48 : 32;
    var teks = isiData(tplIsi, data);
    var lines = teks.split(/\r?\n/);
    var html = '<div class="thermal-paper" style="width:' + (lebarMm === 80 ? '300px' : '220px') + ';margin:0 auto;background:#fff;color:#000;padding:12px;border:1px dashed #9CA3AF;font-family:monospace;font-size:12px;line-height:1.4;">';

    lines.forEach(function (raw) {
      var l = raw.trim();
      if (!l || l.indexOf('//') === 0) return;
      if (l === '[-]') { html += '<div style="border-top:1px dashed #111;margin:5px 0;"></div>'; return; }
      if (l === '[=]') { html += '<div style="border-top:2px double #111;margin:5px 0;"></div>'; return; }
      if (l.indexOf('[FEED]') !== -1 || l.indexOf('[CUT]') !== -1) {
        if (l.replace(/\[FEED\]|\[CUT\]/g, '').trim() === '') return;
      }
      if (l.indexOf('[QR]') === 0) {
        var qrVal = l.slice(4).trim() || data.URL_VERIFIKASI || data.NOTA;
        html += '<div style="text-align:center;margin:8px 0;">' + window.QRGen.toSvg(qrVal, 96) + '</div>';
        return;
      }
      if (l.indexOf('[BAR]') === 0) {
        var barVal = l.slice(5).trim() || data.NOTA;
        html += '<div style="margin:6px 0;">' + window.QRGen.barcodeSvg(barVal, 180, 36) + '</div>';
        return;
      }
      if (l.indexOf('[LR]') !== -1) {
        var lr = l.replace(/\[LR\]/, '').split('||');
        html += '<div style="display:flex;justify-content:space-between;gap:8px;"><span>' + (lr[0] || '') + '</span><span style="text-align:right;font-weight:600;">' + (lr[1] || '') + '</span></div>';
        return;
      }
      var align = 'left', bold = false, dbl = false, box = false;
      if (l.indexOf('[C]') !== -1) { align = 'center'; l = l.replace('[C]', ''); }
      if (l.indexOf('[R]') !== -1) { align = 'right'; l = l.replace('[R]', ''); }
      if (l.indexOf('[L]') !== -1) { align = 'left'; l = l.replace('[L]', ''); }
      if (l.indexOf('[B]') !== -1) { bold = true; l = l.replace('[B]', ''); }
      if (l.indexOf('[2]') !== -1) { dbl = true; l = l.replace('[2]', ''); }
      if (l.indexOf('[BOX]') !== -1) { box = true; l = l.replace('[BOX]', ''); }
      l = l.replace(/\[FEED\]|\[CUT\]/g, '').trim();
      if (!l) return;

      var st = 'text-align:' + align + ';';
      if (bold) st += 'font-weight:800;';
      if (dbl) st += 'font-size:15px;letter-spacing:.03em;';
      if (box) st += 'background:#111;color:#fff;padding:3px 6px;margin:4px 0;font-weight:800;';
      html += '<div style="' + st + '">' + l + '</div>';
    });

    html += '<div style="text-align:center;font-size:10px;color:#6B7280;margin-top:8px;">(' + kolom + ' kolom · ' + lebarMm + ' mm)</div></div>';
    return html;
  }

  function susunEscPos(tplIsi, data, lebarMm) {
    var kolom = lebarMm === 80 ? 48 : 32;
    var teks = isiData(tplIsi, data);
    var bytes = [0x1B, 0x40]; // ESC @ init
    function pushStr(s) {
      for (var i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i) & 0x7f);
    }
    teks.split(/\r?\n/).forEach(function (raw) {
      var l = raw.trim();
      if (!l || l.indexOf('//') === 0) return;
      if (l === '[-]') { pushStr('-'.repeat(kolom) + '\n'); return; }
      if (l === '[=]') { pushStr('='.repeat(kolom) + '\n'); return; }
      if (l.indexOf('[QR]') === 0 || l.indexOf('[BAR]') === 0) {
        pushStr('[VERIFIKASI: ' + (data.NOTA || '') + ']\n');
        return;
      }
      if (l.indexOf('[LR]') !== -1) {
        var lr = l.replace('[LR]', '').split('||');
        var kiri = String(lr[0] || ''), kanan = String(lr[1] || '');
        var sp = Math.max(1, kolom - kiri.length - kanan.length);
        pushStr(kiri + ' '.repeat(sp) + kanan + '\n');
        return;
      }
      var align = 0;
      if (l.indexOf('[C]') !== -1) { align = 1; l = l.replace('[C]', ''); }
      if (l.indexOf('[R]') !== -1) { align = 2; l = l.replace('[R]', ''); }
      var cut = l.indexOf('[CUT]') !== -1;
      l = l.replace(/\[L\]|\[B\]|\[2\]|\[BOX\]|\[FEED\]|\[CUT\]/g, '').trim();
      bytes.push(0x1B, 0x61, align);
      if (l) pushStr(l + '\n');
      if (cut) bytes.push(0x1D, 0x56, 0x41, 0x10);
    });
    bytes.push(0x0A, 0x0A, 0x0A);
    return new Uint8Array(bytes);
  }

  function cetakBrowser(htmlPaper, lebarMm) {
    var w = window.open('', '_blank', 'width=380,height=620');
    if (!w) { window.print(); return; }
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Cetak Struk Thermal</title><style>@page{size:' + lebarMm + 'mm auto;margin:2mm;}body{margin:0;padding:6px;font-family:monospace;}</style></head><body>' + htmlPaper + '<script>window.onload=function(){window.print();};<\/script></body></html>');
    w.document.close();
  }

  function cetakBluetooth(tplIsi, data, lebarMm) {
    if (!navigator.bluetooth) return Promise.reject(new Error('Browser ini tidak mendukung Web Bluetooth. Gunakan Chrome/Edge atau pilih Dialog Cetak Browser.'));
    var payload = susunEscPos(tplIsi, data, lebarMm);
    return navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2']
    }).then(function (device) {
      return device.gatt.connect();
    }).then(function (server) {
      return server.getPrimaryServices();
    }).then(function (services) {
      return services[0].getCharacteristics();
    }).then(function (chars) {
      var writable = chars.filter(function (c) { return c.properties.write || c.properties.writeWithoutResponse; })[0];
      if (!writable) throw new Error('Karakteristik tulis printer Bluetooth tidak ditemukan.');
      var chunk = 128, chain = Promise.resolve();
      for (var i = 0; i < payload.length; i += chunk) {
        (function (slice) {
          chain = chain.then(function () { return writable.writeValue(slice); });
        })(payload.slice(i, i + chunk));
      }
      return chain;
    });
  }

  function cetakRawBT(tplIsi, data, lebarMm) {
    var bytes = susunEscPos(tplIsi, data, lebarMm);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    var b64 = btoa(bin);
    window.location.href = 'rawbt:base64,' + b64;
  }

  return {
    pasang: pasang,
    getConfig: function () { return _cfg; },
    isiData: isiData,
    renderHtml: renderHtml,
    cetakBrowser: cetakBrowser,
    cetakBluetooth: cetakBluetooth,
    cetakRawBT: cetakRawBT
  };
})();
