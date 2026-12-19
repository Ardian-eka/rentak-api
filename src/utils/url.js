const { publicBaseUrl } = require('../config');

// Gambar disimpan sebagai path ("/images/mobil/suv-putih.png") lalu diubah
// jadi URL lengkap sesuai alamat server, supaya bisa dipakai Image.network.
function baseUrl(req) {
  return publicBaseUrl || `${req.protocol}://${req.get('host')}`;
}

function absoluteUrl(req, value) {
  if (!value || /^https?:\/\//.test(value)) return value;
  return `${baseUrl(req)}${value}`;
}

module.exports = { baseUrl, absoluteUrl };
