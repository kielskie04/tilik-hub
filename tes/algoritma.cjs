const assert = require('node:assert/strict');
const {karakter, iteratif, rekursif, audit, ukuran, ringkas} = require('../src/algoritma');
const rekamMedis = require('../data/rekam-medis');
const {hasil,mesin} = require('../data/pengukuran.json');
let kasus = 0;

// Acuan independen, termasuk posisi tumpang tindih.
function cek(teks, pola, harapan) {
  const t = karakter(teks), p = karakter(pola);
  const indeks = [];
  for (let i=0; i<=t.length-p.length; i++) {
    if (t.slice(i,i+p.length).join('') === p.join('')) indeks.push(i);
  }
  if (harapan !== undefined) assert.equal(indeks.length,harapan);
  assert.equal(iteratif(t,p),indeks.length);
  assert.equal(rekursif(t,p),indeks.length);
  const {posisi,banding,k} = audit(t,p);
  assert.deepEqual(posisi,indeks);
  assert.ok(k <= banding && banding <= k*p.length);
  kasus++;
}
for (const fn of [iteratif,rekursif,audit]) assert.throws(()=>fn(['a'],[]),RangeError);
cek('aaaa','aa',3);
cek('xxdemamxx','demam',1);
cek('demam','demam',1);
cek('Demam. Tidak demam.','DEMAM',2);
cek('','x',0);
cek('a','aa',0);
cek('sesak napas dan sesak napas','sesak napas',2);
cek('😮😮😮','😮😮',2);
cek('e\u0301É','é',2);
cek('a'.repeat(100000),'aa',99999);
// Nilai harapan dihitung terpisah dari CSV Kaggle dengan Python.
cek(rekamMedis,'Asthma',111);
cek(rekamMedis.slice(0,10000),'Asthma',14);
function* biner(n) {
  for(let i=0; i<2**n; i++) yield i.toString(2).padStart(n,'0');
}
for(let n=1;n<=8;n++) for(const t of biner(n)) {
  for(let m=1;m<=5;m++) for(const p of biner(m)) cek(t,p);
}
console.log(kasus, 'pasangan teks dan pola lulus.');
assert.equal(rekamMedis.trimEnd().split('\n').length,668);
for(let n=1;n<1000;n++) {
  const daftar=ukuran(n);
  assert.equal(daftar.at(-1),n);
  assert.equal(daftar[0],1);
  assert.ok(daftar.every((x,i)=>!i || x>daftar[i-1]));
}
assert.equal(audit(karakter('a'.repeat(10000)),karakter('baaaa')).banding,9996);
assert.equal(audit(karakter('a'.repeat(10000)),karakter('aaaab')).banding,49980);
let baris=0;
for(const [s,{pola,baris:rows}] of Object.entries(hasil)) {
  const teks=/^(m\d+|terbaik|terburuk)$/.test(s)?'a'.repeat(10000):rekamMedis;
  for(const r of rows) {
    const t=karakter(teks.slice(0,r.n)), p=karakter(pola);
    assert.equal(r.m,p.length);
    assert.equal(r.jumlah,iteratif(t,p));
    assert.equal(r.jumlah,rekursif(t,p));
    assert.equal(r.k,audit(t,p).k);
    assert.equal(r.banding,audit(t,p).banding);
    for(const a of ['iteratif','rekursif']) {
      assert.equal(r[a].sampel.length,mesin.putaran);
      assert.ok(r[a].sampel.every(x=>x>0));
      assert.deepEqual(ringkas(r[a].sampel),r[a]);
    }
    baris++;
  }
}
console.log(baris,'baris pengukuran sesuai dengan implementasi.');

// Pastikan angka yang dimuat aplikasi dan grafik sama dengan arsip penelitian.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
function isi(file) {
  return fs.readFileSync(path.join(__dirname,'..',file),'utf8');
}
const acuan = vm.runInNewContext(isi('data/acuan.js') + 'JSON.stringify(acuan)');
assert.deepEqual(JSON.parse(acuan),{mesin,baris:hasil.medis.baris});
const csv = isi('data/sampel.csv').trim().split('\n').slice(1);
const expected = [];
for(const [id,{pola,baris}] of Object.entries(hasil)) {
  for(const r of baris) for(const a of ['iteratif','rekursif']) {
    r[a].sampel.forEach((v,i)=>expected.push([id,pola,r.n,r.m,r.k,r.jumlah,r.banding,r.ulang,a,i+1,v].join(',')));
  }
}
assert.deepEqual(csv,expected);
console.log(csv.length,'sampel CSV dan data aplikasi cocok dengan arsip pengukuran.');
