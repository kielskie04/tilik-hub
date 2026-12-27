'use strict';
const $ = id => document.getElementById(id);
const mesin = buatMesin();
const format = (n, d = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: d });
const waktu = v => v === 0 ? '<0,001' : format(v, v < .1 ? 4 : v < 1 ? 3 : 2);
const pendek = (s, n = 28) => Array.from(s).length <= n ? s : Array.from(s).slice(0,n).join('') + '…';
const ikon = {
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  out:'M6 18 18 6M6 6h12v12', down:'m6 9 6 6 6-6',
  undo:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  file:'M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6M9 17h4',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-2 4.5 6 6',
  play:'M7 4v16l13-8Z', info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.5',
  trend:'M3 17l6-6 4 4 8-9m-7 0h7v7',
  table:'M3 4h18v16H3ZM3 10h18M3 15h18M10 10v10',
  mark:'m4 15 5 5L21 8l-5-5ZM4 15l-1 6 6-1m4-14 5 5',
  save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'
};
document.querySelectorAll('[data-icon]').forEach(el => {
  el.outerHTML = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="' +
    (el.dataset.icon === 'play' ? 'currentColor' : 'none') + '"><path d="' + ikon[el.dataset.icon] + '"/></svg>';
});

const sumber = {
  medis: { teks: rekamMedis, pola:'Asthma', saran:['Cancer','Diabetes','Obesity','Arthritis','Hypertension'], info:'Baris asli dari Kaggle. Satu baris berisi satu catatan pasien.' },
  sendiri: { pola:'', teks:'' },
  terbaik: { pola:'baaaa', teks:'a'.repeat(100000), info:'Teks seluruhnya “a”. Karakter pertama selalu berbeda.' },
  terburuk: { pola:'aaaab', teks:'a'.repeat(100000), info:'Teks seluruhnya “a”. Hanya karakter terakhir yang berbeda.' }
};

let hasil, posisi, aktif = 0, worker = null, indeks = -1;
const nama = () => $('source').value;
const ambilTeks = () => mesin.karakter(nama() === 'sendiri' ? $('custom').value : sumber[nama()].teks);
const nilaiN = () => {
  const s = $('size').value.trim();
  return /^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(s) ? Number(s.replaceAll('.','')) : NaN;
};
function aturSlider(n, tulis = true) {
  if (tulis) $('size').value = format(n);
  $('range').value = n;
  $('range').style.setProperty('--fill', (n - 1) / Math.max(1, $('range').max - 1) * 100 + '%');
}
function batas(n) {
  const max = Math.min(100000, ambilTeks().length);
  $('range').max = Math.max(1,max);
  $('range').disabled = max < 2;
  $('maximum').textContent = format(max);
  $('minimum').textContent = max ? '1' : '0';
  aturSlider(Math.max(1, Math.min(max,n)));
  $('size').disabled = !max;
  if (!max) $('size').value = '0';
}
function siapkan() {
  const s = sumber[nama()];
  $('own').hidden = nama() !== 'sendiri';
  $('sourceInfo').hidden = !s.info;
  $('sourceInfo').textContent = s.info || '';
  $('pattern').value = s.pola;
  $('pattern').disabled = ['terbaik','terburuk'].includes(nama());
  $('suggest').replaceChildren();
  for (const pola of s.saran || []) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = pola;
    b.onclick = () => { $('pattern').value = pola; ubah(); };
    $('suggest').append(b);
  }
  batas(nama() === 'sendiri' ? 100000 : 10000);
  ubah();
}
function batal() {
  if (worker) worker.terminate();
  worker = null;
  $('run').hidden = false;
  $('progress').hidden = true;
}
function ubah() {
  batal();
  $('error').hidden = true;
  if (hasil) $('origin').querySelector('span').textContent = 'Hasil sebelumnya';
}
$('source').onchange = siapkan;
$('custom').oninput = () => batas(100000);
$('range').oninput = () => aturSlider(+$('range').value);
$('size').oninput = () => {
  const n = nilaiN();
  if (n > 0 && n <= +$('range').max) aturSlider(n,false);
};
$('size').onfocus = () => { if (nilaiN() > 0) $('size').value = nilaiN(); $('size').select(); };
$('size').onblur = () => { if (nilaiN() > 0 && nilaiN() <= +$('range').max) aturSlider(nilaiN()); };
$('form').oninput = ubah;
$('stop').onclick = batal;
function reset() {
  $('form').reset();
  siapkan();
  tampil({ t:ambilTeks().slice(0,10000), pola:'Asthma', sumber:'Healthcare Dataset',
    mode:'keduanya', baris:acuan.baris, awal:true });
  panel(true);
}
$('resetForm').onclick = reset;
function gagal(pesan, id) {
  batal();
  $('error').textContent = pesan; $('error').hidden = false;
  if (id) $(id).focus();
}
function kerja() {
  const mesin = buatMesin();
  self.onmessage = ({data:{t,p,mode,daftar}}) => {
    for (const n of daftar) self.postMessage(mesin.ukur(t.slice(0,n),p,mode));
  };
}
$('form').onsubmit = e => {
  e.preventDefault();
  batal();
  const t = ambilTeks(), pola = $('pattern').value.trim(), p = mesin.karakter(pola);
  const n = nilaiN(), mode = $('form').elements.mode.value;
  if (!t.join('').trim()) return gagal('Isi teks yang ingin diperiksa.','custom');
  if (!p.length) return gagal('Isi pola pencarian lebih dulu.','pattern');
  if (!Number.isInteger(n) || n < 1 || n > +$('range').max) return gagal('Pilih ukuran bulat dari 1 sampai ' + $('maximum').textContent + ' karakter.','size');
  const daftar = mesin.ukuran(n);
  const uji = { t:t.slice(0,n), pola, sumber:$('source').selectedOptions[0].textContent, mode, baris:[] };
  $('error').hidden = true;
  $('run').hidden = true;
  $('progress').hidden = false;
  const progress = $('progress').querySelector('progress');
  progress.max = daftar.length; progress.value = 0;
  const status = $('progress').querySelector('span');
  status.textContent = 'Menyiapkan pengujian…';
  // Worker tidak berbagi lingkup dengan halaman, jadi semua fungsinya disertakan.
  const kode = [cocok, iteratif, hitungRentang, rekursif, buatMesin].join('\n');
  const url = URL.createObjectURL(new Blob([kode,'\n(',kerja.toString(),')()'], {type:'text/javascript'}));
  try {
    worker = new Worker(url);
    worker.onmessage = ({data}) => {
      uji.baris.push(data);
      progress.value = uji.baris.length;
      status.textContent = 'Mengukur ' + (uji.baris.length + 1) + ' dari ' + daftar.length + ' ukuran…';
      if (uji.baris.length === daftar.length) {
        batal(); tampil(uji); panel(true);
        if (window.innerWidth <= 830) $('results').scrollIntoView({block:'start'});
      }
    };
    worker.onerror = () => gagal('Pengukuran terhenti. Coba lagi dengan browser yang mengizinkan Web Worker.');
    worker.postMessage({t:uji.t,p,mode,daftar});
  } catch {
    gagal('Browser memblokir Web Worker. Izinkan pemrosesan lokal lalu coba lagi.');
  } finally { URL.revokeObjectURL(url); }
};

function angka(el, nilai, unit) {
  el.textContent = nilai;
  if (unit) {
    const kecil = document.createElement('small'); kecil.textContent = ' ' + unit; el.append(kecil);
  }
}
function tampil(data) {
  hasil = data;
  aktif = 0;
  const r = hasil.baris.at(-1);
  posisi = mesin.audit(hasil.t,mesin.karakter(hasil.pola)).posisi;
  $('origin').querySelector('span').textContent = hasil.awal ? 'Data laporan' : 'Uji lokal';
  $('scope').textContent = '“' + pendek(hasil.pola) + '”  ·  ' + hasil.sumber + '  ·  ' + format(r.n) + ' karakter';
  angka($('count'),format(r.jumlah),'kali');
  for (const [a,id] of [['iteratif','it'],['rekursif','re']]) {
    angka($(id),r[a] ? waktu(r[a].median) : '—', r[a] ? 'µs' : '');
  }
  let catatan;
  if (!r.k) catatan = 'Pola lebih panjang dari teks. Tidak ada posisi yang bisa diperiksa.';
  else if (!r.iteratif || !r.rekursif) catatan = 'Ada ' + format(r.banding) + ' perbandingan karakter. Pilih Keduanya untuk membandingkan waktu.';
  else {
    const i = r.iteratif.median, j = r.rekursif.median;
    const rasio = Math.max(i,j) / Math.min(i,j);
    if (!isFinite(rasio) || rasio < 1.01) catatan = 'Selisih waktu kedua metode terlalu kecil untuk dibedakan pada uji ini.';
    else catatan = '<strong>' + (i < j ? 'Iteratif' : 'Rekursif') + ' ' + format(rasio,2) + '× lebih cepat</strong> pada ' + format(r.n) + ' karakter. Kedua metode menemukan ' + format(r.jumlah) + ' kecocokan.';
  }
  $('insight').innerHTML = catatan;
  $('rows').replaceChildren();
  for (const x of hasil.baris) {
    const tr = document.createElement('tr');
    for (const v of [format(x.n), format(x.jumlah), format(x.banding), ...['iteratif','rekursif'].map(a => x[a] ? waktu(x[a].median) : '—')]) {
      const td = document.createElement('td');td.textContent = v;tr.append(td);
    }
    $('rows').append(tr);
  }
  const putaran = hasil.awal ? acuan.mesin.putaran : 9;
  $('method').textContent = 'Median ' + putaran + ' putaran dalam mikrodetik (µs) per pencarian. ' +
    (hasil.awal ? 'Hasil laporan diukur dengan Node.js ' + acuan.mesin.node + '.' : 'Pengukuran di browser ini.') +
    (hasil.mode !== 'keduanya' ? ' Tanda — berarti metode tidak diuji.' : '');
  $('originNote').textContent = (hasil.awal ? 'Angka ini berasal dari laporan, diukur pada ' + acuan.mesin.cpu + ' dengan Node.js ' + acuan.mesin.node + '. Tekan Jalankan uji untuk mengukur di browser ini.' : 'Hasil ini diukur langsung di browser Anda.') + ' Setiap ukuran diuji dalam ' + putaran + ' putaran.';
  $('hits').textContent = format(posisi.length);
  cuplikan(); grafik();
}
function panel(tabel) {
  $('tableTab').setAttribute('aria-pressed',tabel);
  $('matchTab').setAttribute('aria-pressed',!tabel);
  $('tablePanel').hidden = !tabel; $('matchPanel').hidden = tabel;
}
$('tableTab').onclick = () => panel(true);
$('matchTab').onclick = () => panel(false);
function cuplikan() {
  const t = hasil.t, m = hasil.baris.at(-1).m, i = posisi[aktif];
  $('back').disabled = aktif === 0; $('next').disabled = aktif + 1 >= posisi.length;
  $('hitStatus').textContent = posisi.length ? 'Temuan ' + format(aktif+1) + ' dari ' + format(posisi.length) + ' · Indeks ' + format(i) : 'Pola tidak ditemukan dalam teks uji.';
  const el = $('excerpt');
  el.replaceChildren();
  if (posisi.length) {
    const awal = Math.max(0, i-86), akhir = i+m+86;
    const mark = document.createElement('mark');
    mark.textContent = t.slice(i,i+m).join('');
    el.append((awal ? '…' : '') + t.slice(awal,i).join(''),mark,t.slice(i+m,akhir).join('') + (akhir<t.length ? '…':''));
  } else el.textContent = t.slice(0,180).join('') + (t.length>180 ? '…':'');
  $('hitNote').textContent = 'Teks ditampilkan dalam huruf kecil. Indeks dimulai dari 0. Setiap kemunculan dihitung, termasuk yang tumpang tindih.';
}
$('back').onclick = () => { aktif--; cuplikan(); };
$('next').onclick = () => { aktif++; cuplikan(); };
$('origin').onclick = () => $('info').showModal();
$('close').onclick = () => $('info').close();
$('download').onclick = () => {
  const csv = ['sumber,asal,pola,n,m,posisi_awal,kemunculan,perbandingan,putaran,isi_batch,iteratif_us,rekursif_us'];
  const aman = s => '"' + s.replace(/^[=+@-]/,"'$&").replaceAll('"','""') + '"';
  for (const r of hasil.baris) {
    csv.push([aman(hasil.sumber),hasil.awal?'Node':'Browser',aman(hasil.pola),r.n,r.m,r.k,r.jumlah,r.banding,
      hasil.awal ? acuan.mesin.putaran:9,r.ulang,r.iteratif?.median,r.rekursif?.median].join(','));
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download = 'tilik-' + hasil.t.length + '.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
};

// Skala linier. Semua ukuran disertakan, termasuk yang berdekatan di kiri grafik.
function grafik() {
  if (!hasil) return;
  const box = $('chart').parentElement;
  const w = box.clientWidth, h = box.clientHeight;
  if (!w) return;
  const baris = hasil.baris, n = baris.at(-1).n;
  const kurva = ['iteratif','rekursif'].filter(a => baris[0][a]);
  const maks = Math.max(.001,...baris.flatMap(r => kurva.map(a => r[a].median)));
  const satuan = 10 ** Math.floor(Math.log10(maks / 4));
  const jarak = [1,1.5,2,2.5,3,4,5,6,8,10].map(x=>x*satuan).find(x=>x*4 >= maks);
  const kiri = Math.max(30, ...[1,2,3,4].map(i=>format(jarak*i,6).length*7 + 12));
  const kanan = w - Math.max(16,format(n).length*3.5);
  const atas = 30, bawah = h-45;
  const x = u => kiri + u/n * (kanan-kiri);
  const y = v => bawah - v / (jarak*4) * (bawah-atas);
  const teks = (x,y,s,a='middle') => '<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" fill="#5e7067">'+s+'</text>';
  const garis = (x1,y1,x2,y2,s) => '<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" '+s+'/>';
  let svg = teks(0,12,'Waktu (µs)','start') + teks((kiri+kanan)/2,h-2,'Ukuran teks (karakter)');
  for (let i=0;i<=4;i++) {
    const yy = y(i*jarak);
    svg += teks(kiri-10,yy+4,format(i*jarak,6),'end') +
      garis(kiri,yy,kanan,yy,i ? 'stroke="#dbe2db" stroke-dasharray="4 4"':'stroke="#cad5cb"');
  }
  const ticks = Math.min(n,w<440? (n%2===0?2:3):5);
  for (let i=0;i<=ticks;i++) {
    const u = Math.round(i*n/ticks);
    svg += teks(x(u),bawah+19,format(u));
  }
  for (const a of kurva) {
    const warna = a === 'iteratif' ? '#088270':'#db6330';
    const daftar = baris.map(r => [x(r.n), y(r[a].median)]);
    const jalur = daftar.map(p=>p.join(',')).join(' ');
    svg += '<polyline fill="none" stroke="'+warna+'" stroke-width="2.6" stroke-linejoin="round" points="'+jalur+'"/>';
    for (const [j,[xx,yy]] of daftar.entries()) {
      if (j !== daftar.length-1 && daftar[j+1][0]-xx < 8) continue;
      svg += '<g fill="'+warna+'" stroke="#fffefa" stroke-width="1.5">'+
        (a === 'iteratif' ? '<circle cx="'+xx+'" cy="'+yy+'" r="4.8"/>' :
          '<rect x="'+(xx-4.3)+'" y="'+(yy-4.3)+'" rx="1.2" width="8.6" height="8.6"/>') + '</g>';
    }
  }
  $('chart').innerHTML = svg + '<g id="cursor"></g>';
  const tip = $('tip');
  function tutup() { tip.hidden = true; indeks = -1; $('cursor').replaceChildren(); }
  tutup();
  function baca(i) {
    indeks = i;
    const r = baris[i], xx = x(r.n);
    $('cursor').innerHTML = garis(xx,atas,xx,bawah,'stroke="#677c6d" stroke-dasharray="3 3"');
    tip.innerHTML = '<b>' + format(r.n) + ' karakter</b>' + kurva.map(a =>
      (a === 'iteratif'?'Iteratif':'Rekursif') + ' &nbsp; ' + waktu(r[a].median) + ' µs').join('<br>');
    tip.hidden = false;
    tip.style.left = Math.max(0, Math.min(w-tip.offsetWidth,xx > w/2 ? xx-tip.offsetWidth-12:xx+12)) + 'px';
    tip.style.top = '20px';
  }
  box.onpointermove = box.onpointerdown = e => {
    const xx = e.clientX - box.getBoundingClientRect().left;
    const dist = baris.map(r => Math.abs(x(r.n)-xx));
    baca(dist.indexOf(Math.min(...dist)));
  };
  box.onpointerleave = box.onblur = tutup;
  box.onkeydown = e => {
    if (e.key === 'Escape') tutup();
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      baca(Math.max(0,Math.min(baris.length-1,indeks+(e.key==='ArrowLeft'?-1:1))));
    }
  };
}
new ResizeObserver(grafik).observe($('chart').parentElement);

let langkah = 0;
function peraga() {
  const t = mesin.karakter($('dt').value), p = mesin.karakter($('dp').value);
  const k = Math.max(0, t.length-p.length+1);
  const sel = $('cells');
  sel.replaceChildren();
  $('prevStep').disabled = !langkah;
  $('nextStep').disabled = langkah >= k-1 || !p.length;
  $('step').textContent = '';
  if (!t.length || !p.length || !k) {
    $('explanation').textContent = !t.length || !p.length ? 'Isi teks dan pola.' : 'Pola lebih panjang dari teks. Tidak ada posisi yang dapat diuji.';
    return;
  }
  sel.style.gridTemplateColumns = 'repeat('+t.length+',minmax(0,38px))';
  function huruf(v,kelas,kolom,baris) {
    const el = document.createElement('span');
    el.textContent = v === ' ' ? '␣' : v;
    el.className = kelas;
    el.style.gridArea = baris+' / '+kolom;
    sel.append(el);
  }
  let j = 0;
  while (j<p.length && t[langkah+j]===p[j]) j++;
  const kelas = r => r<0 || r>=p.length ? '' : r<j ? 'same' : r===j?'miss':'check';
  t.forEach((v,i)=>huruf(v,kelas(i-langkah),i+1,1));
  p.forEach((v,i)=>huruf(v,kelas(i),langkah+i+1,2));
  const jumlah = mesin.audit(t.slice(0,langkah+p.length),p).posisi.length;
  const lihat = a => a === ' ' ? 'spasi' : '“'+a+'”';
  $('step').textContent = 'Posisi '+ (langkah+1) + ' dari ' + k;
  $('explanation').textContent = (j===p.length ?
    'Pola cocok di indeks '+langkah+'. ' :
    'Di indeks '+(langkah+j)+', '+lihat(t[langkah+j])+' berbeda dari '+lihat(p[j])+'. ') +
    (langkah===k-1?'Selesai. ':'')+'Jumlah kecocokan sejauh ini ' + jumlah + '.';
}
$('dt').oninput = $('dp').oninput = $('repeat').onclick = () => { langkah=0; peraga(); };
$('prevStep').onclick = () => { langkah--;peraga(); };
$('nextStep').onclick = () => { langkah++;peraga(); };
function halaman() {
  const id = ['#cara','#tentang'].includes(location.hash) ? location.hash : '#eksperimen';
  for (const link of document.querySelectorAll('nav a')) {
    const pilih = link.hash === id;
    if (pilih) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
    document.querySelector(link.hash).hidden = !pilih;
  }
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',halaman);
reset(); peraga(); halaman();
