/* FUTURE — kalkulator deterministik + efek 3D.
   Semua perhitungan dihitung dari nama & tanggal lahir, bukan template.
   Weton anchor: 1970-01-01 = Kamis Wage. Shio: batas Tahun Baru Imlek. */
'use strict';

/* ---------- util ---------- */
const $ = (s) => document.querySelector(s);
function hashStr(str){ let h=2166136261>>>0; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function mulberry32(seed){ let a=seed>>>0; return function(){ a|=0; a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
function parseDateLocal(s){ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); }
function fmtDateID(d){ return d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}); }
const DAY_NAMES=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const PASARAN=['Legi','Pahing','Pon','Wage','Kliwon'];

/* ---------- numerologi Pythagoras ---------- */
const PYTH={A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,I:9,J:1,K:2,L:3,M:4,N:5,O:6,P:7,Q:8,R:9,S:1,T:2,U:3,V:4,W:5,X:6,Y:7,Z:8};
const VOWELS=new Set(['A','E','I','O','U']);
function reduceNumber(n){ if(n===11||n===22||n===33) return n; while(n>9){ n=String(n).split('').reduce((a,c)=>a+Number(c),0); if(n===11||n===22||n===33) return n; } return n; }
function nameNumbers(name){
  const clean=name.toUpperCase().replace(/[^A-Z]/g,'');
  let total=0, vow=0, cons=0;
  for(const ch of clean){ const v=PYTH[ch]||0; total+=v; if(VOWELS.has(ch)) vow+=v; else cons+=v; }
  return { destiny: reduceNumber(total), soulUrge: reduceNumber(vow||0), personality: reduceNumber(cons||0), raw:{total,vow,cons} };
}
const NUMO_MEANING={1:'Pemimpin mandiri, berani memulai, dan punya dorongan kuat untuk berdiri sendiri.',
  2:'Peka, diplomatis, dan kuat dalam kerja sama; harmoni adalah senjatamu.',
  3:'Ekspresif, kreatif, dan komunikatif; kata-kata dan seni adalah jalanmu.',
  4:'Praktis, disiplin, dan bisa diandalkan; kamu membangun sesuatu yang bertahan lama.',
  5:'Bebas, adaptif, dan haus pengalaman; perubahan adalah bahan bakarmu.',
  6:'Penyayang, bertanggung jawab, dan pelindung; rumah dan orang terdekat adalah pusatmu.',
  7:'Analitis, intuitif, dan pencari makna; kamu butuh waktu sendiri untuk berpikir dalam.',
  8:'Ambisius, berwibawa, dan berorientasi hasil; kamu dibuat untuk mengelola dan mewujudkan.',
  9:'Idealistis, welas asih, dan berwawasan luas; kamu ingin memberi manfaat bagi banyak orang.',
  11:'Master 11 — intuisi sangat tajam, inspiratif, dan punya misi spiritual yang besar.',
  22:'Master 22 — pembangun besar: visi besar yang diwujudkan lewat kerja nyata dan sistem.',
  33:'Master 33 — penyembuh dan guru: cinta, pengabdian, dan pelayanan pada sesama.'};

/* ---------- Tarot 78 kartu ---------- */
const MAJOR=[
  ['The Fool','Awal baru, keberanian polos, langkah pertama tanpa beban.'],
  ['The Magician','Kehendak, keterampilan, dan kemampuan mewujudkan ide menjadi nyata.'],
  ['The High Priestess','Intuisi, rahasia, dan kebijaksanaan batin yang tenang.'],
  ['The Empress','Kesuburan, kelembutan, dan kelimpahan yang tumbuh alami.'],
  ['The Emperor','Struktur, otoritas, dan kendali yang tegas dan stabil.'],
  ['The Hierophant','Tradisi, nilai, dan bimbingan dari ajaran yang sudah teruji.'],
  ['The Lovers','Pilihan hati, keselarasan, dan hubungan yang bermakna.'],
  ['The Chariot','Tekad, fokus, dan kemenangan lewat kendali diri.'],
  ['Strength','Keberanian lembut, kesabaran, dan kekuatan batin.'],
  ['The Hermit','Pencarian ke dalam, refleksi, dan cahaya dari kesendirian.'],
  ['Wheel of Fortune','Siklus dan perubahan nasib; momentum sedang berputar.'],
  ['Justice','Keadilan, kebenaran, dan konsekuensi dari pilihan.'],
  ['The Hanged Man','Jeda, sudut pandang baru, dan pengorbanan yang disadari.'],
  ['Death','Akhir sebuah fase dan transformasi menuju awal yang baru.'],
  ['Temperance','Keseimbangan, kesabaran, dan perpaduan yang harmonis.'],
  ['The Devil','Keterikatan, godaan, dan pola yang perlu dilepaskan.'],
  ['The Tower','Guncangan yang meruntuhkan yang rapuh agar yang kuat berdiri.'],
  ['The Star','Harapan, penyembuhan, dan cahaya setelah badai.'],
  ['The Moon','Ketidakpastian, mimpi, dan hal tersembunyi yang perlu diterangi.'],
  ['The Sun','Kegembiraan, kejelasan, dan keberhasilan yang hangat.'],
  ['Judgement','Kebangkitan, evaluasi diri, dan panggilan untuk bangkit.'],
  ['The World','Penyelesaian, pencapaian, dan keutuhan sebuah perjalanan.']];
const SUITS=[
  {key:'Wands', id:'Tongkat', el:'Api', theme:'semangat, ambisi, dan aksi'},
  {key:'Cups', id:'Piala', el:'Air', theme:'perasaan, hubungan, dan intuisi'},
  {key:'Swords', id:'Pedang', el:'Udara', theme:'pikiran, kebenaran, dan keputusan'},
  {key:'Pentacles', id:'Koin', el:'Tanah', theme:'materi, kerja, dan keamanan'}];
const RANKS=[['Ace','Awal dan benih baru'],['2','Keseimbangan dan pilihan'],['3','Pertumbuhan dan kolaborasi'],['4','Stabilitas dan fondasi'],['5','Tantangan dan gesekan'],['6','Harmoni dan berbagi'],['7','Evaluasi dan ketekunan'],['8','Gerak cepat dan penguasaan'],['9','Ketekunan menuju hasil'],['10','Puncak dan penyelesaian'],['Page','Pesan dan awal belajar'],['Knight','Aksi dan dorongan maju'],['Queen','Penguasaan yang matang dan intuitif'],['King','Otoritas dan kepemimpinan']];
function buildDeck(){
  const deck=[];
  MAJOR.forEach(([name,meaning],i)=>deck.push({id:i,name,arcana:'Major',meaning}));
  SUITS.forEach(s=>RANKS.forEach(([rank,rm],j)=>deck.push({id:22+SUITS.indexOf(s)*14+j,name:`${rank} of ${s.key}`,arcana:'Minor',suit:s.id,meaning:`${rm} dalam hal ${s.theme} (${s.id}).`})));
  return deck;
}
const DECK=buildDeck();
function nameTarotCard(name,birth){
  const {destiny}=nameNumbers(name);
  const majorNum=destiny%22;
  const full=DECK[hashStr(name.toLowerCase()+'|'+birth)%78];
  return {destiny,major:DECK[majorNum],full};
}
function drawThree(name,birth){
  const rng=mulberry32(hashStr(name.toLowerCase()+'|'+birth+'|tarot3'));
  const idx=new Set(); const out=[];
  while(out.length<3){ const i=Math.floor(rng()*78); if(idx.has(i)) continue; idx.add(i); out.push({...DECK[i],reversed:rng()<0.28}); }
  return out;
}

/* ---------- Zodiak Barat ---------- */
const ZODIAC=[
  {name:'Capricorn',icon:'♑',start:[12,22],end:[1,19],dates:'22 Des – 19 Jan',desc:'Disiplin, sabar, dan berorientasi jangka panjang. Kamu membangun sedikit demi sedikit sampai kokoh.'},
  {name:'Aquarius',icon:'♒',start:[1,20],end:[2,18],dates:'20 Jan – 18 Feb',desc:'Orisinal, humanis, dan berpikir ke depan. Kamu melihat kemungkinan yang orang lain belum lihat.'},
  {name:'Pisces',icon:'♓',start:[2,19],end:[3,20],dates:'19 Feb – 20 Mar',desc:'Empatik, imajinatif, dan intuitif. Perasaanmu adalah kompas yang peka.'},
  {name:'Aries',icon:'♈',start:[3,21],end:[4,19],dates:'21 Mar – 19 Apr',desc:'Berani, spontan, dan penuh energi. Kamu bergerak dulu, lalu menyesuaikan arah di jalan.'},
  {name:'Taurus',icon:'♉',start:[4,20],end:[5,20],dates:'20 Apr – 20 Mei',desc:'Setia, sabar, dan menghargai kenyamanan. Sekali berkomitmen, kamu sulit digoyahkan.'},
  {name:'Gemini',icon:'♊',start:[5,21],end:[6,20],dates:'21 Mei – 20 Jun',desc:'Cerdas, komunikatif, dan cepat belajar. Kamu hidup dari ide, percakapan, dan variasi.'},
  {name:'Cancer',icon:'♋',start:[6,21],end:[7,22],dates:'21 Jun – 22 Jul',desc:'Protektif, peka, dan setia pada keluarga. Rumah dan orang tersayang adalah bentengmu.'},
  {name:'Leo',icon:'♌',start:[7,23],end:[8,22],dates:'23 Jul – 22 Agt',desc:'Percaya diri, hangat, dan ekspresif. Kamu bersinar paling terang saat berkarya dan memimpin.'},
  {name:'Virgo',icon:'♍',start:[8,23],end:[9,22],dates:'23 Agt – 22 Sep',desc:'Teliti, analitis, dan suka membantu. Detail kecil di tanganmu jadi beres.'},
  {name:'Libra',icon:'♎',start:[9,23],end:[10,22],dates:'23 Sep – 22 Okt',desc:'Adil, diplomatis, dan menghargai harmoni. Kamu mencari keseimbangan dalam segala hal.'},
  {name:'Scorpio',icon:'♏',start:[10,23],end:[11,21],dates:'23 Okt – 21 Nov',desc:'Intens, setia, dan berdaya tahan tinggi. Kamu menyelam dalam, bukan sekadar di permukaan.'},
  {name:'Sagitarius',icon:'♐',start:[11,22],end:[12,21],dates:'22 Nov – 21 Des',desc:'Optimis, jujur, dan haus petualangan. Kamu selalu mencari makna yang lebih luas.'}];
function getZodiac(d){
  const m=d.getMonth()+1, day=d.getDate();
  for(const z of ZODIAC){
    const [sm,sd]=z.start,[em,ed]=z.end;
    if(sm===em){ if(m===sm&&day>=sd&&day<=ed) return z; }
    else if(sm<em){ if((m===sm&&day>=sd)||(m===em&&day<=ed)||(m>sm&&m<em)) return z; }
    else { if((m===sm&&day>=sd)||(m===em&&day<=ed)||(m>sm||m<em)) return z; }
  }
  return ZODIAC[0];
}

/* ---------- Shio: Tahun Baru Imlek 1924–2044 (terverifikasi 2024–2035) ---------- */
const CNY={'1924-02-05':1,'1925-01-24':1,'1926-02-13':1,'1927-02-02':1,'1928-01-23':1,'1929-02-10':1,'1930-01-30':1,'1931-02-17':1,'1932-02-06':1,'1933-01-26':1,'1934-02-14':1,'1935-02-04':1,'1936-01-24':1,'1937-02-11':1,'1938-01-31':1,'1939-02-19':1,'1940-02-08':1,'1941-01-27':1,'1942-02-15':1,'1943-02-05':1,'1944-01-25':1,'1945-02-13':1,'1946-02-02':1,'1947-01-22':1,'1948-02-10':1,'1949-01-29':1,'1950-02-17':1,'1951-02-06':1,'1952-01-27':1,'1953-02-14':1,'1954-02-03':1,'1955-01-24':1,'1956-02-12':1,'1957-01-31':1,'1958-02-18':1,'1959-02-08':1,'1960-01-28':1,'1961-02-15':1,'1962-02-05':1,'1963-01-25':1,'1964-02-13':1,'1965-02-02':1,'1966-01-21':1,'1967-02-09':1,'1968-01-30':1,'1969-02-17':1,'1970-02-06':1,'1971-01-27':1,'1972-02-15':1,'1973-02-03':1,'1974-01-23':1,'1975-02-11':1,'1976-01-31':1,'1977-02-18':1,'1978-02-07':1,'1979-01-28':1,'1980-02-16':1,'1981-02-05':1,'1982-01-25':1,'1983-02-13':1,'1984-02-02':1,'1985-02-20':1,'1986-02-09':1,'1987-01-29':1,'1988-02-17':1,'1989-02-06':1,'1990-01-27':1,'1991-02-15':1,'1992-02-04':1,'1993-01-23':1,'1994-02-10':1,'1995-01-31':1,'1996-02-19':1,'1997-02-07':1,'1998-01-28':1,'1999-02-16':1,'2000-02-05':1,'2001-01-24':1,'2002-02-12':1,'2003-02-01':1,'2004-01-22':1,'2005-02-09':1,'2006-01-29':1,'2007-02-18':1,'2008-02-07':1,'2009-01-26':1,'2010-02-14':1,'2011-02-03':1,'2012-01-23':1,'2013-02-10':1,'2014-01-31':1,'2015-02-19':1,'2016-02-08':1,'2017-01-28':1,'2018-02-16':1,'2019-02-05':1,'2020-01-25':1,'2021-02-12':1,'2022-02-01':1,'2023-01-22':1,'2024-02-10':1,'2025-01-29':1,'2026-02-17':1,'2027-02-06':1,'2028-01-26':1,'2029-02-13':1,'2030-02-03':1,'2031-01-23':1,'2032-02-11':1,'2033-01-31':1,'2034-02-19':1,'2035-02-08':1,'2036-01-28':1,'2037-02-15':1,'2038-02-04':1,'2039-01-24':1,'2040-02-12':1,'2041-02-01':1,'2042-01-22':1,'2043-02-10':1,'2044-01-30':1};
const SHIO_ANIMALS=['Tikus','Kerbau','Macan','Kelinci','Naga','Ular','Kuda','Kambing','Monyet','Ayam','Anjing','Babi'];
const SHIO_ICONS={Tikus:'🐀',Kerbau:'🐂',Macan:'🐅',Kelinci:'🐇',Naga:'🐉',Ular:'🐍',Kuda:'🐎',Kambing:'🐐',Monyet:'🐒',Ayam:'🐓',Anjing:'🐕',Babi:'🐖'};
const SHIO_ELEMENTS=['Kayu','Kayu','Api','Api','Tanah','Tanah','Logam','Logam','Air','Air'];
const SHIO_DESC={Tikus:'Cerdas, gesit, dan pandai melihat peluang. Kamu menyimpan sumber daya untuk masa depan.',
  Kerbau:'Tekun, sabar, dan dapat diandalkan. Kekuatanmu ada pada konsistensi, bukan kecepatan.',
  Macan:'Berani, karismatik, dan tidak takut menantang. Kamu lahir untuk memimpin di depan.',
  Kelinci:'Lembut, diplomatis, dan berhati-hati. Kamu menang lewat ketenangan dan ketepatan.',
  Naga:'Ambisius, berwibawa, dan penuh energi. Kamu menarik perhatian ke mana pun pergi.',
  Ular:'Bijak, intuitif, dan misterius. Kamu berpikir dalam sebelum bertindak.',
  Kuda:'Bebas, energik, dan mandiri. Kamu butuh ruang untuk berlari dan bertumbuh.',
  Kambing:'Lembut, kreatif, dan penyayang. Kamu menciptakan keindahan di sekitarmu.',
  Monyet:'Cerdas, lincah, dan pandai beradaptasi. Masalah bagimu adalah teka-teki yang seru.',
  Ayam:'Jujur, teliti, dan pekerja keras. Kamu memperhatikan detail yang orang lain lewatkan.',
  Anjing:'Setia, jujur, dan pelindung. Kepercayaan adalah hal yang paling kamu jaga.',
  Babi:'Tulus, dermawan, dan pekerja keras. Kamu menikmati hidup dengan sepenuh hati.'};
function getShio(d){
  const y=d.getFullYear();
  const keys=Object.keys(CNY).sort();
  let lunarYear=y;
  const thisCNY=keys.find(k=>k.startsWith(String(y)+'-'));
  if(thisCNY){ const cnyDate=parseDateLocal(thisCNY); if(d<cnyDate) lunarYear=y-1; }
  else { lunarYear=y; }
  const idx=((lunarYear-4)%12+12)%12; // 2024=Naga(4), 2025=Ular(5) → (2024-4)%12=4 Naga ✓
  const animal=SHIO_ANIMALS[idx];
  // elemen shio mengikuti siklus 10 tahunan: 2024 Kayu, 2025 Kayu, 2026 Api...
  const elIdx=(((lunarYear-4)%10)+10)%10;
  const el=SHIO_ELEMENTS[elIdx];
  const cnyKey=keys.find(k=>k.startsWith(String(lunarYear)+'-'));
  return {animal,icon:SHIO_ICONS[animal],element:el,lunarYear,cny:cnyKey||'',desc:SHIO_DESC[animal]};
}

/* ---------- Weton Jawa ---------- */
const DAY_NEPTU={Minggu:5,Senin:4,Selasa:3,Rabu:7,Kamis:8,Jumat:6,Sabtu:9};
const PASARAN_NEPTU={Legi:5,Pahing:9,Pon:7,Wage:4,Kliwon:8};
function getWeton(d){
  const dayName=DAY_NAMES[d.getDay()];
  const epoch=Date.UTC(1970,0,1);
  const target=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
  const diff=Math.round((target-epoch)/86400000);
  const pasaran=PASARAN[((3+diff)%5+5)%5]; // 1970-01-01 = Kamis Wage (index Wage=3)
  const neptu=DAY_NEPTU[dayName]+PASARAN_NEPTU[pasaran];
  return {day:dayName,pasaran,neptu,watak:wetonWatak(neptu),name:`${dayName} ${pasaran}`};
}
function wetonWatak(neptu){
  if(neptu<=9) return 'Watak tenang dan pendiam, tapi sekali berpendapat sulit digoyahkan. Cocok menenangkan keadaan.';
  if(neptu<=12) return 'Watak ramah, mudah bergaul, dan cepat dipercaya orang. Rezeki datang lewat relasi.';
  if(neptu<=14) return 'Watak tegas dan berwibawa, punya pendirian kuat dan disegani. Cocok menjadi penengah.';
  if(neptu<=16) return 'Watak pekerja keras dan pantang menyerah. Keberuntunganmu tumbuh dari ketekunan.';
  return 'Watak berwibawa tinggi, berjiwa pemimpin, dan punya pengaruh besar pada sekitarnya.';
}

/* ---------- Elemen Feng Shui Wu Xing ---------- */
const ELEMENTS={
  Kayu:{icon:'🌿',color:'#4ade80',desc:'Tumbuh, kreatif, dan fleksibel seperti pohon. Kamu berkembang lewat belajar dan ide baru.',support:'Air',balance:'Logam',cycle:'Kayu melahirkan Api · Kayu mengendalikan Tanah'},
  Api:{icon:'🔥',color:'#f97316',desc:'Hangat, berani, dan penuh semangat. Kamu menyala saat memimpin dan menginspirasi.',support:'Kayu',balance:'Air',cycle:'Api melahirkan Tanah · Api mengendalikan Logam'},
  Tanah:{icon:'⛰️',color:'#d4a373',desc:'Stabil, sabar, dan dapat diandalkan. Kamu adalah fondasi yang menenangkan.',support:'Api',balance:'Kayu',cycle:'Tanah melahirkan Logam · Tanah mengendalikan Air'},
  Logam:{icon:'⚙️',color:'#facc15',desc:'Tegas, terstruktur, dan presisi. Kamu memotong yang tidak perlu dan menjaga standar.',support:'Tanah',balance:'Api',cycle:'Logam melahirkan Air · Logam mengendalikan Kayu'},
  Air:{icon:'💧',color:'#38bdf8',desc:'Fleksibel, intuitif, dan dalam. Kamu mengalir melewati rintangan dengan tenang.',support:'Logam',balance:'Tanah',cycle:'Air melahirkan Kayu · Air mengendalikan Api'}};
function getElement(birthYear){
  const last=birthYear%10;
  let name;
  if(last===0||last===1) name='Logam';
  else if(last===2||last===3) name='Air';
  else if(last===4||last===5) name='Kayu';
  else if(last===6||last===7) name='Api';
  else name='Tanah';
  return {name,...ELEMENTS[name]};
}

/* ---------- kalkulator gabungan ---------- */
function calculateAll(name,birthStr){
  const birth=parseDateLocal(birthStr);
  const nums=nameNumbers(name);
  const tarot=nameTarotCard(name,birthStr);
  const zodiac=getZodiac(birth);
  const shio=getShio(birth);
  const weton=getWeton(birth);
  const element=getElement(birth.getFullYear());
  const three=drawThree(name,birthStr);
  return {name,birthdate:birthStr,birthDay:fmtDateID(birth),nums,tarot,zodiac,shio,weton,element,three,
    today:new Date().toISOString().slice(0,10)};
}
function deterministicSynthesis(c){
  const n=c.nums, t=c.three;
  return [
    `${c.name}, dari namamu terbaca angka destiny ${n.destiny} (${NUMO_MEANING[n.destiny]}). Jiwa dalam dirimu (soul urge ${n.soulUrge}) dan kesan yang ditangkap orang lain (personality ${n.personality}) saling melengkapi: yang kamu rasakan di dalam tidak jauh dari yang kamu tunjukkan di luar, hanya caranya berbeda.`,
    `Kamu lahir ${c.birthDay}, ${c.weton.name} dengan neptu ${c.weton.neptu} — ${c.weton.watak} Zodiakmu ${c.zodiac.name} (${c.zodiac.dates}): ${c.zodiac.desc} Shio ${c.shio.animal} ${c.shio.element} (Imlek ${c.shio.lunarYear} mulai ${c.shio.cny}): ${c.shio.desc}`,
    `Elemen Feng Shuimu ${c.element.name} ${c.element.icon}: ${c.element.desc} ${c.element.cycle}. Elemen pendukungmu ${c.element.support}, penyeimbangmu ${c.element.balance}. Saat elemen pendukungmu kuat — lewat lingkungan, pekerjaan, dan kebiasaan — energimu mengalir lebih mudah.`,
    `Kartu tarot namamu adalah ${c.tarot.major.name} — ${c.tarot.major.meaning} Kartu penuhmu ${c.tarot.full.name} menegaskan arah itu. Tiga kartumu bercerita: masa lalu ${t[0].name}${t[0].reversed?' (terbalik)':''} — ${t[0].meaning} Masa kini ${t[1].name}${t[1].reversed?' (terbalik)':''} — ${t[1].meaning} Masa depan ${t[2].name}${t[2].reversed?' (terbalik)':''} — ${t[2].meaning}`,
    `Ke depan, langkah yang paling selaras denganmu adalah langkah yang menggabungkan ketekunan ${c.element.name} dengan keberanian ${c.zodiac.name}: mulai dari satu hal kecil yang bisa kamu selesaikan minggu ini, jaga hubungan yang mendukungmu, dan jangan takut menutup satu pintu agar pintu lain bisa terbuka.`
  ].join('\n\n');
}

/* ---------- efek 3D: Three.js partikel per elemen + bintang zodiak ---------- */
const REDUCED_MOTION=(typeof window.matchMedia==='function')&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ELEMENT_FX={
  Api:{color:0xff6b1a,color2:0xffc46b,count:900,up:true,size:0.085,bg:'#d94f14',desc:'Api — bara oranye naik perlahan dengan pendar hangat yang hidup.'},
  Air:{color:0x38bdf8,color2:0x7dd3fc,count:900,up:false,size:0.075,bg:'#1d6fbf',desc:'Air — riak biru mengalir tenang seperti gelombang di kedalaman.'},
  Kayu:{color:0x4ade80,color2:0xa3e635,count:700,up:false,size:0.085,bg:'#2c8a55',desc:'Kayu — helai hijau berguguran perlahan seperti daun di angin.'},
  Logam:{color:0xfacc15,color2:0xfff7ae,count:700,up:true,size:0.07,bg:'#b8891c',desc:'Logam — percikan emas berkedip seperti kilau logam yang dipoles.'},
  Tanah:{color:0xd4a373,color2:0x8d6e63,count:600,up:false,size:0.1,bg:'#7a5c3a',desc:'Tanah — debu coklat hangat melayang pelan di cahaya senja.'}};
let fx={scene:null,camera:null,renderer:null,clouds:[],fades:[],glowTex:null,stars:null,element:'Api',raf:0,rotX:0,rotY:0,tRotX:0,tRotY:0,reduced:false};
function hexToRgba(hex,a){ const n=parseInt(hex.slice(1),16); return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`; }
function makeGlowTexture(){ /* sprite pendar lembut untuk partikel & bintang */
  const c=document.createElement('canvas'); c.width=c.height=64;
  const g=c.getContext('2d');
  const grad=g.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'rgba(255,255,255,1)');
  grad.addColorStop(0.3,'rgba(255,255,255,.55)');
  grad.addColorStop(0.65,'rgba(255,255,255,.12)');
  grad.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=grad; g.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
}
function initThree(){
  const canvas=$('#bg3d');
  if(!canvas||typeof THREE==='undefined'){ return; }
  try{
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.setSize(window.innerWidth,window.innerHeight);
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(60,window.innerWidth/window.innerHeight,0.1,100);
    camera.position.z=9;
    fx={...fx,scene,camera,renderer,reduced:REDUCED_MOTION};
    fx.glowTex=makeGlowTexture();
    buildStars(); setElementEffect('Api');
    window.addEventListener('resize',()=>{ camera.aspect=window.innerWidth/window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth,window.innerHeight); });
    window.addEventListener('mousemove',(e)=>{ fx.tRotY=(e.clientX/window.innerWidth-0.5)*0.22; fx.tRotX=(e.clientY/window.innerHeight-0.5)*-0.1; },{passive:true});
    const tick=()=>{
      fx.raf=requestAnimationFrame(tick);
      if(!fx.reduced){
        fx.rotY+=(fx.tRotY-fx.rotY)*0.045; fx.rotX+=(fx.tRotX-fx.rotX)*0.045;
        fx.scene.rotation.y=fx.rotY; fx.scene.rotation.x=fx.rotX;
        stepFades(); animateParticles();
        if(fx.stars) fx.stars.rotation.y+=0.0004;
      }
      renderer.render(scene,camera);
    };
    tick();
  }catch(e){ /* latar CSS tetap jalan tanpa WebGL */ }
}
function buildStars(){
  const mk=(n,size,spread,opacity,tint)=>{
    const pos=new Float32Array(n*3);
    for(let i=0;i<n;i++){ pos[i*3]=(Math.random()-0.5)*spread[0]; pos[i*3+1]=(Math.random()-0.5)*spread[1]; pos[i*3+2]=(Math.random()-0.5)*10-4; }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const m=new THREE.PointsMaterial({color:tint,size,transparent:true,opacity,map:fx.glowTex,depthWrite:false,blending:THREE.AdditiveBlending});
    return new THREE.Points(g,m);
  };
  const group=new THREE.Group();
  group.add(mk(220,0.055,[44,26],0.85,0xffffff));
  group.add(mk(130,0.1,[40,24],0.5,0xffe6b0));
  fx.scene.add(group); fx.stars=group;
}
const FX_SCALE=(window.innerWidth<640)?0.68:1; /* partikel lebih sedikit di HP (performa) */
function setElementEffect(element){
  fx.element=element;
  const label=$('#effectLabel'), desc=$('#effectDesc');
  if(label) label.textContent=element;
  if(desc) desc.textContent=ELEMENT_FX[element].desc;
  document.documentElement.style.setProperty('--element-glow',ELEMENTS[element].color);
  const cfg=ELEMENT_FX[element];
  document.documentElement.style.setProperty('--element-tint',hexToRgba(cfg.bg,.16));
  document.documentElement.style.setProperty('--element-tint-soft',hexToRgba(cfg.bg,.06));
  if(!fx.scene||typeof THREE==='undefined') return;
  /* awan lama memudar halus lalu dilepas (cross-fade antar elemen) */
  fx.clouds.forEach(cl=>{
    if(fx.reduced){ fx.scene.remove(cl.points); cl.points.geometry.dispose(); cl.points.material.dispose(); return; }
    fx.fades.push({mat:cl.points.material,to:0,dur:950,then:()=>{ fx.scene.remove(cl.points); cl.points.geometry.dispose(); cl.points.material.dispose(); }});
  });
  fx.clouds=[];
  /* dua lapis partikel untuk kedalaman: dekat (besar-terang) & jauh (kecil-redup) */
  const mkCloud=(count,size,opacity,spread,velScale)=>{
    const pos=new Float32Array(count*3), vel=new Float32Array(count), col=new Float32Array(count*3), amp=new Float32Array(count);
    const c1=new THREE.Color(cfg.color), c2=new THREE.Color(cfg.color2);
    for(let i=0;i<count;i++){
      pos[i*3]=(Math.random()-0.5)*spread[0]; pos[i*3+1]=(Math.random()-0.5)*spread[1]; pos[i*3+2]=(Math.random()-0.5)*6;
      vel[i]=(0.006+Math.random()*0.028)*velScale;
      amp[i]=0.4+Math.random()*1.6;
      const c=Math.random()<0.5?c1:c2; col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b;
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const m=new THREE.PointsMaterial({size,vertexColors:true,transparent:true,opacity:0,map:fx.glowTex,depthWrite:false,blending:THREE.AdditiveBlending});
    const points=new THREE.Points(g,m);
    fx.scene.add(points);
    const cl={points,vel,amp,opacity,phase:Math.random()*Math.PI*2,ready:false};
    fx.clouds.push(cl);
    if(fx.reduced){ m.opacity=opacity; cl.ready=true; }
    else fx.fades.push({mat:m,to:opacity,dur:1200,then:()=>{ cl.ready=true; }});
  };
  const total=Math.round(cfg.count*FX_SCALE);
  const near=Math.round(total*0.28), far=total-near;
  mkCloud(near,cfg.size*2.7,0.95,[15,10],1.15);
  mkCloud(far,cfg.size*1.05,0.5,[24,15],0.8);
}
function stepFades(){ /* tween kemunculan/pemudaman partikel */
  const now=performance.now();
  fx.fades=fx.fades.filter(f=>{
    if(f.t0===undefined){ f.t0=now; f.from=f.mat.opacity; }
    const k=Math.min(1,(now-f.t0)/f.dur);
    const e=1-Math.pow(1-k,3);
    f.mat.opacity=f.from+(f.to-f.from)*e;
    if(k>=1){ if(f.then) f.then(); return false; }
    return true;
  });
}
function animateParticles(){
  if(!fx.clouds.length) return;
  const t=Date.now()*0.001, el=fx.element;
  for(const cl of fx.clouds){
    const p=cl.points.geometry.attributes.position.array;
    for(let i=0;i<p.length;i+=3){
      const k=i/3, v=cl.vel[k], a=cl.amp[k];
      if(el==='Api'){ p[i+1]+=v; p[i]+=Math.sin(t*1.8+a*7+k)*0.006*a; if(p[i+1]>7.5) p[i+1]=-7.5; }
      else if(el==='Air'){ p[i]+=Math.sin(t*1.2+k*0.06)*0.014*a; p[i+1]+=Math.cos(t*0.9+k*0.04)*0.007-0.0045; if(p[i+1]<-7.5) p[i+1]=7.5; }
      else if(el==='Kayu'){ p[i+1]-=v*0.6; p[i]+=Math.sin(t*0.9+a*5)*0.011*a; if(p[i+1]<-7.5) p[i+1]=7.5; }
      else if(el==='Logam'){ p[i+1]+=Math.sin(t*0.7+k)*0.004; p[i]+=Math.cos(t*0.5+k)*0.005; if(p[i+1]>7.5) p[i+1]=-7.5; }
      else { p[i+1]-=v*0.3; p[i]+=Math.sin(t*0.4+a*4)*0.004*a; if(p[i+1]<-7.5) p[i+1]=7.5; }
    }
    cl.points.geometry.attributes.position.needsUpdate=true;
    cl.points.rotation.y+=0.0005;
    if(el==='Logam'&&cl.ready){ cl.points.material.opacity=cl.opacity*(0.62+0.38*Math.sin(t*2.6+cl.phase)); }
  }
}

/* ---------- ikon visual: konstelasi zodiak, medali shio, glyph elemen (blueprint §5.2) ---------- */
const CONSTELLATIONS={
  Aries:{s:[[28,80,2.2],[50,56,2.6],[68,50,2.2],[90,60,1.8]],l:[[0,1],[1,2],[2,3]],d:[[58,44,1.2],[76,42,1.2]]},
  Taurus:{s:[[38,84,2.2],[58,62,2.8],[74,66,2.4],[40,36,2.2],[88,40,2.2]],l:[[0,1],[1,2],[1,3],[2,4]],d:[[60,48,1.1]]},
  Gemini:{s:[[44,30,2.2],[46,52,1.8],[42,72,1.8],[46,92,2.2],[76,26,2.2],[74,48,1.8],[78,68,1.8],[74,88,2.2]],l:[[0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[0,4]],d:[[60,58,1.2]]},
  Cancer:{s:[[60,28,2.6],[60,58,2],[36,84,2.2],[84,80,2.2]],l:[[0,1],[1,2],[1,3]],d:[[48,66,1.1],[72,64,1.1]]},
  Leo:{s:[[88,30,2],[78,22,2.2],[66,20,2.6],[54,26,2.2],[50,40,2.4],[44,62,2],[58,84,2.2],[82,78,2.2]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]],d:[[38,50,1.1]]},
  Virgo:{s:[[28,48,2],[44,38,2.4],[60,44,2.6],[76,52,2.2],[56,68,1.8],[72,86,2.2]],l:[[0,1],[1,2],[2,3],[2,4],[4,5]],d:[[50,58,1.1],[84,40,1.1]]},
  Libra:{s:[[60,36,2.6],[38,64,2.2],[82,64,2.2],[30,88,1.8],[90,88,1.8]],l:[[0,1],[0,2],[1,2],[1,3],[2,4]],d:[]},
  Scorpio:{s:[[26,34,2],[36,46,2.4],[44,26,2],[48,42,1.8],[48,58,2],[60,68,2],[70,78,2],[80,88,2.4],[88,80,2],[84,68,1.8]],l:[[0,1],[2,3],[3,4],[1,4],[4,5],[5,6],[6,7],[7,8],[8,9]],d:[]},
  Sagittarius:{s:[[56,24,2.2],[36,48,2.4],[56,38,2.2],[76,48,2.4],[20,62,2],[92,60,2],[42,74,2],[70,74,2]],l:[[1,2],[2,3],[1,4],[3,5],[1,6],[3,7],[6,7],[0,2]],d:[]},
  Capricorn:{s:[[22,58,2.2],[42,46,2.4],[66,44,2.4],[88,54,2.2],[94,38,1.8],[84,30,1.8],[14,48,1.8]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[0,6]],d:[[54,36,1.1]]},
  Aquarius:{s:[[30,32,2.2],[46,48,2.4],[40,64,2],[56,78,2.4],[50,92,1.8],[58,36,2],[72,50,2.2],[66,66,1.8],[82,80,2]],l:[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8]],d:[]},
  Pisces:{s:[[28,46,2.2],[60,74,2.4],[92,38,2.2]],l:[[0,1],[1,2]],c:[[28,46,10],[92,38,10]],d:[[36,56,1.1],[82,48,1.1],[60,62,1.2]]}};
function zodiacIconSVG(name){
  const cfg=CONSTELLATIONS[name];
  if(!cfg) return null;
  let bright=0;
  cfg.s.forEach((p,i)=>{ if(p[2]>cfg.s[bright][2]) bright=i; });
  let svg='<svg viewBox="0 0 120 120" class="constellation" role="img" aria-hidden="true" focusable="false">';
  svg+='<circle cx="60" cy="60" r="52" fill="rgba(158,197,255,.05)"/>';
  if(cfg.c) cfg.c.forEach(([x,y,r])=>{ svg+=`<circle class="c-line" cx="${x}" cy="${y}" r="${r}"/>`; });
  if(cfg.l.length){
    const path=cfg.l.map(([a,b])=>{ const p1=cfg.s[a], p2=cfg.s[b]; return `M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}`; }).join('');
    svg+=`<path class="c-line" d="${path}"/>`;
  }
  cfg.d.forEach(([x,y,r])=>{ svg+=`<circle class="c-star c-star--dim" cx="${x}" cy="${y}" r="${r||1.1}"/>`; });
  cfg.s.forEach(([x,y,r])=>{ svg+=`<circle class="c-star" cx="${x}" cy="${y}" r="${r}"/>`; });
  const b=cfg.s[bright];
  svg+=`<path class="c-spark" d="M${b[0]} ${b[1]-7}V${b[1]+7}M${b[0]-7} ${b[1]}H${b[0]+7}"/>`;
  svg+='</svg>';
  return svg;
}
const SHIO_HANZI={Tikus:'鼠',Kerbau:'牛',Macan:'虎',Kelinci:'兔',Naga:'龙',Ular:'蛇',Kuda:'马',Kambing:'羊',Monyet:'猴',Ayam:'鸡',Anjing:'狗',Babi:'猪'};
function shioIconSVG(animal){
  const zi=SHIO_HANZI[animal];
  if(!zi) return null;
  let dots='';
  for(let i=0;i<12;i++){ const a=i*Math.PI/6, x=(60+49*Math.sin(a)).toFixed(1), y=(60-49*Math.cos(a)).toFixed(1); dots+=`<circle class="m-dot" cx="${x}" cy="${y}" r="1.4"/>`; }
  return `<svg viewBox="0 0 120 120" class="shio-medal" role="img" aria-hidden="true" focusable="false">`+
    `<circle class="m-ring" cx="60" cy="60" r="55"/><circle class="m-ring2" cx="60" cy="60" r="47"/>`+
    `<circle class="m-core" cx="60" cy="60" r="40"/>${dots}`+
    `<text class="m-hanzi" x="60" y="60" text-anchor="middle" dominant-baseline="central">${zi}</text></svg>`;
}
const ELEMENT_GLYPHS={
  Api:'<path class="gl" d="M60 16 C69 34 87 46 85 68 C83.5 88 72.5 100 60 100 C47.5 100 36.5 88 35 68 C33.8 52 44 45 49 31 C52.5 41 57.5 44 60 37 C62.5 44 57 28 60 16 Z"/><circle class="gd" cx="45" cy="82" r="1.7"/><circle class="gd" cx="77" cy="86" r="1.4"/><circle class="gd" cx="60" cy="106" r="1.7"/>',
  Air:'<path class="gl" d="M60 14 C76 38 88 55 88 71 A28 28 0 1 1 32 71 C32 55 44 38 60 14 Z"/><path class="gl gl-thin" d="M47 73 C47 82 52.5 89.5 60 92"/><circle class="gd" cx="76" cy="30" r="1.5"/><circle class="gd" cx="36" cy="96" r="1.4"/>',
  Kayu:'<path class="gl" d="M27 91 C30 52 56 26 94 22 C92 60 66 87 27 91 Z"/><path class="gl gl-thin" d="M36 82 C52 66 70 48 90 26 M50 68 L47 78 M62 56 L59 66 M73 45 L70 54"/>',
  Logam:'<path class="gl" d="M42 32 L78 32 L96 58 L60 100 L24 58 Z"/><path class="gl gl-thin" d="M24 58 L96 58 M42 32 L52 58 L60 100 M78 32 L68 58 L60 100 M52 58 L68 58"/>',
  Tanah:'<path class="gl" d="M14 94 L42 42 L56 66 L76 28 L106 94 Z"/><path class="gl gl-thin" d="M42 42 L49 56 M76 28 L66 50 M14 94 L106 94"/><circle class="gl gl-thin" cx="90" cy="20" r="8"/>'};
function elementIconSVG(name){
  const g=ELEMENT_GLYPHS[name];
  if(!g) return null;
  return `<svg viewBox="0 0 120 120" class="element-glyph" role="img" aria-hidden="true" focusable="false">${g}</svg>`;
}

/* ---------- UI ---------- */
function renderRealtime(){
  const now=new Date();
  $('#todayBadge').textContent=fmtDateID(now);
  $('#rtToday').textContent=fmtDateID(now);
  const shio=getShio(now); $('#rtShio').textContent=`${shio.animal} ${shio.element} (${shio.lunarYear})`;
  const z=getZodiac(now); $('#rtZodiac').textContent=z.name;
  const w=getWeton(now); $('#rtWeton').textContent=`${w.name} · Neptu ${w.neptu}`;
}
const TAROT_EMBLEMS={
  Tongkat:'<path class="tbe-g" d="M16 34 L31 13 M20 27 L16 24 M24 20 L27 23"/><circle class="tbe-f" cx="32" cy="11" r="1.6"/>',
  Piala:'<path class="tbe-g" d="M14 15 H34 L30.5 25 A7.2 7.2 0 0 1 17.5 25 Z M24 32 V37 M17 37 H31"/>',
  Pedang:'<path class="tbe-g" d="M24 6 L27.5 24 L24 42 L20.5 24 Z M16.5 24 H31.5 M24 24 V16"/><circle class="tbe-f" cx="24" cy="8.5" r="1.5"/>',
  Koin:'<circle class="tbe-g" cx="24" cy="24" r="13"/><path class="tbe-g" d="M24 15.5 L26.8 21.2 L32.5 24 L26.8 26.8 L24 32.5 L21.2 26.8 L15.5 24 L21.2 21.2 Z"/>'};
function tarotEmblemSVG(card){
  const inner=card.arcana==='Major'
    ? '<path class="tbe-g" d="M24 10 L27.5 20.5 L38 24 L27.5 27.5 L24 38 L20.5 27.5 L10 24 L20.5 20.5 Z"/><circle class="tbe-f" cx="24" cy="24" r="2.4"/>'
    : (TAROT_EMBLEMS[card.suit]||TAROT_EMBLEMS.Koin);
  return `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle class="tbe-ring" cx="24" cy="24" r="21"/>${inner}</svg>`;
}
function tarotBackSVG(card){
  /* Punggung kartu: SATU SVG ornamen emas penuh — bingkai ganda, kisi diagonal,
     sudut flourish, mandala bintang 8 di atas piringan gelap, bulan sabit.
     Tanpa id/defs agar aman dipakai berulang; bintik deterministik dari nama kartu. */
  const ix=26,iy=30,iw=198,ih=340;
  const seg=(x1,y1,x2,y2)=>`<line class="to-lattice" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  let lattice='';
  for(let d=-400;d<650;d+=25){ /* garis miring y=x+d dipotong kotak dalam */
    const x1=Math.max(ix,iy-d),x2=Math.min(ix+iw,iy+ih-d);
    if(x2>x1) lattice+=seg(x1,x1+d,x2,x2+d);
  }
  for(let d=-400;d<650;d+=25){ /* garis miring lawan y=d-x */
    const x1=Math.max(ix,d-iy-ih),x2=Math.min(ix+iw,d-iy);
    if(x2>x1) lattice+=seg(x1,d-x1,x2,d-x2);
  }
  let s=(hashStr(card.name)%2147483646)||1;
  const rnd=()=>{ s=(s*48271)%2147483647; return s/2147483647; };
  let dots='';
  for(let i=0;i<18;i++){
    const x=ix+8+rnd()*(iw-16),y=iy+8+rnd()*(ih-16);
    if(Math.hypot(x-125,y-202)<96) continue; /* jauhkan dari mandala */
    dots+=`<circle class="to-dot${rnd()<.35?' to-dot--dim':''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.9+rnd()).toFixed(2)}"/>`;
  }
  return '<svg class="tf-ornament" viewBox="0 0 250 400" aria-hidden="true" focusable="false">'+
    '<rect class="to-strong" x="9" y="9" width="232" height="382" rx="9"/>'+
    '<rect class="to-soft to-dash" x="16" y="16" width="218" height="368" rx="6"/>'+
    lattice+dots+
    '<g class="to-corner">'+
    '<path d="M22 54 C22 35 35 22 54 22"/><circle cx="24" cy="24" r="1.7"/>'+
    '<path d="M196 22 C215 22 228 35 228 54"/><circle cx="226" cy="24" r="1.7"/>'+
    '<path d="M22 346 C22 365 35 378 54 378"/><circle cx="24" cy="376" r="1.7"/>'+
    '<path d="M228 346 C228 365 215 378 196 378"/><circle cx="226" cy="376" r="1.7"/></g>'+
    '<g class="to-rays"><path d="M125 111V99 M125 293V305 M34 202H22 M216 202H228 M60.7 137.7L52.2 129.2 M189.3 137.7L197.8 129.2 M60.7 266.3L52.2 274.8 M189.3 266.3L197.8 274.8"/></g>'+
    '<circle class="to-disc" cx="125" cy="202" r="84"/>'+
    '<circle class="to-strong" cx="125" cy="202" r="76"/>'+
    '<circle class="to-soft to-dash" cx="125" cy="202" r="66"/>'+
    '<circle class="to-strong" cx="125" cy="202" r="44"/>'+
    '<rect class="to-soft" x="91" y="168" width="68" height="68"/>'+
    '<rect class="to-soft" x="91" y="168" width="68" height="68" transform="rotate(45 125 202)"/>'+
    '<path class="to-starfill" d="M125 160 L134 193 L167 202 L134 211 L125 244 L116 211 L83 202 L116 193 Z"/>'+
    '<path class="to-soft" d="M125 180 L129.5 198.5 L147 202 L129.5 205.5 L125 224 L120.5 205.5 L103 202 L120.5 198.5 Z"/>'+
    '<circle class="to-dotc" cx="125" cy="202" r="3.4"/>'+
    '<path class="to-soft" d="M125 52 A17 17 0 1 0 125 86 A13 13 0 1 1 125 52 Z"/>'+
    '<path class="to-dotc" d="M148 56 l2 5.4 5.4 2 -5.4 2 -2 5.4 -2 -5.4 -5.4 -2 5.4 -2 Z"/>'+
    '<circle class="to-dotc" cx="125" cy="316" r="2.2"/>'+
    '<circle class="to-dot" cx="111" cy="324" r="1.4"/><circle class="to-dot" cx="139" cy="324" r="1.4"/>'+
    '</svg>';
}
function tarotCardHTML(card,posLabel){
  const cls=card.reversed?' reversed':'';
  return `<div class="tarot-card" tabindex="0" role="button" aria-label="Kartu tarot ${posLabel}: ${card.name}">
    <div class="tarot-inner">
      <div class="tarot-face tarot-front">
        ${tarotBackSVG(card)}
        <span class="tf-pos">${posLabel}</span>
        <span class="tf-brand">FUTURE</span>
        <span class="tf-hint">Klik untuk membuka</span>
      </div>
      <div class="tarot-face tarot-back${cls}">
        <span class="tb-frame"></span>
        <span class="tb-watermark" aria-hidden="true">✦</span>
        <span class="tb-pos">${posLabel}</span>
        <span class="tb-emblem" aria-hidden="true">${tarotEmblemSVG(card)}</span>
        <h4>${card.name}</h4>
        <span class="tb-orient${card.reversed?' is-rev':''}">${card.reversed?'↺ Terbalik':'↻ Tegak'}</span>
        <p>${card.meaning}</p>
        <span class="tb-brand">✦ FUTURE ✦</span>
      </div>
    </div></div>`;
}
function renderResults(c){
  $('#resultName').textContent=c.name;
  $('#resultMeta').textContent=`Lahir ${c.birthDay} · ${c.weton.name} · Shio ${c.shio.animal} ${c.shio.element}`;
  $('#zodiacIcon').innerHTML=zodiacIconSVG(c.zodiac.name)||c.zodiac.icon;
  $('#zodiacName').textContent=c.zodiac.name;
  $('#zodiacDesc').textContent=c.zodiac.desc;
  $('#zodiacDates').textContent=c.zodiac.dates;
  $('#shioIcon').innerHTML=shioIconSVG(c.shio.animal)||c.shio.icon;
  $('#shioName').textContent=`${c.shio.animal} ${c.shio.element}`;
  $('#shioDesc').textContent=c.shio.desc;
  $('#shioDates').textContent=`Tahun Imlek ${c.shio.lunarYear} mulai ${c.shio.cny}`;
  $('#wetonName').textContent=c.weton.name;
  $('#wetonDesc').textContent=c.weton.watak;
  $('#wetonNeptu').textContent=`Neptu total ${c.weton.neptu} (${c.weton.day} ${DAY_NEPTU[c.weton.day]} + ${c.weton.pasaran} ${PASARAN_NEPTU[c.weton.pasaran]})`;
  $('#elementIcon').innerHTML=elementIconSVG(c.element.name)||c.element.icon;
  $('#elementName').textContent=c.element.name;
  $('#elementDesc').textContent=c.element.desc;
  $('#elementCycle').textContent=`${c.element.cycle} · Pendukung: ${c.element.support} · Penyeimbang: ${c.element.balance}`;
  $('#numoName').textContent=`Destiny ${c.nums.destiny}`;
  $('#numoDesc').textContent=NUMO_MEANING[c.nums.destiny];
  $('#numoDetail').textContent=`Soul Urge ${c.nums.soulUrge} · Personality ${c.nums.personality}`;
  $('#nameTarotName').textContent=c.tarot.major.name;
  $('#nameTarotDesc').textContent=c.tarot.major.meaning;
  $('#nameTarotDetail').textContent=`Kartu penuh dari hash nama + tanggal lahir: ${c.tarot.full.name} — ${c.tarot.full.meaning}`;
  const labels=['Masa Lalu','Masa Kini','Masa Depan'];
  $('#tarotRow').innerHTML=c.three.map((card,i)=>tarotCardHTML(card,labels[i])).join('');
  document.querySelectorAll('.tarot-card').forEach(el=>{
    const inner=el.querySelector('.tarot-inner');
    const flip=()=>{ el.classList.toggle('flipped'); inner.style.transition=''; inner.style.transform=''; };
    el.addEventListener('click',flip);
    el.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); flip(); } });
    el.addEventListener('mousemove',e=>{ const r=el.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width-0.5, y=(e.clientY-r.top)/r.height-0.5; const base=el.classList.contains('flipped')?180:0; inner.style.transition='transform .15s ease-out'; inner.style.transform=`rotateY(${base+x*12}deg) rotateX(${-y*10}deg)`; });
    el.addEventListener('mouseleave',()=>{ inner.style.transition=''; inner.style.transform=''; });
  });
  setElementEffect(c.element.name);
  $('#results').classList.remove('hidden');
  $('#results').scrollIntoView({behavior:'smooth'});
}
/* Render Markdown ringan dari Gemini jadi HTML yang rapi.
   Aman: escape HTML dulu, baru format. Hanya ### judul, **tebal**, *miring*. */
function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function inlineMd(s){
  let t=escapeHtml(s);
  t=t.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  t=t.replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>');
  return t;
}
function renderMarkdown(text){
  return String(text||'').split(/\n\s*\n/).map((b)=>{
    const lines=b.split('\n').map((l)=>l.trim()).filter(Boolean);
    if(!lines.length) return '';
    const h=lines[0].match(/^#{1,3}\s+(.*)$/);
    if(h) return '<h4 class="md-h">'+inlineMd(h[1])+'</h4>'+(lines.length>1?'<p>'+lines.slice(1).map(inlineMd).join('<br>')+'</p>':'');
    const boldOnly=lines[0].match(/^\*\*([^*]+)\*\*$/);
    if(boldOnly&&lines.length===1) return '<h4 class="md-h">'+escapeHtml(boldOnly[1])+'</h4>';
    return '<p>'+lines.map(inlineMd).join('<br>')+'</p>';
  }).filter(Boolean).join('');
}
async function fetchSynthesis(c){
  const el=$('#synthesisText'), meta=$('#synthesisMeta');
  el.innerHTML=renderMarkdown(deterministicSynthesis(c));
  meta.textContent='Ringkasan deterministik dari kalkulator — meminta sintesis AI Gemini…';
  try{
    const res=await fetch('/api/read',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:c.name,birthdate:c.birthdate,calc:c})});
    const data=await res.json();
    if(res.ok&&data.synthesis){ el.innerHTML=renderMarkdown(data.synthesis); meta.textContent=`Disintesis Gemini · model ${data.model||'—'}${data.fallbackUsed?' · (sebagian dari cadangan)':''}`; }
    else if(data.fallback){ el.innerHTML=renderMarkdown(data.fallback); meta.textContent='AI tidak tersedia saat ini — menampilkan hasil kalkulator deterministik.'; }
  }catch(e){ meta.textContent='AI tidak tersedia saat ini (offline) — menampilkan hasil kalkulator deterministik.'; }
}
document.addEventListener('DOMContentLoaded',()=>{
  initThree(); renderRealtime();
  $('#readForm').addEventListener('submit',async(e)=>{
    e.preventDefault();
    const name=$('#nameInput').value.trim();
    const birth=$('#birthInput').value;
    const err=$('#formError'); err.textContent='';
    if(name.length<2){ err.textContent='Masukkan nama lengkapmu.'; return; }
    if(!birth){ err.textContent='Pilih tanggal lahirmu.'; return; }
    const y=Number(birth.slice(0,4));
    if(y<1924||y>2044){ err.textContent='Tanggal lahir di luar jangkauan tabel (1924–2044).'; return; }
    const btn=$('#readBtn'); btn.disabled=true; btn.textContent='Membaca…';
    try{
      const c=calculateAll(name,birth);
      renderResults(c);
      await fetchSynthesis(c);
    }finally{ btn.disabled=false; btn.innerHTML='<span>✦ Baca Diriku</span>'; }
  });
  $('#againBtn').addEventListener('click',()=>{ $('#results').classList.add('hidden'); $('#nameInput').focus(); window.scrollTo({top:0,behavior:'smooth'}); });
  $('#shareBtn').addEventListener('click',async()=>{
    const txt=`FUTURE — ${$('#resultName').textContent}\n${$('#resultMeta').textContent}\n\n${$('#synthesisText').textContent}`;
    try{ await navigator.clipboard.writeText(txt); $('#shareBtn').textContent='✓ Tersalin'; setTimeout(()=>$('#shareBtn').textContent='⧉ Salin ringkasan',2000); }
    catch(e){ alert(txt); }
  });
});
