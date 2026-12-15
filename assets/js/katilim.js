// katilim sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '✅', title: 'Etkinlik Katılım Listesi',
  help: {
    key: 'katilim', emoji: '✅', title: 'Bu bir etkinlik katılım listesi aracıdır',
    intro: 'Gezi, tören ve etkinlikler için imzalı katılım listesi hazırlar. Şu şekilde kullanılır:',
    steps: [
      { icon: '🎪', title: 'Etkinliği yazın', text: 'Etkinlik adı, tarih, saat, yer ve sorumlu öğretmeni girin.' },
      { icon: '🏫', title: 'Sınıfları seçin', text: 'Sınıflarım\'dan bir ya da birden çok sınıfı işaretleyin; öğrenciler sınıf ve numara sırasıyla listelenir. Ek isimleri de yazabilirsiniz.' },
      { icon: '🧾', title: 'Sütunları seçin', text: 'İmza, veli izni, telefon, açıklama gibi sütunları açıp kapatın; istediğiniz kadar kendi sütununuzu ekleyin ve satır yüksekliğini ayarlayın.' },
      { icon: '🖨️', title: 'Yazdırın', text: '"Yazdır / PDF" ile listeyi basın; uzun listeler kendiliğinden birden çok sayfaya bölünür.' }
    ]
  }
});

const KEY = 'oa.katilim';
const $ = s => document.querySelector(s);
const esc = OA.esc;
const COLS = { sira: 'Sıra', sinif: 'Sınıf', no: 'No', imza: 'İmza', izin: 'Veli izni', tel: 'Veli telefonu', aciklama: 'Açıklama' };
let S = {
  okul: '', title: 'Etkinlik Katılım Listesi', etkinlik: '', tarih: OA.today(), saat: '', yer: '', sorumlu: '', mudur: '',
  classes: OA.classes.active() ? [OA.classes.active().id] : [], manual: '', blank: 0, customs: [], note: '',
  cols: { sira: true, sinif: true, no: true, imza: true, izin: false, tel: false, aciklama: false },
  rowH: 36, sign: true, zebra: false,
  ...OA.store.get(KEY, {})
};
OA.freshDate(S);
// Önceki sürümün tek özel sütunu ve "geniş satır" seçeneği yeni ayarlara çevrilir
if (S.custom) { S.customs = [...(S.customs || []), S.custom]; delete S.custom; }
if (S.tall != null) { S.rowH = S.tall ? 40 : 28; delete S.tall; }
const save = () => OA.store.set(KEY, S);

function people() {
  const fromClasses = OA.classes.list().filter(c => S.classes.includes(c.id))
    .flatMap(c => [...c.students].sort((a, b) => (+a.no || 1e9) - (+b.no || 1e9)).map(s => ({ name: s.name, no: s.no, cls: c.name })));
  const extra = S.manual.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const [name, cls = ''] = l.split(/\s+-\s+|\t/); return { name: OA.up(name), no: '', cls: cls.trim() }; });
  return [...fromClasses, ...extra];
}

function renderForm() {
  const list = OA.classes.list();
  $('#clsbox').innerHTML = list.length ? list.map(c => `<label><input type="checkbox" data-cls="${c.id}" ${S.classes.includes(c.id) ? 'checked' : ''}> 🏫 ${esc(c.name)}<small>${c.students.length} öğrenci</small></label>`).join('')
    : '<div class="small">Kayıtlı sınıf yok. <a href="siniflar.html">Sınıflarım</a> sayfasından ekleyin ya da aşağıya isim yazın.</div>';
  $('#cols').innerHTML = Object.entries(COLS).map(([k, l]) => `<label><input type="checkbox" data-col="${k}" ${S.cols[k] ? 'checked' : ''}> ${l}</label>`).join('');
  $('#customs').innerHTML = S.customs.map((c, i) => `<div class="cu-row"><input class="input" value="${esc(c)}" data-cu="${i}" placeholder="Sütun adı (ör. Kan grubu, Ücret)"><button class="x" data-cudel="${i}" title="Sütunu sil">✕</button></div>`).join('')
    || '<div class="small" style="margin-top:4px">Henüz eklenmedi. Örneğin "Ücret", "Kan grubu", "Servis".</div>';
  $('#rhVal').textContent = S.rowH + ' px';
  $('#look').innerHTML = [['zebra', 'Satırları renklendir'], ['sign', 'İmza alanı']].map(([k, l]) => `<label><input type="checkbox" data-look="${k}" ${S[k] ? 'checked' : ''}> ${l}</label>`).join('');
  document.querySelectorAll('#form [data-k]').forEach(el => {
    var _S$el$dataset$k;
    if (document.activeElement !== el) el.value = (_S$el$dataset$k = S[el.dataset.k]) != null ? _S$el$dataset$k : '';
  });
}

function render() {
  const list = people(), C = S.cols;
  $('#cnt').textContent = `${list.length} kişi`;
  const heads = [C.sira && 'Sıra', C.sinif && 'Sınıf', C.no && 'No', 'Ad Soyad', C.tel && 'Veli telefonu', ...S.customs.map(c => c || ' '), C.izin && 'Veli izni', C.imza && 'İmza', C.aciklama && 'Açıklama'].filter(Boolean);
  const row = (p, i) => `<tr${S.zebra && i % 2 ? ' style="background:#f6f6f6"' : ''}>
    ${C.sira ? `<td>${i + 1}</td>` : ''}${C.sinif ? `<td>${esc(p.cls || '')}</td>` : ''}${C.no ? `<td>${esc(p.no || '')}</td>` : ''}
    <td class="l">${esc(p.name || '')}</td>${C.tel ? '<td></td>' : ''}${S.customs.map(() => '<td></td>').join('')}${C.izin ? '<td><span class="box"></span></td>' : ''}
    ${C.imza ? '<td style="width:22%"></td>' : ''}${C.aciklama ? '<td style="width:18%"></td>' : ''}</tr>`;
  const rows = [...list, ...Array.from({ length: +S.blank || 0 }, () => ({}))].map(row).join('');
  const meta = [['Etkinlik', S.etkinlik], ['Tarih', OA.trDate(S.tarih)], ['Saat', S.saat], ['Yer', S.yer]].filter(([, v]) => v);
  const html = `
    <div class="paper">
      <div class="p-head">${S.okul ? `<div class="o">${esc(S.okul)}</div>` : ''}<h1>${esc(S.title)}</h1>
        <div class="p-meta">${meta.map(([k, v]) => `<span>${k}: <b>${esc(v)}</b></span>`).join('')}</div></div>
      <table class="p-tbl" style="--rh:${S.rowH}px"><thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows || `<tr><td colspan="${heads.length}" style="padding:30px;color:#888">Sınıf seçin ya da isim ekleyin.</td></tr>`}</tbody></table>
      ${S.note ? `<div class="p-note">${esc(S.note)}</div>` : ''}
      ${S.sign ? `<div class="p-sign"><div><div class="ln"></div>${esc(S.sorumlu) || '&nbsp;'}<small>Sorumlu Öğretmen</small></div><div><div class="ln"></div>${esc(S.mudur) || '&nbsp;'}<small>Okul Müdürü</small></div></div>` : ''}
    </div>`;
  OA.renderPaper($('#stage'), html, { margin: '12mm' });
}

$('#form').addEventListener('input', e => {
  const t = e.target;
  // Sayı kutuları min/max dışına çıkamaz (ör. 1000 boş satır yazılıp sayfa kilitlenmesin)
  if (t.type === 'number' && t.value !== '') { const v = Math.max(+t.min || 0, Math.min(+t.max || 999, +t.value || 0)); if (String(v) !== t.value) t.value = v; }
  if (t.dataset.k) { S[t.dataset.k] = t.type === 'range' ? +t.value : t.value; OA.markDate(S, t.dataset.k, t.value); if (t.dataset.k === 'rowH') $('#rhVal').textContent = S.rowH + ' px'; }
  else if (t.dataset.cu != null) S.customs[+t.dataset.cu] = t.value;
  else if (t.dataset.cls) S.classes = t.checked ? [...S.classes, t.dataset.cls] : S.classes.filter(x => x !== t.dataset.cls);
  else if (t.dataset.col) S.cols[t.dataset.col] = t.checked;
  else if (t.dataset.look) S[t.dataset.look] = t.checked;
  else return;
  save(); render();
});
$('#form').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'btnAddCu') { S.customs.push(''); save(); renderForm(); render(); $('#customs').lastElementChild.querySelector('input').focus(); }
  else if (b.dataset.cudel != null) { S.customs.splice(+b.dataset.cudel, 1); save(); renderForm(); render(); }
});
$('#btnPrint').onclick = () => { render(); window.print(); };
renderForm(); render();
