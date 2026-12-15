// not-hesapla sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '🧮', title: 'Not / Ortalama Hesaplayıcı',
  help: {
    key: 'not-hesapla', emoji: '🧮', title: 'Bu bir not hesaplama aracıdır',
    intro: 'Ders notunuzu, dönem ortalamanızı ve yıl sonu puanınızı saniyeler içinde hesaplar. Şu şekilde kullanılır:',
    steps: [
      { icon: '📘', title: 'Ders Notu', text: 'Bir dersin yazılı, performans ve proje notlarını girin. Hedef yazarsanız kalan sınavlardan kaç almanız gerektiğini söyler.' },
      { icon: '📚', title: 'Dönem Ortalaması', text: 'Derslerinizi haftalık saatleri ve puanlarıyla ekleyin. Ağırlıklı ortalamanız ile Teşekkür/Takdir durumunuz görünür.' },
      { icon: '🎓', title: 'Yıl Sonu', text: 'İki dönemin puanlarını girin; her dersin yıl sonu puanı ve genel başarı puanı hesaplanır.' },
      { icon: '💾', title: 'Otomatik kayıt', text: 'Girdiğiniz notlar bu cihazda saklanır; sayfayı kapatıp açtığınızda kaldığınız yerden devam edersiniz.' }
    ]
  }
});

const KEY = 'oa.notHesapla';
const SAMPLE = [['Türk Dili ve Edebiyatı', 5], ['Matematik', 6], ['Fizik', 2], ['Kimya', 2], ['Biyoloji', 2], ['Tarih', 2], ['Coğrafya', 2], ['Yabancı Dil', 4], ['Din Kültürü', 2], ['Beden Eğitimi', 2]];
let S = OA.store.get(KEY, null) || {
  tab: 'ders', dersAd: '', hedef: 50,
  ders: { sinav: ['', ''], perf: ['', ''], proje: [] },
  donem: [{ ad: '', saat: '', puan: '' }],
  yil: [{ ad: '', saat: '', d1: '', d2: '' }]
};
const save = () => OA.store.set(KEY, S);
const $ = s => document.querySelector(s);
const esc = OA.esc;
// Not: 0–100 arası sayı, ondalık virgül de olur (85,5). Aralık dışı değer sessizce 100'e kırpılmaz, hesaba katılmaz ve kutu kırmızı olur.
const num = v => { const t = String(v != null ? v : '').trim().replace(',', '.'); if (!t || isNaN(+t)) return null; const x = +t; return x < 0 || x > 100 ? null : x; };
const badScore = v => { const t = String(v != null ? v : '').trim().replace(',', '.'); return !!t && (isNaN(+t) || +t < 0 || +t > 100); };
const SCORE = 'type="text" inputmode="decimal" maxlength="5" autocomplete="off"';
document.addEventListener('input', e => {
  var _t$matches;
  const t = e.target;if (!(((_t$matches = t.matches) != null) && _t$matches.call(t, 'input[inputmode="decimal"]'))) return;
  t.classList.toggle('bad-in', badScore(t.value));
  if (badScore(t.value)) OA.toast('Not 0 ile 100 arasında olmalı', { ms: 2500 });
}, true);
const mean = a => { const v = a.map(num).filter(x => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };

// round: dönem puanı gibi MEB'in tam sayıya yuvarladığı puanlarda derece yuvarlanmış puana göre verilir
function ring(score, title, extra = '', round = false) {
  const b = OA.band(round ? OA.roundScore(score) : score);
  const color = !b ? 'var(--line)' : { ok: 'var(--ok)', info: 'var(--info)', warn: 'var(--warn)', bad: 'var(--bad)' }[b.cls];
  return `
    <h2 style="justify-content:center">${title}</h2>
    <div class="ring" style="--p:${score != null ? score : 0};--c:${color}"><div><b>${OA.fmt(score)}</b><span>/ 100</span></div></div>
    ${b ? `<div class="res-label">${b.label} <span class="chip ${b.cls}">${b.n}</span></div>` : '<div class="res-label muted">Not girin</div>'}
    ${extra}`;
}

// ---------- Ders notu ----------
const LISTS = { sinav: ['Sınav', 4], perf: ['Performans', 4], proje: ['Proje', 1] };
function renderDers() {
  $('#dersAd').value = S.dersAd; $('#hedef').value = S.hedef;
  for (const [key, [label, max]] of Object.entries(LISTS)) {
    const el = document.querySelector(`[data-list="${key}"]`);
    el.innerHTML = S.ders[key].map((v, i) => `
      <div class="note"><label>${i + 1}. ${label}</label>
        <input class="input ${badScore(v) ? 'bad-in' : ''}" ${SCORE} value="${esc(v)}" data-k="${key}" data-i="${i}" aria-label="${i + 1}. ${label}">
        <button class="x" data-del="${key}" data-i="${i}" title="Kaldır">✕</button></div>`).join('') +
      (S.ders[key].length < max ? `<button class="add-note" data-addnote="${key}">+ ${label}</button>` : '');
  }
  calcDers();
}
function calcDers() {
  const all = [...S.ders.sinav, ...S.ders.perf, ...S.ders.proje];
  const avg = mean(all);
  const filled = all.map(num).filter(x => x != null), empty = all.length - filled.length;
  const hedef = num(S.hedef);
  let msg = '';
  if (hedef != null && all.length) {
    const need = (hedef * all.length - filled.reduce((s, x) => s + x, 0)) / (empty || 1);
    if (!empty) msg = avg >= hedef ? `✅ Hedefe ulaştınız! Ortalamanız ${OA.fmt(avg)}.` : `😕 Tüm notlar girildi, ortalama hedefin ${OA.fmt(hedef - avg)} puan altında.`;
    else if (need <= 0) msg = `🎉 Kalan notlardan 0 alsanız bile hedefinize ulaşıyorsunuz.`;
    else if (need > 100) msg = `⚠️ Kalan ${empty} notun hepsinden 100 alsanız da ${OA.fmt(hedef)} ortalamaya ulaşılamıyor.`;
    else msg = `💪 Hedefe ulaşmak için kalan ${empty} notun her birinden en az <b>${Math.ceil(need)}</b> almalısınız.`;
  }
  $('#hedefMsg').innerHTML = msg;
  $('#dersRes').innerHTML = ring(avg, S.dersAd ? esc(S.dersAd) : 'Dönem puanı',
    `<p class="res-note">${filled.length} not girildi${empty ? `, ${empty} not bekleniyor` : ''}.${avg != null ? ` Karneye yazılacak dönem puanı: <b>${OA.roundScore(avg)}</b> (yarım ve üstü yukarı yuvarlanır).` : ''}</p>`, true);
}
document.querySelector('[data-pane="ders"]').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.k) S.ders[t.dataset.k][+t.dataset.i] = t.value;
  else if (t.id === 'hedef') S.hedef = t.value;
  else if (t.id === 'dersAd') S.dersAd = t.value;
  save(); calcDers();
});
document.querySelector('[data-pane="ders"]').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.addnote) S.ders[t.dataset.addnote].push('');
  else if (t.dataset.del) S.ders[t.dataset.del].splice(+t.dataset.i, 1);
  else return;
  save(); renderDers();
});

// ---------- Dönem / yıl tabloları ----------
function weighted(rows, scoreOf) {
  let sum = 0, w = 0;
  let noHours = 0;
  for (const r of rows) { const p = scoreOf(r), h = +r.saat; if (p != null && h > 0) { sum += p * h; w += h; } else if (p != null) noHours++; }
  return w ? { avg: sum / w, hours: w, noHours } : { avg: null, hours: 0, noHours };
}
// Puanı girilmiş ama haftalık saati boş ders ağırlıksız kalır; kullanıcı fark etsin diye belirtilir
const hoursNote = (hours, noHours) => `<p class="res-note">${hours} saatlik ders hesaba katıldı.${noHours ? ` <b style="color:var(--warn)">${noHours} dersin haftalık saati boş olduğu için hesaba katılmadı.</b>` : ''}</p>`;
function belge(avg, rows, scoreOf) {
  if (avg == null) return '';
  const fails = rows.filter(r => { const p = scoreOf(r); return p != null && p < 50; });
  let b = avg >= 85 ? '<span class="chip ok">🏆 Takdir Belgesi</span>' : avg >= 70 ? '<span class="chip info">🎖️ Teşekkür Belgesi</span>' : '<span class="chip">Belge sınırı: 70 Teşekkür · 85 Takdir</span>';
  if (avg >= 70 && fails.length) b = '<span class="chip warn">Başarısız ders olduğu için belge alınamaz</span>';
  return `<div class="belge">${b}${fails.length ? `<span class="chip bad">${fails.length} dersten 50 altı</span>` : ''}</div>`;
}

function renderDonem() {
  $('#donemBody').innerHTML = S.donem.map((r, i) => {
    const b = OA.band(num(r.puan));
    return `<tr>
      <td><input class="input" value="${esc(r.ad)}" placeholder="Ders adı" data-f="ad" data-i="${i}"></td>
      <td class="num"><input class="input" type="number" min="0" max="40" value="${esc(r.saat)}" data-f="saat" data-i="${i}"></td>
      <td class="num"><input class="input ${badScore(r.puan) ? 'bad-in' : ''}" ${SCORE} value="${esc(r.puan)}" data-f="puan" data-i="${i}" aria-label="Puan"></td>
      <td class="out">${b ? `<span class="chip ${b.cls}">${b.n}</span>` : ''}</td>
      <td><button class="x" data-rm="${i}" title="Sil">✕</button></td></tr>`;
  }).join('');
  calcDonem();
}
function calcDonem() {
  const sc = r => num(r.puan);
  const { avg, hours, noHours } = weighted(S.donem, sc);
  $('#donemRes').innerHTML = ring(avg, 'Dönem ortalaması', `${hoursNote(hours, noHours)}${belge(avg, S.donem, sc)}`);
  // satır rozetlerini güncelle
  document.querySelectorAll('#donemBody tr').forEach((tr, i) => {
    const b = OA.band(num(S.donem[i].puan));
    tr.querySelector('.out').innerHTML = b ? `<span class="chip ${b.cls}">${b.n}</span>` : '';
  });
}

const yilScore = r => { const a = num(r.d1), b = num(r.d2); return a != null && b != null ? (a + b) / 2 : a != null ? a : b; };
function renderYil() {
  $('#yilBody').innerHTML = S.yil.map((r, i) => `<tr>
      <td><input class="input" value="${esc(r.ad)}" placeholder="Ders adı" data-f="ad" data-i="${i}"></td>
      <td class="num"><input class="input" type="number" min="0" max="40" value="${esc(r.saat)}" data-f="saat" data-i="${i}"></td>
      <td class="num"><input class="input ${badScore(r.d1) ? 'bad-in' : ''}" ${SCORE} value="${esc(r.d1)}" data-f="d1" data-i="${i}" aria-label="1. dönem"></td>
      <td class="num"><input class="input ${badScore(r.d2) ? 'bad-in' : ''}" ${SCORE} value="${esc(r.d2)}" data-f="d2" data-i="${i}" aria-label="2. dönem"></td>
      <td class="out"></td>
      <td><button class="x" data-rm="${i}" title="Sil">✕</button></td></tr>`).join('');
  calcYil();
}
function calcYil() {
  const { avg, hours, noHours } = weighted(S.yil, yilScore);
  document.querySelectorAll('#yilBody tr').forEach((tr, i) => {
    const s = yilScore(S.yil[i]), b = OA.band(s);
    tr.querySelector('.out').innerHTML = b ? `${OA.fmt(s)} <span class="chip ${b.cls}">${s >= 50 ? 'Geçti' : 'Kaldı'}</span>` : '';
  });
  $('#yilRes').innerHTML = ring(avg, 'Yıl sonu başarı puanı', `${hoursNote(hours, noHours)}${belge(avg, S.yil, yilScore)}`);
}

const TABLES = { donem: { render: renderDonem, calc: calcDonem, blank: () => ({ ad: '', saat: '', puan: '' }) },
                 yil: { render: renderYil, calc: calcYil, blank: () => ({ ad: '', saat: '', d1: '', d2: '' }) } };
for (const [name, T] of Object.entries(TABLES)) {
  const pane = document.querySelector(`[data-pane="${name}"]`);
  pane.addEventListener('input', e => {
    const t = e.target; if (t.dataset.f == null) return;
    S[name][+t.dataset.i][t.dataset.f] = t.value; save(); T.calc();
  });
  pane.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.add) S[name].push(T.blank());
    else if (b.dataset.rm != null) { S[name].splice(+b.dataset.rm, 1); if (!S[name].length) S[name].push(T.blank()); }
    else if (b.dataset.sample) {
      if (S[name].some(r => r.ad || r.puan || r.d1) && !confirm('Mevcut liste örnek derslerle değiştirilsin mi?')) return;
      S[name] = SAMPLE.map(([ad, saat]) => ({ ...T.blank(), ad, saat }));
    }
    else if (b.dataset.clear) { if (!confirm('Tüm dersler silinsin mi?')) return; S[name] = [T.blank()]; }
    else return;
    save(); T.render();
  });
}

// ---------- Sekmeler ----------
function showTab() {
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  document.querySelectorAll('[data-pane]').forEach(p => p.style.display = p.dataset.pane === S.tab ? '' : 'none');
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.tab = b.dataset.tab; save(); showTab(); } });

showTab(); renderDers(); renderDonem(); renderYil();
