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
      <div class="um-arm-foto" onclick="bukaDetailArmada(${i})"><img src="${esc(armFoto(a))}" alt="${esc(armNamaTampil(a))}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('.um-arm-foto').classList.add('kosong')"><span class="um-arm-tier">${tier}</span></div>
      <div class="um-arm-isi">
        <div class="um-arm-name">${esc(armNamaTampil(a))}</div>
        <div class="um-arm-seat"><b>${seat}</b> <span>Seat</span></div>
        <p class="um-arm-desk">${esc(a.desk||ARM_DESK[armJenis(a)])}</p>
        <div class="um-arm-specs">${specs.join(' · ')}</div>
        <div class="um-arm-aksi">
          <button type="button" class="um-arm-sewa" onclick="bukaDetailArmada(${i})">Baca selengkapnya</button>
        </div>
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
/* ===== Halaman lapis (Sewa Bus & detail armada), tidak ikut scroll halaman utama ===== */
const ARM_DETAIL={
  elf:{panjang:'Microbus berkabin tinggi yang pas untuk rombongan kecil 14 sampai 19 orang. Bodinya ramping, jadi tetap leluasa masuk ke jalan desa, area wisata alam, dan titik jemput di gang perumahan.',cocok:['Arisan & keluarga besar','Tim kantor kecil','Wisata alam & desa']},
  hiace:{panjang:'Van premium dengan kabin tinggi dan kursi empuk. Pilihan nyaman untuk tamu VIP, keluarga, atau tim kantor yang ingin perjalanan lebih privat dan cepat.',cocok:['Tamu VIP & direksi','Keluarga','Antar jemput bandara']},
  medium:{panjang:'Bus ukuran tengah untuk 31 sampai 35 penumpang. Bagasinya lega dan bus mudah bermanuver, jadi cocok untuk rute dalam kota maupun luar kota dengan jalan yang lebih sempit.',cocok:['Study tour kelas','Kunjungan instansi','Ziarah & wisata religi']},
  bigbus:{panjang:'Bus besar 45 sampai 59 kursi untuk rombongan penuh. Kabin luas, kursi reclining, dan bagasi besar membuatnya andalan untuk study tour, gathering kantor, dan perjalanan antarkota.',cocok:['Study tour sekolah','Gathering & outing kantor','Perjalanan antarkota']},
  legrest:{panjang:'Kelas eksekutif dengan kursi legrest berjarak lega, cocok untuk perjalanan jauh dan malam hari. Penumpang bisa beristirahat dengan kaki terangkat sepanjang jalan.',cocok:['Perjalanan jauh & malam','Rombongan eksekutif','Wisata premium']}
};
let swLapisBuka=false;
function bukaLapis(judul,isi){
  tutupLapis(true);
  const ov=document.createElement('div');
  ov.id='swLapis';ov.className='sw-lapis';
  ov.innerHTML=`<div class="sw-lapis-box" role="dialog" aria-modal="true" aria-labelledby="swLapisJudul">
    <div class="sw-lapis-bar"><button type="button" class="sw-lapis-back" onclick="tutupLapis()" aria-label="Kembali"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button><b id="swLapisJudul">${esc(judul)}</b><span></span></div>
    <div class="sw-lapis-isi">${isi}</div>
  </div>`;
  ov.addEventListener('click',e=>{if(e.target===ov)tutupLapis();});
  document.body.appendChild(ov);
  document.documentElement.classList.add('sw-kunci');
  if(!swLapisBuka){try{history.pushState({swLapis:1},'');}catch(e){}}
  swLapisBuka=true;
  document.addEventListener('keydown',swLapisEsc);
}
function swLapisEsc(e){if(e.key==='Escape')tutupLapis();}
function tutupLapis(ganti){
  const o=document.getElementById('swLapis');if(o)o.remove();
  if(ganti)return;
  document.documentElement.classList.remove('sw-kunci');
  document.removeEventListener('keydown',swLapisEsc);
  if(swLapisBuka){swLapisBuka=false;try{if(history.state&&history.state.swLapis)history.back();}catch(e){}}
}
window.addEventListener('popstate',()=>{if(swLapisBuka){swLapisBuka=false;const o=document.getElementById('swLapis');if(o)o.remove();document.documentElement.classList.remove('sw-kunci');document.removeEventListener('keydown',swLapisEsc);}});
function bukaSewaBus(i){
  sewaPilih=-1;sewaUnit=1;
  bukaLapis('Sewa Bus Pariwisata',umSewaHTML());
  if(typeof i==='number'&&i>=0)pilihSewaArmada(i);
}
function bukaDetailArmada(i){
  const a=CAT.armada[i];if(!a)return;
  const j=armJenis(a),d=ARM_DETAIL[j]||ARM_DETAIL.bigbus,seat=armSeat(a);
  const fas=['Full AC','Audio & karaoke',/legres/i.test(a.name)?'Kursi legrest':'Kursi reclining','Bagasi','Sopir berpengalaman'];
  if(/toilet/i.test(a.name))fas.push('Toilet kabin');
  const isi=`<div class="ad-foto"><img src="${esc(armFoto(a))}" alt="${esc(armNamaTampil(a))}" referrerpolicy="no-referrer"></div>
    <div class="ad-isi">
      <h2 class="ad-nama">${esc(armNamaTampil(a))}</h2>
      <div class="ad-seat"><b>${seat}</b> seat${/DALAM KOTA/i.test(a.name)?' · khusus dalam kota':''}</div>
      <p class="ad-desk">${esc(a.desk||ARM_DESK[j])}</p>
      <p class="ad-desk">${esc(d.panjang)}</p>
      <h4>Fasilitas</h4>
      <ul class="ad-list">${fas.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
      <h4>Cocok untuk</h4>
      <div class="ad-chip">${d.cocok.map(c=>`<span>${esc(c)}</span>`).join('')}</div>
    </div>
    <div class="ad-aksi"><button type="button" class="sw-kirim ad-pilih" onclick="bukaSewaBus(${i})">Pilih bus ini</button></div>`;
  bukaLapis('Detail Armada',isi);
}
