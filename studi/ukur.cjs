// node studi/ukur.cjs [direktori-hasil]
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const { karakter, ukuran, ukur } = require('../src/algoritma.js');
const rekamMedis = require('../data/rekam-medis.js');
const tujuan = path.resolve(process.argv[2] || 'hasil-baru');
fs.mkdirSync(tujuan, { recursive: true });
const mesin = { node: process.version, v8: process.versions.v8, cpu: os.cpus()[0].model,
  os: os.type() + ' ' + os.release(), putaran: 17 };
const hasil = {};
function uji(id, teks, pola, daftar) {
  const t = karakter(teks), p = karakter(pola);
  hasil[id] = { pola, baris: daftar.map(n => ukur(t.slice(0,n), p, 'keduanya', mesin.putaran)) };
  const last = hasil[id].baris.at(-1);
  console.log(id, last.n, last.jumlah, last.banding, last.iteratif.median, last.rekursif.median);
}
const daftar = ukuran(10000);
uji('medis', rekamMedis, 'Asthma', daftar);
for (const pola of ['Cancer', 'Obesity', 'Diabetes', 'Arthritis', 'Hypertension']) {
  uji(pola.toLowerCase(), rekamMedis, pola, [10000]);
}
uji('terbaik', 'a'.repeat(10000), 'baaaa', daftar);
uji('terburuk', 'a'.repeat(10000), 'aaaab', daftar);
for (const m of [1, 4, 8, 16, 32, 64, 128]) {
  uji('m' + m, 'a'.repeat(10000), 'a'.repeat(m - 1) + 'b', [10000]);
}
fs.writeFileSync(path.join(tujuan, 'pengukuran.json'), JSON.stringify({mesin, hasil}, null, 2) + '\n');
const csv = ['skenario,pola,n,m,k,kemunculan,perbandingan,batch,metode,putaran,waktu_us'];
for (const [id,{pola,baris}] of Object.entries(hasil)) {
  for (const r of baris) for (const metode of ['iteratif','rekursif']) {
    r[metode].sampel.forEach((v,i) => csv.push([id,pola,r.n,r.m,r.k,r.jumlah,r.banding,r.ulang,metode,i+1,v].join(',')));
  }
}
fs.writeFileSync(path.join(tujuan, 'sampel.csv'), csv.join('\n') + '\n');
const acuan = { mesin, baris: hasil.medis.baris };
fs.writeFileSync(path.join(tujuan, 'acuan.js'), 'const acuan = ' + JSON.stringify(acuan) + ';\n');
