// Di browser, cocok berasal dari src/cocok.js yang dimuat lebih dulu.
if (typeof module !== 'undefined') var cocok = require('./cocok.js');

function hitungRentang(t, p, kiri, kanan) {
  if (kanan - kiri === 1) return cocok(t, p, kiri);
  const tengah = Math.floor((kiri + kanan) / 2); // 3 = 3/2 = 1,5 = floor(1,5) = 1 = kiri -> 1, kanan -> 2  (pakai algoritma binary search + rekursif -> jadinya divide and conquer, alurnya ngerucut ketengah)
  return hitungRentang(t, p, kiri, tengah) + hitungRentang(t, p, tengah, kanan);
}

function rekursif(t, p) { // t = teks, p = pola
  if (!p.length) throw new RangeError('Pola kosong'); // sama kaya di atas biar ga mandek, intinya throw biar ga mandek
  const k = t.length - p.length + 1;
  return k <= 0 ? 0 : hitungRentang(t, p, 0, k); // int wak bukan bool
}

if (typeof module !== 'undefined') module.exports = rekursif; // export module as rekursif (biar bisa di panggil di folder lain)