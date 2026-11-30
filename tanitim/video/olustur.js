// İki tanıtım filminin (öğretmen, müdür) HyperFrames sahnelerini üretir.
// Kullanım: node olustur.js            (ogretmen/ ve mudur/ projelerini yazar)
// Sahne süreleri ve metinler aşağıdaki FILMS içinde; anlatım sesi gelince süreler sese göre güncellenir.
const fs = require('fs');
const path = require('path');

const ROOT = __dirname, REPO = path.resolve(ROOT, '../..');
const W = 1920, H = 1080;
const URL = 'akm-8byte.github.io/okul-araclari';
const C = { ground: '#fff7ed', ink: '#2b1d14', muted: '#8b6b55', brand: '#c2410c', brand2: '#e11d48', line: '#fadfc6' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- Film tanımları ----------
const FILMS = {
  ogretmen: {
    title: 'Okul Araçları — Öğretmen',
    scenes: [
      { id: 'kanca', kind: 'saat', dur: 5, big: '08.12', small: 'Pazartesi', note: 'İlk ders 08.30', cap: 'Pazartesi sabahı, saat sekizi on iki geçiyor. İlk derse on sekiz dakika var.' },
      { id: 'gerilim', kind: 'kagitlar', dur: 5, papers: 'ogretmen', cap: 'Yoklama kâğıtta, oturma planı defterde, notlar başka bir dosyada. Her şey ayrı ayrı.' },
      { id: 'acilis', kind: 'acilis', dur: 5.6, line: 'Bir kez gir, her yerde kullan', clip: 'anasayfa', mediaStart: 0.8, rate: 1.5, cap: 'Okul Araçları ile sınıf listenizi yalnızca bir kez girersiniz.' },
      { id: 'siniflar', kind: 'demo', dur: 6.5, title: 'Sınıflarım', icon: 'school', clip: 'siniflar', mediaStart: 0.5, rate: 1.6, punch: [{ at: 0.9, len: 1.6, s: 1.5, ox: 50, oy: 42 }, { at: 3.1, len: 2.6, s: 1.55, ox: 62, oy: 60 }], cap: "e-Okul'dan aldığınız listeyi yapıştırın; yirmi altı öğrenci tek seferde sınıfınıza eklenir." },
      { id: 'yoklama', kind: 'demo', dur: 7, title: 'Yoklama', icon: 'fact_check', clip: 'yoklama', mediaStart: 0.4, rate: 1.55, punch: [{ at: 0.6, len: 4.6, s: 1.75, ox: 80, oy: 28 }], cap: 'Yoklamada önce herkesi var sayın, sonra gelmeyenleri işaretleyin. Sınıra yaklaşan öğrenci kendiliğinden uyarılır.' },
      { id: 'oturma', kind: 'demo', dur: 7, title: 'Oturma düzeni', icon: 'chair', clip: 'oturma', mediaStart: 0.3, rate: 1.1, punch: [{ at: 1.9, len: 4.4, s: 1.6, ox: 50, oy: 40 }], cap: 'Oturma düzeninde ayrı oturması gerekenleri seçin ve tek tıkla yerleştirin. İsterseniz öğrencilerin yerini değiştirin.' },
      { id: 'notlar', kind: 'demo', dur: 6, title: 'Not çizelgesi', icon: 'table_chart', clip: 'notlar', mediaStart: 0.4, rate: 1.45, punch: [{ at: 0.4, len: 4.4, s: 1.7, ox: 70, oy: 58 }], cap: 'Not çizelgesinde notları girdikçe ortalama ve karne puanı kendiliğinden hesaplanır.' },
      { id: 'doruk', kind: 'kagit', dur: 5, img: 'not-kagit.png', bell: '08.30', line: 'Her şey hazır', cap: 'Excel’e aktarın ya da yazdırın. Zil çaldığında her şey hazır.' },
      { id: 'guven', kind: 'guven', dur: 5, lines: ['Hesap yok.', 'Kurulum yok.', 'Ücret yok.'], foot: 'Verileriniz yalnızca kendi cihazınızda kalır.', cap: 'Hesap yok, kurulum yok, ücret yok. Verileriniz yalnızca kendi cihazınızda kalır.' },
      { id: 'son', kind: 'son', dur: 4.6, sub: 'Öğretmenler, idareciler ve öğrenciler için ücretsiz', cap: "Okul Araçları'nı hemen deneyin." }
    ]
  },
  mudur: {
    title: 'Okul Araçları — Müdür',
    scenes: [
      { id: 'kanca', kind: 'takvim', dur: 6, big: '7', small: 'gün kaldı', note: 'Okulların açılışına', cap: 'Okulların açılmasına bir hafta kaldı. Masada on beş öğretmen, altı şube ve boş bir ders programı.' },
      { id: 'gerilim', kind: 'kagitlar', dur: 5, papers: 'mudur', cap: 'Çakışan dersler, birine fazla düşen nöbetler, karışan sınav salonları.' },
      { id: 'acilis', kind: 'acilis', dur: 5.6, line: 'İdarenin hazırlığı tek yerde', clip: 'mudur-anasayfa', mediaStart: 0.4, rate: 1.4, cap: 'Okul Araçları, idarenin hazırlığını da tek yerde toplar.' },
      { id: 'dersprogrami', kind: 'demo', dur: 8, title: 'Ders programı', icon: 'calendar_view_week', clip: 'dersprogrami', mediaStart: 0.3, rate: 1.1, punch: [{ at: 0.6, len: 2.4, s: 1.6, ox: 70, oy: 14 }], cap: "Ders yüklerini girin ve Otomatik Dağıt'a basın. Hiçbir öğretmen aynı saatte iki sınıfa düşmez; çakışma olursa hemen uyarılırsınız." },
      { id: 'nobet', kind: 'demo', dur: 7, title: 'Nöbet çizelgesi', icon: 'shield_person', clip: 'nobet', mediaStart: 0.3, rate: 1.15, punch: [{ at: 3.4, len: 2.6, s: 1.45, ox: 25, oy: 35 }], cap: 'Nöbetler öğretmenlerin müsait günlerine göre dağıtılır; haftayı kaydettiğinizde sonraki hafta az nöbet tutan öne alınır.' },
      { id: 'sinavplani', kind: 'demo', dur: 7, title: 'Ortak sınav planı', icon: 'meeting_room', clip: 'sinavplani', mediaStart: 0.3, rate: 1.1, punch: [{ at: 2.2, len: 3.2, s: 1.45, ox: 72, oy: 60 }], cap: 'Ortak sınavda sınıflar salonlara karıştırılır; aynı sınıftan öğrenciler yan yana düşmesin diye yerleştirilir.' },
      { id: 'belgeler', kind: 'zincir', dur: 6.6, items: [{ clip: 'yillikplan', title: 'Yıllık plan', icon: 'view_timeline', mediaStart: 0.4, rate: 1.4 }, { clip: 'tutanak', title: 'Toplantı tutanağı', icon: 'edit_note', mediaStart: 0.3, rate: 1.2 }, { clip: 'duyuru', title: 'Duyuru afişi', icon: 'campaign', mediaStart: 0.4, rate: 1.9 }], cap: 'Yıllık planda tatiller ve bayramlar hazır gelir; tutanak, resmî yazı ve duyuru afişi şablonlardan çıkar.' },
      { id: 'doruk', kind: 'pano', dur: 4.6, img: 'carsaf.png', line: 'Program panoda', cap: 'Pazartesi sabahı program panoda, nöbet listesi kapıda.' },
      { id: 'guven', kind: 'guven', dur: 5, lines: ['Hesap yok.', 'Kurulum yok.', 'Ücret yok.'], foot: 'Okulun verileri okuldan çıkmaz.', cap: 'Hesap yok, kurulum yok, ücret yok. Okulun verileri okuldan çıkmaz.' },
      { id: 'son', kind: 'son', dur: 4.6, sub: 'Okulunuz için ücretsiz, hesapsız, kurulumsuz', cap: "Okul Araçları'nı okulunuzda deneyin." }
    ]
  }
};

// ---------- Ortak parçalar ----------
const FONTS = `
  @font-face{font-family:"Material Symbols Rounded";font-weight:500;font-display:block;src:url('assets/fonts/material-symbols-rounded.woff2') format('woff2')}
  @font-face{font-family:"Patrick Hand";font-weight:400;src:url('assets/fonts/patrick-hand-latin-ext.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1E00-1E9F}
  @font-face{font-family:"Patrick Hand";font-weight:400;src:url('assets/fonts/patrick-hand-latin.woff2') format('woff2')}
  .mi{font-family:"Material Symbols Rounded";font-weight:500;font-style:normal;line-height:1;display:inline-block;font-feature-settings:"liga";font-variation-settings:"FILL" 1;letter-spacing:normal;white-space:nowrap}`;

const sceneFile = (id, body, css, js) => `<template>
  <style>
    #${id}{position:absolute;inset:0;overflow:hidden;background:${C.ground};font-family:Nunito,sans-serif;color:${C.ink}}
    ${FONTS}
    ${css}
  </style>
  <div id="${id}" data-composition-id="${id}" data-width="${W}" data-height="${H}" data-layout-allow-overflow data-layout-allow-overlap>
${body}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
${js}
      window.__timelines["${id}"] = tl;
    })();
  </script>
</template>
`;

// Başlık: sözcük sözcük bulanıklıktan netleşir, sonra hiç kıpırdamaz
const wordsIn = (sel, at, gap = 0.08) => `      tl.fromTo("${sel} .w", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.22, ease: "power3.out", stagger: ${gap} }, ${at});`;
const words = s => s.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');

// Ürün penceresi: gerçek kayıt, çerçeveli; kamera itişi pencerenin sarmalayıcısında
function windowBlock(p, sc, clip, opts = {}) {
  const top = opts.top ?? 150, scale = opts.scale ?? 0.85, w = W * scale, h = H * scale, left = (W - w) / 2;
  const clipDur = Math.max(0.5, (opts.dur ?? sc.dur) - (opts.start ?? 0));
  return {
    html: `    <div id="${p}-cam" class="cam" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px">
      <div id="${p}-win" class="win">
        <video id="${p}-vid" class="clip" src="assets/klipler/${clip.clip}.mp4" muted playsinline data-start="${opts.start ?? 0}" data-duration="${clipDur.toFixed(2)}" data-media-start="${clip.mediaStart ?? 0}" data-playback-rate="${clip.rate ?? 1}" data-track-index="0" style="width:${w}px;height:${h}px"></video>
      </div>
    </div>`,
    css: `
    .cam{position:absolute;border-radius:22px;box-shadow:0 22px 50px -18px rgba(90,30,0,.35),0 0 0 1.5px ${C.line}}
    .win{position:absolute;inset:0;border-radius:22px;overflow:hidden;background:#fff}
    .win video{position:absolute;left:0;top:0;object-fit:cover}`
  };
}

// ---------- Sahne türleri ----------
const KINDS = {
  // Büyük saat + e-Okul'dan inmiş Excel listesi (öğretmen kancası)
  saat(sc, f) {
    const p = sc.id;
    const names = [['101', 'SELİN', 'ARSLAN'], ['102', 'MİRAÇ', 'KOÇ'], ['103', 'HİRANUR', 'ÇELİK'], ['104', 'EYLÜL', 'ŞİMŞEK'], ['105', 'MERYEM', 'KURT'], ['106', 'YUSUF', 'IŞIK'], ['107', 'ALPEREN', 'KURT'], ['108', 'AZRA', 'TUNÇ'], ['109', 'ASYA', 'ÇETİN'], ['110', 'FATİH', 'YILMAZ'], ];
    const rows = names.map((r, i) => `<div class="tr" id="${p}-r${i}"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span></div>`).join('');
    return sceneFile(p, `
    <div class="clockwrap">
      <div class="day" id="${p}-day">${esc(sc.small)}</div>
      <div class="clock" id="${p}-clock"><span class="w">08</span><span class="w dot">.</span><span class="w min"><span class="roll" id="${p}-roll"><b>11</b><b>12</b></span></span></div>
      <div class="note" id="${p}-note"><span class="mi">notifications</span> ${esc(sc.note)}</div>
    </div>
    <div class="sheet" id="${p}-sheet">
      <div class="sheet-bar"><span class="mi">table_chart</span> 5-A_ogrenci_listesi.xlsx</div>
      <div class="th"><span>Öğrenci No</span><span>Adı</span><span>Soyadı</span></div>
      ${rows}
      <div class="sel" id="${p}-sel"></div>
      <div class="copied" id="${p}-copied"><span class="mi">content_copy</span> Kopyalandı</div>
    </div>`, `
    .clockwrap{position:absolute;left:150px;top:300px}
    .day{font-size:56px;font-weight:900;color:${C.brand}}
    .clock{font-size:300px;font-weight:900;line-height:.95;letter-spacing:-.02em;display:flex}
    .clock .min{display:inline-block;height:.95em;overflow:hidden}
    .roll{display:flex;flex-direction:column}
    .roll b{font-weight:900;height:.95em}
    .note{margin-top:24px;font-size:44px;font-weight:800;color:${C.muted};display:flex;align-items:center;gap:12px}
    .note .mi{font-size:46px;color:${C.brand}}
    .sheet{position:absolute;left:1010px;top:170px;width:780px;height:760px;background:#fff;border-radius:18px;box-shadow:0 26px 60px -20px rgba(60,30,0,.35);overflow:hidden;border:1.5px solid #e5e7eb}
    .sheet-bar{height:64px;background:#107c41;color:#fff;font-size:28px;font-weight:800;display:flex;align-items:center;gap:12px;padding:0 24px}
    .th,.tr{display:grid;grid-template-columns:200px 1fr 1fr;font-size:30px;padding:0 24px;height:56px;align-items:center;border-bottom:1.5px solid #e5e7eb}
    .th{background:#f3f4f6;font-weight:900;color:#374151}
    .tr{font-weight:700;color:#1f2937}
    .sel{position:absolute;left:0;top:120px;width:100%;height:0;background:rgba(16,124,65,.16);border:3px solid #107c41;border-left:0;border-right:0}
    .copied{position:absolute;right:24px;bottom:24px;background:#1f2937;color:#fff;font-size:30px;font-weight:800;padding:12px 20px;border-radius:14px;display:flex;align-items:center;gap:10px}`, `
      tl.fromTo("#${p}-clock", { scale: 1.04 }, { scale: 1, duration: 0.6, ease: "expo.out" }, 0);
      tl.fromTo("#${p}-roll", { yPercent: 0 }, { yPercent: -50, duration: 0.45, ease: "power3.inOut" }, 0.9);
      tl.fromTo("#${p}-note", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "power3.out" }, 1.5);
      tl.fromTo("#${p}-sheet", { x: 260, opacity: 0, rotation: 3 }, { x: 0, opacity: 1, rotation: -1.5, duration: 0.7, ease: "expo.out" }, 0.35);
      tl.fromTo("#${p}-sel", { height: 0 }, { height: 560, duration: 1.3, ease: "power2.inOut" }, 2.3);
      tl.fromTo("#${p}-copied", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.6)" }, 3.75);
      tl.to("#${p}-sheet", { x: -120, scale: 0.94, duration: 0.5, ease: "power3.in" }, ${sc.dur - 0.5});`);
  },

  // Takvimde açılışa kalan gün + boş ders programı (müdür kancası)
  takvim(sc) {
    const p = sc.id;
    const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'];
    const grid = `<div class="g-h"><span></span>${days.map(d => `<span>${d}</span>`).join('')}</div>` +
      Array.from({ length: 7 }, (_, r) => `<div class="g-r"><span>${r + 1}</span>${days.map(() => '<i></i>').join('')}</div>`).join('');
    return sceneFile(p, `
    <div class="cal" id="${p}-cal">
      <div class="cal-top">EYLÜL</div>
      <div class="cal-num"><span class="roll" id="${p}-roll"><b>8</b><b>7</b></span></div>
      <div class="cal-sub">${esc(sc.small)}</div>
    </div>
    <div class="lead" id="${p}-lead">${esc(sc.note)}</div>
    <div class="facts" id="${p}-facts"><span><b>15</b> öğretmen</span><span><b>6</b> şube</span><span><b>0</b> ders yerleşti</span></div>
    <div class="grid" id="${p}-grid"><div class="g-title">Haftalık Ders Programı</div>${grid}</div>`, `
    .cal{position:absolute;left:180px;top:240px;width:420px;background:#fff;border-radius:28px;box-shadow:0 26px 60px -20px rgba(60,30,0,.35);overflow:hidden;text-align:center}
    .cal-top{background:linear-gradient(135deg,${C.brand},${C.brand2});color:#fff;font-size:46px;font-weight:900;padding:18px 0;letter-spacing:.12em}
    .cal-num{font-size:260px;font-weight:900;line-height:1;height:1em;overflow:hidden;margin:10px 0 0}
    .roll{display:flex;flex-direction:column}.roll b{height:1em}
    .cal-sub{font-size:44px;font-weight:900;color:${C.muted};padding:0 0 26px}
    .lead{position:absolute;left:180px;top:178px;font-size:48px;font-weight:900;color:${C.brand}}
    .facts{position:absolute;left:180px;top:690px;display:flex;flex-direction:column;gap:4px;font-size:42px;font-weight:800;color:${C.ink}}
    .facts b{color:${C.brand};font-weight:900}
    .grid{position:absolute;left:760px;top:180px;width:1000px;background:#fff;border-radius:22px;box-shadow:0 22px 50px -18px rgba(60,30,0,.3);padding:26px 28px}
    .g-title{font-size:38px;font-weight:900;margin-bottom:14px}
    .g-h,.g-r{display:grid;grid-template-columns:60px repeat(5,1fr);gap:10px;margin-bottom:10px}
    .g-h span{font-size:30px;font-weight:900;color:${C.muted};text-align:center}
    .g-r span{font-size:30px;font-weight:900;color:${C.muted};display:grid;place-items:center}
    .g-r i{height:70px;border-radius:12px;border:2.5px dashed #e6d3c2;background:#fffaf4}`, `
      tl.fromTo("#${p}-cal", { scale: 1.05 }, { scale: 1, duration: 0.7, ease: "expo.out" }, 0);
      tl.fromTo("#${p}-roll", { yPercent: 0 }, { yPercent: -50, duration: 0.5, ease: "power3.inOut" }, 1.0);
      tl.fromTo("#${p}-grid", { x: 220, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: "expo.out" }, 1.6);
      tl.fromTo("#${p}-facts span", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.25, ease: "power3.out", stagger: 0.45 }, 2.6);
      tl.to("#${p}-grid", { x: -80, scale: 0.95, duration: 0.5, ease: "power3.in" }, ${sc.dur - 0.5});`);
  },

  // Eski yol: kâğıtlar masaya yığılır, sonra hep birlikte kayarak çıkar
  kagitlar(sc) {
    const p = sc.id;
    const handNames = ['Selin', 'Miraç', 'Hiranur', 'Eylül', 'Meryem', 'Yusuf', 'Alperen', 'Azra', 'Asya'];
    const ogr = sc.papers === 'ogretmen';
    const paper1 = ogr
      ? `<div class="pp lined" id="${p}-a"><div class="hand h1">Oturma planı 5-A</div><div class="seats">${handNames.map((n, i) => `<span class="${[1, 4, 6].includes(i) ? 'x' : ''}">${n}</span>`).join('')}</div></div>`
      : `<div class="pp lined" id="${p}-a"><div class="hand h1">Ders programı (taslak)</div><div class="seats prog">${['MAT', 'TRK', 'FEN', 'MAT', 'İNG', 'SOS', 'MAT', 'FEN', 'TRK'].map((n, i) => `<span class="${[0, 3, 6].includes(i) ? 'o' : ''}">${n}</span>`).join('')}</div><div class="hand warn">Ayşe Hn. Salı 3. saat iki sınıfta?!</div></div>`;
    const paper2 = ogr
      ? `<div class="pp lined" id="${p}-b"><div class="hand h1">Yoklama</div>${handNames.slice(0, 6).map((n, i) => `<div class="hand row">${n} <b>${i === 2 ? '✗' : '✓'}</b> <b>✓</b> <b>${i === 4 ? '✗' : '✓'}</b></div>`).join('')}</div>`
      : `<div class="pp lined" id="${p}-b"><div class="hand h1">Nöbet listesi</div>${['Pzt  Ayşe', 'Sal  Ayşe', 'Çar  Can', 'Per  Ayşe', 'Cum  Selin'].map((n, i) => `<div class="hand row ${[0, 1, 3].includes(i) ? 'red' : ''}">${n}</div>`).join('')}</div>`;
    const paper3 = `<div class="pp xl" id="${p}-c"><div class="xl-bar"><span class="mi">table_chart</span> ${ogr ? 'notlar_son_HALİ_2.xlsx' : 'sinav_salonlari.xlsx'}</div>${Array.from({ length: 7 }, (_, i) => `<div class="xl-r"><i></i><i></i><i></i><i></i></div>`).join('')}</div>`;
    return sceneFile(p, `
    <div class="desk" id="${p}-desk">${paper1}${paper2}${paper3}</div>`, `
    .desk{position:absolute;inset:0}
    .pp{position:absolute;background:#fffdf6;border-radius:6px;box-shadow:0 18px 40px -14px rgba(60,30,0,.4)}
    .lined{width:720px;height:820px;background-image:repeating-linear-gradient(transparent 0 51px,#cfe0f3 51px 53px);padding:40px 50px 0 110px}
    .lined:before{content:"";position:absolute;top:0;bottom:0;left:84px;width:3px;background:#f2a9a9}
    #${p}-a{left:210px;top:120px}
    #${p}-b{left:820px;top:170px}
    .hand{font-family:"Patrick Hand",cursive;color:#2c3e66;font-size:46px;line-height:53px}
    .h1{font-size:58px;margin-bottom:18px;color:#1d2b4f}
    .seats{display:grid;grid-template-columns:repeat(3,1fr);gap:22px 18px;margin-top:20px}
    .seats span{font-family:"Patrick Hand",cursive;font-size:40px;color:#2c3e66;border:3px solid #55606e;border-radius:10px;height:84px;display:grid;place-items:center;position:relative}
    .seats span.x:after{content:"";position:absolute;left:8%;right:8%;top:50%;height:4px;background:#dc2626;transform:rotate(-12deg)}
    .seats span.o{border-color:#dc2626;box-shadow:0 0 0 5px rgba(220,38,38,.25)}
    .warn{color:#dc2626;margin-top:30px;font-size:42px}
    .row b{font-weight:400;margin-left:18px}
    .row.red{color:#dc2626}
    .xl{left:1180px;top:330px;width:600px;height:480px;background:#fff;border-radius:14px;overflow:hidden;border:1.5px solid #e5e7eb}
    .xl-bar{height:58px;background:#107c41;color:#fff;font-size:30px;font-weight:800;display:flex;align-items:center;gap:10px;padding:0 20px}
    .xl-r{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1.5px solid #e5e7eb;height:58px}
    .xl-r i{border-right:1.5px solid #e5e7eb}`, `
      tl.fromTo("#${p}-a", { y: -900, rotation: -14 }, { y: 0, rotation: -5, duration: 0.75, ease: "back.out(1.1)" }, 0.1);
      tl.fromTo("#${p}-b", { y: -900, rotation: 12 }, { y: 0, rotation: 4, duration: 0.75, ease: "back.out(1.1)" }, 1.15);
      tl.fromTo("#${p}-c", { y: -900, rotation: -8 }, { y: 0, rotation: -3, duration: 0.75, ease: "back.out(1.1)" }, 2.2);
      tl.to("#${p}-desk", { x: -1500, duration: 0.55, ease: "power3.in" }, ${sc.dur - 0.55});`);
  },

  // Renk taşkını + logo + satır; logo büyüyüp ana sayfa kaydına geçer
  acilis(sc) {
    const p = sc.id, ww = windowBlock(p, sc, sc, { start: 3.0, top: 120, scale: 0.84 });
    return sceneFile(p, `
    <div class="flood" id="${p}-flood"></div>
    <div class="brand" id="${p}-brand">
      <img id="${p}-logo" src="assets/logo.png" alt="">
      <div class="name" id="${p}-name">${words('Okul Araçları')}</div>
      <div class="line" id="${p}-line">${words(sc.line)}</div>
    </div>
${ww.html}`, `
    .flood{position:absolute;inset:0;background:linear-gradient(135deg,${C.brand},${C.brand2})}
    .brand{position:absolute;left:0;right:0;top:300px;text-align:center;color:#fff}
    .brand img{width:200px;height:200px;border-radius:44px;box-shadow:0 14px 0 rgba(90,20,0,.35)}
    .name{font-size:120px;font-weight:900;margin-top:26px;letter-spacing:-.01em}
    .line{font-size:56px;font-weight:800;margin-top:10px;opacity:.97}
    ${ww.css}`, `
      tl.fromTo("#${p}-flood", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.5, ease: "power2.inOut" }, 0);
      tl.fromTo("#${p}-logo", { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.5)" }, 0.25);
${wordsIn(`#${p}-name`, 0.55, 0.1)}
${wordsIn(`#${p}-line`, 0.95, 0.08)}
      tl.to("#${p}-brand", { scale: 0.92, opacity: 0, filter: "blur(10px)", duration: 0.35, ease: "power3.in" }, 2.85);
      tl.to("#${p}-flood", { opacity: 0, duration: 0.35, ease: "power2.inOut" }, 3.0);
      tl.fromTo("#${p}-cam", { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: "expo.out" }, 2.95);`);
  },

  // Gerçek ürün kaydı + bölüm başlığı + kamera itişi
  demo(sc) {
    const p = sc.id, ww = windowBlock(p, sc, sc);
    const punches = (sc.punch || []).map(q => `
      tl.set("#${p}-win", { transformOrigin: "${q.ox}% ${q.oy}%" }, ${q.at});
      tl.to("#${p}-win", { scale: ${q.s}, duration: 0.55, ease: "power2.inOut" }, ${q.at});
      tl.to("#${p}-win", { scale: 1, duration: 0.5, ease: "power2.inOut" }, ${(q.at + q.len).toFixed(2)});`).join('');
    return sceneFile(p, `
    <div class="head" id="${p}-head"><span class="ic"><span class="mi">${sc.icon}</span></span><span class="t">${words(sc.title)}</span></div>
${ww.html}`, `
    .head{position:absolute;left:144px;top:34px;display:flex;align-items:center;gap:18px}
    .head .ic{width:76px;height:76px;border-radius:22px;background:#fde6d6;color:${C.brand};display:grid;place-items:center}
    .head .ic .mi{font-size:48px}
    .head .t{font-size:64px;font-weight:900;letter-spacing:-.01em}
    ${ww.css}`, `
      tl.fromTo("#${p}-cam", { y: 120, scale: 0.96 }, { y: 0, scale: 1, duration: 0.6, ease: "expo.out" }, 0);
      tl.fromTo("#${p}-head .ic", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.7)" }, 0.1);
${wordsIn(`#${p}-head .t`, 0.2, 0.09)}${punches}
      tl.to("#${p}-cam", { x: -260, opacity: 0, filter: "blur(12px)", duration: 0.32, ease: "power3.in" }, ${(sc.dur - 0.32).toFixed(2)});
      tl.to("#${p}-head", { opacity: 0, duration: 0.2 }, ${(sc.dur - 0.25).toFixed(2)});`);
  },

  // Üç belge aracı: her biri bir öncekinin yerinden doğar (müdür filmi)
  zincir(sc) {
    const p = sc.id, n = sc.items.length, slot = sc.dur / n;
    let html = '', css = '', js = '';
    sc.items.forEach((it, i) => {
      const q = `${p}${i}`, ww = windowBlock(q, { dur: slot * (i + 1) }, it, { start: +(slot * i).toFixed(2), dur: +(slot * (i + 1)).toFixed(2) });
      html += `    <div class="head" id="${q}-head"><span class="ic"><span class="mi">${it.icon}</span></span><span class="t">${words(it.title)}</span></div>\n${ww.html}\n`;
      if (!i) css = ww.css;
      const t0 = (slot * i).toFixed(2), t1 = (slot * (i + 1) - 0.3).toFixed(2);
      js += `
      tl.fromTo("#${q}-cam", { opacity: 0, scale: 0.85, x: ${i ? 240 : 0} }, { opacity: 1, scale: 1, x: 0, duration: 0.5, ease: "expo.out" }, ${t0});
      tl.fromTo("#${q}-head", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.25, ease: "power3.out" }, ${(+t0 + 0.08).toFixed(2)});
      tl.to("#${q}-cam", { opacity: 0, scale: 0.9, x: -240, filter: "blur(10px)", duration: 0.3, ease: "power3.in" }, ${t1});
      tl.to("#${q}-head", { opacity: 0, duration: 0.2 }, ${t1});`;
    });
    return sceneFile(p, html, css + `
    .head{position:absolute;left:144px;top:34px;display:flex;align-items:center;gap:18px}
    .head .ic{width:76px;height:76px;border-radius:22px;background:#fde6d6;color:${C.brand};display:grid;place-items:center}
    .head .ic .mi{font-size:48px}
    .head .t{font-size:64px;font-weight:900}`, js);
  },

  // Doruk (öğretmen): not çizelgesi A4 kâğıt olarak yazıcıdan çıkar, zil saati gelir
  kagit(sc) {
    const p = sc.id;
    return sceneFile(p, `
    <div class="slot"></div>
    <div class="paperwrap"><img class="paper" id="${p}-paper" src="assets/${sc.img}" alt=""></div>
    <div class="slotfront"></div>
    <div class="side" id="${p}-side">
      <div class="bell" id="${p}-bell"><span class="mi">notifications</span></div>
      <div class="time">${esc(sc.bell)}</div>
      <div class="ready">${words(sc.line)}</div>
    </div>`, `
    .slot{position:absolute;left:300px;top:70px;width:900px;height:70px;border-radius:18px;background:#3b2a20}
    .paperwrap{position:absolute;left:330px;top:105px;width:840px;height:975px;overflow:hidden}
    .paper{position:absolute;left:0;top:0;width:840px;box-shadow:0 18px 40px -12px rgba(0,0,0,.35);background:#fff}
    .slotfront{position:absolute;left:290px;top:90px;width:920px;height:30px;border-radius:0 0 14px 14px;background:#2b1d14}
    .side{position:absolute;left:1300px;top:330px}
    .bell{width:150px;height:150px;border-radius:40px;background:linear-gradient(135deg,${C.brand},${C.brand2});color:#fff;display:grid;place-items:center}
    .bell .mi{font-size:96px}
    .time{font-size:150px;font-weight:900;line-height:1;margin-top:24px}
    .ready{font-size:64px;font-weight:900;color:${C.brand};margin-top:10px}`, `
      tl.fromTo("#${p}-paper", { yPercent: -100 }, { yPercent: 0, duration: 2.0, ease: "power2.out" }, 0.15);
      tl.fromTo("#${p}-side", { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.6, ease: "expo.out" }, 2.0);
      tl.fromTo("#${p}-bell", { rotation: 0 }, { rotation: 14, duration: 0.09, ease: "sine.inOut", yoyo: true, repeat: 7 }, 2.5);
${wordsIn(`#${p}-side .ready`, 2.7, 0.1)}`);
  },

  // Doruk (müdür): çarşaf program A4 kâğıt olarak panoya iğnelenir
  pano(sc) {
    const p = sc.id;
    return sceneFile(p, `
    <div class="cork"></div>
    <div class="sheet" id="${p}-sheet"><div class="st">Atatürk Ortaokulu · 2026-2027 Haftalık Ders Programı</div><img src="assets/${sc.img}" alt=""><span class="pin"></span><span class="pin r"></span></div>
    <div class="cap" id="${p}-cap">${words(sc.line)}</div>`, `
    .cork{position:absolute;inset:0;background:#b9854f;background-image:radial-gradient(rgba(0,0,0,.08) 1.5px,transparent 2px),radial-gradient(rgba(255,255,255,.08) 1.5px,transparent 2px);background-size:22px 22px,31px 31px;background-position:0 0,11px 7px}
    .sheet{position:absolute;left:140px;top:190px;width:1640px;background:#fff;padding:34px 30px 40px;box-shadow:0 30px 60px -18px rgba(0,0,0,.55)}
    .st{font-family:Nunito,sans-serif;font-size:40px;font-weight:900;color:#2b1d14;text-align:center;margin-bottom:22px}
    .sheet img{display:block;width:100%}
    .pin{position:absolute;left:40px;top:-12px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff8a8a,#dc2626 60%,#7f1d1d);box-shadow:0 6px 8px rgba(0,0,0,.4)}
    .pin.r{left:auto;right:40px}
    .cap{position:absolute;left:0;right:0;top:700px;text-align:center;font-size:80px;font-weight:900;color:#fff;text-shadow:0 4px 14px rgba(0,0,0,.45)}`, `
      tl.fromTo("#${p}-sheet", { y: -1100, rotation: -6 }, { y: 0, rotation: -1, duration: 0.9, ease: "back.out(1.05)" }, 0.15);
      tl.fromTo("#${p}-sheet .pin", { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: "power3.out", stagger: 0.18 }, 1.05);
${wordsIn(`#${p}-cap`, 1.6, 0.1)}`);
  },

  // Güven: üç gerçek özellik büyük yazıyla, degrade zeminde
  guven(sc) {
    const p = sc.id;
    return sceneFile(p, `
    <div class="flood"></div>
    <div class="list">${sc.lines.map((l, i) => `<div class="ln" id="${p}-l${i}">${words(l)}</div>`).join('')}</div>
    <div class="foot" id="${p}-foot"><span class="mi">lock</span> ${esc(sc.foot)}</div>`, `
    .flood{position:absolute;inset:0;background:linear-gradient(135deg,${C.brand},${C.brand2})}
    .list{position:absolute;left:200px;top:200px;color:#fff}
    .ln{font-size:150px;font-weight:900;line-height:1.08;letter-spacing:-.015em}
    .foot{position:absolute;left:200px;top:800px;font-size:52px;font-weight:800;color:#fff;display:flex;align-items:center;gap:16px;background:rgba(80,10,0,.22);padding:18px 30px;border-radius:22px}
    .foot .mi{font-size:56px}`, `
      tl.fromTo("#${p} .flood", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.inOut" }, 0);
${sc.lines.map((_, i) => wordsIn(`#${p}-l${i}`, (0.25 + i * 0.7).toFixed(2), 0.1)).join('\n')}
      tl.fromTo("#${p}-foot", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" }, 2.6);`);
  },

  // Son kart: logo taşınır, ad silinerek yazılır, adres düğmesi
  son(sc) {
    const p = sc.id;
    return sceneFile(p, `
    <div class="lock">
      <img id="${p}-logo" src="assets/logo.png" alt="">
      <div class="txt">
        <div class="name" id="${p}-name">Okul Araçları</div>
        <div class="sub" id="${p}-sub">${esc(sc.sub)}</div>
      </div>
    </div>
    <div class="cta" id="${p}-cta"><span class="mi">arrow_forward</span> ${URL}</div>`, `
    .lock{position:absolute;left:0;right:0;top:300px;display:flex;align-items:center;justify-content:center;gap:48px}
    .lock img{width:260px;height:260px;border-radius:58px;box-shadow:0 16px 0 #f3c9a8}
    .name{font-size:140px;font-weight:900;letter-spacing:-.015em;line-height:1}
    .sub{font-size:46px;font-weight:800;color:${C.muted};margin-top:16px}
    .cta{position:absolute;left:0;right:0;margin:0 auto;width:max-content;top:720px;background:linear-gradient(135deg,${C.brand},${C.brand2});color:#fff;font-size:54px;font-weight:900;padding:26px 46px;border-radius:999px;display:flex;align-items:center;gap:18px;white-space:nowrap;box-shadow:0 10px 0 #9a3412}
    .cta .mi{font-size:56px}`, `
      tl.fromTo("#${p}-logo", { y: 500, rotation: -20, scale: 0.6 }, { y: 0, rotation: 0, scale: 1, duration: 0.8, ease: "back.out(1.3)" }, 0.1);
      tl.fromTo("#${p}-name", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.55, ease: "power3.inOut" }, 0.6);
      tl.fromTo("#${p}-sub", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "power3.out" }, 1.15);
      tl.fromTo("#${p}-cta", { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, 1.4);`);
  }
};

// Alt yazılar: her sahnenin anlatım cümlesi, sahne boyunca (sessiz izleyenler için)
function captionsFile(film) {
  let t = 0, html = '';
  for (const sc of film.scenes) {
    html += `    <div id="cap-${sc.id}" class="clip capg" data-start="${(t + 0.25).toFixed(2)}" data-duration="${(sc.dur - 0.45).toFixed(2)}" data-track-index="0"><span>${esc(sc.cap)}</span></div>\n`;
    t += sc.dur;
  }
  return `<template>
  <style>
    #captions{position:absolute;inset:0;pointer-events:none}
    .capg{position:absolute;left:50%;bottom:110px;transform:translateX(-50%);width:max-content;max-width:1480px;text-align:center}
    .capg span{display:inline;background:rgba(43,29,20,.86);color:#fff;font-family:Nunito,sans-serif;font-size:36px;font-weight:800;line-height:1.5;padding:6px 18px;border-radius:12px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
  </style>
  <div id="captions" data-composition-id="captions" data-width="${W}" data-height="${H}" data-layout-allow-overlap>
${html}  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      document.querySelectorAll("#captions .capg span").forEach(() => {});
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
`;
}

function build(name) {
  const film = FILMS[name], dir = path.join(ROOT, name);
  fs.mkdirSync(path.join(dir, 'compositions'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'assets/klipler'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'assets/fonts'), { recursive: true });
  // Varlıklar: kayıtlar, kâğıt görüntüleri, logo, yerel yazı tipleri
  const clips = new Set();
  for (const sc of film.scenes) { if (sc.clip) clips.add(sc.clip); (sc.items || []).forEach(i => clips.add(i.clip)); if (sc.img) fs.copyFileSync(path.join(ROOT, 'klipler', sc.img), path.join(dir, 'assets', sc.img)); }
  for (const c of clips) fs.copyFileSync(path.join(ROOT, 'klipler', c + '.mp4'), path.join(dir, 'assets/klipler', c + '.mp4'));
  fs.copyFileSync(path.join(REPO, 'assets/icons/icon-512.png'), path.join(dir, 'assets/logo.png'));
  for (const f of ['material-symbols-rounded.woff2', 'patrick-hand-latin.woff2', 'patrick-hand-latin-ext.woff2'])
    fs.copyFileSync(path.join(REPO, 'assets/fonts', f), path.join(dir, 'assets/fonts', f));

  let t = 0, hosts = '';
  for (const sc of film.scenes) {
    fs.writeFileSync(path.join(dir, 'compositions', sc.id + '.html'), KINDS[sc.kind](sc, film));
    hosts += `      <div id="${sc.id}" data-composition-id="${sc.id}" data-composition-src="compositions/${sc.id}.html" data-start="${t.toFixed(2)}" data-duration="${sc.dur}" data-track-index="0" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>\n`;
    t += sc.dur;
  }
  const total = +t.toFixed(2);
  fs.writeFileSync(path.join(dir, 'compositions', 'captions.html'), captionsFile(film));
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <title>${esc(film.title)}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${C.ground}; }
      #root { position: relative; width: 100%; height: 100%; font-family: Nunito, sans-serif; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${W}" data-height="${H}">
${hosts}      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${total}" data-track-index="1" data-track-kind="captions" data-width="${W}" data-height="${H}"></div>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`);
  console.log(name, 'süre', total, 'sn,', film.scenes.length, 'sahne');
}

const only = process.argv.slice(2);
for (const n of Object.keys(FILMS)) if (!only.length || only.includes(n)) build(n);
