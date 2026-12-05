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
  Kayu:{icon:'🌿',svg:'e-kayu',color:'#4ade80',desc:'Tumbuh, kreatif, dan fleksibel seperti pohon. Kamu berkembang lewat belajar dan ide baru.',support:'Air',balance:'Logam',cycle:'Kayu melahirkan Api · Kayu mengendalikan Tanah'},
  Api:{icon:'🔥',svg:'e-api',color:'#f97316',desc:'Hangat, berani, dan penuh semangat. Kamu menyala saat memimpin dan menginspirasi.',support:'Kayu',balance:'Air',cycle:'Api melahirkan Tanah · Api mengendalikan Logam'},
  Tanah:{icon:'⛰️',svg:'e-tanah',color:'#d4a373',desc:'Stabil, sabar, dan dapat diandalkan. Kamu adalah fondasi yang menenangkan.',support:'Api',balance:'Kayu',cycle:'Tanah melahirkan Logam · Tanah mengendalikan Air'},
  Logam:{icon:'⚙️',svg:'e-logam',color:'#facc15',desc:'Tegas, terstruktur, dan presisi. Kamu memotong yang tidak perlu dan menjaga standar.',support:'Tanah',balance:'Api',cycle:'Logam melahirkan Air · Logam mengendalikan Kayu'},
  Air:{icon:'💧',svg:'e-air',color:'#38bdf8',desc:'Fleksibel, intuitif, dan dalam. Kamu mengalir melewati rintangan dengan tenang.',support:'Logam',balance:'Tanah',cycle:'Air melahirkan Kayu · Air mengendalikan Api'}};
/* Peta nama → id simbol SVG di index.html (sprite inline). */
const ZODIAC_SVG={Capricorn:'z-capricorn',Aquarius:'z-aquarius',Pisces:'z-pisces',Aries:'z-aries',Taurus:'z-taurus',Gemini:'z-gemini',Cancer:'z-cancer',Leo:'z-leo',Virgo:'z-virgo',Libra:'z-libra',Scorpio:'z-scorpio',Sagitarius:'z-sagitarius'};
const SHIO_SVG={Tikus:'s-tikus',Kerbau:'s-kerbau',Macan:'s-macan',Kelinci:'s-kelinci',Naga:'s-naga',Ular:'s-ular',Kuda:'s-kuda',Kambing:'s-kambing',Monyet:'s-monyet',Ayam:'s-ayam',Anjing:'s-anjing',Babi:'s-babi'};
function iconSVG(id){ return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#'+id+'"/></svg>'; }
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
const ELEMENT_FX={
  Api:{color:0xff6b1a,color2:0xffc46b,count:900,up:true,size:0.09,desc:'Api — partikel oranye naik seperti bara, dengan glow hangat.'},
  Air:{color:0x38bdf8,color2:0x7dd3fc,count:900,up:false,size:0.07,desc:'Air — partikel biru mengalir seperti gelombang yang tenang.'},
  Kayu:{color:0x4ade80,color2:0xa3e635,count:700,up:false,size:0.08,desc:'Kayu — partikel hijau jatuh perlahan seperti daun.'},
  Logam:{color:0xfacc15,color2:0xfff7ae,count:700,up:true,size:0.06,desc:'Logam — kilau emas yang berkedip seperti percikan logam.'},
  Tanah:{color:0xd4a373,color2:0x8d6e63,count:600,up:false,size:0.1,desc:'Tanah — debu coklat hangat yang melayang pelan.'}};
let fx={scene:null,camera:null,renderer:null,points:null,stars:null,element:'Api',velocities:null,basePositions:null,raf:0};
function initThree(){
  const canvas=$('#bg3d');
  if(!canvas||typeof THREE==='undefined'){ return; }
  try{
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
    renderer.setSize(window.innerWidth,window.innerHeight);
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(60,window.innerWidth/window.innerHeight,0.1,100);
    camera.position.z=9;
    fx={...fx,scene,camera,renderer};
    fx.glowTex=makeGlowTexture();
    buildStars(); setElementEffect('Api');
    window.addEventListener('resize',()=>{ camera.aspect=window.innerWidth/window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth,window.innerHeight); });
    window.addEventListener('mousemove',(e)=>{ if(fx.scene){ fx.scene.rotation.y=(e.clientX/window.innerWidth-0.5)*0.25; fx.scene.rotation.x=(e.clientY/window.innerHeight-0.5)*-0.12; } });
    const tick=()=>{ fx.raf=requestAnimationFrame(tick); if(document.hidden) return; animateParticles(); if(fx.stars) fx.stars.rotation.y+=0.0004; renderer.render(scene,camera); };
    tick();
  }catch(e){ /* latar CSS tetap jalan tanpa WebGL */ }
}
function buildStars(){
  const n=350, pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){ pos[i*3]=(Math.random()-0.5)*40; pos[i*3+1]=(Math.random()-0.5)*24; pos[i*3+2]=(Math.random()-0.5)*10-4; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({color:0xffffff,size:0.05,transparent:true,opacity:0.9});
  const stars=new THREE.Points(g,m); fx.scene.add(stars); fx.stars=stars;
}
function makeGlowTexture(){
  const c=document.createElement('canvas'); c.width=c.height=64;
  const g=c.getContext('2d');
  const gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');
  gr.addColorStop(0.35,'rgba(255,255,255,.55)');
  gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr; g.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
}
function setElementEffect(element){
  fx.element=element;
  const label=$('#effectLabel'), desc=$('#effectDesc');
  if(label) label.innerHTML=iconSVG(ELEMENTS[element].svg)+' '+element;
  if(desc) desc.textContent=ELEMENT_FX[element].desc;
  document.documentElement.style.setProperty('--element-glow',ELEMENTS[element].color);
  if(!fx.scene||typeof THREE==='undefined') return;
  const cfg=ELEMENT_FX[element];
  const isMobile=window.innerWidth<560;
  const count=Math.round(cfg.count*(isMobile?0.55:1));
  const pos=new Float32Array(count*3), vel=new Float32Array(count), col=new Float32Array(count*3);
  const c1=new THREE.Color(cfg.color), c2=new THREE.Color(cfg.color2);
  for(let i=0;i<count;i++){
    pos[i*3]=(Math.random()-0.5)*22; pos[i*3+1]=(Math.random()-0.5)*14; pos[i*3+2]=(Math.random()-0.5)*6;
    vel[i]=0.008+Math.random()*0.03;
    const c=Math.random()<0.5?c1:c2; col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.PointsMaterial({size:cfg.size*(isMobile?1.3:1),map:fx.glowTex,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  const pts=new THREE.Points(g,m);
  fx.scene.add(pts);
  if(fx.points){ fx.fading={old:fx.points,start:performance.now()}; } /* cross-fade 600ms */
  fx.points=pts; fx.basePositions=pos.slice(); fx.velocities=vel; fx.fadeStart=performance.now();
}
function animateParticles(){
  if(!fx.points) return;
  const now=performance.now();
  if(fx.fading){ /* cross-fade antar elemen: lama memudar, baru muncul */
    const p=Math.min(1,(now-fx.fading.start)/600);
    fx.fading.old.material.opacity=0.9*(1-p);
    fx.points.material.opacity=0.9*p;
    if(p>=1){ fx.scene.remove(fx.fading.old); fx.fading.old.geometry.dispose(); fx.fading.old.material.dispose(); fx.fading=null; }
  } else if(fx.points.material.opacity<0.9){
    fx.points.material.opacity=Math.min(0.9,fx.points.material.opacity+0.04);
  }
  const p=fx.points.geometry.attributes.position.array;
  const el=fx.element, cfg=ELEMENT_FX[el];
  const t=Date.now()*0.001;
  for(let i=0;i<p.length;i+=3){
    if(el==='Api'){ p[i+1]+=fx.velocities[i/3]; p[i]+=Math.sin(t*2+i)*0.004; if(p[i+1]>7) p[i+1]=-7; }
    else if(el==='Air'){ p[i]+=Math.sin(t*1.4+i*0.05)*0.012; p[i+1]+=Math.cos(t+i*0.03)*0.006-0.004; if(p[i+1]<-7) p[i+1]=7; }
    else if(el==='Kayu'){ p[i+1]-=fx.velocities[i/3]*0.7; p[i]+=Math.sin(t+i)*0.008; if(p[i+1]<-7) p[i+1]=7; }
    else if(el==='Logam'){ const tw=0.6+0.4*Math.sin(t*3+i); p[i+1]+=Math.sin(t*0.8+i)*0.004; p[i]+=Math.cos(t*0.6+i)*0.004; void tw; if(p[i+1]>7) p[i+1]=-7; }
    else { p[i+1]-=fx.velocities[i/3]*0.35; p[i]+=Math.sin(t*0.5+i)*0.003; if(p[i+1]<-7) p[i+1]=7; }
  }
  fx.points.geometry.attributes.position.needsUpdate=true;
  fx.points.rotation.y+=0.0006;
}

/* ---------- UI ---------- */
function renderRealtime(){
  const now=new Date();
  $('#todayBadge').textContent=fmtDateID(now);
  $('#rtToday').textContent=fmtDateID(now);
  const shio=getShio(now); $('#rtShio').innerHTML=`${iconSVG(SHIO_SVG[shio.animal])} ${shio.animal} ${shio.element} (${shio.lunarYear})`;
  const z=getZodiac(now); $('#rtZodiac').innerHTML=`${iconSVG(ZODIAC_SVG[z.name])} ${z.name}`;
  const w=getWeton(now); $('#rtWeton').textContent=`${w.name} · Neptu ${w.neptu}`;
}
function tarotCardHTML(card,posLabel){
  const cls=card.reversed?' reversed':'';
  return `<div class="tarot-card" tabindex="0" role="button" aria-label="Kartu tarot ${posLabel}: ${card.name}">
    <div class="tarot-inner">
      <div class="tarot-face tarot-front"><svg class="tarot-orn" viewBox="0 0 200 300" aria-hidden="true"><use href="#tarot-back-orn"/></svg><span class="tarot-pos-label">${posLabel}</span><span class="small muted">Klik untuk membuka</span></div>
      <div class="tarot-face tarot-back${cls}"><span class="pos">${posLabel}</span><h4>${card.name}</h4><span class="orient">${card.reversed?'↺ Terbalik':'↻ Tegak'}</span><p>${card.meaning}</p></div>
    </div></div>`;
}
function renderResults(c){
  $('#resultName').textContent=c.name;
  $('#resultMeta').textContent=`Lahir ${c.birthDay} · ${c.weton.name} · Shio ${c.shio.animal} ${c.shio.element}`;
  $('#zodiacIcon').innerHTML=iconSVG(ZODIAC_SVG[c.zodiac.name]);
  $('#zodiacName').textContent=c.zodiac.name;
  $('#zodiacDesc').textContent=c.zodiac.desc;
  $('#zodiacDates').textContent=c.zodiac.dates;
  $('#shioIcon').innerHTML=iconSVG(SHIO_SVG[c.shio.animal]);
  $('#shioName').textContent=`${c.shio.animal} ${c.shio.element}`;
  $('#shioDesc').textContent=c.shio.desc;
  $('#shioDates').textContent=`Tahun Imlek ${c.shio.lunarYear} mulai ${c.shio.cny}`;
  $('#wetonName').textContent=c.weton.name;
  $('#wetonDesc').textContent=c.weton.watak;
  $('#wetonNeptu').textContent=`Neptu total ${c.weton.neptu} (${c.weton.day} ${DAY_NEPTU[c.weton.day]} + ${c.weton.pasaran} ${PASARAN_NEPTU[c.weton.pasaran]})`;
  $('#elementIcon').innerHTML=iconSVG(c.element.svg);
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
    const flip=()=>el.classList.toggle('flipped');
    el.addEventListener('click',flip);
    el.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); flip(); } });
    el.addEventListener('mousemove',e=>{ const r=el.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width-0.5, y=(e.clientY-r.top)/r.height-0.5; el.querySelector('.tarot-inner').style.transform=`rotateY(${el.classList.contains('flipped')?180:0}deg) rotateX(${-y*10}deg) rotateY(${x*12+(el.classList.contains('flipped')?180:0)}deg)`; });
    el.addEventListener('mouseleave',()=>{ el.querySelector('.tarot-inner').style.transform=''; });
  });
  setElementEffect(c.element.name);
  $('#results').classList.remove('hidden');
  void $('#results').offsetWidth; /* restart animasi reveal bertahap */
  $('#results').classList.add('play');
  $('#results').scrollIntoView({behavior:'smooth'});
}
async function fetchSynthesis(c){
  const el=$('#synthesisText'), meta=$('#synthesisMeta');
  el.textContent=deterministicSynthesis(c);
  meta.textContent='Ringkasan deterministik dari kalkulator — meminta sintesis AI Gemini…';
  try{
    const res=await fetch('/api/read',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:c.name,birthdate:c.birthdate,calc:c})});
    const data=await res.json();
    if(res.ok&&data.synthesis){ el.textContent=data.synthesis; meta.textContent=`Disintesis Gemini · model ${data.model||'—'}${data.fallbackUsed?' · (sebagian dari cadangan)':''}`; }
    else if(data.fallback){ el.textContent=data.fallback; meta.textContent='AI tidak tersedia saat ini — menampilkan hasil kalkulator deterministik.'; }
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
  $('#againBtn').addEventListener('click',()=>{ $('#results').classList.add('hidden'); $('#results').classList.remove('play'); $('#nameInput').focus(); window.scrollTo({top:0,behavior:'smooth'}); });
  $('#shareBtn').addEventListener('click',async()=>{
    const txt=`FUTURE — ${$('#resultName').textContent}\n${$('#resultMeta').textContent}\n\n${$('#synthesisText').textContent}`;
    try{ await navigator.clipboard.writeText(txt); $('#shareBtn').textContent='✓ Tersalin'; setTimeout(()=>$('#shareBtn').textContent='⧉ Salin ringkasan',2000); }
    catch(e){ alert(txt); }
  });
});
