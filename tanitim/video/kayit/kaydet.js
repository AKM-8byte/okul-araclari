// Tanıtım filmleri için uygulamanın gerçek ekranlarını kaydeder (yerel sunucudaki güncel sürüm).
// Her sahne ayrı, altyazısız bir 1920x1080 MP4 olur; yazılar ve ses HyperFrames'te eklenir.
// Kullanım: node kaydet.js [sahne...]   (yerel sunucu: http://localhost:5500)
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SITE = 'http://localhost:5500/';
const REPO = path.resolve(__dirname, '../../..');
const CHROME = path.join(process.env.USERPROFILE, '.cache/hyperframes/chrome/chrome-headless-shell/win64-158.0.8127.88/chrome-headless-shell-win64/chrome-headless-shell.exe');
const FFMPEG = 'ffmpeg';
const VP = { width: 1280, height: 720 }, DSF = 1.5;
const OUT = path.join(__dirname, '..', 'klipler');
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const backup = JSON.parse(fs.readFileSync(path.join(REPO, 'ornek-okul-yedek.json'), 'utf8'));
const classes = JSON.parse(backup.data['oa.siniflar']);
const c5a = classes.list.find(c => c.name === '5-A');

// İmleç ve tıklama halkası (kayıtta görünen gerçek imleç)
const overlay = () => {
  if (window.__ov) return; window.__ov = true;
  const css = document.createElement('style');
  css.textContent = `#__cur{position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;transform:translate(-60px,-60px);filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}
    .__ring{position:fixed;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(194,65,12,.38);z-index:2147483646;pointer-events:none;animation:__r .45s ease-out forwards}
    @keyframes __r{from{transform:scale(.2);opacity:1}to{transform:scale(1.5);opacity:0}}
    html{scroll-behavior:auto!important} .toast{transition:none}`;
  document.documentElement.appendChild(css);
  const cur = document.createElement('div'); cur.id = '__cur';
  cur.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 2l15 11.5-7 .9L8.6 21z" fill="#fff" stroke="#2b1d14" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  document.documentElement.appendChild(cur);
  window.__cursor = (x, y) => { cur.style.transform = `translate(${x - 4}px,${y - 2}px)`; };
  window.__ring = (x, y) => { const r = document.createElement('div'); r.className = '__ring'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.documentElement.appendChild(r); setTimeout(() => r.remove(), 500); };
};

class Rec {
  constructor(ctx, name) { this.ctx = ctx; this.name = name; this.mouse = { x: 900, y: 520 }; }
  async open(url) {
    this.page = await this.ctx.newPage();
    this.page.on('pageerror', e => console.log('SAYFA HATASI', this.name, e.message));
    this.page.on('dialog', d => d.accept());
    await this.page.goto(SITE + url, { waitUntil: 'networkidle' });
    for (const b of await this.page.$$('.modal-back [data-ok]')) await b.click().catch(() => {});
    await this.page.evaluate(() => document.fonts.ready);
    await this.page.evaluate(overlay);
    await this.page.evaluate(({ x, y }) => window.__cursor(x, y), this.mouse);
    await sleep(300);
    return this.page;
  }
  async start() {
    this.frames = []; this.dir = path.join(OUT, '_' + this.name);
    fs.rmSync(this.dir, { recursive: true, force: true }); fs.mkdirSync(this.dir, { recursive: true });
    this.cdp = await this.ctx.newCDPSession(this.page);
    this.cdp.on('Page.screencastFrame', f => {
      const file = String(this.frames.length).padStart(6, '0') + '.jpg';
      fs.writeFileSync(path.join(this.dir, file), Buffer.from(f.data, 'base64'));
      this.frames.push({ file, t: f.metadata.timestamp });
      this.cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    });
    await this.cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
    await sleep(150);
  }
  async stop(hold = 500) {
    await sleep(hold);
    const endT = Date.now() / 1000;
    await this.cdp.send('Page.stopScreencast'); await sleep(100);
    const fr = this.frames;
    let txt = '';
    for (let i = 0; i < fr.length; i++) {
      const d = Math.max(0.001, (i + 1 < fr.length ? fr[i + 1].t : Math.max(endT, fr[i].t + .04)) - fr[i].t);
      txt += `file '${fr[i].file}'\nduration ${d.toFixed(4)}\n`;
    }
    txt += `file '${fr[fr.length - 1].file}'\n`;
    fs.writeFileSync(path.join(this.dir, 'list.txt'), txt);
    execFileSync(FFMPEG, ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt',
      '-vf', 'fps=30,scale=1920:1080:flags=lanczos,format=yuv420p',
      '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-movflags', '+faststart', path.join(OUT, this.name + '.mp4')], { cwd: this.dir });
    fs.rmSync(this.dir, { recursive: true, force: true });
    await this.page.close();
    console.log(this.name, fr.length, 'kare,', (endT - fr[0].t).toFixed(1), 'sn');
  }
  async moveTo(x, y, ms = 650) {
    const a = { ...this.mouse }, n = Math.max(8, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) {
      const k = i / n, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const px = a.x + (x - a.x) * e, py = a.y + (y - a.y) * e;
      await this.page.mouse.move(px, py);
      await this.page.evaluate(([u, v]) => window.__cursor(u, v), [px, py]);
      await sleep(12);
    }
    this.mouse = { x, y };
  }
  async box(sel) { const el = typeof sel === 'string' ? this.page.locator(sel).first() : sel; await el.scrollIntoViewIfNeeded(); return el.boundingBox(); }
  async click(sel, ms = 650) {
    const b = await this.box(sel), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await this.moveTo(x, y, ms); await sleep(140);
    await this.page.evaluate(([u, v]) => window.__ring(u, v), [x, y]);
    await this.page.mouse.down(); await sleep(60); await this.page.mouse.up(); await sleep(140);
  }
  async scroll(to, ms = 900) {
    await this.page.evaluate(async ([to, ms]) => {
      const a = scrollY, t0 = performance.now();
      await new Promise(res => (function f(n) { const k = Math.min(1, (n - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, a + (to - a) * e); k < 1 ? requestAnimationFrame(f) : res(); })(t0));
    }, [to, ms]);
  }
  async typeInto(sel, text, delay = 55) { await this.click(sel, 400); await this.page.keyboard.type(text, { delay }); }
}

// Tüm sahneler için ortak başlangıç verisi: örnek okul + açık tema + rehberler kapalı
function seed(extra = {}) {
  const data = { ...backup.data, 'oa.theme': JSON.stringify('light') };
  for (const k of ['index', 'siniflar', 'sira', 'duyuru', 'sertifika', 'not-cizelgesi', 'yoklama', 'ders-programi', 'ders-dagitim', 'nobet', 'sinav-plani', 'yillik-plan', 'belirli-gunler', 'tutanak', 'resmi-yazi', 'katilim', 'secici', 'grup', 'zamanlayici', 'not-hesapla', 'sinav-puan'])
    data['oa.welcome.' + k] = 'true';
  data['oa.lastBackup'] = JSON.stringify(new Date().toISOString());
  Object.assign(data, extra);
  return data;
}
// geniş: 1600x900 görünüm (ölçek 1,2) — sıra düzeni gibi geniş ekranlar kesilmesin
async function newCtx(browser, data, wide = false) {
  const ctx = await browser.newContext({ viewport: wide ? { width: 1600, height: 900 } : VP, deviceScaleFactor: wide ? 1.2 : DSF, locale: 'tr-TR', timezoneId: 'Europe/Istanbul', serviceWorkers: 'block' });
  await ctx.addInitScript(d => { if (!sessionStorage.__seeded) { localStorage.clear(); for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v); sessionStorage.__seeded = 1; } }, data);
  return ctx;
}
const J = JSON.stringify;

// Yoklama geçmişi: Kasım'ın iş günleri, birkaç öğrencide devamsızlık (biri sınıra yakın)
function yoklamaState() {
  const rec = {}, days = [];
  for (let d = new Date(2026, 8, 14); d < new Date(2026, 10, 30); d.setDate(d.getDate() + 1)) if (d.getDay() >= 1 && d.getDay() <= 5) days.push(new Date(d));
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  days.forEach((d, i) => {
    const k = iso(d); rec[k] = {};
    c5a.students.forEach((s, j) => { rec[k][s.id] = (j === 4 && i % 6 === 0) || (j === 9 && i % 11 === 0) || (j === 15 && i % 17 === 0) ? 'y' : (j === 21 && i % 13 === 0) ? 'i' : 'v'; });
  });
  return { classId: c5a.id, ym: '2026-11', sat: false, brush: 'cycle', limitY: 10, limitT: 30, okul: '', ogretmen: '', holidays: {}, rec: { [c5a.id]: rec }, printBlank: false };
}
// Not çizelgesi: 5-A Matematik, notların çoğu girilmiş, son 4 öğrencinin 2. yazılısı boş (kayıtta yazılır)
function notState() {
  const cols = [['sinav', '1. Sınav'], ['sinav', '2. Sınav'], ['perf', '1. Performans'], ['perf', '2. Performans']].map(([type, name], i) => ({ id: 'k' + i, type, name }));
  const g = (j, c) => String(Math.max(38, Math.min(100, Math.round(62 + ((j * 37 + c * 23) % 41) - (j % 5 === 0 ? 18 : 0)))));
  const students = c5a.students.map((s, j) => ({ id: 'n' + j, sid: s.id, no: s.no, name: s.name, g: Object.fromEntries(cols.map((c, ci) => [c.id, ci === 1 && j >= 6 ? '' : g(j, ci)])) }));
  const sheet = { id: 'sh1', sinif: '5-A', ders: 'Matematik', ogretmen: 'Ayşe Yılmaz', donem: '1. Dönem', sort: 'no', mode: 'edit', classId: c5a.id, cols, students, P: { okul: 'Atatürk Ortaokulu', mudur: 'Mehmet Demir' } };
  return { active: 'sh1', sheets: [sheet] };
}

const SCENES = {
  // Ana sayfa → Sınıflarım (öğretmen filmi açılış)
  async anasayfa(b) {
    const ctx = await newCtx(b, seed({ 'oa.home.recent': J(['yoklama.html', 'not-cizelgesi.html', 'sira.html']) }));
    const r = new Rec(ctx, 'anasayfa'); await r.open('index.html'); await r.start();
    await sleep(700); await r.moveTo(640, 430, 900); await sleep(300);
    await r.click('.classes-cta', 800); await sleep(900);
    await r.stop(200);
  },
  // Sınıflarım: boş 5-A sınıfına e-Okul listesini yapıştır
  async siniflar(b) {
    const list = { ...classes, active: 'yeni5a', list: [{ id: 'yeni5a', name: '5-A', students: [] }, ...classes.list.filter(c => c.name !== '5-A')] };
    const ctx = await newCtx(b, seed({ 'oa.siniflar': J(list) }));
    const r = new Rec(ctx, 'siniflar'); const p = await r.open('araclar/siniflar.html'); await r.start();
    await sleep(500); await r.click('#btnPaste'); await sleep(350);
    const txt = c5a.students.map(s => `${s.no}\t${s.name.split(' ').slice(0, -1).join(' ')}\t${s.name.split(' ').pop()}`).join('\n');
    await r.moveTo(640, 340, 500);
    await p.locator('.modal textarea').fill(txt); await sleep(900);
    await r.click('.modal [data-ok]'); await sleep(1600);
    await r.scroll(260, 1200); await sleep(900);
    await r.stop(300);
  },
  // Yoklama: bugün herkes var, iki öğrenci yok
  async yoklama(b) {
    const ctx = await newCtx(b, seed({ 'oa.yoklama': J(yoklamaState()) }));
    const r = new Rec(ctx, 'yoklama'); const p = await r.open('araclar/yoklama.html');
    await p.evaluate(() => { const w = document.querySelector('#gridwrap'); w.scrollLeft = w.scrollWidth; });
    await r.start(); await sleep(500);
    await r.click('#btnToday'); await sleep(900);
    const today = '2026-11-30';
    const cells = p.locator(`td.c[data-d="${today}"]`);
    await r.click(cells.nth(4), 700); await sleep(400);
    await r.click(cells.nth(11), 600); await sleep(1300);
    await r.moveTo(1180, 300, 700); await sleep(900);
    await r.stop(300);
  },
  // Oturma düzeni: Sınıflarım'dan 5-A, iki ayrı oturmalı, otomatik yerleştir, bir yer değişikliği
  // Liste önceden yüklü (5-A, 5 sıra): ayrı oturmalı işaretle → otomatik yerleştir → iki öğrencinin yerini değiştir
  async oturma(b) {
    const st = { students: c5a.students.map((s, i) => ({ id: 'o' + i, name: s.name, talk: [5, 11, 17].includes(i), front: i === 3 })), pairs: [],
      layout: { groups: 3, rows: 5, per: 2 }, disabled: {}, assign: {}, locked: {}, view: 'simple', tdesk: 'right' };
    const ctx = await newCtx(b, seed({ 'siraAyarlama.v1': J(st) }), true);
    const r = new Rec(ctx, 'oturma'); const p = await r.open('araclar/sira.html');
    r.mouse = { x: 1100, y: 500 };
    await r.start(); await sleep(400);
    await r.click('#btnPlace', 700); await sleep(1300);
    await r.click(p.locator('#room .seat .card').nth(1), 500); await sleep(300);
    await r.click(p.locator('#room .seat .card').nth(8), 500); await sleep(1000);
    await r.stop(200);
  },
  // Not çizelgesi: son öğrencilerin notları girilir, ortalama ve puan dolar
  async notlar(b) {
    const ctx = await newCtx(b, seed({ 'oa.notCizelgesi': J(notState()) }));
    const r = new Rec(ctx, 'notlar'); const p = await r.open('araclar/not-cizelgesi.html');
    await p.evaluate(() => scrollTo(0, 330));
    await r.start(); await sleep(400);
    const vals = ['85', '72', '91', '64', '78'];
    await r.click(p.locator('.cell[data-ri="6"][data-ci="1"]'), 800);
    for (const v of vals) { await p.keyboard.type(v, { delay: 90 }); await sleep(160); await p.keyboard.press('Enter'); await sleep(260); }
    await sleep(500); await r.moveTo(1100, 400, 700); await sleep(900);
    await r.stop(300);
  },
  // Yazdırma tasarımı önizlemesi (doruk için kâğıt)
  async notkagit(b) {
    const st = notState(); st.sheets[0].students.forEach((s, j) => { s.g.k1 = s.g.k1 || String(60 + (j * 13) % 38); });
    st.sheets[0].mode = 'print';
    const ctx = await newCtx(b, seed({ 'oa.notCizelgesi': J(st) }));
    const r = new Rec(ctx, 'notkagit'); const p = await r.open('araclar/not-cizelgesi.html');
    await sleep(500);
    await p.locator('#printHolder .sheet, #scaler .sheet').first().screenshot({ path: path.join(OUT, 'not-kagit.png') }).catch(e => console.log('kâğıt görüntüsü', e.message));
    await p.close();
  },
  // ---------- Müdür filmi ----------
  async mudurana(b) {
    const ctx = await newCtx(b, seed({ 'oa.home.role': J('mudur') }));
    const r = new Rec(ctx, 'mudur-anasayfa'); await r.open('index.html'); await r.start();
    await sleep(600); await r.scroll(330, 1200); await sleep(400);
    await r.click('a.tool-card[href*="ders-programi"]', 900); await sleep(900);
    await r.stop(200);
  },
  async dersprogrami(b) {
    const dd = JSON.parse(backup.data['oa.dersDagitim']); dd.sched = {}; dd.auto = {}; dd.tab = 'sinif';
    const ctx = await newCtx(b, seed({ 'oa.dersDagitim': J(dd) }));
    const r = new Rec(ctx, 'dersprogrami'); const p = await r.open('araclar/ders-programi.html');
    await r.start(); await sleep(500);
    await r.click('#btnDist', 800); await sleep(1800);
    const carsaf = p.locator('[data-tab="carsaf"], button:has-text("Çarşaf")').first();
    if (await carsaf.count()) { await r.click(carsaf, 800); await sleep(1600); }
    await r.stop(300);
  },
  async nobet(b) {
    const nb = JSON.parse(backup.data['oa.nobet']); nb.plan = {};
    const ctx = await newCtx(b, seed({ 'oa.nobet': J(nb) }));
    const r = new Rec(ctx, 'nobet'); await r.open('araclar/nobet.html');
    await r.start(); await sleep(500);
    await r.click('#btnDist', 800); await sleep(1400);
    await r.click('#btnWeek', 800); await sleep(1500);
    await r.stop(300);
  },
  async sinavplani(b) {
    const sp = JSON.parse(backup.data['oa.sinavPlani']); sp.plan = {}; sp.classes = classes.list.slice(0, 4).map(c => c.id);
    sp.salons = [1, 2, 3, 4].map(i => ({ id: 's' + i, name: 'Salon ' + i, rows: 6, cols: 3, per: 2 })); sp.view = 's1';
    const ctx = await newCtx(b, seed({ 'oa.sinavPlani': J(sp) }));
    const r = new Rec(ctx, 'sinavplani'); await r.open('araclar/sinav-plani.html');
    await r.start(); await sleep(500);
    await r.click('#btnDist', 800); await sleep(1600);
    await r.click('#tabs [data-view="s2"]', 700); await sleep(1200);
    await r.stop(300);
  },
  async yillikplan(b) {
    const ctx = await newCtx(b, seed());
    const r = new Rec(ctx, 'yillikplan'); await r.open('araclar/yillik-plan.html');
    await r.start(); await sleep(400);
    await r.click('#btnSample', 700); await sleep(1200);
    await r.scroll(700, 1800); await sleep(600);
    await r.stop(200);
  },
  async tutanak(b) {
    const ctx = await newCtx(b, seed({ 'oa.tutanak': J({ okul: 'Atatürk Ortaokulu', tur: 'Öğretmenler Kurulu', turDiger: '', yil: '2026-2027', no: '1', tarih: '2026-09-07', tarihElle: true, saat: '10.00', yer: 'Öğretmenler odası', kisiler: [{ ad: 'Mehmet Demir', gorev: 'Okul Müdürü', rol: 'Başkan' }, { ad: 'Ayşe Yılmaz', gorev: 'Matematik Öğretmeni', rol: 'Üye' }, { ad: 'Can Kaya', gorev: 'Türkçe Öğretmeni', rol: 'Raportör' }], gundem: [{ baslik: '', metin: '' }], kararlar: ['Ders programı pazartesi panoya asılacak.'] }) }));
    const r = new Rec(ctx, 'tutanak'); await r.open('araclar/tutanak.html');
    await r.start(); await sleep(400);
    await r.click('#btnHazir', 800); await sleep(1500);
    await r.stop(300);
  },
  async duyuru(b) {
    const ctx = await newCtx(b, seed());
    const r = new Rec(ctx, 'duyuru'); const p = await r.open('araclar/duyuru.html');
    await r.start(); await sleep(400);
    await r.click(p.locator('[data-tpl]').nth(1), 800); await sleep(1200);
    await r.click(p.locator('[data-tpl]').nth(4), 700); await sleep(1400);
    await r.stop(300);
  },
  async carsafkagit(b) {
    // Dağıtılmış programın çarşaf tablosu (panoya asılan kâğıt)
    const dd = JSON.parse(backup.data['oa.dersDagitim']);
    const ctx = await newCtx(b, seed({ 'oa.dersDagitim': J(dd) }), true);
    const r = new Rec(ctx, 'carsafkagit'); const p = await r.open('araclar/ders-programi.html');
    await p.locator('#btnDist').click(); await sleep(1500);
    await p.locator('button:has-text("Çarşaf")').first().click(); await sleep(800);
    await p.setViewportSize({ width: 3000, height: 1000 }); await sleep(500);
    await p.evaluate(() => {
      document.getElementById('__cur')?.remove(); document.querySelectorAll('.toast').forEach(t => t.remove());
      // Tablo kaydırmalı kutunun içinde; tamamı görünsün diye kutular açılır
      for (let e = document.querySelector('table.cs').parentElement; e && e !== document.body; e = e.parentElement) { e.style.overflow = 'visible'; e.style.maxWidth = 'none'; e.style.width = 'max-content'; }
    });
    await p.locator('table.cs').first().screenshot({ path: path.join(OUT, 'carsaf.png') });
    await p.close();
  }
};

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--font-render-hinting=none'] });
  const only = process.argv.slice(2);
  for (const [name, fn] of Object.entries(SCENES)) {
    if (only.length && !only.includes(name)) continue;
    try { await fn(browser); } catch (e) { console.log('HATA', name, e.message.split('\n')[0]); }
  }
  await browser.close();
})();
