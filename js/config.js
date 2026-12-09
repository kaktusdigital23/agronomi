/**
 * config.js — Konfigurasi Frontend Portal Agronomi (gas-rahasia-script-properties R11).
 * Hanya berisi URL Web App GAS (/exec) dan flag mode demo.
 * Tidak boleh berisi token rahasia, API key, atau kredensial apa pun.
 */
window.CONFIG = {
  // Tempel URL Web App Google Apps Script (/exec) Anda di sini setelah deploy:
  GAS_API_URL: 'https://script.google.com/macros/s/AKfycbzkNaVpT-NRr5H_0LmVEYUYxOPxgdVa4U0lcHgjSL2yXjqrrWcoRLtcO4cbhOWJV5ab4Q/exec',
  // Jika GAS_API_URL belum diisi, mode demo otomatis aktif agar aplikasi langsung dapat diuji:
  USE_MOCK: false
};
