// nobet sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '🗓️', title: 'Nöbet Çizelgesi',
  help: {
    key: 'nobet', emoji: '🗓️', title: 'Bu bir öğretmen nöbet çizelgesi aracıdır',
    intro: 'Öğretmen nöbetlerini günlere ve nöbet yerlerine adil şekilde dağıtır. Şu şekilde kullanılır:',
    steps: [
      { icon: '🧑‍🏫', title: 'Öğretmenleri ekleyin', text: 'Ad ve branşlarını yazın ya da listeyi toplu yapıştırın. Nöbet tutamayacakları günlere tıklayarak işaretleyin.' },
      { icon: '📍', title: 'Nöbet yerlerini yazın', text: 'Bahçe, katlar, kantin gibi yerleri ve her yerde kaç öğretmen olacağını belirleyin.' },
      { icon: '🔀', title: '"Otomatik Dağıt"a basın', text: 'Nöbetler eşit paylaştırılır. Beğenmezseniz tekrar basın ya da kutulardan elle değiştirin.' },
      { icon: '🖨️', title: 'Yazdırın', text: 'Okul adı, başlık ve müdür adını girip imzaya hazır çizelgeyi yazdırın.' }
    ]
  }
});

const KEY = 'oa.nobet';
const $ = s => document.querySelector(s);
const esc = OA.esc;
const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
let S = {
  okul: '', title: 'Öğretmen Nöbet Çizelgesi', donem: '', mudur: '', note: '', days: 5, yrd: true,
  teachers: [], places: [{ id: 'p1', name: 'Bahçe', n: 1 }, { id: 'p2', name: '1. Kat', n: 1 }, { id: 'p3', name: '2. Kat', n: 1 }],
  plan: {}, yrdNames: {},
  ...OA.store.get(KEY, {})
};
const save = () => OA.store.set(KEY, S);
const tById = id => S.teachers.find(t => t.id === id);
const slotKey = (d, p, i) => `${d}|${p}|${i}`;

// Yalnızca çizelgede görünen kutular sayılır (silinmiş yer ya da azaltılmış kişi sayısındaki eski kayıtlar sayılmaz)
const liveSlot = k => { const [d, pid, i] = k.split('|'); const p = S.places.find(x => x.id === pid); return +d < S.days && p && +i < p.n; };
function counts() {
  const c = {};
  for (const [k, id] of Object.entries(S.plan)) if (id && liveSlot(k)) c[id] = (c[id] || 0) + 1;
  return c;
}
// Önceki haftalarda tutulan nöbetler ("Haftayı kaydet" ile eklenir); dağıtımda az nöbet tutan öne alınır
S.gecmis = S.gecmis || {}; S.hafta = S.hafta || 0;
const pastOf = id => S.gecmis[id] || 0;

function renderSide() {
  const c = counts();
  $('#tlist').innerHTML = S.teachers.map(t => {
    var _t$max;

    return `
    <div class="tch" data-id="${t.id}">
      <div><input value="${esc(t.name)}" data-f="name" placeholder="Ad Soyad"><input class="b" value="${esc(t.brans || '')}" data-f="brans" placeholder="Branş"></div>
      <div><div class="cnt" title="${S.hafta ? `Önceki ${S.hafta} haftada ${pastOf(t.id)} nöbet` : ''}">${c[t.id] || 0} nöbet${S.hafta ? ` <small>(önceki: ${pastOf(t.id)})</small>` : ''}</div><button class="x" data-del title="Sil">✕</button></div>
      <div class="offs"><span>Müsait değil:</span>${SHORT.slice(0, S.days).map((d, i) => {
      var _t$off, _t$off2;
      return `<button class="${((_t$off = t.off) != null) && _t$off.includes(i) ? 'off' : ''}" data-off="${i}" aria-pressed="${!!(((_t$off2 = t.off) != null) && _t$off2.includes(i))}">${d}</button>`;
    }).join('')}
        <label class="maxw" title="Yarı zamanlı ya da az nöbet tutması gereken öğretmen için haftalık üst sınır (boş: sınırsız)">en çok <input type="number" min="0" max="6" value="${(_t$max = t.max) != null ? _t$max : ''}" data-f="max" aria-label="Haftada en çok nöbet"></label></div>
    </div>`;
  }).join('') || '<div class="small">Henüz öğretmen eklenmedi.</div>';
  $('#places').innerHTML = S.places.map(p => `
    <div class="row" data-pid="${p.id}"><input class="input" value="${esc(p.name)}" data-pf="name"><input class="input num" type="number" min="1" max="4" value="${p.n}" data-pf="n" title="Bu yerde kaç öğretmen"><button class="x" data-pdel title="Sil">✕</button></div>`).join('');
  document.querySelectorAll('#daysSeg button').forEach(b => b.classList.toggle('on', +b.dataset.v === +S.days));
  $('#yrd').checked = S.yrd;
  document.querySelectorAll('[data-k]').forEach(el => { if (document.activeElement !== el) el.value = S[el.dataset.k] || ''; });
}

function renderPlan() {
  const opts = sel => '<option value="">— boş —</option>' + S.teachers.map(t => `<option value="${t.id}" ${t.id === sel ? 'selected' : ''}>${esc(t.name || '(adsız)')}</option>`).join('');
  let html = `<thead><tr><th></th>${S.places.map(p => `<th colspan="${p.n}">${esc(p.name)}</th>`).join('')}${S.yrd ? '<th>Nöbetçi Müdür Yrd.</th>' : ''}</tr></thead><tbody>`;
  for (let d = 0; d < S.days; d++) {
    const dayIds = S.places.flatMap(p => Array.from({ length: p.n }, (_, i) => S.plan[slotKey(d, p.id, i)])).filter(Boolean);
    html += `<tr><th class="day">${DAYS[d]}</th>`;
    for (const p of S.places) for (let i = 0; i < p.n; i++) {
      var _t$off3;
      const id = S.plan[slotKey(d, p.id, i)], t = tById(id);
      const conf = t && ((((_t$off3 = t.off) == null) ? void 0 : _t$off3.includes(d)) || dayIds.filter(x => x === id).length > 1);
      html += `<td class="${conf ? 'conf' : ''}" title="${conf ? 'Bu öğretmen bu gün müsait değil ya da aynı gün iki yerde' : ''}"><select class="${id ? '' : 'empty'}" data-slot="${slotKey(d, p.id, i)}">${opts(id)}</select></td>`;
    }
    if (S.yrd) html += `<td class="yrd"><input data-yrd="${d}" value="${esc(S.yrdNames[d] || '')}" placeholder="Ad soyad"></td>`;
    html += '</tr>';
  }
  $('#plan').innerHTML = html + '</tbody>';
}
function renderAll() { renderSide(); renderPlan(); }

// Her boş kutuya o gün müsait, o gün henüz nöbeti olmayan ve en az nöbeti olan öğretmen atanır
function distribute() {
  const active = S.teachers.filter(t => t.name.trim());
  if (!active.length) return OA.toast('Önce öğretmen ekleyin');
  if (Object.values(S.plan).some(Boolean) && !confirm('Mevcut çizelge silinip yeniden dağıtılsın mı?')) return;
  const plan = {}, c = {}, placeCount = {};
  const slots = [];
  for (let d = 0; d < S.days; d++) for (const p of S.places) for (let i = 0; i < p.n; i++) slots.push([d, p.id, i]);
  // Günleri karıştırmak aynı öğretmenin hep pazartesiye düşmesini engeller
  const dayOrder = OA.shuffle([...Array(S.days).keys()]);
  slots.sort((a, b) => dayOrder.indexOf(a[0]) - dayOrder.indexOf(b[0]));
  let empty = 0;
  for (const [d, pid, i] of slots) {
    const usedToday = new Set(Object.entries(plan).filter(([k]) => +k.split('|')[0] === d).map(([, v]) => v));
    // Önce karıştırılır, sonra kararlı sıralama: eşitlikte sıra rastgele kalır (karşılaştırmada Math.random tutarsız sonuç verir).
    // Sıra: bu hafta az nöbeti olan → önceki haftalarda az nöbet tutan → bu yerde az bulunan. Haftalık üst sınır aşılmaz.
    const cand = OA.shuffle(active.filter(t => {
      var _t$off4;
      return !(((_t$off4 = t.off) != null) && _t$off4.includes(d)) && !usedToday.has(t.id) && (t.max == null || t.max === '' || (c[t.id] || 0) < +t.max);
    }))
      .sort((a, b) => (c[a.id] || 0) - (c[b.id] || 0) || pastOf(a.id) - pastOf(b.id) || (placeCount[a.id + pid] || 0) - (placeCount[b.id + pid] || 0));
    const t = cand[0];
    if (!t) { empty++; continue; }
    plan[slotKey(d, pid, i)] = t.id;
    c[t.id] = (c[t.id] || 0) + 1; placeCount[t.id + pid] = (placeCount[t.id + pid] || 0) + 1;
  }
  S.plan = plan; save(); renderAll();
  OA.toast(empty ? `${empty} kutu için müsait öğretmen bulunamadı` : 'Nöbetler dağıtıldı ✔');
}

// ---------- Etkileşim ----------
$('#tlist').addEventListener('input', e => {
  const t = tById(e.target.closest('.tch').dataset.id);
  if (e.target.dataset.f === 'max') t.max = e.target.value === '' ? null : Math.max(0, +e.target.value);
  else t[e.target.dataset.f] = e.target.value;
  save(); renderPlan();
});
$('#tlist').addEventListener('click', e => {
  const row = e.target.closest('.tch'); if (!row) return;
  const t = tById(row.dataset.id);
  if (e.target.dataset.off != null) {
    const d = +e.target.dataset.off; t.off = t.off || [];
    t.off = t.off.includes(d) ? t.off.filter(x => x !== d) : [...t.off, d];
  } else if (e.target.dataset.del != null) {
    if (!confirm(`${t.name || 'Bu öğretmen'} silinsin mi?`)) return;
    S.teachers = S.teachers.filter(x => x !== t);
    for (const k in S.plan) if (S.plan[k] === t.id) delete S.plan[k];
  } else return;
  save(); renderAll();
});
$('#btnAddT').onclick = () => {
  S.teachers.push({ id: OA.uid(), name: '', brans: '', off: [] }); save(); renderAll();
  $('#tlist').lastElementChild.querySelector('input').focus();
};
$('#btnPaste').onclick = () => {
  const wrap = document.createElement('div');
  wrap.className = 'modal-back';
  wrap.innerHTML = `
    <div class="modal">
      <div class="modal-hero"><div class="modal-emoji">📋</div><div><div class="eyebrow">Toplu ekle</div><h2>Öğretmen listesini yapıştırın</h2></div></div>
      <p class="modal-intro">Her satıra bir öğretmen. Branşı da eklemek için adın yanına sekme ya da " - " koyun (ör. Ayşe Yılmaz - Matematik).</p>
      <textarea class="input" rows="10"></textarea>
      <div class="modal-foot" style="margin-top:14px"><button class="btn" data-no>Vazgeç</button><button class="btn primary" data-ok>Ekle</button></div>
    </div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('textarea').focus();
  wrap.querySelector('[data-no]').onclick = () => wrap.remove();
  wrap.querySelector('[data-ok]').onclick = () => {
    const lines = wrap.querySelector('textarea').value.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    for (const l of lines) { const [name, brans = ''] = l.split(/\t| - /).map(x => x.trim()); S.teachers.push({ id: OA.uid(), name, brans, off: [] }); }
    wrap.remove(); save(); renderAll(); OA.toast(`${lines.length} öğretmen eklendi`);
  };
};
$('#places').addEventListener('input', e => {
  const p = S.places.find(x => x.id === e.target.closest('[data-pid]').dataset.pid);
  p[e.target.dataset.pf] = e.target.dataset.pf === 'n' ? Math.max(1, Math.min(4, +e.target.value || 1)) : e.target.value;
  // Kişi sayısı azalınca artık görünmeyen kutulardaki atamalar silinir (sayaçlarda hayalet nöbet kalmasın)
  if (e.target.dataset.pf === 'n') for (const k in S.plan) { const [, pid, i] = k.split('|'); if (pid === p.id && +i >= p.n) delete S.plan[k]; }
  save(); renderAll();
});
$('#places').addEventListener('click', e => {
  if (e.target.dataset.pdel == null) return;
  const pid = e.target.closest('[data-pid]').dataset.pid;
  S.places = S.places.filter(p => p.id !== pid);
  for (const k in S.plan) if (k.split('|')[1] === pid) delete S.plan[k];
  save(); renderAll();
});
$('#btnAddP').onclick = () => { S.places.push({ id: OA.uid(), name: 'Yeni yer', n: 1 }); save(); renderAll(); };
$('#daysSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.days = +b.dataset.v; save(); renderAll(); } });
$('#yrd').onchange = e => { S.yrd = e.target.checked; save(); renderPlan(); };
document.querySelectorAll('[data-k]').forEach(el => el.addEventListener('input', () => { S[el.dataset.k] = el.value; save(); }));
$('#plan').addEventListener('change', e => {
  if (e.target.dataset.slot) { S.plan[e.target.dataset.slot] = e.target.value; save(); renderAll(); }
});
$('#plan').addEventListener('input', e => { if (e.target.dataset.yrd != null) { S.yrdNames[e.target.dataset.yrd] = e.target.value; save(); } });
$('#btnDist').onclick = distribute;
$('#btnClear').onclick = () => { if (confirm('Çizelgedeki tüm atamalar silinsin mi?')) { S.plan = {}; save(); renderAll(); } };
// Haftalar arası adalet: bu haftanın nöbetleri geçmişe eklenir; sonraki dağıtımda az nöbet tutanlar öne alınır
$('#btnWeek').onclick = () => {
  const c = counts(), n = Object.values(c).reduce((a, b) => a + b, 0);
  if (!n) return OA.toast('Kaydedilecek nöbet yok; önce çizelgeyi doldurun');
  if (!confirm(`Bu haftanın ${n} nöbeti geçmişe eklensin mi? Sonraki "Otomatik Dağıt"ta bu hafta az nöbet tutan ya da hiç tutmayan öğretmenler öne alınır.`)) return;
  for (const [id, k] of Object.entries(c)) S.gecmis[id] = (S.gecmis[id] || 0) + k;
  S.hafta++; save(); renderAll();
  OA.toast(`${S.hafta}. hafta kaydedildi ✔ Yeni hafta için "Otomatik Dağıt"a basabilirsiniz.`, { ms: 5000 });
};
$('#btnHistReset').onclick = () => {
  if (!S.hafta) return OA.toast('Geçmiş zaten boş');
  if (!confirm(`${S.hafta} haftalık nöbet geçmişi silinsin mi? (Ör. yeni dönem başında)`)) return;
  S.gecmis = {}; S.hafta = 0; save(); renderAll();
};
// Ders Programı'ndaki öğretmenler tek tıkla nöbet listesine alınır
$('#btnFromDP').onclick = () => {
  var _OA$store$get;
  const dp = (((_OA$store$get = OA.store.get('oa.dersDagitim', null)) == null) ? void 0 : _OA$store$get.teachers) || [];
  if (!dp.length) return OA.toast("Ders Programı'nda kayıtlı öğretmen yok");
  const have = new Set(S.teachers.map(t => OA.up(t.name)));
  let n = 0;
  for (const t of dp) { if (!t.name || have.has(OA.up(t.name))) continue; have.add(OA.up(t.name)); S.teachers.push({ id: OA.uid(), name: t.name, brans: t.branch || '', off: [] }); n++; }
  save();renderAll();OA.toast(`${n} öğretmen eklendi (Ders Programı'ndan)`);
};

$('#btnPrint').onclick = () => {
  let rows = '';
  for (let d = 0; d < S.days; d++) {
    rows += `<tr><td class="d">${DAYS[d]}</td>${S.places.map(p => `<td>${Array.from({ length: p.n }, (_, i) => {
      var _tById;
      return esc((((_tById = tById(S.plan[slotKey(d, p.id, i)])) == null) ? void 0 : _tById.name) || '');
    }).filter(Boolean).join('<br>')}</td>`).join('')}${S.yrd ? `<td>${esc(S.yrdNames[d] || '')}</td>` : ''}</tr>`;
  }
  OA.renderPaper(null, `
    <div class="paper ${S.places.length > 4 ? 'land' : ''}">
      <div class="p-head">${S.okul ? `<div class="o">${esc(S.okul)}</div>` : ''}<h1>${esc(S.title)}</h1>${S.donem ? `<div>${esc(S.donem)}</div>` : ''}</div>
      <table class="p-tbl"><thead><tr><th>Gün</th>${S.places.map(p => `<th>${esc(p.name)}</th>`).join('')}${S.yrd ? '<th>Nöbetçi Müdür Yrd.</th>' : ''}</tr></thead><tbody>${rows}</tbody></table>
      ${S.note ? `<div class="p-note">${esc(S.note)}</div>` : ''}
      <div class="p-sign"><div><div>${new Date().toLocaleDateString('tr-TR')}</div><div class="ln"></div>${esc(S.mudur) || '&nbsp;'}<br><small>Okul Müdürü</small></div></div>
    </div>`, { orient: S.places.length > 4 ? 'landscape' : 'portrait', margin: '14mm' });
  window.print();
};

renderAll();
