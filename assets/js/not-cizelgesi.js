// not-cizelgesi sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '📊', title: 'Sınıf Not Çizelgesi',
  help: {
    key: 'not-cizelgesi', emoji: '📊', title: 'Bu bir sınıf not çizelgesidir',
    intro: 'Sınıfınızın notlarını tek tabloda tutar, ortalamaları hesaplar ve istediğiniz tasarımda yazdırır. Şu şekilde kullanılır:',
    steps: [
      { icon: '👥', title: 'Öğrencileri ekleyin', text: 'Numara ve ismi alt kutuya yazın, "Yapıştır" ile toplu ekleyin, Excel dosyası yükleyin ya da Sınıflarım\'daki bir sınıfı tek tıkla ekleyin.' },
      { icon: '➕', title: 'Sınav ve performans sayısını ayarlayın', text: 'Tablonun üstündeki − / + düğmeleriyle yazılı sınav, performans ve proje sütunlarını ekleyip çıkarın. Sütun adlarına tıklayıp değiştirebilirsiniz.' },
      { icon: '⌨️', title: 'Notları girin', text: 'Kutuya notu yazıp Enter\'a basınca alttaki öğrenciye geçer. Ortalama, puan ve istatistikler kendiliğinden hesaplanır.' },
      { icon: '🎨', title: 'Yazdırma tasarımını seçin', text: '"Yazdırma Tasarımı" sekmesinde hangi sütunların (Durum, Puan, Ortalama…) ve bölümlerin çıkacağını, renkleri, yazı boyutunu ve sayfa yönünü siz belirleyin.' },
      { icon: '🖨️', title: 'Yazdırın ya da Excel\'e aktarın', text: 'Önizlemede gördüğünüz kâğıt aynen yazdırılır. Veriler bu cihazda saklanır.' }
    ]
  }
});

const KEY = 'oa.notCizelgesi';
const $ = s => document.querySelector(s);
const esc = OA.esc, toast = OA.toast;
const uid = OA.uid;
const TYPES = {
  sinav: { label: 'Yazılı Sınav', short: 'Sınav', group: 'Yazılı Sınavlar', max: 6 },
  perf: { label: 'Performans', short: 'Performans', group: 'Performans', max: 6 },
  proje: { label: 'Proje', short: 'Proje', group: 'Proje', max: 3 }
};
const ORDER = Object.keys(TYPES);
const eduYear = () => { const d = new Date(), y = d.getFullYear(); return d.getMonth() >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`; };
const defCols = () => [['sinav', 2], ['perf', 2]].flatMap(([type, c]) => Array.from({ length: c }, () => ({ id: uid(), type, name: '' })));
const DEF_P = {
  okul: '', yil: eduYear(), title: '', mudur: '', note: '',
  showOkul: true, showMeta: true, showTarih: true,
  cols: { ix: true, no: true, sinav: true, perf: true, proje: true, avg: true, puan: true, durum: true },
  groupRow: true, classAvgRow: true, stats: true, dist: false, sign: true,
  color: true, accent: '#ea580c', highlight: true, zebra: true,
  orient: 'portrait', fontSize: 'm', density: 'normal', font: 'modern', decimals: 2, emptyMark: '—'
};

// Birden çok çizelge (sınıf + ders + dönem) tutulur: { active, sheets: [...] }. Eski tek çizelgeli kayıt ilk çizelge olur.
const newSheet = (base = {}) => {
  var _base$P;

  return ({
    id: OA.uid(),
    sinif: '',
    ders: '',
    ogretmen: '',
    donem: '1. Dönem',
    sort: '',
    mode: 'edit',
    classId: '',
    cols: defCols(),
    students: [],
    ...base,
    P: { ...DEF_P, ...base.P, cols: { ...DEF_P.cols, ...(((_base$P = base.P) == null) ? void 0 : _base$P.cols) } }
  });
};
const prep = sh => {
  var _sh$P;
  sh.id = sh.id || OA.uid();
  sh.cols = sh.cols || defCols();sh.students = sh.students || [];
  // Önceki sürümün kayıtlarını yeni biçime çevir
  for (const c of sh.cols) if (!c.type) c.type = /perf/i.test(c.name) ? 'perf' : /proje/i.test(c.name) ? 'proje' : 'sinav';
  for (const s of sh.students) { if (s.no == null) s.no = ''; s.g = s.g || {}; }
  sh.P = { ...DEF_P, ...sh.P, cols: { ...DEF_P.cols, ...(((_sh$P = sh.P) == null) ? void 0 : _sh$P.cols) } };
  sh.mode = sh.mode || 'edit';sh.donem = sh.donem || '1. Dönem';
  return sh;
};
const raw = OA.store.get(KEY, null);
const DB = (raw != null) && raw.sheets ? raw : { active: null, sheets: raw ? [raw] : [] };
if (!DB.sheets.length) DB.sheets.push(newSheet());
DB.sheets.forEach(prep);
let S = DB.sheets.find(s => s.id === DB.active) || DB.sheets[0];
DB.active = S.id;
const save = () => OA.store.set(KEY, DB);

const up = s => String(s != null ? s : '').trim().replace(/\s+/g, ' ').toLocaleUpperCase('tr');
// Not hücresi: 0–100 arası sayı (85,5 de olur), G = sınava girmedi (0 sayılır), R = raporlu / mazeretli (ortalamaya katılmaz)
const parseG = v => {
  const t = String(v != null ? v : '').trim().replace(',', '.').toLocaleUpperCase('tr');
  if (!t) return { k: 'empty' };
  if (t === 'G') return { k: 'G', v: 0 };
  if (t === 'R' || t === 'M') return { k: 'R' };
  const x = +t;
  return isNaN(x) || x < 0 || x > 100 ? { k: 'bad' } : { k: 'num', v: x };
};
const num = v => {
  var _parseG$v;
  return (_parseG$v = parseG(v).v) != null ? _parseG$v : null;
};
const missingOf = st => S.cols.filter(c => parseG(st.g[c.id]).k === 'empty').length;
const avgOf = st => { const v = S.cols.map(c => num(st.g[c.id])).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
const cellCls = v => {
  const p = parseG(v);
  if (p.k === 'bad') return 'bad-in';
  if (p.k === 'G') return 'b1 mark';
  if (p.k === 'R') return 'mark-r';
  return p.k !== 'num' ? '' : p.v < 50 ? 'b1' : p.v < 60 ? 'b2' : p.v >= 85 ? 'b5' : '';
};
// Yazdırma / Excel'de hücre: G ve R harf olarak kalır
const showG = (v, fmt) => { const p = parseG(v); return p.k === 'G' ? 'G' : p.k === 'R' ? 'R' : fmt(p.k === 'num' ? p.v : null); };
const initials = name => {
  var _w$;
  const w = name.split(' ').filter(Boolean);return ((((_w$ = w[0]) == null) ? void 0 : _w$[0]) || '?') + (w.length > 1 ? w[w.length - 1][0] : '');
};
const hue = name => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const colAvg = c => { const v = S.students.map(s => num(s.g[c.id])).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
const bandColor = b => ({ ok: 'var(--ok)', info: 'var(--info)', warn: 'var(--warn)', bad: 'var(--bad)' }[(b == null) ? void 0 : b.cls] || 'var(--line)');

// Sütunlar türe göre gruplu tutulur; varsayılan adlar ("2. Sınav") yeniden numaralanır, elle verilen adlar korunur
function normalizeCols() {
  S.cols.sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
  for (const t of ORDER) {
    const list = S.cols.filter(c => c.type === t);
    list.forEach((c, i) => {
      if (!c.name || /^\d+\. (Sınav|Yazılı|Performans|Proje)$|^Proje$/.test(c.name)) c.name = t === 'proje' && list.length === 1 ? 'Proje' : `${i + 1}. ${TYPES[t].short}`;
    });
  }
}

function ordered() {
  const list = [...S.students];
  if (S.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  if (S.sort === 'no') list.sort((a, b) => (+a.no || 1e9) - (+b.no || 1e9));
  if (S.sort === 'avg') list.sort((a, b) => {
    var _avgOf, _avgOf2;
    return (((_avgOf = avgOf(b)) != null ? _avgOf : -1)) - (((_avgOf2 = avgOf(a)) != null ? _avgOf2 : -1));
  });
  return list;
}

// ---------- Not girişi ----------
function renderCounters() {
  $('#counters').innerHTML = ORDER.map(t => {
    const c = S.cols.filter(x => x.type === t).length;
    return `<div class="counter" style="--tc:var(--t-${t})"><b>${TYPES[t].label}</b>
      <button data-step="${t}" data-d="-1" title="Azalt" ${c ? '' : 'disabled'}>−</button><span class="n">${c}</span>
      <button data-step="${t}" data-d="1" title="Artır" ${c >= TYPES[t].max ? 'disabled' : ''}>+</button></div>`;
  }).join('');
}

function renderGrid() {
  const grid = $('#grid');
  if (!S.students.length) {
    grid.innerHTML = `<tbody><tr><td class="empty-state"><div class="big">👥</div>Henüz öğrenci yok. Aşağıdan numara ve isim ekleyin ya da yukarıdaki düğmelerle liste yükleyin.</td></tr></tbody>`;
    return;
  }
  const groups = ORDER.map(t => [t, S.cols.filter(c => c.type === t).length]).filter(([, k]) => k);
  grid.innerHTML = `
    <thead>
      <tr><th class="stick" colspan="3"></th>
        ${groups.map(([t, k]) => `<th colspan="${k}" class="gband" style="--tc:var(--t-${t})"><span>${TYPES[t].group}</span></th>`).join('')}
        <th colspan="3"></th></tr>
      <tr><th class="ix stick">#</th><th>No</th><th style="text-align:left">Ad Soyad</th>
        ${S.cols.map(c => `<th><div class="colh"><input value="${esc(c.name)}" data-col="${c.id}" aria-label="Sütun adı"></div></th>`).join('')}
        <th>Ortalama</th><th>Puan</th><th></th></tr>
    </thead>
    <tbody>${ordered().map((st, i) => `
      <tr data-id="${st.id}">
        <td class="ix stick">${i + 1}</td>
        <td><input class="noin" value="${esc(st.no)}" data-no="${st.id}" aria-label="Okul numarası"></td>
        <td style="text-align:left"><div class="who"><span class="av" style="--h:${hue(st.name)}">${esc(initials(st.name))}</span>
          <input class="nmin" value="${esc(st.name)}" data-name="${st.id}" aria-label="Öğrenci adı"></div></td>
        ${S.cols.map((c, ci) => {
    var _st$g$c$id;
    return `<td><input class="cell ${cellCls(st.g[c.id])}" type="text" inputmode="decimal" maxlength="5" autocomplete="off" value="${esc((_st$g$c$id = st.g[c.id]) != null ? _st$g$c$id : '')}" data-sid="${esc(st.id)}" data-cid="${esc(c.id)}" data-ci="${ci}" data-ri="${i}" aria-label="${esc(st.name)} – ${esc(c.name)}"></td>`;
  }).join('')}
        <td class="avgc"></td><td class="dur"></td>
        <td><button class="x" data-del="${st.id}" title="Öğrenciyi sil">✕</button></td>
      </tr>`).join('')}
    </tbody>
    <tfoot><tr><td class="stick"></td><td></td><td style="text-align:left">Sınıf ortalaması</td>${S.cols.map(c => `<td data-favg="${c.id}"></td>`).join('')}<td data-favg="all"></td><td></td><td></td></tr></tfoot>`;
  updateDerived();
}

// Odak kaybolmasın diye not girerken tabloyu baştan çizmek yerine sadece hesaplanan alanları günceller
function updateDerived() {
  document.querySelectorAll('#grid tbody tr[data-id]').forEach(tr => {
    const st = S.students.find(s => s.id === tr.dataset.id), a = avgOf(st), b = OA.band(OA.roundScore(a));
    tr.querySelector('.avgc').innerHTML = a == null ? '<span class="muted">—</span>'
      : `<div class="avgbox" title="Dönem puanı (MEB, tam sayıya yuvarlanmış): ${OA.roundScore(a)}">${OA.fmt(a)}<span class="bar"><i style="width:${a}%;background:${bandColor(b)}"></i></span></div>`;
    const miss = missingOf(st);
    tr.querySelector('.dur').innerHTML = b ? `<span class="chip ${miss ? '' : b.cls}" title="${miss ? `${miss} not eksik; puan kesin değil` : ''}">${b.n} · ${b.label}${miss ? ` <small>(${miss} eksik)</small>` : ''}</span>` : '';
  });
  for (const c of S.cols) { const td = document.querySelector(`[data-favg="${c.id}"]`); if (td) td.textContent = OA.fmt(colAvg(c)); }
  const all = S.students.map(avgOf).filter(x => x != null);
  const tdAll = document.querySelector('[data-favg="all"]');
  if (tdAll) tdAll.textContent = all.length ? OA.fmt(all.reduce((a, b) => a + b, 0) / all.length) : '—';
  renderStats();
}

function summary() {
  const avgs = S.students.map(avgOf).filter(x => x != null);
  return {
    avgs, cls: avgs.length ? avgs.reduce((a, b) => a + b, 0) / avgs.length : null,
    max: avgs.length ? Math.max(...avgs) : null, min: avgs.length ? Math.min(...avgs) : null,
    pass: avgs.filter(x => OA.roundScore(x) >= 50).length,
    bands: [1, 2, 3, 4, 5].map(k => avgs.filter(x => OA.band(OA.roundScore(x)).n === k).length)
  };
}
function renderStats() {
  const s = summary(), maxB = Math.max(1, ...s.bands);
  const colors = ['var(--bad)', 'var(--warn)', 'var(--info)', 'var(--ok)', 'var(--ok)'];
  $('#stats').innerHTML = `
    <div class="stat"><span class="si">👥</span><div><b>${S.students.length}</b><span>Öğrenci</span></div></div>
    <div class="stat"><span class="si">📊</span><div><b>${OA.fmt(s.cls)}</b><span>Sınıf ortalaması</span></div></div>
    <div class="stat"><span class="si">🏆</span><div><b>${OA.fmt(s.max)}</b><span>En yüksek</span></div></div>
    <div class="stat"><span class="si">📉</span><div><b>${OA.fmt(s.min)}</b><span>En düşük</span></div></div>
    <div class="stat"><span class="si">✅</span><div><b><span style="color:var(--ok)">${s.pass}</span> / <span style="color:var(--bad)">${s.avgs.length - s.pass}</span></b><span>Geçen / Kalan</span></div></div>
    <div class="stat dist-card"><span>Not dağılımı (5'lik sistem)</span>
      <div class="dist">${s.bands.map((c, i) => `<div style="height:${c / maxB * 100}%;background:${colors[i]}" title="${i + 1}: ${c} öğrenci"><small>${i + 1} · ${c} kişi</small></div>`).join('')}</div></div>`;
}

$('#counters').addEventListener('click', e => {
  const b = e.target.closest('[data-step]'); if (!b) return;
  const t = b.dataset.step;
  if (+b.dataset.d > 0) S.cols.push({ id: uid(), type: t, name: '' });
  else {
    const last = S.cols.filter(c => c.type === t).pop(); if (!last) return;
    if (S.students.some(s => num(s.g[last.id]) != null) && !confirm(`"${last.name}" sütununda girilmiş notlar var. Silinsin mi?`)) return;
    S.cols = S.cols.filter(c => c !== last);
    for (const s of S.students) delete s.g[last.id];
  }
  normalizeCols(); save(); renderEdit();
});

$('#grid').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.cid) {
    S.students.find(s => s.id === t.dataset.sid).g[t.dataset.cid] = t.value.trim();
    t.className = 'cell ' + cellCls(t.value);
    if (parseG(t.value).k === 'bad') toast('Not 0–100 arasında olmalı. Sınava girmedi: G, raporlu / mazeretli: R yazın.', { ms: 4000 });
    save(); updateDerived();
  } else if (t.dataset.col) { S.cols.find(c => c.id === t.dataset.col).name = t.value; save(); }
  else if (t.dataset.name) { S.students.find(s => s.id === t.dataset.name).name = t.value; save(); }
  else if (t.dataset.no) { S.students.find(s => s.id === t.dataset.no).no = t.value.trim(); save(); }
});
$('#grid').addEventListener('change', e => {
  if (!e.target.dataset.name) return;
  const st = S.students.find(s => s.id === e.target.dataset.name);
  st.name = e.target.value = up(e.target.value); save();
  e.target.previousElementSibling.textContent = initials(st.name);
});
// Enter / oklar ile hücreler arasında gezinme
$('#grid').addEventListener('keydown', e => {
  const t = e.target; if (!t.dataset.cid) return;
  const ri = +t.dataset.ri, ci = +t.dataset.ci;
  const go = (r, c) => { const el = document.querySelector(`.cell[data-ri="${r}"][data-ci="${c}"]`); if (el) { el.focus(); el.select(); } };
  // Tablonun kenarında da varsayılan davranış engellenir (aksi hâlde ok tuşu notu değiştirebilir)
  if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); go(ri + 1, ci); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); go(ri - 1, ci); }
});
$('#grid').addEventListener('click', e => {
  const b = e.target.closest('[data-del]'); if (!b) return;
  const st = S.students.find(s => s.id === b.dataset.del);
  if (!confirm(`${st.name} silinsin mi?`)) return;
  S.students = S.students.filter(s => s !== st); save(); renderEdit();
});

$('#sort').onchange = e => { S.sort = e.target.value; save(); renderEdit(); };
document.querySelectorAll('[data-s]').forEach(el => el.addEventListener('input', () => { S[el.dataset.s] = el.value; save(); renderSheet(); renderSheetBar(); }));

// Aynı ad + aynı numara atlanır; aynı adlı farklı numaralı öğrenciler eklenir (bkz. OA.mergeStudents)
function addStudents(list) {
  const res = OA.mergeStudents(S.students, list, (no, name) => ({ id: uid(), no, name, g: {} }));
  save(); renderEdit();
  return res;
}
function addOne() {
  const v = $('#newName').value; if (!v.trim()) return;
  const res = addStudents([{ no: $('#newNo').value, name: v }]);
  if (res.dup) return toast('Bu ad ve numarayla kayıtlı bir öğrenci zaten var. Aynı adlı başka bir öğrenciyse numarasını yazın.', { ms: 5000 });
  $('#newName').value = ''; $('#newNo').value = '';
  $('#newNo').focus();
}
$('#btnAdd').onclick = addOne;
$('#newName').addEventListener('keydown', e => { if (e.key === 'Enter') addOne(); });
$('#newNo').addEventListener('keydown', e => { if (e.key === 'Enter') $('#newName').focus(); });

$('#btnCls').onclick = async () => {
  const c = await OA.pickClass({ title: 'Hangi sınıfın öğrencileri eklensin?' });
  if (!c) return;
  if (!S.sinif) { S.sinif = c.name; document.querySelector('[data-s="sinif"]').value = c.name; }
  // Çizelge sınıfa bağlanır: Sınıflarım'da yapılan ad / numara değişiklikleri "Güncelle" ile buraya alınabilir
  if (!S.classId || !S.students.length) S.classId = c.id;
  toast(addStudents(c.students.map(s => ({ no: s.no, name: s.name, sid: s.id }))).msg, { ms: 5000 });
  renderSheetBar();
};

// ---------- Sınıflarım ile eşitleme ----------
function classDiff() {
  const c = S.classId && OA.classes.get(S.classId);
  if (!c) return null;
  const bySid = new Map(S.students.filter(s => s.sid).map(s => [s.sid, s]));
  const changed = c.students.filter(cs => { const s = bySid.get(cs.id); return s && (s.name !== cs.name || s.no !== cs.no); });
  const added = c.students.filter(cs => !bySid.has(cs.id));
  const ids = new Set(c.students.map(cs => cs.id));
  const gone = S.students.filter(s => s.sid && !ids.has(s.sid));
  return { c, changed, added, gone, n: changed.length + added.length + gone.length };
}
function syncClass() {
  const d = classDiff(); if (!d) return;
  if (!d.n) return toast('Çizelge Sınıflarım ile aynı ✔');
  for (const cs of d.changed) Object.assign(S.students.find(s => s.sid === cs.id), { name: cs.name, no: cs.no });
  const res = OA.mergeStudents(S.students, d.added.map(cs => ({ no: cs.no, name: cs.name, sid: cs.id })), (no, name) => ({ id: uid(), no, name, g: {} }));
  let removed = 0;
  if (d.gone.length && confirm(`${d.gone.map(s => s.name).join(', ')}\n\nBu öğrenciler artık "${d.c.name}" sınıfında yok. Çizelgeden (notlarıyla birlikte) silinsinler mi?`)) {
    S.students = S.students.filter(s => !d.gone.includes(s)); removed = d.gone.length;
  }
  save(); renderEdit(); renderSheetBar();
  toast(`${d.changed.length} öğrenci güncellendi, ${res.msg}${removed ? `, ${removed} silindi` : ''}`, { ms: 5000 });
}

// ---------- Çizelgeler (sınıf / ders / dönem) ----------
const sheetLabel = sh => [sh.sinif || 'Sınıf yok', sh.ders || 'Ders yok', sh.donem].join(' · ') + ` (${sh.students.length})`;
function renderSheetBar() {
  $('#sheetSel').innerHTML = DB.sheets.map(sh => `<option value="${esc(sh.id)}" ${sh === S ? 'selected' : ''}>${esc(sheetLabel(sh))}</option>`).join('');
  $('#btnSheetDel').disabled = DB.sheets.length < 2;
  const d = classDiff();
  $('#btnSync').hidden = !d;
  if (d) {
    $('#btnSync').textContent = d.n ? `🔄 Sınıflarım'da ${d.n} değişiklik: güncelle` : '🔄 Sınıflarım ile eşit';
    $('#btnSync').classList.toggle('primary', !!d.n);
  }
}
function openSheet(sh) {
  S = sh; DB.active = sh.id; save();
  document.querySelectorAll('[data-s]').forEach(el => {
    var _S$el$dataset$s;
    el.value = (_S$el$dataset$s = S[el.dataset.s]) != null ? _S$el$dataset$s : '';
  });
  renderSheetBar(); renderEdit(); renderMode();
}
$('#sheetSel').onchange = e => openSheet(DB.sheets.find(s => s.id === e.target.value));
$('#btnSheetNew').onclick = () => {
  const sh = prep(newSheet({ ogretmen: S.ogretmen, P: { ...S.P, title: '', note: '' } }));
  DB.sheets.push(sh); openSheet(sh);
  toast('Yeni çizelge açıldı. Sınıf, ders ve dönemi yazıp öğrencileri ekleyin.', { ms: 4000 });
};
$('#btnSheetCopy').onclick = () => {
  if (!S.students.length) return toast('Bu çizelgede öğrenci yok');
  const next = { '1. Dönem': '2. Dönem', '2. Dönem': 'Yıl Sonu' }[S.donem] || S.donem;
  const cols = S.cols.map(c => ({ ...c, id: uid() }));
  const sh = prep(newSheet({ sinif: S.sinif, ders: S.ders, ogretmen: S.ogretmen, donem: next, classId: S.classId, sort: S.sort, cols,
    students: S.students.map(s => ({ id: uid(), no: s.no, name: s.name, sid: s.sid, g: {} })), P: { ...S.P } }));
  DB.sheets.push(sh); openSheet(sh);
  toast(`Öğrenciler ve sütunlar yeni çizelgeye (${next}) taşındı; notlar boş. Önceki çizelge yerinde duruyor.`, { ms: 5000 });
};
$('#btnSheetDel').onclick = () => {
  if (DB.sheets.length < 2) return;
  if (!confirm(`"${sheetLabel(S)}" çizelgesi tüm notlarıyla silinsin mi? Bu işlem geri alınamaz.`)) return;
  DB.sheets = DB.sheets.filter(s => s !== S); openSheet(DB.sheets[0]);
};
$('#btnSync').onclick = syncClass;

$('#btnPaste').onclick = () => {
  const wrap = document.createElement('div');
  wrap.className = 'modal-back no-print';
  wrap.innerHTML = `
    <div class="modal">
      <div class="modal-hero"><div class="modal-emoji">📋</div><div><div class="eyebrow">Toplu ekle</div><h2>Öğrenci listesini yapıştırın</h2></div></div>
      <p class="modal-intro">Her satıra bir öğrenci gelecek şekilde yapıştırın. Excel'den "No" ve "Ad Soyad" sütunlarını birlikte kopyalarsanız numaralar da alınır.</p>
      <textarea class="input" rows="10" placeholder="123	AHMET YILMAZ&#10;124	AYŞE KAYA&#10;…"></textarea>
      <div class="modal-foot" style="margin-top:14px"><button class="btn" data-no>Vazgeç</button><button class="btn primary" data-ok>Ekle</button></div>
    </div>`;
  document.body.appendChild(wrap);
  const ta = wrap.querySelector('textarea'); ta.focus();
  wrap.querySelector('[data-no]').onclick = () => wrap.remove();
  wrap.querySelector('[data-ok]').onclick = () => {
    const res = addStudents(OA.parseStudentLines(ta.value));
    wrap.remove(); toast(res.msg, { ms: 5000 });
  };
};

// Excel: ad sütunu, "No" sütunu ve sayısal not sütunları otomatik bulunur
$('#btnXls').onclick = () => $('#file').click();
$('#file').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  if (typeof XLSX === 'undefined') return toast('Excel okuyucu yüklenemedi; sayfayı yenileyip tekrar deneyin');
  const rd = new FileReader();
  rd.onload = ev => {
    try {
      var _rows$col$hi;
      const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }).filter(r => r.some(c => String(c).trim()));
      if (!rows.length) return toast('Dosyada veri yok');
      const col = OA.findStudentColumns(rows);
      if (col.nameCol < 0) return toast('Ad sütunu bulunamadı. İlk satırda "Adı Soyadı" ya da "Adı" ve "Soyadı" başlıkları olmalı.', { ms: 6000 });
      const head = (((_rows$col$hi = rows[col.hi]) == null) ? void 0 : _rows$col$hi.map(h => String(h != null ? h : '').trim())) || [];
      // Not olmayan hesaplanmış sütunlar (kendi Excel çıktımızdaki "Ortalama", "Puan" gibi) ve sıra / numara sütunları atlanır
      const SKIP = /^(sıra|sira|#|s\.?\s?no|no|numara|okul no|öğrenci no|ortalama|ort\.?|puan|sonuç|sonuc|durum|toplam|ağırlıklı.*|karne.*)$/i;
      const gradeOk = v => { const p = parseG(v); return p.k === 'num' || p.k === 'G' || p.k === 'R'; };
      // Öğrenci olmayan satırlar ("Sınıf ortalaması" gibi) atlanır
      const data = col.data.filter(r => { const nm = col.student(r).name; return nm && !/ortalama|toplam|^genel$/i.test(nm); });
      const width = Math.max(...rows.map(r => r.length));
      const gradeCols = [];
      for (let c = 0; c < width; c++) {
        if (c === col.nameCol || c === col.surCol || c === col.noCol || SKIP.test(head[c] || '')) continue;
        const vals = data.map(r => r[c]).filter(v => String(v != null ? v : '').trim());
        if (vals.length && vals.every(gradeOk)) gradeCols.push(c);
      }
      if (S.students.length && !confirm('Bu çizelgedeki öğrenciler ve notlar dosyadakilerle değiştirilsin mi?\n\nDeğiştirmek istemiyorsanız Vazgeç deyip "+ Yeni çizelge" açın, sonra yükleyin.')) return;
      S.cols = gradeCols.length
        ? gradeCols.map(c => ({ id: uid(), type: /perf/i.test(head[c] || '') ? 'perf' : /proje/i.test(head[c] || '') ? 'proje' : 'sinav', name: head[c] || '' }))
        : defCols();
      S.students = [];
      const res = OA.mergeStudents(S.students, data.map(r => ({ ...col.student(r), r })), (no, name) => ({ id: uid(), no, name, g: {} }));
      // Notları satırla eşle (mergeStudents sırayı korur; atlanan tekrar satırlarının notu alınmaz)
      let k = 0;
      for (const r of data) {
        const st = S.students[k]; if (!st || st.name !== up(col.student(r).name)) continue;
        st.g = Object.fromEntries(gradeCols.map((c, i) => {
          var _r$c;
          return [S.cols[i].id, String((_r$c = r[c]) != null ? _r$c : '').trim()];
        })); k++;
      }
      S.classId = '';
      normalizeCols();save();renderEdit();renderSheetBar();
      toast(`${res.msg}; ${gradeCols.length} not sütunu yüklendi`, { ms: 5000 });
    } catch (err) { console.error(err); toast('Dosya okunamadı: ' + err.message); }
  };
  rd.readAsArrayBuffer(f);
};

$('#btnExport').onclick = () => {
  if (typeof XLSX === 'undefined') return toast('Excel aracı yüklenemedi; sayfayı yenileyip tekrar deneyin');
  if (!S.students.length) return toast('Önce öğrenci ekleyin');
  const aoa = [['Sıra', 'No', 'Ad Soyad', ...S.cols.map(c => c.name), 'Ortalama', 'Puan']];
  ordered().forEach((st, i) => {
    const a = avgOf(st), b = OA.band(OA.roundScore(a));
    aoa.push([i + 1, st.no, st.name, ...S.cols.map(c => { const p = parseG(st.g[c.id]); return p.k === 'num' ? p.v : p.k === 'G' || p.k === 'R' ? p.k : ''; }),
      a == null ? '' : +a.toFixed(2), b ? `${b.n} - ${b.label}${missingOf(st) ? ' (eksik not)' : ''}` : '']);
  });
  aoa.push([], ['', '', 'Sınıf ortalaması', ...S.cols.map(c => { const v = colAvg(c); return v == null ? '' : +v.toFixed(2); })]);
  aoa.push(['', '', 'G: sınava girmedi (0 sayılır) · R: raporlu / mazeretli (ortalamaya katılmaz)']);
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [{ wch: 5 }, { wch: 8 }, { wch: 26 }, ...S.cols.map(() => ({ wch: 13 })), { wch: 10 }, { wch: 12 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Notlar');
  const name = [S.sinif, S.ders, S.donem].filter(Boolean).join('-').replace(/[\\/:*?"<>|\s.]+/g, '-') || 'not-cizelgesi';
  XLSX.writeFile(wb, `${name}.xlsx`);
};
$('#btnReset').onclick = () => {
  if (!confirm('Bu çizelgedeki tüm öğrenciler ve notlar silinsin mi? Bu işlem geri alınamaz.')) return;
  S.students = []; S.cols = defCols(); S.classId = ''; normalizeCols(); save(); renderEdit(); renderSheetBar();
};

// ---------- Yazdırma tasarımı ----------
const ACCENTS = ['#ea580c', '#e11d48', '#4f46e5', '#2563eb', '#0d9488', '#16a34a', '#7c3aed', '#334155'];
const chk = (key, label, src = 'p') => `<label><input type="checkbox" data-${src}="${key}" ${(src === 'pc' ? S.P.cols[key] : S.P[key]) ? 'checked' : ''}> ${label}</label>`;
const seg = (key, opts) => `<div class="seg" data-pseg="${key}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(S.P[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;

function renderPrintSettings() {
  const P = S.P;
  $('#pset').innerHTML = `
    <div class="psec"><h3>📄 Başlık</h3><div class="stack">
      <label class="field">Okul adı<input class="input" data-p="okul" value="${esc(P.okul)}" placeholder="ör. Atatürk Anadolu Lisesi"></label>
      <label class="field">Başlık<input class="input" data-p="title" value="${esc(P.title)}" placeholder="${esc(autoTitle())}"></label>
      <label class="field">Eğitim-öğretim yılı<input class="input" data-p="yil" value="${esc(P.yil)}"></label>
      <div class="checks">${chk('showOkul', 'Okul adı')}${chk('showMeta', 'Sınıf / ders / öğretmen')}${chk('showTarih', 'Tarih')}</div>
    </div></div>
    <div class="psec"><h3>🧾 Tabloda görünecek sütunlar</h3>
      <div class="checks">${chk('ix', 'Sıra', 'pc')}${chk('no', 'Okul no', 'pc')}${chk('sinav', 'Yazılılar', 'pc')}${chk('perf', 'Performanslar', 'pc')}${chk('proje', 'Proje', 'pc')}${chk('avg', 'Ortalama', 'pc')}${chk('puan', 'Puan (1–5)', 'pc')}${chk('durum', 'Geçti / Kaldı', 'pc')}</div>
      <div class="checks" style="margin-top:8px">${chk('groupRow', 'Grup başlıkları')}${chk('classAvgRow', 'Sınıf ortalaması satırı')}</div>
    </div>
    <div class="psec"><h3>➕ Ek bölümler</h3><div class="stack">
      <div class="checks">${chk('stats', 'İstatistik özeti')}${chk('dist', 'Not dağılımı grafiği')}${chk('sign', 'İmza alanı')}</div>
      <label class="field">Okul müdürü (imza için)<input class="input" data-p="mudur" value="${esc(P.mudur)}" placeholder="ör. Mehmet Demir"></label>
      <label class="field">Açıklama / not<textarea class="input" data-p="note" rows="2" placeholder="Kâğıdın altına eklenecek not (isteğe bağlı)">${esc(P.note)}</textarea></label>
    </div></div>
    <div class="psec"><h3>🎨 Görünüm</h3><div class="stack">
      <div class="field">Renk<div class="accents">${ACCENTS.map(a => `<button data-acc="${a}" class="${P.accent === a ? 'on' : ''}" style="background:${a}" aria-label="Renk"></button>`).join('')}<input type="color" data-p="accent" value="${P.accent}" title="Kendi rengini seç"></div></div>
      <div class="checks">${chk('color', 'Renkli baskı')}${chk('highlight', '50 altını vurgula')}${chk('zebra', 'Satırları renklendir')}</div>
      <div class="field">Yazı tipi${seg('font', [['modern', 'Modern'], ['resmi', 'Resmî (Times)']])}</div>
      <div class="field">Yazı boyutu${seg('fontSize', [['s', 'Küçük'], ['m', 'Orta'], ['l', 'Büyük']])}</div>
      <div class="field">Satır aralığı${seg('density', [['tight', 'Sıkı'], ['normal', 'Normal'], ['wide', 'Geniş']])}</div>
      <div class="field">Ondalık basamak${seg('decimals', [[0, '0'], [1, '1'], [2, '2']])}</div>
      <div class="field">Boş notlar${seg('emptyMark', [['—', '— çizgi'], ['', 'Boş bırak']])}</div>
    </div></div>
    <div class="psec"><h3>📐 Sayfa</h3>
      <div class="field">Yön${seg('orient', [['portrait', '▯ Dikey'], ['landscape', '▭ Yatay']])}</div>
      <button class="btn sm" style="margin-top:12px" id="btnPDefault">↺ Varsayılan tasarıma dön</button>
    </div>`;
}

const autoTitle = () => [S.ders, 'Not Çizelgesi'].filter(Boolean).join(' ');
const pfmt = v => v == null ? S.P.emptyMark : (+v.toFixed(+S.P.decimals)).toLocaleString('tr-TR');

function sheetHTML() {
  const P = S.P, C = P.cols;
  const cls = ['sheet', P.orient === 'landscape' && 'land', P.font === 'resmi' && 'font-resmi', 'fs-' + P.fontSize, 'dn-' + P.density,
    !P.color && 'bw', P.zebra && 'zebra', P.highlight && 'hl'].filter(Boolean).join(' ');
  const meta = [S.sinif && ['Sınıf', S.sinif], S.ders && ['Ders', S.ders], S.ogretmen && ['Öğretmen', S.ogretmen], ['Dönem', `${P.yil} ${S.donem}`]].filter(Boolean);
  const head = `
    <div class="sh-head">
      ${P.showOkul && P.okul ? `<div class="sh-okul">${esc(P.okul)}</div>` : ''}
      <h1>${esc(P.title || autoTitle())}</h1>
      ${P.showMeta || P.showTarih ? `<div class="sh-meta">${P.showMeta ? meta.map(([k, v]) => `<span>${k}: <b>${esc(v)}</b></span>`).join('') : ''}
        ${P.showTarih ? `<span>Tarih: <b>${new Date().toLocaleDateString('tr-TR')}</b></span>` : ''}</div>` : ''}
    </div>`;
  if (!S.students.length) return `<div class="${cls}" style="--acc:${P.accent}">${head}<div class="sh-empty">Henüz öğrenci eklenmedi.</div></div>`;

  const cols = S.cols.filter(c => C[c.type]);
  const groups = ORDER.filter(t => C[t]).map(t => [t, cols.filter(c => c.type === t).length]).filter(([, k]) => k);
  const lead = [C.ix && 'Sıra', C.no && 'No', 'Ad Soyad'].filter(Boolean);
  const tail = [C.avg && 'Ortalama', C.puan && 'Puan', C.durum && 'Durum'].filter(Boolean);
  const failCls = v => num(v) != null && num(v) < 50 ? 'fail' : '';
  const rows = ordered().map((st, i) => {
    const a = avgOf(st), b = OA.band(OA.roundScore(a));
    return `<tr>
      ${C.ix ? `<td>${i + 1}</td>` : ''}${C.no ? `<td>${esc(st.no)}</td>` : ''}<td class="name">${esc(st.name)}</td>
      ${cols.map(c => `<td class="${failCls(st.g[c.id])}">${showG(st.g[c.id], pfmt)}</td>`).join('')}
      ${C.avg ? `<td class="avg ${a != null && OA.roundScore(a) < 50 ? 'fail' : ''}">${pfmt(a)}</td>` : ''}
      ${C.puan ? `<td>${b ? `${b.n} (${b.label})` : P.emptyMark}</td>` : ''}
      ${C.durum ? `<td>${a == null ? P.emptyMark : missingOf(st) ? 'Eksik not' : OA.roundScore(a) >= 50 ? 'Geçti' : 'Kaldı'}</td>` : ''}
    </tr>`;
  }).join('');
  const allAvg = summary().cls;
  const s = summary();
  return `
  <div class="${cls}" style="--acc:${P.accent}">
    ${head}
    <table class="sh-tbl">
      <thead>
        ${P.groupRow && groups.length ? `<tr class="grp"><th colspan="${lead.length}"></th>${groups.map(([t, k]) => `<th colspan="${k}">${TYPES[t].group}</th>`).join('')}${tail.length ? `<th colspan="${tail.length}"></th>` : ''}</tr>` : ''}
        <tr>${lead.map(h => `<th>${h}</th>`).join('')}${cols.map(c => `<th>${esc(c.name)}</th>`).join('')}${tail.map(h => `<th>${h}</th>`).join('')}</tr>
      </thead>
      <tbody>${rows}</tbody>
      ${P.classAvgRow ? `<tfoot><tr><td colspan="${lead.length}" style="text-align:right">Sınıf ortalaması</td>${cols.map(c => `<td>${pfmt(colAvg(c))}</td>`).join('')}
        ${C.avg ? `<td>${pfmt(allAvg)}</td>` : ''}${C.puan ? '<td></td>' : ''}${C.durum ? '<td></td>' : ''}</tr></tfoot>` : ''}
    </table>
    ${P.stats ? `<div class="sh-stats">
      <div><small>Öğrenci sayısı</small><b>${S.students.length}</b></div>
      <div><small>Sınıf ortalaması</small><b>${pfmt(s.cls)}</b></div>
      <div><small>En yüksek</small><b>${pfmt(s.max)}</b></div>
      <div><small>En düşük</small><b>${pfmt(s.min)}</b></div>
      <div><small>Geçen / Kalan</small><b>${s.pass} / ${s.avgs.length - s.pass}</b></div>
    </div>` : ''}
    ${P.dist ? `<div class="sh-dist"><h4>Not dağılımı</h4>${s.bands.map((c, i) => `
      <div class="row2"><span>${i + 1} · ${['Geçmez', 'Geçer', 'Orta', 'İyi', 'Pekiyi'][i]}</span><span class="track"><i style="width:${s.avgs.length ? c / s.avgs.length * 100 : 0}%"></i></span><span>${c} kişi</span></div>`).join('')}</div>` : ''}
    ${P.note ? `<div class="sh-note"><h4>Açıklama</h4>${esc(P.note)}</div>` : ''}
    ${P.sign ? `<div class="sh-signs">
      <div><div class="line"></div>${esc(S.ogretmen) || '&nbsp;'}<small>${esc(S.ders) ? esc(S.ders) + ' ' : ''}Öğretmeni</small></div>
      <div><div class="line"></div>${esc(P.mudur) || '&nbsp;'}<small>Okul Müdürü</small></div>
    </div>` : ''}
  </div>`;
}

function renderSheet() {
  const html = sheetHTML();
  $('#printHolder').innerHTML = html;
  $('#pageSize').textContent = `@page{size:A4 ${S.P.orient};margin:12mm}`;
  if (S.mode === 'print') { $('#scaler').innerHTML = html; fit(); }
}
// Önizlemeyi panele sığacak şekilde küçültür
function fit() {
  const stage = $('#stage'), sc = $('#scaler'), sh = sc.firstElementChild; if (!sh) return;
  sc.style.transform = 'none'; sc.style.width = sc.style.height = '';
  const k = Math.min(1, (stage.clientWidth - 36) / sh.offsetWidth);
  sc.style.transform = `scale(${k})`;
  sc.style.width = sh.offsetWidth * k + 'px'; sc.style.height = sh.offsetHeight * k + 'px';
}
new ResizeObserver(() => S.mode === 'print' && fit()).observe($('#stage'));

$('#pset').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.p) S.P[t.dataset.p] = t.type === 'checkbox' ? t.checked : t.value;
  else if (t.dataset.pc) S.P.cols[t.dataset.pc] = t.checked;
  else return;
  save(); renderSheet();
  if (t.dataset.p === 'accent') document.querySelectorAll('[data-acc]').forEach(b => b.classList.toggle('on', b.dataset.acc === S.P.accent));
});
$('#pset').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.acc) S.P.accent = b.dataset.acc;
  else if (b.dataset.v != null && b.parentElement.dataset.pseg) S.P[b.parentElement.dataset.pseg] = b.dataset.v;
  else if (b.id === 'btnPDefault') { if (!confirm('Yazdırma ayarları varsayılana dönsün mü?')) return; S.P = { ...DEF_P, okul: S.P.okul, mudur: S.P.mudur, cols: { ...DEF_P.cols } }; }
  else return;
  save(); renderPrintSettings(); renderSheet();
});

// ---------- Mod ----------
function renderEdit() {
  $('#sort').value = S.sort;
  normalizeCols(); renderCounters(); renderGrid(); renderStats(); renderSheet();
}
function renderMode() {
  document.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  $('#editView').style.display = S.mode === 'edit' ? '' : 'none';
  $('#printView').style.display = S.mode === 'print' ? '' : 'none';
  if (S.mode === 'print') renderPrintSettings();
  renderSheet();
}
$('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.mode = b.dataset.mode; save(); renderMode(); } });
$('#btnPrint').onclick = () => { renderSheet(); window.print(); };

document.querySelectorAll('[data-s]').forEach(el => {
  var _S$el$dataset$s2;
  el.value = (_S$el$dataset$s2 = S[el.dataset.s]) != null ? _S$el$dataset$s2 : '';
});
renderSheetBar(); renderEdit(); renderMode();
