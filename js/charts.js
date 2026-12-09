/**
 * charts.js — Grafik Statistik SVG Buatan Sendiri (tanpa CDN) + Ekspor Excel/PDF untuk Pusat Laporan.
 * Palet mengikuti Bento Dashboard Neo-Clean: #1E1E20, #FFD970, #D6B4FC, #BAE6FD, #F25C3B.
 */
window.Charts = (function () {
  var WARNA = {
    Hadir: '#1E1E20',
    DT: '#FFD970',
    PC: '#F25C3B',
    Sakit: '#D6B4FC',
    Cuti: '#BAE6FD',
    Tahunan: '#F25C3B',
    Khusus: '#D6B4FC'
  };

  function stackedBar(data) {
    if (!data || !data.length) return '<div style="padding:24px;text-align:center;color:var(--muted);">Belum ada data tren bulanan.</div>';
    var w = 520, h = 210, padL = 34, padB = 28, padT = 16, padR = 14;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var maxTotal = 1;
    data.forEach(function (d) {
      var t = (d.Hadir || 0) + (d.DT || 0) + (d.PC || 0) + (d.Sakit || 0) + (d.Cuti || 0);
      if (t > maxTotal) maxTotal = t;
    });
    var colW = plotW / data.length;
    var barW = Math.min(42, colW * 0.56);
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gy = padT + (plotH * g) / 4;
      var val = Math.round(maxTotal * (1 - g / 4));
      grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (w - padR) + '" y2="' + gy + '" stroke="#E5E7EB" stroke-dasharray="3 3"/>';
      grid += '<text x="' + (padL - 6) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10" fill="#6B7280">' + val + '</text>';
    }

    var bars = '';
    data.forEach(function (d, idx) {
      var cx = padL + idx * colW + (colW - barW) / 2;
      var yCur = padT + plotH;
      ['Hadir', 'DT', 'PC', 'Sakit', 'Cuti'].forEach(function (k) {
        var v = d[k] || 0;
        if (!v) return;
        var bh = (v / maxTotal) * plotH;
        yCur -= bh;
        bars += '<rect x="' + cx.toFixed(1) + '" y="' + yCur.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + WARNA[k] + '"><title>' + d.bulan + ' · ' + k + ': ' + v + '</title></rect>';
      });
      bars += '<text x="' + (cx + barW / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#374151">' + d.bulan + '</text>';
    });

    var legend = ['Hadir', 'DT', 'PC', 'Sakit', 'Cuti'].map(function (k) {
      return '<span><i class="legend-dot" style="background:' + WARNA[k] + ';"></i>' + k + '</span>';
    }).join('');

    return '<svg class="chart-svg" viewBox="0 0 ' + w + ' ' + h + '">' + grid + bars + '</svg>' +
      '<div class="chart-legend">' + legend + '</div>';
  }

  function doughnut(komposisi) {
    var items = [
      { k: 'Hadir', v: komposisi['Hadir'] || 0, c: '#1E1E20' },
      { k: 'Hadir (DT)', v: komposisi['Hadir (DT)'] || 0, c: '#FFD970' },
      { k: 'PC', v: komposisi['PC'] || 0, c: '#F25C3B' },
      { k: 'Sakit', v: komposisi['Sakit'] || 0, c: '#D6B4FC' },
      { k: 'Cuti', v: komposisi['Cuti'] || 0, c: '#BAE6FD' }
    ];
    var total = items.reduce(function (s, x) { return s + x.v; }, 0);
    if (!total) return '<div style="padding:24px;text-align:center;color:var(--muted);">Tidak ada data pada periode terpilih.</div>';

    var cx = 90, cy = 90, r = 64, circ = 2 * Math.PI * r, offset = 0, segs = '';
    items.forEach(function (it) {
      if (!it.v) return;
      var len = (it.v / total) * circ;
      segs += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + it.c + '" stroke-width="24" stroke-dasharray="' + len.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
      offset += len;
    });

    var listHtml = items.map(function (it) {
      var pct = Math.round((it.v / total) * 100);
      return '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:3px 0;">' +
        '<span><i class="legend-dot" style="background:' + it.c + ';"></i>' + it.k + '</span>' +
        '<strong>' + it.v + ' <span style="color:var(--muted);font-weight:500;">(' + pct + '%)</span></strong></div>';
    }).join('');

    return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:18px;">' +
      '<svg width="180" height="180" viewBox="0 0 180 180" style="flex-shrink:0;">' +
      segs +
      '<text x="90" y="86" text-anchor="middle" font-size="22" font-weight="800" fill="#1E1E20">' + total + '</text>' +
      '<text x="90" y="104" text-anchor="middle" font-size="11" fill="#6B7280">Total Log</text>' +
      '</svg>' +
      '<div style="flex:1;min-width:150px;">' + listHtml + '</div></div>';
  }

  function groupedCuti(data) {
    if (!data || !data.length) return '<div style="padding:24px;text-align:center;color:var(--muted);">Belum ada data pemakaian cuti disetujui.</div>';
    var w = 520, h = 190, padL = 34, padB = 28, padT = 16, padR = 14;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var maxV = 1;
    data.forEach(function (d) { maxV = Math.max(maxV, d.Tahunan || 0, d.Khusus || 0); });
    var colW = plotW / data.length;
    var barW = Math.min(24, colW * 0.32);
    var bars = '';
    data.forEach(function (d, idx) {
      var x0 = padL + idx * colW + colW / 2;
      var h1 = ((d.Tahunan || 0) / maxV) * plotH;
      var h2 = ((d.Khusus || 0) / maxV) * plotH;
      bars += '<rect x="' + (x0 - barW - 2) + '" y="' + (padT + plotH - h1) + '" width="' + barW + '" height="' + h1 + '" rx="3" fill="' + WARNA.Tahunan + '"/>';
      bars += '<rect x="' + (x0 + 2) + '" y="' + (padT + plotH - h2) + '" width="' + barW + '" height="' + h2 + '" rx="3" fill="' + WARNA.Khusus + '"/>';
      bars += '<text x="' + x0 + '" y="' + (h - 8) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#374151">' + d.bulan + '</text>';
    });
    return '<svg class="chart-svg" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (w - padR) + '" y2="' + (padT + plotH) + '" stroke="#D1D5DB"/>' +
      bars + '</svg>' +
      '<div class="chart-legend"><span><i class="legend-dot" style="background:' + WARNA.Tahunan + ';"></i>Cuti Tahunan (Potong Jatah)</span><span><i class="legend-dot" style="background:' + WARNA.Khusus + ';"></i>Cuti Khusus (Tanpa Potong Jatah)</span></div>';
  }

  function eksporExcel(filename, sheets) {
    // Ekspor tabel HTML terformat Excel (.xls) murni di browser tanpa CDN
    var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>th{background:#1E1E20;color:#fff;font-weight:bold;border:1px solid #999;padding:6px;}td{border:1px solid #ccc;padding:5px;mso-number-format:"\\@";}</style></head><body>';
    sheets.forEach(function (sh) {
      html += '<h3>' + sh.title + '</h3><table><thead><tr>' +
        sh.headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        sh.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + String(c == null ? '' : c).replace(/</g, '&lt;') + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table><br>';
    });
    html += '</body></html>';
    var blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.xls') ? filename : filename + '.xls';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  }

  return { stackedBar: stackedBar, doughnut: doughnut, groupedCuti: groupedCuti, eksporExcel: eksporExcel };
})();
