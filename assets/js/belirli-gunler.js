// belirli-gunler sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '📅', title: 'Belirli Gün ve Haftalar',
  help: {
    key: 'belirli-gunler', emoji: '📅', title: 'Belirli gün ve haftalar takvimi',
    intro: 'Eğitim-öğretim yılı boyunca kutlanacak ve anılacak gün ve haftaları gösterir, görevlendirme çizelgesi hazırlar. Şu şekilde kullanılır:',
    steps: [
      { icon: '📅', title: 'Yılı seçin', text: 'Eğitim-öğretim yılını ve okulların açılış tarihini seçin; tüm tarihler o yıla göre hesaplanır.' },
      { icon: '✅', title: 'Kutlanacakları işaretleyin', text: 'Okulunuzda kutlanacak gün ve haftaların kutusunu işaretleyip sorumlu öğretmen ve not yazın.' },
      { icon: '🖼️', title: 'Tek tıkla afiş', text: '"Afiş" düğmesi Duyuru Afişi aracını o güne uygun başlık, tarih ve simgeyle hazır açar.' },
      { icon: '⭐', title: 'Kendi etkinliğinizi ekleyin', text: 'Okulunuza özel etkinlikleri (kermes, mezuniyet…) "+ Okulumuzun etkinliği" ile ekleyin.' },
      { icon: '🖨️', title: 'Görev çizelgesini yazdırın', text: 'Sorumlu öğretmenlerle birlikte belirli gün ve haftalar görev çizelgesini yazdırın.' }
    ]
  }
});

const KEY = 'oa.belirliGunler';
const $ = s => document.querySelector(s);
const esc = OA.esc, G = OA.ozelGunler;
const TODAY = G.iso(new Date());
const eduY = (() => { const d = new Date(); return d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1; })();
let S = { year: eduY, start: '', cat: '', q: '', onlySel: false, sel: {}, resp: {}, notes: {}, custom: [], edits: {}, okul: '', mudur: '', ...OA.store.get(KEY, {}) };
const save = () => OA.store.set(KEY, S);
const startOf = () => S.start || G.schoolStart(S.year);
const items = () => G.compute(S.year, { start: startOf(), custom: S.custom, edits: S.edits });
const daysLeft = d => Math.round((new Date(d + 'T00:00') - new Date(TODAY + 'T00:00')) / 864e5);
// Ders programındaki öğretmenler sorumlu seçerken öneri olarak gelir
const teacherNames = () => {
  var _OA$store$get;
  return ((((_OA$store$get = OA.store.get('oa.dersDagitim', null)) == null) ? void 0 : _OA$store$get.teachers) || []).map(t => t.name).filter(Boolean);
};

function render() {
  $('#year').innerHTML = [-1, 0, 1].map(k => eduY + k).map(y => `<option value="${y}" ${y === S.year ? 'selected' : ''}>${y}-${y + 1}</option>`).join('');
  $('#start').value = startOf();
  if (document.activeElement !== $('#q')) $('#q').value = S.q;
  $('#onlySel').checked = S.onlySel;
  $('#cats').innerHTML = `<button data-cat="" class="${S.cat ? '' : 'on'}">Tümü</button>` + Object.entries(G.CATS).map(([k, [ic, n]]) => `<button data-cat="${k}" class="${S.cat === k ? 'on' : ''}">${ic} ${n}</button>`).join('');
  const all = items();
  const q = S.q.trim().toLocaleLowerCase('tr');
  const list = all.filter(it => (!S.cat || it.cat === S.cat) && (!S.onlySel || S.sel[it.id]) && (!q || it.ad.toLocaleLowerCase('tr').includes(q)));
  // Yaklaşanlar: bugünden sonraki ilk 4
  const next = all.filter(it => it.end >= TODAY).slice(0, 4);
  $('#upcoming').innerHTML = next.map(it => {
    const n = daysLeft(it.start);
    return `<div class="up" style="--cc:${G.CATS[it.cat][2]}"><span class="e">${it.ic}</span><div><b>${esc(it.ad)}</b><small>${G.dateText(it.start, it.end)}</small></div>
      <div class="left">${n < 0 ? '<span>📣</span>sürüyor' : n === 0 ? '<span>🎉</span>bugün' : `<span>${n}</span>gün kaldı`}</div></div>`;
  }).join('');
  // Eylül–Haziran her zaman; Temmuz / Ağustos yalnızca o aylara düşen bir etkinlik varsa (yoksa yazdırmada var, ekranda yok olurdu)
  const hasIn = (m, y) => list.some(it => { const d = new Date(it.start + 'T00:00'); return d.getMonth() === m && d.getFullYear() === y; });
  const months = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6, 7].map(m => ({ m, y: m >= 8 ? S.year : S.year + 1 })).filter(({ m, y }) => m < 6 || m > 7 || hasIn(m, y));
  const names = teacherNames();
  $('#months').innerHTML = `<datalist id="tlist">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>` + months.map(({ m, y }) => {
    const inMonth = list.filter(it => { const d = new Date(it.start + 'T00:00'); return d.getMonth() === m && d.getFullYear() === y; });
    const isNow = new Date().getMonth() === m && new Date().getFullYear() === y;
    return `<div class="panel month ${isNow ? 'now' : ''}"><h3><span>${G.MONTHS[m]} ${y}</span><span class="chip">${inMonth.length}</span></h3>
      ${inMonth.map(it => `
        <div class="item ${it.end < TODAY ? 'past' : ''} ${S.sel[it.id] ? 'sel' : ''}" style="--cc:${G.CATS[it.cat][2]}" data-id="${it.id}">
          <span class="e">${it.ic}</span>
          <div><b>${esc(it.ad)}</b><small>${G.dateText(it.start, it.end)} · ${G.CATS[it.cat][1].replace(/lar$|ler$/, '')}${S.edits[it.id] ? ' · ✏️ değiştirildi' : ''}</small></div>
          <div class="acts">
            <label class="k" title="Okulumuzda kutlanacak"><input type="checkbox" data-sel ${S.sel[it.id] ? 'checked' : ''}> Kutlanacak</label>
            <button class="btn sm" data-poster title="Bu gün için afiş hazırla">🖼️ Afiş</button>
            <button class="x" data-edit title="Tarihi değiştir">✏️</button>
            ${it.custom ? '<button class="x" data-del title="Sil">✕</button>' : ''}
          </div>
          ${S.sel[it.id] ? `<div class="more"><input class="input" list="tlist" data-resp value="${esc(S.resp[it.id] || '')}" placeholder="Sorumlu öğretmen(ler)"><input class="input" data-note value="${esc(S.notes[it.id] || '')}" placeholder="Not (ör. tören, pano, sunum)"></div>` : ''}
        </div>`).join('') || '<div class="empty">Bu ay için kayıt yok.</div>'}
    </div>`;
  }).join('');
}

function dateDialog(title, it, onSave) {
  var _wrap$querySelector;
  const wrap = document.createElement('div');
  wrap.className = 'modal-back no-print';
  wrap.innerHTML = `<div class="modal"><div class="modal-hero"><div class="modal-emoji">${((it == null) ? void 0 : it.ic) || '⭐'}</div><div><div class="eyebrow">${title}</div><h2>${esc(((it == null) ? void 0 : it.ad) || 'Okulumuzun etkinliği')}</h2></div></div>
    <div class="stack">
      ${it && !it.custom ? '' : `<label class="field">Etkinlik adı<input class="input" id="dAd" value="${esc(((it == null) ? void 0 : it.ad) || '')}" placeholder="ör. Okul Kermesi"></label>
      <label class="field">Simge (emoji)<input class="input" id="dIc" value="${esc(((it == null) ? void 0 : it.ic) || '⭐')}" maxlength="4" style="width:80px;font-size:20px;text-align:center"></label>`}
      <div class="grid2"><label class="field">Başlangıç<input class="input" type="date" id="dS" value="${((it == null) ? void 0 : it.start) || ''}"></label><label class="field">Bitiş (tek günse boş)<input class="input" type="date" id="dE" value="${it && it.end !== it.start ? it.end : ''}"></label></div>
    </div>
    <div class="modal-foot" style="margin-top:14px">${it && !it.custom && S.edits[it.id] ? '<button class="btn" data-reset>↺ Hesaplanan tarihe dön</button>' : '<span></span>'}<span class="row"><button class="btn" data-no>Vazgeç</button><button class="btn primary" data-ok>Kaydet</button></span></div></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('[data-no]').onclick = () => wrap.remove();
  ((_wrap$querySelector = wrap.querySelector('[data-reset]')) == null) || _wrap$querySelector.addEventListener('click', () => { delete S.edits[it.id]; save(); wrap.remove(); render(); });
  wrap.querySelector('[data-ok]').onclick = () => {
    var _wrap$querySelector2, _wrap$querySelector3;
    const s = wrap.querySelector('#dS').value, e = wrap.querySelector('#dE').value;
    if (!s) return OA.toast('Başlangıç tarihi girin');
    onSave({ start: s, end: e && e > s ? e : s, ad: ((_wrap$querySelector2 = wrap.querySelector('#dAd')) == null) ? void 0 : _wrap$querySelector2.value.trim(), ic: ((_wrap$querySelector3 = wrap.querySelector('#dIc')) == null) ? void 0 : _wrap$querySelector3.value.trim() });
    wrap.remove();save();render();
  };
}

// Afiş: Duyuru Afişi aracına hazır içerik bırakıp onu açar
function openPoster(it) {
  const y = new Date(it.start + 'T00:00').getFullYear();
  OA.store.set('oa.duyuru.preset', {
    tpl: it.tpl || (it.cat === 'anma' ? 'anma' : it.cat === 'bayram' ? 'cumhuriyet' : 'genel'),
    kicker: G.dateText(it.start, it.end).toLocaleUpperCase('tr'),
    title: it.id === 'cumhuriyet' ? `Cumhuriyetimizin ${y - 1923}. Yılı Kutlu Olsun!` : it.cat === 'bayram' ? `${it.ad} Kutlu Olsun!` : it.ad,
    sub: it.d || '', text: S.notes[it.id] || '', date: it.start, date2: it.end !== it.start ? it.end : '', emoji: it.ic,
    color: G.CATS[it.cat][2]
  });
  location.href = 'duyuru.html';
}

$('#months').addEventListener('click', e => {
  const row = e.target.closest('.item'); if (!row) return;
  const it = items().find(x => x.id === row.dataset.id), b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.poster != null) return openPoster(it);
  if (b.dataset.edit != null) return dateDialog('Tarihi değiştir', it, v => {
    if (it.custom) Object.assign(S.custom.find(c => c.id === it.id), { start: v.start, end: v.end, ad: v.ad || it.ad, ic: v.ic || it.ic });
    else S.edits[it.id] = { start: v.start, end: v.end };
  });
  if (b.dataset.del != null) { if (!confirm(`"${it.ad}" silinsin mi?`)) return; S.custom = S.custom.filter(c => c.id !== it.id); delete S.sel[it.id]; save(); render(); }
});
$('#months').addEventListener('change', e => {
  const row = e.target.closest('.item'); if (!row || e.target.dataset.sel == null) return;
  e.target.checked ? (S.sel[row.dataset.id] = 1) : delete S.sel[row.dataset.id];
  save(); render();
});
$('#months').addEventListener('input', e => {
  const row = e.target.closest('.item'); if (!row) return;
  if (e.target.dataset.resp != null) S.resp[row.dataset.id] = e.target.value;
  else if (e.target.dataset.note != null) S.notes[row.dataset.id] = e.target.value;
  else return;
  save();
});
$('#cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { S.cat = b.dataset.cat; save(); render(); } });
$('#q').addEventListener('input', e => { S.q = e.target.value; save(); render(); });
$('#onlySel').onchange = e => { S.onlySel = e.target.checked; save(); render(); };
$('#year').onchange = e => { S.year = +e.target.value; S.start = ''; save(); render(); };
$('#start').onchange = e => { S.start = e.target.value; save(); render(); };
$('#btnAdd').onclick = () => dateDialog('Yeni etkinlik', null, v => {
  if (!v.ad) return OA.toast('Etkinlik adı yazın');
  const id = 'c' + OA.uid(); S.custom.push({ id, ad: v.ad, ic: v.ic || '⭐', start: v.start, end: v.end }); S.sel[id] = 1;
});

$('#btnPrint').onclick = () => {
  const wrap = document.createElement('div');
  wrap.className = 'modal-back no-print';
  wrap.innerHTML = `<div class="modal"><div class="modal-hero"><div class="modal-emoji">🖨️</div><div><div class="eyebrow">Yazdır</div><h2>Görev çizelgesi</h2></div></div>
    <div class="stack">
      <div class="checks"><label><input type="radio" name="pw" value="sel" checked> Yalnızca kutlanacaklar</label><label><input type="radio" name="pw" value="all"> Tüm liste</label></div>
      <label class="field">Okul adı<input class="input" id="pOkul" value="${esc(S.okul)}"></label>
      <label class="field">Okul müdürü<input class="input" id="pMudur" value="${esc(S.mudur)}"></label>
    </div>
    <div class="modal-foot" style="margin-top:14px"><button class="btn" data-no>Vazgeç</button><button class="btn primary" data-ok>🖨️ Yazdır</button></div></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('[data-no]').onclick = () => wrap.remove();
  wrap.querySelector('[data-ok]').onclick = () => {
    S.okul = wrap.querySelector('#pOkul').value; S.mudur = wrap.querySelector('#pMudur').value; save();
    const onlySel = wrap.querySelector('input[name=pw]:checked').value === 'sel';
    wrap.remove();
    const list = items().filter(it => !onlySel || S.sel[it.id]);
    if (!list.length) return OA.toast('Kutlanacak olarak işaretli gün yok');
    let lastM = -1, rows = '';
    for (const it of list) {
      const m = new Date(it.start + 'T00:00').getMonth();
      if (m !== lastM) { rows += `<tr class="m"><td colspan="4">${G.MONTHS[m].toLocaleUpperCase('tr')}</td></tr>`; lastM = m; }
      rows += `<tr><td class="c">${G.dateText(it.start, it.end)}</td><td>${esc(it.ad)}</td><td>${esc(S.resp[it.id] || '')}</td><td>${esc(S.notes[it.id] || '')}</td></tr>`;
    }
    OA.renderPaper(null, `<div class="paper">
      <div class="p-head">${S.okul ? `<div class="o">${esc(S.okul)}</div>` : ''}<h1>${S.year}-${S.year + 1} Eğitim-Öğretim Yılı Belirli Gün ve Haftalar Görev Çizelgesi</h1></div>
      <table class="p-tbl"><thead><tr><th style="width:18%">Tarih</th><th style="width:38%">Belirli Gün / Hafta</th><th style="width:24%">Sorumlu Öğretmen(ler)</th><th>Açıklama</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="p-sign"><div>${new Date().toLocaleDateString('tr-TR')}<div class="ln"></div>${esc(S.mudur) || '&nbsp;'}<br><small>Okul Müdürü</small></div></div></div>`, { margin: '12mm' });
    window.print();
  };
};

render();
