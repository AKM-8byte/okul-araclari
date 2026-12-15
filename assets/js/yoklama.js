var _OA$classes$active;
// yoklama sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '📋', title: 'Yoklama Çizelgesi',
  help: {
    key: 'yoklama', emoji: '📋', title: 'Bu bir yoklama çizelgesidir',
    intro: 'Sınıfınızın günlük yoklamasını tutar, devamsızlıkları sayar ve aylık çizelge yazdırır. Şu şekilde kullanılır:',
    steps: [
      { icon: '🏫', title: 'Sınıfı ve ayı seçin', text: 'Sınıflarım\'daki bir sınıfı seçin; ok düğmeleriyle aylar arasında gezin.' },
      { icon: '✅', title: 'Yoklamayı alın', text: '"Bugün işaretlenmeyenler var" ile herkesi geldi sayın, sonra gelmeyenlerin kutusuna tıklayın. Kutuya her tıklama Var → Yok → İzinli → Geç sırasıyla değişir.' },
      { icon: '🖌️', title: 'Hızlı işaretleme', text: 'Üstten "Yok" gibi bir işaret seçerseniz tıkladığınız her kutuya doğrudan o işaret konur.' },
      { icon: '🏖️', title: 'Tatilleri işaretleyin', text: 'Gün başlığına tıklayınca o gün tatil olur ve sayılmaz.' },
      { icon: '⚠️', title: 'Sınırı takip edin', text: 'Devamsızlığı sınıra yaklaşan öğrenci sarı, aşan kırmızı görünür. Aylık çizelgeyi yazdırabilir ya da Excel\'e aktarabilirsiniz.' }
    ]
  }
});

const KEY = 'oa.yoklama';
const $ = s => document.querySelector(s);
const esc = OA.esc;
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const TODAY = iso(new Date());
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const WD = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const SYM = { v: '✓', y: '✗', i: 'İ', g: 'G' };
const CYCLE = ['', 'v', 'y', 'i', 'g'];
let S = {
  classId: (((_OA$classes$active = OA.classes.active()) == null) ? void 0 : _OA$classes$active.id) || '', ym: TODAY.slice(0, 7), sat: false, brush: 'cycle', limitY: 10, limitT: 30, okul: '', ogretmen: '',
  holidays: {}, rec: {}, printBlank: false,
  ...OA.store.get(KEY, {})
};
const save = () => OA.store.set(KEY, S);
const cls = () => OA.classes.get(S.classId);
const rec = () => (S.rec[S.classId] = S.rec[S.classId] || {});

function days() {
  const [y, m] = S.ym.split('-').map(Number), out = [];
  for (let d = new Date(y, m - 1, 1); d.getMonth() === m - 1; d.setDate(d.getDate() + 1)) {
    const wd = d.getDay();
    if (wd >= 1 && wd <= (S.sat ? 6 : 5)) out.push({ iso: iso(d), day: d.getDate(), wd });
  }
  return out;
}
// Görüntülenen ayın eğitim-öğretim yılı (1 Eylül – 31 Ağustos); yıllık toplamlar bu aralıkla sınırlıdır,
// böylece geçen yılın devamsızlıkları yeni yıla taşınmaz
function eduRange() {
  const [y, m] = S.ym.split('-').map(Number), s = m >= 9 ? y : y - 1;
  return { from: `${s}-09-01`, to: `${s + 1}-08-31`, label: `${s}-${s + 1}` };
}
// Bir öğrencinin verilen günlerdeki (verilmezse bu eğitim yılındaki) sayıları
function tally(sid, onlyDays) {
  const r = rec(), t = { y: 0, i: 0, g: 0 }, E = eduRange();
  const dates = onlyDays ? onlyDays.map(d => d.iso) : Object.keys(r).filter(d => d >= E.from && d <= E.to);
  for (const dt of dates) {
    var _r$dt;
    if (S.holidays[dt]) continue;const m = ((_r$dt = r[dt]) == null) ? void 0 : _r$dt[sid];if (t[m] != null) t[m]++;
  }
  return t;
}
// MEB: sınırı "aşan" öğrenci devamsızlıktan kalır; sınıra eşit olan henüz aşmamıştır (uyarı rengiyle gösterilir)
const level = (n, lim) => n > lim ? 'bad' : n >= lim - 2 ? 'warn' : '';

function render() {
  var _OA$classes$active2;
  if (!OA.classes.list().length) S.classId = '';
  else if (!cls()) S.classId = ((_OA$classes$active2 = OA.classes.active()) == null) ? void 0 : _OA$classes$active2.id;
  OA.fillClassSelect($('#cls'), S.classId);
  const [y, m] = S.ym.split('-').map(Number);
  $('#mlabel').textContent = `${MONTHS[m - 1]} ${y}`;
  $('#sat').checked = S.sat;
  document.querySelectorAll('#brush button').forEach(b => b.classList.toggle('on', b.dataset.b === S.brush));
  document.querySelectorAll('[data-k]').forEach(el => { if (document.activeElement !== el) el.value = S[el.dataset.k]; });
  const c = cls();
  if (!c || !c.students.length) {
    $('#gridwrap').innerHTML = `<div class="empty"><div class="big">📋</div>${c ? 'Bu sınıfta öğrenci yok.' : 'Önce Sınıflarım sayfasından bir sınıf oluşturun.'}<br><br><a class="btn primary" href="siniflar.html">📚 Sınıflarım</a></div>`;
    $('#stats').innerHTML = ''; return;
  }
  const D = days(), r = rec();
  const studs = [...c.students].sort((a, b) => (+a.no || 1e9) - (+b.no || 1e9));
  let html = `<table class="yk"><thead><tr><th class="nm">Öğrenci</th>${D.map((d, i) => `
    <th data-day="${d.iso}" class="${d.iso === TODAY ? 'today' : ''} ${S.holidays[d.iso] ? 'hol' : ''}" title="${S.holidays[d.iso] ? 'Tatil — kaldırmak için tıklayın' : 'Tatil yapmak için tıklayın'}"><b>${d.day}</b>${WD[d.wd]}</th>`).join('')}
    <th title="Bu ay özürsüz">Yok</th><th title="Bu ay özürlü">İzin</th><th title="Bu ay geç">Geç</th><th title="${eduRange().label} eğitim yılı: özürsüz / toplam (özürlü + özürsüz) gün">Yıl top.</th></tr></thead><tbody>`;
  for (const s of studs) {
    const mt = tally(s.id, D), at = tally(s.id);
    const tot = at.y + at.i, lv = level(at.y, S.limitY) || level(tot, S.limitT);
    html += `<tr><td class="nm" title="${esc(s.no)} ${esc(s.name)}"><small>${esc(s.no)}</small>${esc(s.name)}</td>${D.map((d, i) => {
      var _r$d$iso;
      const mk = (((_r$d$iso = r[d.iso]) == null) ? void 0 : _r$d$iso[s.id]) || '', hol = S.holidays[d.iso];
      return `<td class="c ${d.iso === TODAY ? 'today' : ''} ${hol ? 'hol' : ''} ${i && d.wd === 1 ? 'wk' : ''}" data-d="${d.iso}" data-s="${s.id}"><span class="m-${mk}">${hol ? '' : SYM[mk] || ''}</span></td>`;
    }).join('')}
    <td class="t">${mt.y || ''}</td><td class="t">${mt.i || ''}</td><td class="t">${mt.g || ''}</td>
    <td class="t ${lv}" title="${eduRange().label}: özürsüz ${at.y} gün (sınır ${S.limitY}), toplam ${tot} gün (sınır ${S.limitT})${lv === 'bad' ? ' — sınırı aştı' : lv ? ' — sınıra yakın' : ''}">${at.y} / ${tot}</td></tr>`;
  }
  html += `</tbody><tfoot><tr><td class="nm">Gelmeyen</td>${D.map(d => {
    const n = S.holidays[d.iso] ? '' : studs.filter(s => {
      var _r$d$iso2;
      return ['y', 'i'].includes(((_r$d$iso2 = r[d.iso]) == null) ? void 0 : _r$d$iso2[s.id]);
    }).length;
    return `<td>${n || ''}</td>`;
  }).join('')}<td colspan="4"></td></tr></tfoot></table>`;
  $('#gridwrap').innerHTML = html;
  // m-v için arka plan gerekmiyor; diğer işaretler hücreyi doldursun
  document.querySelectorAll('.yk td.c span').forEach(sp => { if (/m-[yig]/.test(sp.className)) sp.parentElement.classList.add(sp.className); });

  const todayAbs = studs.filter(s => {
    var _r$TODAY;
    return ['y', 'i'].includes(((_r$TODAY = r[TODAY]) == null) ? void 0 : _r$TODAY[s.id]);
  }).length;
  const marked = studs.filter(s => {
    var _r$TODAY2;
    return ((_r$TODAY2 = r[TODAY]) == null) ? void 0 : _r$TODAY2[s.id];
  }).length;
  const monthTot = studs.reduce((n, s) => { const t = tally(s.id, D); return n + t.y + t.i; }, 0);
  const risky = studs.filter(s => { const t = tally(s.id); return level(t.y, S.limitY) || level(t.y + t.i, S.limitT); });
  $('#stats').innerHTML = `
    <div class="stat"><span class="si">👥</span><div><b>${studs.length}</b><span>Öğrenci</span></div></div>
    <div class="stat"><span class="si">📅</span><div><b>${marked ? todayAbs : '—'}</b><span>Bugün gelmeyen${marked < studs.length ? ` (${studs.length - marked} işaretsiz)` : ''}</span></div></div>
    <div class="stat"><span class="si">🗓️</span><div><b>${monthTot}</b><span>Bu ay toplam devamsızlık (gün)</span></div></div>
    <div class="stat"><span class="si">⚠️</span><div><b style="color:${risky.length ? 'var(--bad)' : 'var(--ok)'}">${risky.length}</b><span>${risky.length ? 'Sınıra yaklaşan / aşan: ' + risky.slice(0, 3).map(s => esc(s.name.split(' ')[0])).join(', ') + (risky.length > 3 ? '…' : '') : 'Sınıra yaklaşan yok'}</span></div></div>`;
}

// ---------- İşaretleme ----------
let dragging = false;
function mark(td) {
  if (!((td != null) && td.dataset.d) || S.holidays[td.dataset.d]) return;
  const r = rec(), d = td.dataset.d, sid = td.dataset.s;
  r[d] = r[d] || {};
  const cur = r[d][sid] || '';
  const nxt = S.brush === 'cycle' ? CYCLE[(CYCLE.indexOf(cur) + 1) % CYCLE.length] : S.brush;
  if (nxt) r[d][sid] = nxt; else delete r[d][sid];
  td.className = td.className.replace(/\bm-[vyig]\b/g, '').trim();
  td.innerHTML = `<span class="m-${nxt}">${SYM[nxt] || ''}</span>`;
  if (/[yig]/.test(nxt)) td.classList.add('m-' + nxt);
}
const gw = $('#gridwrap');
gw.addEventListener('mousedown', e => {
  const td = e.target.closest('td.c'); if (!td) return;
  e.preventDefault(); dragging = S.brush !== 'cycle'; mark(td);
  if (!dragging) { save(); render(); }
});
gw.addEventListener('mouseover', e => { if (dragging) mark(e.target.closest('td.c')); });
document.addEventListener('mouseup', () => { if (dragging) { dragging = false; save(); render(); } });
gw.addEventListener('click', e => {
  const th = e.target.closest('th[data-day]'); if (!th) return;
  const d = th.dataset.day;
  S.holidays[d] ? delete S.holidays[d] : (S.holidays[d] = 1);
  save(); render();
});

$('#btnToday').onclick = () => {
  const c = cls(); if (!c) return;
  if (!days().some(d => d.iso === TODAY)) return OA.toast('Bugün seçili ayda değil ya da okul günü değil');
  if (S.holidays[TODAY]) return OA.toast('Bugün tatil olarak işaretli');
  const r = rec(); r[TODAY] = r[TODAY] || {};
  let n = 0;
  for (const s of c.students) if (!r[TODAY][s.id]) { r[TODAY][s.id] = 'v'; n++; }
  save(); render(); OA.toast(`${n} öğrenci "var" olarak işaretlendi`);
};
$('#cls').addEventListener('change', e => { if (e.target.value === '__manage') return; S.classId = e.target.value; OA.classes.setActive(S.classId); save(); render(); });
const shiftMonth = k => { const [y, m] = S.ym.split('-').map(Number); const d = new Date(y, m - 1 + k, 1); S.ym = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; save(); render(); };
$('#prev').onclick = () => shiftMonth(-1);
$('#next').onclick = () => shiftMonth(1);
$('#sat').onchange = e => { S.sat = e.target.checked; save(); render(); };
$('#brush').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.brush = b.dataset.b; save(); render(); } });
document.querySelectorAll('[data-k]').forEach(el => el.addEventListener('input', () => {
  S[el.dataset.k] = el.type === 'number' ? Math.max(1, +el.value || 1) : el.value; save();
  if (el.type === 'number') render();
}));

// ---------- Excel ve yazdırma ----------
function sheetRows(blank) {
  const c = cls(), D = days(), r = rec();
  const studs = [...c.students].sort((a, b) => (+a.no || 1e9) - (+b.no || 1e9));
  return { D, studs, cell: (d, s) => {
    var _r$d$iso3;
    return S.holidays[d.iso] ? '' : blank ? '' : SYM[((_r$d$iso3 = r[d.iso]) == null) ? void 0 : _r$d$iso3[s.id]] || '';
  } };
}
$('#btnExport').onclick = () => {
  var _cls;
  if (typeof XLSX === 'undefined') return OA.toast('Excel aracı yüklenemedi; sayfayı yenileyip tekrar deneyin');
  if (!(((_cls = cls()) != null) && _cls.students.length)) return OA.toast('Önce sınıf seçin');
  const { D, studs, cell } = sheetRows(false);
  const E = eduRange();
  const aoa = [['No', 'Ad Soyad', ...D.map(d => `${d.day} ${WD[d.wd]}${S.holidays[d.iso] ? ' (tatil)' : ''}`), 'Ay: Yok', 'Ay: İzinli', 'Ay: Geç',
    `${E.label}: Özürsüz`, `${E.label}: Toplam`, 'Durum']];
  for (const s of studs) {
    const t = tally(s.id, D), at = tally(s.id), tot = at.y + at.i;
    const lv = at.y > S.limitY || tot > S.limitT ? 'Sınırı aştı' : level(at.y, S.limitY) || level(tot, S.limitT) ? 'Sınıra yakın' : '';
    aoa.push([s.no, s.name, ...D.map(d => cell(d, s)), t.y, t.i, t.g, at.y, tot, lv]);
  }
  aoa.push([], ['', `✓ var · ✗ özürsüz · İ izinli (özürlü) · G geç. Sınırlar: özürsüz ${S.limitY}, toplam ${S.limitT} gün.`]);
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [{ wch: 6 }, { wch: 24 }, ...D.map(() => ({ wch: 6 })), { wch: 8 }, { wch: 9 }, { wch: 7 }, { wch: 16 }, { wch: 15 }, { wch: 13 }];
  const wb = XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb, ws, 'Yoklama');
  XLSX.writeFile(wb, `yoklama-${cls().name.replace(/[\\/:*?"<>|\s]+/g, '-')}-${S.ym}.xlsx`);
};

$('#btnPrintSet').onclick = () => {
  var _cls2;
  if (!(((_cls2 = cls()) != null) && _cls2.students.length)) return OA.toast('Önce sınıf seçin');
  const wrap = document.createElement('div');
  wrap.className = 'modal-back no-print';
  wrap.innerHTML = `
    <div class="modal">
      <div class="modal-hero"><div class="modal-emoji">🖨️</div><div><div class="eyebrow">Yazdır</div><h2>Aylık yoklama çizelgesi</h2></div></div>
      <div class="stack">
        <div class="checks"><label><input type="radio" name="pm" value="full" ${S.printBlank ? '' : 'checked'}> İşaretlerle birlikte</label><label><input type="radio" name="pm" value="blank" ${S.printBlank ? 'checked' : ''}> Boş çizelge (elle doldurmak için)</label></div>
      </div>
      <div class="modal-foot" style="margin-top:16px"><button class="btn" data-no>Vazgeç</button><button class="btn primary" data-ok>🖨️ Yazdır</button></div>
    </div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('[data-no]').onclick = () => wrap.remove();
  wrap.querySelector('[data-ok]').onclick = () => {
    S.printBlank = wrap.querySelector('input[name=pm]:checked').value === 'blank'; save(); wrap.remove();
    const { D, studs, cell } = sheetRows(S.printBlank);
    const [y, m] = S.ym.split('-').map(Number);
    OA.renderPaper(null, `
      <div class="paper land">
        <div class="p-head">${S.okul ? `<div class="o">${esc(S.okul)}</div>` : ''}<h1>Aylık Yoklama Çizelgesi</h1>
          <div class="p-meta"><span>Sınıf: <b>${esc(cls().name)}</b></span><span>Ay: <b>${MONTHS[m - 1]} ${y}</b></span>${S.ogretmen ? `<span>Sınıf öğretmeni: <b>${esc(S.ogretmen)}</b></span>` : ''}</div></div>
        <table class="p-tbl"><colgroup><col style="width:34px"><col style="width:150px">${D.map(() => '<col>').join('')}${S.printBlank ? '' : '<col style="width:30px"><col style="width:30px"><col style="width:30px">'}</colgroup>
          <thead><tr><th>No</th><th>Ad Soyad</th>${D.map(d => `<th class="${S.holidays[d.iso] ? 'h' : ''}">${d.day}<br>${WD[d.wd]}</th>`).join('')}${S.printBlank ? '' : '<th>Yok</th><th>İzin</th><th>Geç</th>'}</tr></thead>
          <tbody>${studs.map(s => { const t = tally(s.id, D); return `<tr><td>${esc(s.no)}</td><td class="n">${esc(s.name)}</td>${D.map(d => `<td class="${S.holidays[d.iso] ? 'h' : ''} ${cell(d, s) === '✗' ? 'y' : ''}">${cell(d, s)}</td>`).join('')}${S.printBlank ? '' : `<td>${t.y || ''}</td><td>${t.i || ''}</td><td>${t.g || ''}</td>`}</tr>`; }).join('')}</tbody>
        </table>
        <div class="p-foot">
          <div class="p-legend">✓ Var · ✗ Yok (özürsüz) · İ İzinli (özürlü) · G Geç · Gri sütunlar tatil günüdür.</div>
          <div class="p-sign"><div><div class="ln"></div>${esc(S.ogretmen) || '&nbsp;'}<br><small>Sınıf Öğretmeni</small></div></div>
        </div>
      </div>`, { orient: 'landscape', margin: '8mm' });
    window.print();
  };
};

render();
