// sira sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '🪑', title: 'Sınıf Oturma Düzeni',
  help: {
    key: 'sira', emoji: '🪑', title: 'Bu bir sınıf oturma düzeni aracıdır',
    intro: 'Öğrencilerinizi belirlediğiniz kurallara göre sınıftaki sıralara otomatik yerleştirir. Şu şekilde kullanılır:',
    steps: [
      { icon: '📋', title: 'Öğrenci listesini yükleyin', text: 'Excel dosyanızı sol taraftaki alana sürükleyin ya da isimleri tek tek yazıp ekleyin. Hazır şablonu da indirebilirsiniz.' },
      { icon: '🏫', title: 'Sınıf düzenini girin', text: 'Üstten grup (sıra sütunu), sıra sayısını ve bir sırada kaç kişi oturduğunu ayarlayın. Kullanılmayan boş koltuğa tıklayarak kapatabilirsiniz.' },
      { icon: '🔹', title: 'Kuralları belirleyin', text: 'Birbirinden ayrı oturması iyi olan (🔹) ve ön sırada oturması gereken (👓) öğrencileri işaretleyin; yan yana oturmaması gereken ikilileri ekleyin.' },
      { icon: '🧑‍🤝‍🧑', title: 'Kız / erkek düzenini seçin', text: 'Öğrencilerin kız/erkek bilgisini listeden işaretleyin (Sınıflarım\'dan yüklerseniz hazır gelir), sonra üstteki "Aynı cinsiyet", "Farklı cinsiyet" ya da "Karışık" düğmesine basın. Sınıf hemen yeniden yerleşir, kilitli öğrenciler yerinde kalır.' },
      { icon: '🙈', title: 'Sınıfa yansıtırken gizleyin', text: '"İşaretleri gizle" düğmesine bir kez basınca tüm işaretler ve uyarılar ekrandan ve çıktıdan kalkar; tekrar basınca geri gelir.' },
      { icon: '✨', title: '"Otomatik Yerleştir"e basın', text: 'Araç kurallara uyarak yerleştirir. Sonra isimleri sürükleyerek yer değiştirebilir, 🔒 ile bir öğrencinin yerini sabitleyebilirsiniz.' },
      { icon: '🏫', title: 'Basit ya da Gelişmiş görünüm', text: 'Basit görünüm sade bir tablo gösterir. Gelişmiş görünüm sınıfı tahta, öğretmen masası, pencere ve kapıyla birlikte çizer; öğretmen masasını tahtanın soluna ya da sağına alabilirsiniz.' },
      { icon: '🖨️', title: 'Yazdırın ya da Excel\'e aktarın', text: 'Hazır oturma planını kâğıda dökün ya da Excel dosyası olarak kaydedin. Her şey bu cihazda otomatik saklanır.' }
    ]
  }
});

const $ = s => document.querySelector(s);
const KEY = 'siraAyarlama.v1';
const up = s => String(s != null ? s : '').trim().replace(/\s+/g, ' ').toLocaleUpperCase('tr');
const esc = OA.esc, toast = OA.toast;

let S = OA.store.get(KEY, null) || {
  students: [], pairs: [],
  layout: { groups: 3, rows: 9, per: 2 },
  disabled: {}, assign: {}, locked: {}
};
S.view = S.view || 'simple';
S.tdesk = S.tdesk || 'right';
S.gmode = S.gmode || ''; // 'ayri' aynı cinsiyet yan yana | 'karma' farklı cinsiyet yan yana | '' karışık (kural yok)
// Kız/erkek bilgisi boş öğrenciler Sınıflarım'dan tamamlanır; aynı ad sınıflarda farklı bilgiyle geçiyorsa dokunulmaz
{
  const g = {};
  for (const s of OA.classes.list().flatMap(c => c.students)) {
    var _g$up;
    if (s.cins) g[up(s.name)] = (((_g$up = g[up(s.name)]) != null ? _g$up : s.cins)) === s.cins ? s.cins : '';
  }
  for (const s of S.students) if (!s.cins) s.cins = g[s.name] || '';
}

function save() { OA.store.set(KEY, S); }
let uidN = 0;
const uid = () => 's' + Date.now().toString(36) + (uidN++);
const byId = () => Object.fromEntries(S.students.map(s => [s.id, s]));
const k = (g, r, s) => `${g}-${r}-${s}`;
const parseKey = key => { const [g, r, s] = key.split('-').map(Number); return { g, r, s }; };

// ---------- Excel okuma ----------
const truthy = v => /^(e|evet|x|1|var|true|✓|✔|\+|konuşkan|ayrı|yes)/i.test(String(v != null ? v : '').trim());

function importRows(rows) {
  rows = rows.filter(r => r.some(c => String(c).trim() !== ''));
  if (!rows.length) return toast('Dosyada veri bulunamadı');
  // Ad / soyad / numara sütunları ortak kuralla bulunur (e-Okul "Sıra No | Öğrenci No | Adı | Soyadı" dahil)
  const sc = OA.findStudentColumns(rows);
  if (sc.nameCol < 0) return toast('Ad sütunu bulunamadı. İlk satırda "Adı Soyadı" ya da "Adı" ve "Soyadı" başlıkları olmalı.', { ms: 6000 });
  const col = { name: sc.nameCol, sur: sc.surCol, talk: sc.hi < 0 && sc.nameCol === 0 && sc.cinsCol !== 1 ? 1 : -1, front: -1, sep: -1 };
  const data = sc.data;
  if (sc.hi >= 0) {
    const h = sc.head;
    const free = i => i !== col.name && i !== col.sur && i !== sc.noCol && i !== sc.cinsCol;
    const find = re => h.findIndex((c, i) => free(i) && re.test(c));
    col.talk = find(/konu[sş]kan|ayr[ıi] ?otur/);
    // "ön" yalnızca ayrı bir sözcük olarak aranır ("Dönem" gibi başlıklar ön sıra sanılmasın)
    col.front = find(/(^|[\s(/])ön(\s|$)|ön sıra|on sıra|ilk sıra|gözlük|^göz/);
    col.sep = h.findIndex((c, i) => free(i) && /ayr/.test(c) && i !== col.talk);
  }
  if (S.students.length && !confirm(`Mevcut ${S.students.length} öğrencilik liste, yerleşim, kilitler ve ayrı oturma eşleri dosyadakiyle değiştirilsin mi?`)) return;
  const students = [], sepRaw = [];
  for (const r of data) {
    let name = up(r[col.name]);
    if (col.sur >= 0 && r[col.sur]) name = up(name + ' ' + r[col.sur]);
    if (!name || /^\d+$/.test(name)) continue;
    const st = { id: uid(), name, cins: sc.student(r).cins, talk: col.talk >= 0 && truthy(r[col.talk]), front: col.front >= 0 && truthy(r[col.front]) };
    students.push(st);
    if (col.sep >= 0 && r[col.sep]) sepRaw.push([st.id, String(r[col.sep])]);
  }
  const byName = Object.fromEntries(students.map(s => [s.name, s.id]));
  const pairs = [];
  for (const [id, txt] of sepRaw)
    for (const n of txt.split(/[,;\/]+/).map(up).filter(Boolean)) {
      var _students$find;
      const other = byName[n] || (((_students$find = students.find(s => s.name.startsWith(n))) == null) ? void 0 : _students$find.id);
      if (other && other !== id && !pairs.some(p => p.includes(id) && p.includes(other))) pairs.push([id, other]);
    }
  if (!students.length) return toast('Öğrenci adı okunamadı');
  S.students = students; S.pairs = pairs; S.assign = {}; S.locked = {};
  fitLayout();
  save(); renderAll();
  toast(`${students.length} öğrenci yüklendi (${students.filter(s => s.talk).length} ayrı oturmalı)`);
}

function readFile(f) {
  if (typeof XLSX === 'undefined') return toast('Excel okuyucu yüklenemedi; sayfayı yenileyip tekrar deneyin');
  const rd = new FileReader();
  rd.onload = e => {
    try {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      importRows(XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }));
    } catch (err) { console.error(err); toast('Dosya okunamadı: ' + err.message); }
  };
  rd.readAsArrayBuffer(f);
}

// Sınıf öğrenciler için yetersizse sıra sayısını büyüt
function fitLayout() {
  const L = S.layout;
  const open = () => L.groups * L.rows * L.per - Object.keys(S.disabled).filter(key => inLayout(key)).length;
  while (open() < S.students.length && L.rows < 15) L.rows++;
}
const inLayout = key => { const p = parseKey(key); return p.g < S.layout.groups && p.r < S.layout.rows && p.s < S.layout.per; };

// ---------- Yerleştirme ----------
function seatList() {
  const { groups, rows, per } = S.layout, out = [];
  for (let g = 0; g < groups; g++) for (let r = 0; r < rows; r++) for (let s = 0; s < per; s++) {
    const key = k(g, r, s);
    if (!S.disabled[key]) out.push({ key, g, r, s, x: g * (per + 0.5) + s, y: r });
  }
  return out;
}
// İki öğrencinin yakınlık cezası: aynı sıra çok kötü, uzaklaştıkça azalır
function pen(a, b) {
  if (a.g === b.g && a.r === b.r) return 100;
  const dx = a.x - b.x, dy = a.y - b.y;
  return 60 / (dx * dx + dy * dy);
}
const NEAR = 25; // bu cezanın üstü uyarı sayılır (aynı sıra, önü/arkası, çapraz, koridor karşısı)

function conflictPairs() {
  const talkers = S.students.filter(s => s.talk).map(s => s.id), out = [];
  for (let i = 0; i < talkers.length; i++)
    for (let j = i + 1; j < talkers.length; j++) out.push([talkers[i], talkers[j], 1, 'talk']);
  const ids = new Set(S.students.map(s => s.id));
  for (const [a, b] of S.pairs) if (ids.has(a) && ids.has(b)) out.push([a, b, 1.6, 'pair']);
  return out;
}

function autoPlace() {
  if (!S.students.length) return toast('Önce öğrenci listesi yükleyin');
  const seats = seatList();
  const seatByKey = Object.fromEntries(seats.map(s => [s.key, s]));
  const ids = S.students.map(s => s.id);
  const ix = Object.fromEntries(ids.map((id, i) => [id, i]));
  const n = ids.length;

  const pos = new Array(n).fill(null);
  const fixedSeat = new Set();
  for (const key in S.locked) {
    const sid = S.assign[key];
    if (seatByKey[key] && sid != null && ix[sid] != null) { pos[ix[sid]] = seatByKey[key]; fixedSeat.add(key); }
  }
  const freeSeats = seats.filter(s => !fixedSeat.has(s.key));
  const freeStu = ids.map((_, i) => i).filter(i => !pos[i]);
  if (freeStu.length > freeSeats.length) toast(`Uyarı: ${freeStu.length - freeSeats.length} öğrenciye koltuk yetmiyor`);

  const adj = Array.from({ length: n }, () => []);
  for (const [a, b, w] of conflictPairs()) { adj[ix[a]].push([ix[b], w]); adj[ix[b]].push([ix[a], w]); }
  const front = S.students.map(s => s.front);
  // Aynı cinsiyet: her kız-erkek çifti ceza. Farklı cinsiyet: her kız-erkek çifti ödül, her aynı cinsiyet
  // çifti daha küçük ceza; sayılar eşit değilse artanlar boş koltuk varsa tek, yoksa birlikte oturur.
  const cins = S.students.map(s => s.cins);
  const [wDiff, wSame] = S.gmode === 'karma' ? [-GENDER_W, GENDER_W / 2] : S.gmode === 'ayri' ? [GENDER_W, 0] : [0, 0];
  const mates = cins.map((c, u) => c ? cins.map((o, v) => [v, !o || v === u ? 0 : o === c ? wSame : wDiff]).filter(([, w]) => w) : []);
  const contrib = u => {
    const p = pos[u]; if (!p) return 0;
    let c = 0.4 * p.r + (front[u] ? 18 * p.r : 0);
    for (const [v, w] of adj[u]) if (pos[v]) c += w * pen(p, pos[v]);
    for (const [v, w] of mates[u]) if (pos[v] && sideBySide(p, pos[v])) c += w;
    return c;
  };
  const total = () => { let c = 0; for (let u = 0; u < n; u++) c += contrib(u); return c; };

  let best = null, bestCost = Infinity;
  const m = freeSeats.length;
  for (let restart = 0; restart < 6; restart++) {
    const slot = new Array(m).fill(-1);
    const order = OA.shuffle(freeSeats.map((_, i) => i));
    freeStu.forEach((u, i) => { if (i < m) { slot[order[i]] = u; pos[u] = freeSeats[order[i]]; } else pos[u] = null; });
    let cost = total();
    const iters = 40000;
    for (let it = 0; it < iters; it++) {
      const T = 30 * Math.pow(0.002, it / iters);
      const i = Math.random() * m | 0, j = Math.random() * m | 0;
      const u = slot[i], v = slot[j];
      if (i === j || (u < 0 && v < 0)) continue;
      const before = (u >= 0 ? contrib(u) : 0) + (v >= 0 ? contrib(v) : 0);
      if (u >= 0) pos[u] = freeSeats[j];
      if (v >= 0) pos[v] = freeSeats[i];
      const after = (u >= 0 ? contrib(u) : 0) + (v >= 0 ? contrib(v) : 0);
      const d = after - before;
      if (d <= 0 || Math.random() < Math.exp(-d / T)) { slot[i] = v; slot[j] = u; cost += d; }
      else { if (u >= 0) pos[u] = freeSeats[i]; if (v >= 0) pos[v] = freeSeats[j]; }
    }
    cost = total();
    if (cost < bestCost) { bestCost = cost; best = pos.map(p => p && p.key); }
  }

  const assign = {};
  for (const key of fixedSeat) assign[key] = S.assign[key];
  best.forEach((key, u) => { if (key && !fixedSeat.has(key)) assign[key] = ids[u]; });
  S.assign = assign;
  save(); renderAll();
  const c = analyze().length;
  const gs = genderStats(), g = genderNote(gs);
  toast((c ? `Yerleştirildi — ${c} yakınlık kaçınılmaz kaldı` : g && !g.ok ? 'Yerleştirildi' : 'Yerleştirildi — kurallara uyuldu ✔') + (g && !g.ok ? `. ${g.text}` : ''), { ms: g && !g.ok ? 6000 : 2600 });
}

// Aynı sırada hemen yan yana oturan iki kişi; kız/erkek kuralı yalnız bunlara bakar
const sideBySide = (a, b) => a.g === b.g && a.r === b.r && Math.abs(a.s - b.s) === 1;
const GENDER_W = 35; // "ayrı oturmalı" ve "yan yana oturmasın" cezalarından düşük: önce onlara uyulur

// Yan yana oturan çiftlerden kaçı karma, kaçı aynı cinsiyet (bilgisi olmayanlar sayılmaz)
function genderStats() {
  const map = byId(); let mixed = 0, same = 0;
  for (const p of seatList()) {
    const a = map[S.assign[p.key]], b = map[S.assign[k(p.g, p.r, p.s + 1)]];
    if (!((a != null) && a.cins) || !((b != null) && b.cins) || p.s + 1 >= S.layout.per || S.disabled[k(p.g, p.r, p.s + 1)]) continue;
    a.cins === b.cins ? same++ : mixed++;
  }
  return { mixed, same, unknown: S.students.filter(s => !s.cins).length };
}

function analyze() {
  const where = {};
  for (const key in S.assign) if (inLayout(key) && !S.disabled[key]) {
    const p = parseKey(key), per = S.layout.per;
    where[S.assign[key]] = { ...p, x: p.g * (per + 0.5) + p.s, y: p.r };
  }
  const out = [];
  for (const [a, b, , type] of conflictPairs())
    if (where[a] && where[b]) {
      const v = pen(where[a], where[b]);
      if (v >= NEAR) out.push({ a, b, type, same: v >= 100 });
    }
  return out;
}

// Seçili kız/erkek kuralının sonucu; kural kapalıysa null
function genderNote({ mixed, same, unknown }) {
  if (!S.gmode) return null;
  if (S.layout.per < 2) return { ok: false, text: 'Tek kişilik sıralarda kız/erkek kuralı uygulanmaz' };
  if (S.students.length && unknown === S.students.length) return { ok: false, text: 'Kız/erkek kuralı için önce listede öğrencilerin K/E bilgisini işaretleyin' };
  const parts = S.gmode === 'karma' ? [`${mixed} kız-erkek çift`, same && `${same} çift aynı cinsiyet`]
    : [`${same} çift aynı cinsiyet`, mixed && `${mixed} kız-erkek çift`];
  if (unknown) parts.push(`${unknown} öğrencinin bilgisi eksik`);
  return { ok: !(S.gmode === 'karma' ? same : mixed) && !unknown, text: 'Yan yana: ' + parts.filter(Boolean).join(', ') };
}

// ---------- Çizim ----------
const nextG = { '': 'K', K: 'E', E: '' };
const gLabel = g => g || 'K/E';
const gTitle = g => `${OA.GENDER[g] || 'Kız/erkek belirtilmemiş'} (değiştirmek için tıklayın)`;
const gBadge = st => st.cins ? `<span class="gd ${st.cins}" title="${OA.GENDER[st.cins]}">${st.cins}</span>` : '';
function renderAll() { renderLayoutInputs(); renderView(); renderList(); renderPairs(); renderRoom(); }

function renderLayoutInputs() { $('#lg').value = S.layout.groups; $('#lr').value = S.layout.rows; $('#lp').value = S.layout.per; renderGmode(); }
function renderGmode() {
  document.querySelectorAll('#gmode button').forEach(b => { const on = b.dataset.gm === S.gmode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}

function renderView() {
  const adv = S.view === 'adv';
  $('#roomwrap').classList.toggle('adv', adv);
  $('#roomwrap').classList.toggle('simple', !adv);
  for (const td of ['left', 'right', 'none']) $('#roomwrap').classList.toggle('td-' + td, S.tdesk === td);
  document.querySelectorAll('#viewSeg button').forEach(b => b.classList.toggle('on', b.dataset.view === S.view));
  document.querySelectorAll('#tdeskSeg button').forEach(b => b.classList.toggle('on', b.dataset.td === S.tdesk));
}

const initials = name => {
  var _w$;
  const w = name.split(' ').filter(Boolean);return ((((_w$ = w[0]) == null) ? void 0 : _w$[0]) || '') + (w.length > 1 ? w[w.length - 1][0] : '');
};
const hue = name => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

function seatCard(st, key, bad) {
  const cls = ['card', st.talk && 'talk', bad.has(st.id) && 'conflict'].filter(Boolean).join(' ');
  const icons = (st.talk ? '<span class="ic" title="Ayrı oturmalı">🔹</span>' : '') +
                (st.front ? '<span class="ic" title="Ön sıra">👓</span>' : '') +
                (S.locked[key] ? '<span class="ic" title="Kilitli">🔒</span>' : '');
  const body = S.view === 'adv'
    ? `<span class="av" style="--h:${hue(st.name)}">${esc(initials(st.name))}<span class="badges">${icons}</span>${gBadge(st)}</span>
       <span class="n" title="${esc(st.name)}">${esc(st.name)}</span>`
    : `<span class="n" title="${esc(st.name)}">${esc(st.name)}</span>${gBadge(st)}${icons}`;
  return `
    <div class="${cls}" draggable="true">${body}</div>
    <div class="acts">
      <span data-act="lock" title="Yerini kilitle / aç">${S.locked[key] ? '🔓' : '🔒'}</span>
      <span data-act="talk" title="Ayrı oturmalı olarak işaretle">🔹</span>
      <span data-act="out" title="Sıradan kaldır">✕</span>
    </div>`;
}

function renderRoom() {
  const { groups, rows, per } = S.layout, map = byId(), adv = S.view === 'adv';
  const issues = analyze(), bad = new Set(issues.flatMap(i => [i.a, i.b]));
  $('#emptyHint').style.display = S.students.length ? 'none' : '';
  const room = $('#room'); room.innerHTML = '';
  for (let g = 0; g < groups; g++) {
    const gd = document.createElement('div'); gd.className = 'group';
    gd.innerHTML = `<div class="gtitle">${g + 1}. Grup</div>`;
    for (let r = 0; r < rows; r++) {
      const desk = document.createElement('div'); desk.className = 'desk';
      for (let s = 0; s < per; s++) {
        const key = k(g, r, s), st = map[S.assign[key]];
        const seat = document.createElement('div');
        seat.className = 'seat'; seat.dataset.key = key;
        if (g === 0 && s === 0) seat.innerHTML = `<span class="rowlbl">${r + 1}</span>`;
        if (S.disabled[key]) {
          seat.classList.add('disabled'); seat.title = 'Kapalı koltuk — açmak için tıklayın';
          if (adv) seat.insertAdjacentHTML('beforeend', '<span class="off-chair">✕</span>');
        } else if (!st) {
          seat.classList.add('empty'); seat.title = 'Boş — kapatmak için tıklayın';
          if (adv) seat.insertAdjacentHTML('beforeend', '<span class="empty-chair">boş</span>');
        } else {
          if (S.locked[key]) seat.classList.add('locked');
          seat.insertAdjacentHTML('beforeend', seatCard(st, key, bad));
          seat.querySelector('.card').addEventListener('dragstart', e => {
            e.dataTransfer.setData('text/plain', JSON.stringify({ from: key }));
          });
        }
        bindDrop(seat, key);
        desk.appendChild(seat);
      }
      gd.appendChild(desk);
    }
    room.appendChild(gd);
  }
  renderStatus(issues);
}

function renderStatus(issues) {
  const map = byId();
  const placed = new Set(Object.entries(S.assign).filter(([key]) => inLayout(key) && !S.disabled[key]).map(([, v]) => v));
  const seats = seatList().length;
  const un = S.students.filter(s => !placed.has(s.id)).length;
  const sum = OA.genderSummary(S.students), g = placed.size ? genderNote(genderStats()) : null;
  $('#status').innerHTML = `
    <div class="stats">
      <div class="stat"><b>${S.students.length}</b><span>Öğrenci</span></div>
      <div class="stat"><b>${seats}</b><span>Açık koltuk</span></div>
      <div class="stat"><b>${un}</b><span>Yerleşmemiş</span></div>
      <div class="stat st-talk"><b>${S.students.filter(s => s.talk).length}</b><span>Ayrı oturmalı</span></div>
    </div>
    ${placed.size && !issues.length ? '<div class="okline">✔ Ayrı oturması gerekenler birbirinden uzak</div>' : ''}
    ${sum ? `<div class="gline">${sum}</div>` : ''}
    ${g ? `<div class="gline ${g.ok ? 'ok' : 'warn'}">${g.ok ? '✔ ' : ''}${g.text}</div>` : ''}`;
  $('#warn').innerHTML = issues.map(i =>
    `<li>${esc(map[i.a].name)} ↔ ${esc(map[i.b].name)} ${i.same ? 'aynı sırada' : 'yakın oturuyor'}${i.type === 'pair' ? ' (ayrı tutulmalı)' : ''}</li>`).join('');
}

function renderList() {
  const q = up($('#search').value);
  const placed = new Set(Object.entries(S.assign).filter(([key]) => inLayout(key) && !S.disabled[key]).map(([, v]) => v));
  $('#count').textContent = S.students.length ? `${S.students.length} öğrenci` : 'boş';
  const list = $('#list');
  list.innerHTML = S.students.filter(s => !q || s.name.includes(q)).map(s => `
    <div class="stu" data-id="${s.id}">
      <span class="dot ${placed.has(s.id) ? 'on' : ''}" title="${placed.has(s.id) ? 'Yerleşti' : 'Yerleşmedi'}"></span>
      <span class="nm" draggable="true">${esc(s.name)}</span>
      <button type="button" class="tog g" data-act="cins" data-g="${s.cins || ''}" title="${gTitle(s.cins)}" aria-label="${esc(s.name)}: ${gTitle(s.cins)}">${gLabel(s.cins)}</button>
      <span class="tog t ${s.talk ? 'on' : ''}" data-act="talk" title="Ayrı oturmalı">🔹</span>
      <span class="tog f ${s.front ? 'on' : ''}" data-act="front" title="Ön sırada oturmalı">👓</span>
      <button class="x" data-act="del" title="Sil">✕</button>
    </div>`).join('') || '<div class="small" style="padding:10px 0">Henüz öğrenci yok.</div>';
  const opts = '<option value="">Öğrenci seç…</option>' + S.students.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  $('#pa').innerHTML = opts; $('#pb').innerHTML = opts;
}

function renderPairs() {
  const map = byId();
  S.pairs = S.pairs.filter(([a, b]) => map[a] && map[b]);
  $('#pairs').innerHTML = S.pairs.map(([a, b], i) =>
    `<div class="pair"><span>${esc(map[a].name)} ⇹ ${esc(map[b].name)}</span><button class="x" data-i="${i}">✕</button></div>`).join('')
    || '<div class="small">Henüz ikili eklenmedi.</div>';
}

// ---------- Sürükle bırak ----------
function bindDrop(el, key) {
  el.addEventListener('dragover', e => { if (!S.disabled[key]) { e.preventDefault(); el.classList.add('over'); } });
  el.addEventListener('dragleave', () => el.classList.remove('over'));
  el.addEventListener('drop', e => {
    e.preventDefault(); el.classList.remove('over');
    let d; try { d = JSON.parse(e.dataTransfer.getData('text/plain')); } catch (_unused) { return; }
    moveTo(d, key);
  });
}

// Bir öğrenciyi (koltuktan ya da listeden) koltuğa taşır. Hedef doluysa iki öğrenci yer değiştirir;
// kilit öğrenciyle birlikte gider (kilit koltuğa değil öğrenciye aittir).
function moveTo(d, key) {
  var _d$from, _byId$b;
  if (S.disabled[key]) return;
  const from = (_d$from = d.from) != null ? _d$from : Object.keys(S.assign).find(kk => S.assign[kk] === d.student);
  if (from === key) return;
  const a = d.from ? S.assign[d.from] : d.student, b = S.assign[key];
  const lockA = from != null && !!S.locked[from], lockB = !!S.locked[key];
  delete S.locked[key];if (from != null) delete S.locked[from];
  S.assign[key] = a;if (lockA) S.locked[key] = true;
  if (from != null) {
    if (b != null) { S.assign[from] = b; if (lockB) S.locked[from] = true; } else delete S.assign[from];
  } else if (b != null) toast(`${(((_byId$b = byId()[b]) == null) ? void 0 : _byId$b.name) || 'Önceki öğrenci'} yerleşmemiş öğrenciler listesine alındı`);
  pick = null;
  save();renderRoom();renderList();
}

// Dokunmatik ekran (ve fare) için: öğrenciye dokun, sonra gideceği koltuğa dokun
let pick = null;
function showPick() {
  document.querySelectorAll('.picked').forEach(el => el.classList.remove('picked'));
  if (!pick) return;
  const el = pick.from ? document.querySelector(`.seat[data-key="${pick.from}"] .card`) : document.querySelector(`.stu[data-id="${pick.student}"]`);
  (el == null) || el.classList.add('picked');
}

// ---------- Olaylar ----------
$('#room').addEventListener('click', e => {
  const seat = e.target.closest('.seat'); if (!seat) return;
  const key = seat.dataset.key, act = e.target.dataset.act;
  if (act === 'lock') { S.locked[key] ? delete S.locked[key] : (S.locked[key] = true); }
  else if (act === 'talk') { const st = byId()[S.assign[key]]; if (st) st.talk = !st.talk; }
  else if (act === 'out') { delete S.assign[key]; delete S.locked[key]; }
  else if (pick && !S.disabled[key]) return moveTo(pick, key);
  else if (e.target.closest('.card')) { pick = { from: key }; showPick(); toast('Şimdi gideceği koltuğa dokunun (Esc: vazgeç)'); return; }
  else if (S.disabled[key]) delete S.disabled[key];
  else if (!S.assign[key]) S.disabled[key] = true;
  else return;
  save(); renderRoom(); renderList();
});

$('#list').addEventListener('click', e => {
  const row = e.target.closest('.stu'); if (!row) return;
  const st = S.students.find(s => s.id === row.dataset.id), act = e.target.dataset.act;
  if (!act) { pick = ((pick == null) ? void 0 : pick.student) === st.id ? null : { student: st.id }; showPick(); if (pick) toast('Şimdi oturacağı koltuğa dokunun (Esc: vazgeç)'); return; }
  if (act === 'talk') st.talk = !st.talk;
  else if (act === 'cins') st.cins = nextG[st.cins || ''];
  else if (act === 'front') st.front = !st.front;
  else if (act === 'del') {
    if (!confirm(`${st.name} silinsin mi?`)) return;
    S.students = S.students.filter(s => s !== st);
    for (const kk in S.assign) if (S.assign[kk] === st.id) { delete S.assign[kk]; delete S.locked[kk]; }
  } else return;
  save(); renderAll();
});
$('#list').addEventListener('dragstart', e => {
  const row = e.target.closest('.stu');
  if (row) e.dataTransfer.setData('text/plain', JSON.stringify({ student: row.dataset.id }));
});
// Sıradan listeye geri sürükleyince yerinden kaldır
$('#list').addEventListener('dragover', e => e.preventDefault());
$('#list').addEventListener('drop', e => {
  e.preventDefault();
  let d; try { d = JSON.parse(e.dataTransfer.getData('text/plain')); } catch (_unused2) { return; }
  if (d.from) { delete S.assign[d.from]; delete S.locked[d.from]; save(); renderRoom(); renderList(); }
});

$('#search').addEventListener('input', renderList);
function setNewG(g) { const b = $('#newG'); b.dataset.g = g; b.textContent = gLabel(g); b.title = gTitle(g); b.setAttribute('aria-label', 'Yeni öğrenci: ' + gTitle(g)); }
setNewG('');
$('#newG').onclick = () => setNewG(nextG[$('#newG').dataset.g]);
// Düğmeye basınca sınıf hemen yeniden yerleşir; elle yapılmış düzen kaybolmasın diye "Geri al" sunulur
$('#gmode').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const prev = { gmode: S.gmode, assign: { ...S.assign }, locked: { ...S.locked } };
  S.gmode = b.dataset.gm; save(); renderGmode(); renderRoom();
  if (!S.students.length) return;
  if (S.gmode && !S.students.some(s => s.cins)) return toast(genderNote(genderStats()).text, { ms: 6000 });
  autoPlace();
  if (Object.keys(prev.assign).length) toast($('.toast').textContent, { ms: 8000, action: { label: 'Geri al', run: () => { Object.assign(S, prev); save(); renderAll(); } } });
};
function addStudent() {
  const name = up($('#newName').value); if (!name) return;
  S.students.push({ id: uid(), name, cins: $('#newG').dataset.g, talk: false, front: false });
  setNewG('');
  $('#newName').value = ''; fitLayout(); save(); renderAll();
}
$('#btnAdd').onclick = addStudent;
$('#newName').addEventListener('keydown', e => { if (e.key === 'Enter') addStudent(); });

$('#btnPair').onclick = () => {
  const a = $('#pa').value, b = $('#pb').value;
  if (!a || !b || a === b) return toast('İki farklı öğrenci seçin');
  if (S.pairs.some(p => p.includes(a) && p.includes(b))) return toast('Bu ikili zaten ekli');
  S.pairs.push([a, b]); save(); renderPairs(); renderRoom();
};
$('#pairs').addEventListener('click', e => {
  if (e.target.dataset.i == null) return;
  S.pairs.splice(+e.target.dataset.i, 1); save(); renderPairs(); renderRoom();
});

for (const [id, prop, max] of [['#lg', 'groups', 6], ['#lr', 'rows', 15], ['#lp', 'per', 4]])
  $(id).addEventListener('change', e => {
    const prev = S.layout[prop];
    S.layout[prop] = Math.max(1, Math.min(max, +e.target.value || 1));
    const out = Object.keys(S.assign).filter(kk => !inLayout(kk));
    if (out.length && !confirm(`Bu değişiklikle ${out.length} öğrencinin oturduğu sıra kalkıyor; bu öğrenciler yerleşmemiş listesine alınacak. Devam edilsin mi?`)) {
      S.layout[prop] = prev; e.target.value = prev; return;
    }
    for (const kk of out) { delete S.assign[kk]; delete S.locked[kk]; }
    save(); renderAll();
  });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pick) { pick = null; showPick(); } });

$('#viewSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.view = b.dataset.view; save(); renderView(); renderRoom();
});

$('#btnFromCls').onclick = async () => {
  const c = await OA.pickClass({ title: 'Hangi sınıf yüklensin?' });
  if (!c) return;
  if (!c.students.length) return toast('Bu sınıfta öğrenci yok');
  if (S.students.length && !confirm('Mevcut liste seçilen sınıfla değiştirilsin mi? (Kız/erkek, ayrı oturmalı ve ön sıra işaretleri aynı isimlerde korunur)')) return;
  const old = Object.fromEntries(S.students.map(s => [s.name, s]));
  S.students = c.students.map(s => {
    var _old$s$name, _old$s$name2, _old$s$name3;

    return ({
      id: uid(),
      name: s.name,
      cins: s.cins || (((_old$s$name = old[s.name]) == null) ? void 0 : _old$s$name.cins) || '',
      talk: !!(((_old$s$name2 = old[s.name]) != null) && _old$s$name2.talk),
      front: !!(((_old$s$name3 = old[s.name]) != null) && _old$s$name3.front)
    });
  });
  S.pairs = []; S.assign = {}; S.locked = {};
  fitLayout(); save(); renderAll();
  toast(`${c.name}: ${S.students.length} öğrenci yüklendi`);
};
$('#btnToCls').onclick = () => {
  if (!S.students.length) return toast('Kaydedilecek öğrenci yok');
  const name = prompt('Sınıfın adı ne olsun? (ör. 9-A)', '');
  if (!((name != null) && name.trim())) return;
  OA.classes.create(name.trim(), S.students.map(s => ({ name: s.name, cins: s.cins })));
  toast(`"${name.trim()}" Sınıflarım'a kaydedildi`);
};

$('#tdeskSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.tdesk = b.dataset.td; save(); renderView();
});

function renderHide() {
  document.body.classList.toggle('marks-off', !!S.hideMarks);
  $('#btnHide').classList.toggle('on', !!S.hideMarks);
  $('#btnHide').textContent = S.hideMarks ? '👁 İşaretleri göster' : '🙈 İşaretleri gizle';
}
$('#btnHide').onclick = () => { S.hideMarks = !S.hideMarks; save(); renderHide(); };
renderHide();

$('#btnPlace').onclick = autoPlace;
$('#btnClear').onclick = () => {
  if (!confirm('Kilitli olmayan tüm sıralar boşaltılsın mı?')) return;
  for (const kk in S.assign) if (!S.locked[kk]) delete S.assign[kk];
  save(); renderAll();
};
// Yatay A4'ün yazdırılabilir alanı (10 mm kenar boşluğuyla, 96 dpi): 277 × 190 mm
const PRINT_W = 277 * 96 / 25.4, PRINT_H = 190 * 96 / 25.4;
function fitPrint() {
  const c = $('.classroom');
  const z = Math.min(1, (PRINT_W - 8) / c.scrollWidth, (PRINT_H - 8) / c.scrollHeight);
  document.documentElement.style.setProperty('--pz', z.toFixed(3));
}
window.addEventListener('beforeprint', fitPrint);
$('#btnPrint').onclick = () => { fitPrint(); window.print(); };

$('#btnExport').onclick = () => {
  if (typeof XLSX === 'undefined') return toast('Excel aracı yüklenemedi; sayfayı yenileyip tekrar deneyin');
  const { groups, rows, per } = S.layout, map = byId();
  const width = groups * per + groups - 1;
  const aoa = [['TAHTA'], []];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let g = 0; g < groups; g++) {
      for (let s = 0; s < per; s++) {
        var _map$S$assign$k;
        row.push((((_map$S$assign$k = map[S.assign[k(g, r, s)]]) == null) ? void 0 : _map$S$assign$k.name) || '');
      }
      if (g < groups - 1) row.push('');
    }
    aoa.push(row);
  }
  if (!S.hideMarks) aoa.push([], ['Ad Soyad', 'Cinsiyet', 'Ayrı Oturmalı', 'Ön Sıra']);
  if (!S.hideMarks) for (const s of S.students) aoa.push([s.name, OA.GENDER[s.cins] || '', s.talk ? 'Evet' : '', s.front ? 'Evet' : '']);
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = Array.from({ length: width }, (_, i) => ({ wch: (i + 1) % (per + 1) === 0 ? 4 : 20 }));
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: width - 1 } }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Oturma Planı');
  XLSX.writeFile(wb, `oturma-plani-${OA.today()}.xlsx`);
};

$('#tpl').onclick = e => {
  e.preventDefault();
  if (typeof XLSX === 'undefined') return toast('Excel aracı yüklenemedi; sayfayı yenileyip tekrar deneyin');
  const names = ['CARALLAH', 'EYMEN MEMİŞ', 'M. ALİ', 'ELİF DURMUŞ', 'EYLÜL', 'EYMEN ARAS', 'İKRA', 'MUSTAFA', 'SÜMEYYE', 'BİRGÜL NUR', 'BERKAY BOĞA'];
  const cins = 'EEEKKEKEKKE';
  const aoa = [['Ad Soyad', 'Cinsiyet', 'Ayrı Oturmalı', 'Ön Sıra', 'Ayrı Tut']];
  names.forEach((n, i) => aoa.push([n, OA.GENDER[cins[i]], i % 4 === 1 ? 'Evet' : '', i === 3 ? 'Evet' : '', i === 0 ? 'MUSTAFA' : '']));
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [{ wch: 24 }, { wch: 10 }, { wch: 13 }, { wch: 10 }, { wch: 24 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Öğrenciler');
  XLSX.writeFile(wb, 'ogrenci-listesi-sablon.xlsx');
};

const drop = $('#drop');
drop.onclick = () => $('#file').click();
$('#file').onchange = e => { if (e.target.files[0]) readFile(e.target.files[0]); e.target.value = ''; };
drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); });

renderAll();
