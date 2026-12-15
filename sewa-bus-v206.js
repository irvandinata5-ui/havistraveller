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
const ARM_GALERI_SET={
  elf:[['kabin-elf','Kabin penumpang (ilustrasi)'],['bagasi-van','Bagasi (ilustrasi)'],['sopir-van','Area sopir (ilustrasi)']],
  hiace:[['kabin-hiace','Kabin penumpang (ilustrasi)'],['bagasi-van','Bagasi (ilustrasi)'],['sopir-van','Area sopir (ilustrasi)']],
  medium:[['u/MB2','Kabin penumpang'],['u/MB3','Deretan kursi'],['u/MB1','Detail kursi'],['u/CTU7','Layar hiburan'],['bagasi-bus','Bagasi (ilustrasi)']],
  bb45:[['u/GT8','Kabin penumpang'],['u/GT4','Lorong kabin'],['u/GT5','Deretan kursi'],['u/GT6','Detail kursi'],['u/GT7','Pintu toilet'],['u/GT10','Toilet kabin'],['u/GT9','Area sopir'],['bagasi-bus','Bagasi (ilustrasi)']],
  bb50:[['u/RG8','Kabin penumpang'],['u/RG6','Lorong kabin'],['u/RG9','Deretan kursi'],['u/RG2','Detail kursi'],['u/RG12','Kursi depan'],['u/RG3','Fasilitas kabin'],['u/RG11','Fasilitas kabin'],['bagasi-bus','Bagasi (ilustrasi)']],
  bb59:[['u/KL1','Kabin penumpang'],['u/KL3','Lorong kabin'],['u/KL6','Deretan kursi'],['u/KL7','Area sopir'],['bagasi-bus','Bagasi (ilustrasi)']],
  legrest:[['u/CTU1','Kursi legrest'],['u/CTU2','Deretan legrest'],['u/GT3','Detail kursi legrest'],['u/CTU6','Sandaran kursi'],['u/CTU5','Rak bagasi atas'],['u/CTU7','Layar hiburan'],['bagasi-bus','Bagasi (ilustrasi)']],
  bbdk:[['u/CTU3','Kabin penumpang'],['u/CTU4','Deretan kursi'],['u/UT2','Lampu kabin'],['u/UT6','Fasilitas kabin'],['u/UT7','Kursi'],['u/UT11','Area sopir'],['bagasi-bus','Bagasi (ilustrasi)']],
  mdk:[['u/RMI1','Kabin penumpang'],['u/RMI2','Lampu kabin'],['u/RG10','Deretan kursi'],['bagasi-bus','Bagasi (ilustrasi)']]
};
function armGaleriKey(a){
  const n=String(a&&a.name||'').toUpperCase();
  if(/DALAM KOTA/.test(n))return /MEDIUM/.test(n)?'mdk':'bbdk';
  if(/LEGRES/.test(n))return 'legrest';
  if(/MEDIUM/.test(n))return 'medium';
  if(/HIACE/.test(n))return 'hiace';
  if(/ELF/.test(n))return 'elf';
  if(/59/.test(n))return 'bb59';
  if(/TOILET|45/.test(n))return 'bb45';
  return 'bb50';
}
function armGaleri(a){return (ARM_GALERI_SET[armGaleriKey(a)]||ARM_GALERI_SET.bb50).map(([f,t])=>({src:ARM_GALERI_DIR+f+'.webp?v=3',t}));}
let swSlideIdx=0,swSlideT=null;
function swSlideHTML(a){
  const g=armGaleri(a);
  return `<div class="sh-slide" id="swSlide" tabindex="0" aria-roledescription="carousel" aria-label="Foto interior ${esc(armNamaTampil(a))}">
    <div class="sh-slide-stage">
      ${g.map((x,k)=>`<figure class="sh-sl${k===0?' on':''}" aria-hidden="${k===0?'false':'true'}"><img src="${x.src}" alt="${esc(x.t)}" ${k>1?'loading="lazy"':''} onclick="swLihatFoto('${x.src}','${esc(x.t)}')"><figcaption>${esc(x.t)}</figcaption></figure>`).join('')}
      <button type="button" class="sh-sl-nav kiri" onclick="swSlideGo(-1,true)" aria-label="Foto sebelumnya"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>
      <button type="button" class="sh-sl-nav kanan" onclick="swSlideGo(1,true)" aria-label="Foto berikutnya"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></button>
      <span class="sh-sl-no" id="swSlideNo">1 / ${g.length}</span>
    </div>
    <div class="sh-sl-thumbs">${g.map((x,k)=>`<button type="button" class="${k===0?'on':''}" onclick="swSlideKe(${k},true)" aria-label="Foto ${k+1}: ${esc(x.t)}"><img src="${x.src}" alt="" loading="lazy"></button>`).join('')}</div>
  </div>`;
}
function swSlideKe(k,user){
  const el=document.getElementById('swSlide');if(!el)return;
  const fs=el.querySelectorAll('.sh-sl'),ts=el.querySelectorAll('.sh-sl-thumbs button');const n=fs.length;if(!n)return;
  swSlideIdx=((k%n)+n)%n;
  fs.forEach((f,i)=>{f.classList.toggle('on',i===swSlideIdx);f.setAttribute('aria-hidden',i===swSlideIdx?'false':'true');});
  ts.forEach((t,i)=>t.classList.toggle('on',i===swSlideIdx));
  const on=ts[swSlideIdx];if(on&&on.parentNode){const p=on.parentNode;p.scrollTo({left:on.offsetLeft-p.clientWidth/2+on.clientWidth/2,behavior:'smooth'});}
  const no=document.getElementById('swSlideNo');if(no)no.textContent=(swSlideIdx+1)+' / '+n;
  if(user)swSlideMulai();
}
function swSlideGo(d,user){swSlideKe(swSlideIdx+d,user);}
function swSlideStop(){if(swSlideT){clearInterval(swSlideT);swSlideT=null;}}
function swSlideMulai(){
  swSlideStop();
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  swSlideT=setInterval(()=>{if(!document.getElementById('swSlide')){swSlideStop();return;}swSlideGo(1);},4000);
}
function swSlideInit(){
  const el=document.getElementById('swSlide');if(!el)return;
  swSlideIdx=0;
  el.addEventListener('mouseenter',swSlideStop);
  el.addEventListener('mouseleave',swSlideMulai);
  el.addEventListener('keydown',e=>{if(e.key==='ArrowRight')swSlideGo(1,true);if(e.key==='ArrowLeft')swSlideGo(-1,true);});
  let x0=null;
  const st=el.querySelector('.sh-slide-stage');
  st.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;swSlideStop();},{passive:true});
  st.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)swSlideGo(dx<0?1:-1,true);else swSlideMulai();});
  swSlideMulai();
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
  if(typeof swSlideStop==='function')swSlideStop();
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
      ${swSlideHTML(a)}
      <p class="sh-cat">Foto dari armada mitra Havist. Foto bertanda ilustrasi belum memakai foto asli. Unit yang berangkat bisa berbeda tipe dan warna.</p>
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
  swSlideInit();
}
function swKeForm(){const f=document.getElementById('swOrder');if(f)f.scrollIntoView({behavior:'smooth',block:'start'});}
function bukaSewaBus(i){
  if(/^#sewa-bus$/.test(location.hash)&&document.getElementById('swHal')){}
  else swPindah('#sewa-bus');
  if(typeof i==='number'&&i>=0){pilihSewaArmada(i);setTimeout(swKeForm,60);}
}
function bukaDetailArmada(i){if(!CAT.armada[i])return;swPindah('#sewa-bus/'+i);}
window.addEventListener('load',()=>{if(/^#sewa-bus/.test(SW_AWAL))setTimeout(()=>{try{history.replaceState({sw:0},'',SW_AWAL);}catch(e){}swTampil(SW_AWAL);},600);});
