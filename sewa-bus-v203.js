/* v197 Sewa Armada + foto armada di katalog (ditulis ke app-engine.js, menggantikan umumArmadaTab lama) */
const ARM_FOTO_DIR='assets/img/armada/';
function armJenis(a){
  const n=String(a&&a.name||'').toUpperCase();
  if(n.includes('HIACE'))return 'hiace';
  if(n.includes('ELF'))return 'elf';
  if(n.includes('LEGRES'))return 'legrest';
  if(n.includes('MEDIUM'))return 'medium';
  return 'bigbus';
}
const ARM_DESK={
  elf:'Microbus lincah untuk grup kecil, mudah masuk jalan sempit menuju destinasi pelosok.',
  hiace:'Van kabin tinggi yang nyaman untuk keluarga, tamu VIP, atau tim kantor.',
  medium:'Ukuran tengah untuk rombongan sekolah atau kantor. Bagasi lega, mudah bermanuver.',
  bigbus:'Kapasitas penuh untuk study tour dan gathering. Kabin luas dengan bagasi besar.',
  legrest:'Kelas eksekutif dengan kursi legrest berjarak lega untuk perjalanan jauh.'
};
function armFoto(a){return (a&&a.foto)||(ARM_FOTO_DIR+armJenis(a)+'.webp');}
function armNamaTampil(a){return String(a&&a.name||'').replace(/BIGBUS/gi,'Big Bus').replace(/LEGRES\b/gi,'Legrest');}
function umumArmadaTab(){
  const cards=CAT.armada.map((a,i)=>{
    const seat=armSeat(a);
    const dalamKota=/DALAM KOTA/i.test(a.name);
    const tier=dalamKota?'Dalam Kota':(seat>=45?'Rombongan Besar':(seat>=25?'Rombongan Menengah':'Grup Kecil & VIP'));
    const specs=['Full AC','Audio / Karaoke'];
    specs.push(/legres/i.test(a.name)?'Legrest Seat':'Reclining Seat');
    if(/toilet/i.test(a.name))specs.push('Toilet Kabin');
    return `<article class="um-arm-card">
      <div class="um-arm-foto"><img src="${esc(armFoto(a))}" alt="${esc(armNamaTampil(a))}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('.um-arm-foto').classList.add('kosong')"><span class="um-arm-tier">${tier}</span></div>
      <div class="um-arm-isi">
        <div class="um-arm-name">${esc(armNamaTampil(a))}</div>
        <div class="um-arm-seat"><b>${seat}</b> <span>Seat</span></div>
        <p class="um-arm-desk">${esc(a.desk||ARM_DESK[armJenis(a)])}</p>
        <div class="um-arm-specs">${specs.join(' · ')}</div>
      </div>
    </article>`;
  }).join('');
  return `<div class="fade">
    <div class="umsec-head" style="margin-bottom:14px;flex-direction:row;align-items:center;justify-content:space-between;gap:8px">
      <div><h3 style="font-size:17px;font-weight:800;color:var(--navy)">Pilihan Armada Pariwisata</h3><p style="font-size:12.5px;color:var(--muted);margin-top:2px">Unit terawat dengan kru berpengalaman. Butuh bus saja? <a href="#sewa-bus" onclick="bukaSewaBus();return false" style="color:var(--blue);font-weight:700">Sewa Bus</a></p></div>
      <button type="button" class="lnk" style="white-space:nowrap" onclick="umumGo('estimasi','umTabsSec')">Kalkulator →</button>
    </div>
    <div class="um-arm-grid">${cards}</div>
  </div>`;
}
/* ===== Menu khusus Sewa Bus (#umSewaSec) ===== */
const SEWA_PERHATIAN=['Jika format belum di isi dan dikirim kembali maka dianggp belum Booking.','Pembookingan hanya berlaku selama 3hari.','Jika Setelah 3 hari dikirimkan format Order dan belum melaksanakan DP konfirmasi maka secara sistem Otomatis Cansel.'];
const SEWA_REKENING=['BCA Rena Fri andini : 7611132925','BJB 0152880979001'];
let sewaPilih=-1,sewaUnit=1;
function umSewaHTML(){
  const pil=CAT.armada.map((a,i)=>`<button type="button" class="sw-pil" data-i="${i}" aria-pressed="false" onclick="pilihSewaArmada(${i})"><span class="sw-pil-foto"><img src="${esc(armFoto(a))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"></span><span class="sw-pil-nama">${esc(armNamaTampil(a))}</span><span class="sw-pil-seat">${armSeat(a)} seat</span></button>`).join('');
  return `<section id="umSewaSec" class="sw-sec" aria-label="Form sewa bus">
    <p class="sw-sub">Butuh bus saja tanpa paket wisata? Isi format order di bawah, lalu kirim ke admin lewat WhatsApp.</p>
    <div class="sw-grid">
      <div class="sw-kartu">
        <div class="sw-judul-form"><b>Data pemesanan Bus Pariwisata</b><span>Your Travel dream makers</span></div>
        <span class="flbl">Kapasitas Bus</span>
        <div class="sw-pil-wrap" role="group" aria-label="Pilih kapasitas bus">${pil}</div>
        <div class="sw-dua">
          <div><label class="flbl" for="sw_tgl">Tanggal</label><input id="sw_tgl" class="finput" type="date" min="${new Date().toISOString().slice(0,10)}" onclick="try{this.showPicker()}catch(e){}"></div>
          <div><label class="flbl" for="sw_jam">Jam Standby</label><input id="sw_jam" class="finput" type="time" value="06:00" onclick="try{this.showPicker()}catch(e){}"></div>
        </div>
        <span class="flbl">Jumlah unit</span>
        <div class="sw-step"><button type="button" aria-label="Kurangi unit" onclick="ubahSewaUnit(-1)">−</button><b id="sw_unit">1 unit</b><button type="button" aria-label="Tambah unit" onclick="ubahSewaUnit(1)">+</button></div>
        <label class="flbl" for="sw_alamat">Alamat jemput</label>
        <textarea id="sw_alamat" class="finput" rows="2" placeholder="Alamat lengkap titik jemput"></textarea>
        <label class="flbl" for="sw_tujuan">Tujuan</label>
        <input id="sw_tujuan" class="finput" placeholder="mis. Bandung, Lembang">
        <div class="sw-dua">
          <div><label class="flbl" for="sw_nama">Nama</label><input id="sw_nama" class="finput" autocomplete="name" placeholder="Nama pemesan"></div>
          <div><label class="flbl" for="sw_telp">No telp.</label><input id="sw_telp" class="finput" type="tel" inputmode="tel" autocomplete="tel" placeholder="08xx xxxx xxxx"></div>
        </div>
        <p id="sw_err" class="sw-err" role="alert"></p>
        <button type="button" class="sw-kirim" onclick="kirimSewaBus()">Kirim Format Order via WhatsApp</button>
      </div>
      <aside class="sw-info">
        <div class="sw-perhatian"><h4>Perhatian</h4><ul>${SEWA_PERHATIAN.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
        <div class="sw-rek"><h4>Rekening pembayaran DP</h4><ul>${SEWA_REKENING.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
      </aside>
    </div>
  </section>`;
}
function pilihSewaArmada(i){
  sewaPilih=i;
  document.querySelectorAll('.sw-pil').forEach(b=>{const on=+b.dataset.i===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  const el=document.querySelector('.sw-pil.on');if(el)el.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
  const e=document.getElementById('sw_err');if(e)e.textContent='';
}
function ubahSewaUnit(d){sewaUnit=Math.min(20,Math.max(1,sewaUnit+d));document.getElementById('sw_unit').textContent=sewaUnit+' unit';}
function kirimSewaBus(){
  const v=id=>(document.getElementById(id).value||'').trim();
  const err=document.getElementById('sw_err');
  const kurang=[];
  if(sewaPilih<0)kurang.push('Kapasitas Bus');
  if(!v('sw_tgl'))kurang.push('Tanggal');
  if(!v('sw_alamat'))kurang.push('Alamat jemput');
  if(!v('sw_nama'))kurang.push('Nama');
  if(!v('sw_telp'))kurang.push('No telp.');
  if(kurang.length){err.textContent='Lengkapi dulu: '+kurang.join(', ');return;}
  err.textContent='';
  const a=CAT.armada[sewaPilih];
  const tglStr=new Date(v('sw_tgl')+'T00:00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const pesan=['*Data pemesanan Bus Pariwisata*','Your Travel dream makers','',
    'Tanggal : '+tglStr,'',
    'Kapasitas Bus : '+armNamaTampil(a)+(/seat/i.test(a.name)?'':' ('+armSeat(a)+' seat)'),'',
    'Jumlah unit : '+sewaUnit,'',
    'Alamat jemput : '+v('sw_alamat'),'',
    'Nama : '+v('sw_nama'),'',
    'No telp. : '+v('sw_telp'),'',
    'Jam Standby : '+(v('sw_jam')||'-'),'',
    'Tujuan : '+(v('sw_tujuan')||'-'),'',
    '*Perhatian*',...SEWA_PERHATIAN.map(t=>'- '+t),'',...SEWA_REKENING.map(t=>'- '+t)].join('\n');
  const url=waLink(infoPerusahaan().hp,pesan);
  if(url)window.open(url,'_blank','noopener');
}
/* ===== v202 Halaman Sewa Bus (#sewa-bus) + detail unit (#sewa-bus/N), halaman penuh terpisah ===== */
const ARM_DETAIL={
  elf:{judul:'Lincah & Ringkas',tagline:'Microbus untuk rombongan kecil yang ingin sampai ke tujuan tanpa ribet.',panjang:'Microbus berkabin tinggi yang pas untuk rombongan kecil 14 sampai 19 orang. Bodinya ramping, jadi tetap leluasa masuk ke jalan desa, area wisata alam, dan titik jemput di gang perumahan.',cocok:['Arisan & keluarga besar','Tim kantor kecil','Wisata alam & desa']},
  hiace:{judul:'Privat & Nyaman',tagline:'Van premium untuk tamu penting, keluarga, dan perjalanan yang lebih privat.',panjang:'Van premium dengan kabin tinggi dan kursi empuk. Pilihan nyaman untuk tamu VIP, keluarga, atau tim kantor yang ingin perjalanan lebih privat dan cepat.',cocok:['Tamu VIP & direksi','Keluarga','Antar jemput bandara']},
  medium:{judul:'Pas di Tengah',tagline:'Bus ukuran tengah dengan bagasi lega untuk rombongan sekolah dan kantor.',panjang:'Bus ukuran tengah untuk 31 sampai 35 penumpang. Bagasinya lega dan bus mudah bermanuver, jadi cocok untuk rute dalam kota maupun luar kota dengan jalan yang lebih sempit.',cocok:['Study tour kelas','Kunjungan instansi','Ziarah & wisata religi']},
  bigbus:{judul:'Satu Bus, Satu Rombongan',tagline:'Kapasitas penuh untuk study tour, gathering, dan perjalanan antarkota.',panjang:'Bus besar 45 sampai 59 kursi untuk rombongan penuh. Kabin luas, kursi reclining, dan bagasi besar membuatnya andalan untuk study tour, gathering kantor, dan perjalanan antarkota.',cocok:['Study tour sekolah','Gathering & outing kantor','Perjalanan antarkota']},
  legrest:{judul:'Kelas Eksekutif',tagline:'Kursi legrest berjarak lega untuk perjalanan jauh dan malam hari.',panjang:'Kelas eksekutif dengan kursi legrest berjarak lega, cocok untuk perjalanan jauh dan malam hari. Penumpang bisa beristirahat dengan kaki terangkat sepanjang jalan.',cocok:['Perjalanan jauh & malam','Rombongan eksekutif','Wisata premium']}
};
const ARM_GALERI_DIR=ARM_FOTO_DIR+'detail/';
function armGaleri(a){
  const j=armJenis(a),van=(j==='elf'||j==='hiace');
  return [
    {f:'kabin-'+j,t:'Kabin penumpang',d:j==='legrest'?'Kursi legrest berjarak lega':(van?'Kursi empuk dengan AC di tiap baris':'Kursi reclining 2-2 dengan rak bagasi atas')},
    {f:van?'bagasi-van':'bagasi-bus',t:'Bagasi',d:van?'Ruang barang di belakang kursi':'Bagasi bawah lantai untuk koper rombongan'},
    {f:van?'sopir-van':'sopir-bus',t:'Area sopir',d:'Kemudi dan dasbor yang dirawat rutin'}
  ];
}
function swLihatFoto(src,cap){
  const o=document.createElement('div');o.className='sh-lb';o.setAttribute('role','dialog');o.setAttribute('aria-label',cap);
  o.innerHTML=`<figure><img src="${esc(src)}" alt="${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure><button type="button" aria-label="Tutup foto">×</button>`;
  o.addEventListener('click',()=>o.remove());
  (document.getElementById('swHal')||document.body).appendChild(o);
}
const SW_AWAL=location.hash;
if(/^#sewa-bus/.test(SW_AWAL)){try{history.replaceState(null,'','#umum');}catch(e){}}
window.addEventListener('hashchange',e=>{if(/#sewa-bus/.test(e.oldURL||'')||/^#sewa-bus/.test(location.hash))e.stopImmediatePropagation();},true);
function swShell(isi){
  let el=document.getElementById('swHal');
  if(!el){
    el=document.createElement('div');el.id='swHal';el.className='sh-hal';
    document.body.appendChild(el);
    document.addEventListener('keydown',swEsc);
  }
  const logo=(typeof HAVIST_LOGO_URI==='string'&&HAVIST_LOGO_URI)?`<img src="${HAVIST_LOGO_URI}" alt="Havist Traveller">`:'<b>HAVIST</b>';
  el.innerHTML=`<header class="sh-top"><div class="sh-wrap sh-top-in">
      <a href="#umum" class="sh-logo" onclick="tutupHalSewa();return false" aria-label="Kembali ke beranda">${logo}</a>
      <nav class="sh-nav" aria-label="Navigasi sewa bus"><a href="#umum" onclick="tutupHalSewa();return false">Beranda</a><a href="#sewa-bus" class="on" onclick="bukaSewaBus();return false">Sewa Bus</a></nav>
    </div></header>
    <main class="sh-main">${isi}</main>
    <footer class="sh-foot"><div class="sh-wrap">© ${new Date().getFullYear()} Havist Traveller · Your Travel Dream Makers</div></footer>`;
  document.documentElement.classList.add('sw-kunci');
  el.scrollTop=0;
  return el;
}
function swEsc(e){if(e.key==='Escape'&&document.getElementById('swHal'))tutupHalSewa();}
function swHapus(){
  const el=document.getElementById('swHal');if(el)el.remove();
  document.documentElement.classList.remove('sw-kunci');
  document.removeEventListener('keydown',swEsc);
}
function swPindah(hash){
  const n=((history.state&&history.state.sw)||0)+1;
  try{history.pushState({sw:n},'',hash);}catch(e){}
  swTampil(hash);
}
function tutupHalSewa(){
  const n=(history.state&&history.state.sw)||0;
  if(n>0){history.go(-n);return;}
  swHapus();
  try{history.replaceState(null,'','#umum');}catch(e){}
}
function swTampil(hash){
  const m=/^#sewa-bus(?:\/(\d+))?/.exec(hash||'');
  if(!m){swHapus();return;}
  if(m[1]!=null&&CAT.armada[+m[1]])swDetailHTML(+m[1]);else swDaftarHTML();
}
window.addEventListener('popstate',()=>swTampil(location.hash));
function swKartuUnit(a,i){
  return `<article class="sh-unit">
    <button type="button" class="sh-unit-foto" onclick="bukaDetailArmada(${i})" aria-label="Detail ${esc(armNamaTampil(a))}"><img src="${esc(armFoto(a))}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>
    <h3>${esc(armNamaTampil(a))}</h3>
    <p>${esc(a.desk||ARM_DESK[armJenis(a)])}</p>
    <hr>
    <button type="button" class="sh-baca" onclick="bukaDetailArmada(${i})">Baca selengkapnya</button>
  </article>`;
}
function swDaftarHTML(){
  const hero=CAT.armada.findIndex(a=>armJenis(a)==='bigbus');
  const ha=CAT.armada[hero<0?0:hero];
  sewaPilih=-1;sewaUnit=1;
  swShell(`<section class="sh-hero"><div class="sh-wrap sh-hero-in">
      <div class="sh-hero-teks">
        <span class="sh-kicker">Havist Traveller</span>
        <h1>Sewa Bus<br>Pariwisata</h1>
        <p>Pilih unit yang pas untuk rombongan Anda, lalu kirim format order ke admin lewat WhatsApp.</p>
        <button type="button" class="sh-btn" onclick="swKeForm()">Isi Format Order</button>
      </div>
      <div class="sh-hero-foto">${ha?`<img src="${esc(armFoto(ha))}" alt="" referrerpolicy="no-referrer">`:''}</div>
    </div></section>
    <section class="sh-sec"><div class="sh-wrap">
      <h2 class="sh-h2">Pilihan Unit</h2>
      <div class="sh-grid">${CAT.armada.map(swKartuUnit).join('')}</div>
    </div></section>
    <section class="sh-order" id="swOrder"><div class="sh-wrap">
      <span class="sh-kicker">Format order</span>
      <h2 class="sh-h2">Data pemesanan Bus Pariwisata</h2>
      ${umSewaHTML()}
    </div></section>`);
}
function swDetailHTML(i){
  const a=CAT.armada[i];
  const j=armJenis(a),d=ARM_DETAIL[j]||ARM_DETAIL.bigbus,seat=armSeat(a);
  const dalam=/DALAM KOTA/i.test(a.name);
  const grup=[
    ['Kabin',[['Kapasitas',seat+' kursi penumpang'],['Kursi',/legres/i.test(a.name)?'Legrest':'Reclining'],['Udara','Full AC']]],
    ['Hiburan',[['Audio','Audio & karaoke']]],
    ['Perjalanan',[['Area',dalam?'Khusus dalam kota':'Dalam & luar kota'],['Bagasi','Ruang bagasi untuk barang rombongan']].concat(/toilet/i.test(a.name)?[['Toilet','Toilet kabin']]:[])],
    ['Layanan',[['Kru','Sopir berpengalaman'],['Pemesanan','Format order via WhatsApp']]]
  ];
  const lain=CAT.armada.map((x,k)=>k).filter(k=>k!==i);
  const mulai=lain.findIndex(k=>k>i);
  const urut=mulai<0?lain:lain.slice(mulai).concat(lain.slice(0,mulai));
  const tiga=urut.slice(0,3);
  swShell(`<section class="sh-dhero"><div class="sh-wrap sh-dhero-in">
      <div class="sh-dhero-teks">
        <h1>${esc(armNamaTampil(a))}</h1>
        <p>${esc(d.tagline)}</p>
      </div>
      <div class="sh-dhero-foto"><img src="${esc(armFoto(a))}" alt="${esc(armNamaTampil(a))}" referrerpolicy="no-referrer"></div>
      <span class="sh-tag">#YourTravelDreamMakers</span>
    </div></section>
    <section class="sh-sec"><div class="sh-wrap">
      <div class="sh-spek-head"><h2 class="sh-h2 tipis">Spesifikasi</h2><button type="button" class="sh-btn" onclick="bukaSewaBus(${i})">Pesan Unit Ini</button></div>
      <div class="sh-spek">${grup.map(([g,rows])=>`<div class="sh-spek-g"><h4>${g}</h4>${rows.map(([k,v])=>`<div class="sh-spek-r"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>`).join('')}</div>
      <hr class="sh-garis">
      <h2 class="sh-h2 tipis">Interior &amp; Fasilitas</h2>
      <div class="sh-galeri">${armGaleri(a).map(g=>{const src=ARM_GALERI_DIR+g.f+'.webp';return `<figure><button type="button" onclick="swLihatFoto('${src}','${esc(g.t)}')" aria-label="Perbesar foto ${esc(g.t)}"><img src="${src}" alt="${esc(g.t)} ${esc(armNamaTampil(a))}" loading="lazy" onerror="this.closest('figure').remove()"></button><figcaption><b>${esc(g.t)}</b><span>${esc(g.d)}</span></figcaption></figure>`;}).join('')}</div>
      <p class="sh-cat">Foto ilustrasi. Unit yang berangkat bisa berbeda tipe dan warna.</p>
      <hr class="sh-garis">
      <div class="sh-fitur">
        <div class="sh-fitur-judul"><h2>${esc(d.judul)}</h2><p>${esc(a.desk||ARM_DESK[j])}</p></div>
        <div class="sh-fitur-isi"><p>${esc(d.panjang)}</p><h4>Cocok untuk</h4><ul>${d.cocok.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></div>
      </div>
      <hr class="sh-garis">
      <h2 class="sh-h2 tipis">Unit Lainnya</h2>
      <div class="sh-lain">${tiga.map(k=>{const x=CAT.armada[k];return `<button type="button" onclick="bukaDetailArmada(${k})"><img src="${esc(armFoto(x))}" alt="" loading="lazy" referrerpolicy="no-referrer"><b>${esc(armNamaTampil(x))}</b></button>`;}).join('')}</div>
    </div></section>
    <section class="sh-band"><div class="sh-wrap sh-band-in">
      <div><span class="sh-kicker">Siap berangkat?</span><h2>Pesan ${esc(armNamaTampil(a))}</h2></div>
      <button type="button" class="sh-btn putih" onclick="bukaSewaBus(${i})">Isi Format Order</button>
    </div></section>`);
}
function swKeForm(){const f=document.getElementById('swOrder');if(f)f.scrollIntoView({behavior:'smooth',block:'start'});}
function bukaSewaBus(i){
  if(/^#sewa-bus$/.test(location.hash)&&document.getElementById('swHal')){}
  else swPindah('#sewa-bus');
  if(typeof i==='number'&&i>=0){pilihSewaArmada(i);setTimeout(swKeForm,60);}
}
function bukaDetailArmada(i){if(!CAT.armada[i])return;swPindah('#sewa-bus/'+i);}
window.addEventListener('load',()=>{if(/^#sewa-bus/.test(SW_AWAL))setTimeout(()=>{try{history.replaceState({sw:0},'',SW_AWAL);}catch(e){}swTampil(SW_AWAL);},600);});
