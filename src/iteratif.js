if (typeof module !== 'undefined') var cocok = require('./cocok.js');

function iteratif(t, p) {
  if (!p.length) throw new RangeError('Pola kosong'); // jika p kosong, maka return error dengan tulisan Pola kosong, panggil throw new biar kalo error app ga mandek
  let total = 0;
  for (let i = 0; i <= t.length - p.length; i++) {
    total += cocok(t, p, i); // return 1 kalo cocok terus di tambah ke total
  }
  return total;
}

if (typeof module !== 'undefined') module.exports = iteratif; // export module as iteratif (biar bisa di panggil di folder lain)