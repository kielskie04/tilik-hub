// Audit dan pengukuran waktu. Algoritma utama ada di iteratif.js dan rekursif.js.
// Dipakai oleh halaman, Web Worker, dan pengukuran Node.js.
if (typeof module !== 'undefined') {
  var iteratif = require('./iteratif.js');
  var rekursif = require('./rekursif.js');
}

function buatMesin() {
  function karakter(teks) {
    return Array.from(teks.normalize('NFC').toLowerCase());
  }

  function audit(t, p) {
    if (!p.length) throw new RangeError('Pola kosong');
    const posisi = [];
    let banding = 0;
    const k = Math.max(0, t.length - p.length + 1);
    for (let i = 0; i < k; i++) {
      let j = 0;
      while (j < p.length) {
        banding++;
        if (t[i + j] !== p[j]) break;
        j++;
      }
      if (j === p.length) posisi.push(i);
    }
    return { posisi, banding, k };
  }

  function ukuran(n) {
    const daftar = [1, 10, 20, 50, 100, 200, 500, 1000, n];
    for (let i = 1; i < 5; i++) daftar.push(Math.round(n * i / 5));
    return [...new Set(daftar)].filter(x => x > 0 && x <= n).sort((a,b) => a - b); 
  }

  function batch(fn, t, p, ulang, jumlah) {
    let cek = 0;
    const mulai = performance.now();
    for (let i = 0; i < ulang; i++) cek += fn(t, p);
    const durasi = performance.now() - mulai;
    if (cek !== ulang * jumlah) throw Error('Frekuensi tidak konsisten');
    return durasi;
  }

  function ringkas(sampel) {
    const urut = sampel.slice().sort((a,b) => a - b);
    const kuartil = q => urut[Math.floor(q * (urut.length - 1))];
    return { median: kuartil(.5), q1: kuartil(.25), q3: kuartil(.75), sampel };
  }

  function ukur(t, p, mode = 'keduanya', putaran = 9) {
    const { posisi, k, banding } = audit(t, p);
    const jumlah = posisi.length;
    const metode = { iteratif, rekursif };
    const nama = mode === 'keduanya' ? Object.keys(metode) : [mode];
    const hasil = { n: t.length, m: p.length, jumlah, k, banding };
    const sampel = {};
    for (const a of nama) {
      sampel[a] = [];
      batch(metode[a], t, p, 5, jumlah);
    }
    let ulang = 1;
    while (true) {
      const min = Math.min(...nama.map(a => batch(metode[a], t, p, ulang, jumlah)));
      if (min >= 2 || ulang >= 1048576) break;
      ulang *= min < .25 ? 8 : 2;
    }
    hasil.ulang = ulang;
    for (let r = 0; r < putaran; r++) {
      const urutan = r % 2 ? nama.slice().reverse() : nama;
      for (const a of urutan) {
        const ms = batch(metode[a], t, p, ulang, jumlah);
        sampel[a].push(ms * 1000 / ulang); // µs per pencarian
      }
    }
    for (const a of nama) hasil[a] = ringkas(sampel[a]);
    return hasil;
  }

  return { karakter, iteratif, rekursif, audit, ukuran, ukur, ringkas };
}

if (typeof module !== 'undefined') module.exports = buatMesin();