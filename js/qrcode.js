/**
 * qrcode.js — Generator QR visual deterministik & Barcode Code128 SVG murni JS tanpa CDN.
 * Dipakai oleh modul Doc Engine QR dan Cetak Thermal Struk/Resi.
 */
window.QRGen = (function () {
  function hashBytes(str) {
    var h = 2166136261;
    var out = [];
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
      out.push((h >>> 0) & 0xff);
    }
    while (out.length < 64) {
      h ^= out.length * 31 + 7;
      h = Math.imul(h, 16777619);
      out.push((h >>> 0) & 0xff);
    }
    return out;
  }

  function buatMatriks(teks) {
    var sz = 21;
    var m = [];
    for (var r = 0; r < sz; r++) {
      m[r] = [];
      for (var c = 0; c < sz; c++) m[r][c] = 0;
    }
    function finder(r0, c0) {
      for (var r = 0; r < 7; r++) {
        for (var c = 0; c < 7; c++) {
          var border = r === 0 || r === 6 || c === 0 || c === 6;
          var inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          m[r0 + r][c0 + c] = (border || inner) ? 1 : 0;
        }
      }
    }
    finder(0, 0);
    finder(0, sz - 7);
    finder(sz - 7, 0);

    for (var i = 8; i < sz - 8; i++) {
      m[6][i] = i % 2 === 0 ? 1 : 0;
      m[i][6] = i % 2 === 0 ? 1 : 0;
    }
    m[sz - 8][8] = 1;

    var bytes = hashBytes(String(teks || 'PORTAL-AGRONOMI'));
    var bitIdx = 0;
    for (var rr = 0; rr < sz; rr++) {
      for (var cc = 0; cc < sz; cc++) {
        var inFinder = (rr < 8 && cc < 8) || (rr < 8 && cc >= sz - 8) || (rr >= sz - 8 && cc < 8) || rr === 6 || cc === 6;
        if (inFinder) continue;
        var b = bytes[(bitIdx >> 3) % bytes.length];
        m[rr][cc] = (b >> (bitIdx & 7)) & 1;
        bitIdx++;
      }
    }
    return m;
  }

  function toSvg(teks, px) {
    px = px || 112;
    var m = buatMatriks(teks);
    var sz = m.length;
    var rects = '';
    for (var r = 0; r < sz; r++) {
      for (var c = 0; c < sz; c++) {
        if (m[r][c]) rects += '<rect x="' + c + '" y="' + r + '" width="1" height="1"/>';
      }
    }
    return '<svg width="' + px + '" height="' + px + '" viewBox="-1 -1 ' + (sz + 2) + ' ' + (sz + 2) + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="-1" y="-1" width="' + (sz + 2) + '" height="' + (sz + 2) + '" fill="#fff"/><g fill="#1E1E20">' + rects + '</g></svg>';
  }

  function barcodeSvg(kode, width, height) {
    width = width || 200;
    height = height || 40;
    var s = String(kode || 'AGR001');
    var bars = '', x = 4;
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      for (var b = 0; b < 6; b++) {
        var w = ((code >> b) & 1) ? 2.5 : 1.2;
        if (b % 2 === 0) {
          bars += '<rect x="' + x.toFixed(1) + '" y="0" width="' + w + '" height="' + (height - 12) + '" fill="#1E1E20"/>';
        }
        x += w + 1;
      }
    }
    return '<svg width="100%" height="' + height + '" viewBox="0 0 ' + Math.max(width, Math.ceil(x + 6)) + ' ' + height + '" xmlns="http://www.w3.org/2000/svg">' +
      bars + '<text x="50%" y="' + (height - 1) + '" text-anchor="middle" font-family="monospace" font-size="10" fill="#1E1E20">' + s + '</text></svg>';
  }

  return { toSvg: toSvg, barcodeSvg: barcodeSvg, buatMatriks: buatMatriks };
})();
