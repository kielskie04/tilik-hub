function cocok(t, p, i) {
  for (let j = 0; j < p.length; j++) {
    if (t[i + j] !== p[j]) return 0;
  }
  return 1; //returnnya integer, dijumlahkan di iteratif.js dan rekursif.js
}

if (typeof module !== 'undefined') module.exports = cocok;

// t = array
// p = array
// j = index
// t data rekam medis (rekam medis.js) (n)
// p yang di cari (m)
// hasil dari fungsi ini bakal di proses di fungsi iteratif dan rekursif terus dibandingkan tingkat kompleksitasnya