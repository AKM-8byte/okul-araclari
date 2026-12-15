var _OA$classes$active;
// sertifika sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '🏅', title: 'Belge ve Sertifika',
  help: {
    key: 'sertifika', emoji: '🏅', title: 'Bu bir belge ve sertifika hazırlama aracıdır',
    intro: 'Teşekkür, takdir, başarı ve katılım belgelerini tek tek ya da tüm sınıfa toplu hazırlar. Şu şekilde kullanılır:',
    steps: [
      { icon: '🏅', title: 'Belge türünü seçin', text: 'Teşekkür, Takdir, Başarı, Katılım, Derece ya da Ayın Öğrencisi; başlık ve metin kendiliğinden gelir.' },
      { icon: '🎨', title: 'Tasarımı seçin', text: 'Klasik, Modern, Çocuksu ya da Resmî tasarımlardan birini, rengi ve rozeti seçin.' },
      { icon: '👥', title: 'Kişileri belirleyin', text: 'Tek kişi için adı yazın; toplu için Sınıflarım\'dan sınıf seçip istediğiniz öğrencileri işaretleyin. Her öğrenci için ayrı sayfa oluşur.' },
      { icon: '🖨️', title: 'Yazdırın', text: 'Metni ve imzaları düzenleyip "Yazdır / PDF" ile yatay A4 olarak basın.' }
    ]
  }
});

const KEY = 'oa.sertifika';
const $ = s => document.querySelector(s);
const esc = OA.esc;
const TYPES = {
  tesekkur: ['🙏', 'Teşekkür', 'TEŞEKKÜR BELGESİ', 'Göstermiş olduğunuz üstün gayret ve başarılı çalışmalarınızdan dolayı teşekkür eder, başarılarınızın devamını dileriz.'],
  takdir: ['🏆', 'Takdir', 'TAKDİR BELGESİ', 'Derslerinizdeki üstün başarınız ve örnek davranışlarınızdan dolayı sizi takdir eder, başarılarınızın devamını dileriz.'],
  basari: ['⭐', 'Başarı', 'BAŞARI BELGESİ', 'Okulumuzda düzenlenen etkinlikte göstermiş olduğunuz başarıdan dolayı bu belgeyi almaya hak kazandınız. Tebrik ederiz.'],
  katilim: ['🤝', 'Katılım', 'KATILIM BELGESİ', 'Okulumuzda düzenlenen etkinliğe katılımınız ve katkılarınız için teşekkür ederiz.'],
  derece: ['🥇', 'Derece', 'BAŞARI BELGESİ', 'Okulumuzda düzenlenen yarışmada {derece} elde ederek bu belgeyi almaya hak kazandınız. Tebrik ederiz.'],
  ayin: ['🌟', 'Ayın Öğrencisi', 'AYIN ÖĞRENCİSİ', 'Örnek davranışların, çalışkanlığın ve arkadaşlarına gösterdiğin saygı için bu ayın öğrencisi seçildin. Tebrikler!']
};
const DESIGNS = { klasik: ['📜', 'Klasik'], modern: ['🔷', 'Modern'], cocuk: ['🎈', 'Çocuksu'], resmi: ['🏛️', 'Resmî'] };
const ACCENTS = ['#b8860b', '#1e3a8a', '#b91c1c', '#047857', '#7c3aed', '#ea580c', '#db2777', '#0f172a'];
const EMOJIS = ['🏆', '🥇', '🥈', '🥉', '⭐', '🎖️', '🏅', '📚', '🎓', '🌟', '🙏', '🤝', '❤️', ''];
let S = {
  type: 'tesekkur', design: 'klasik', accent: '#b8860b', emoji: '', mode: 'tek', okul: '', title: TYPES.tesekkur[2], sub: 'Sayın', text: TYPES.tesekkur[3],
  derece: 'Birincilik', tarih: OA.today(), s1n: '', s1t: 'Sınıf Öğretmeni', s2n: '', s2t: 'Okul Müdürü',
  tekAd: '', tekSinif: '', classId: (((_OA$classes$active = OA.classes.active()) == null) ? void 0 : _OA$classes$active.id) || '', off: {}, manual: '', page: 0,
  ...OA.store.get(KEY, {})
};
OA.freshDate(S);
// Rozet artık varsayılan olarak kapalı: eski kayıtlarda belge türünden gelen rozet bir kez kapatılır
if (!S.rozetKapali) { if (Object.values(TYPES).some(t => t[0] === S.emoji)) S.emoji = ''; S.rozetKapali = true; }
const save = () => OA.store.set(KEY, S);

function people() {
  if (S.mode === 'tek') return [{ name: S.tekAd, cls: S.tekSinif }];
  const c = OA.classes.get(S.classId);
  const fromClass = (((c == null) ? void 0 : c.students) || []).filter(s => !S.off[s.id]).map(s => ({ name: s.name, cls: c.name }));
  const extra = S.manual.split(/\r?\n/).map(x => x.trim()).filter(Boolean).map(name => ({ name, cls: '' }));
  return [...fromClass, ...extra];
}

function renderForm() {
  $('#types').innerHTML = Object.entries(TYPES).map(([k, [ic, n]]) => `<button class="opt ${S.type === k ? 'on' : ''}" data-type="${k}"><span>${ic}</span>${n}</button>`).join('');
  $('#designs').innerHTML = Object.entries(DESIGNS).map(([k, [ic, n]]) => `<button class="opt ${S.design === k ? 'on' : ''}" data-design="${k}"><span>${ic}</span>${n}</button>`).join('');
  $('#accents').innerHTML = ACCENTS.map((a, i) => `<button data-acc="${a}" class="${S.accent === a ? 'on' : ''}" style="background:${a}" aria-label="${i + 1}. renk" aria-pressed="${S.accent === a}"></button>`).join('') + `<input type="color" data-k="accent" value="${S.accent}" aria-label="Kendi rengini seç">`;
  $('#emojis').innerHTML = EMOJIS.map(e => `<button data-emoji="${e}" class="${S.emoji === e ? 'on' : ''}" aria-label="${e ? 'Rozet ' + e : 'Rozet yok'}" aria-pressed="${S.emoji === e}">${e || '∅'}</button>`).join('');
  document.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  $('#dereceBox').style.display = S.type === 'derece' ? '' : 'none';
  if (S.mode === 'tek') {
    $('#who').innerHTML = `<div class="grid2"><label class="field">Ad Soyad<input class="input" data-k="tekAd"></label><label class="field">Sınıfı (isteğe bağlı)<input class="input" data-k="tekSinif"></label></div>`;
  } else {
    const c = OA.classes.get(S.classId);
    $('#who').innerHTML = `
      <select class="input" id="cls"></select>
      ${c ? `<div class="row" style="margin:8px 0 4px"><button class="btn sm" id="allOn">Tümünü seç</button><button class="btn sm" id="allOff">Hiçbirini seçme</button></div>
        <div class="stu-list">${c.students.map(s => `<label><input type="checkbox" data-sid="${s.id}" ${S.off[s.id] ? '' : 'checked'}> ${esc(s.name)}</label>`).join('')}</div>` : ''}
      <label class="field" style="margin-top:8px">Listeye ek isimler (her satıra bir)<textarea class="input" rows="2" data-k="manual"></textarea></label>`;
    OA.fillClassSelect($('#cls'), S.classId);
  }
  document.querySelectorAll('#form [data-k]').forEach(el => {
    var _S$el$dataset$k;
    if (el.type !== 'color' && document.activeElement !== el) el.value = (_S$el$dataset$k = S[el.dataset.k]) != null ? _S$el$dataset$k : '';
  });
}

// El yazısı fontunda büyük harfli isimler okunmuyor: "AHMET YILMAZ" → "Ahmet Yılmaz"
const titleCase = s => String(s || '').toLocaleLowerCase('tr').split(' ').map(w => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1)).join(' ');

function certHTML(p) {
  const fill = t => esc(t).replace(/\{ad\}/g, esc(p.name || '')).replace(/\{sinif\}/g, esc(p.cls || '')).replace(/\{derece\}/g, esc(S.derece || ''));
  const deco = S.design === 'klasik' ? ['top:44px;left:52px', 'top:44px;right:52px;transform:scaleX(-1)', 'bottom:44px;left:52px;transform:scaleY(-1)', 'bottom:44px;right:52px;transform:scale(-1)'].map(st => `<span class="orn" style="${st}">❦</span>`).join('')
    : S.design === 'cocuk' ? Array.from({ length: 18 }, (_, i) => `<span class="star" style="left:${(i * 37) % 96 + 1}%;top:${i % 2 ? (i * 13) % 14 + 2 : 84 + (i * 7) % 12}%;transform:rotate(${i * 25}deg)">${['⭐', '🌟', '✨', '🎈', '🎉'][i % 5]}</span>`).join('') : '';
  const sigs = [[S.s1n, S.s1t], [S.s2n, S.s2t]].filter(([n, t]) => n || t);
  return `
    <div class="paper land cert d-${S.design}" style="--acc:${S.accent}">${deco}
      <div class="inner">
        ${S.design === 'resmi' ? '<div class="okul">T.C.</div>' : ''}
        ${S.okul ? `<div class="okul">${esc(S.okul)}</div>` : ''}
        ${S.emoji ? `<div class="badge">${S.emoji}</div>` : ''}
        <div class="title">${esc(S.title)}</div>
        ${S.sub ? `<div class="sub">${esc(S.sub)}</div>` : ''}
        <div class="name">${esc(S.design === 'klasik' ? titleCase(p.name) : p.name) || '<span style="color:#bbb">Ad Soyad</span>'}</div>
        ${p.cls ? `<div class="cls">${esc(p.cls)}</div>` : ''}
        <div class="text">${fill(S.text)}</div>
        <div class="foot">
          ${sigs[0] ? `<div class="sg"><div class="ln"></div><b>${esc(sigs[0][0])}</b><small>${esc(sigs[0][1])}</small></div>` : ''}
          <div class="date">${OA.trDate(S.tarih)}</div>
          ${sigs[1] ? `<div class="sg"><div class="ln"></div><b>${esc(sigs[1][0])}</b><small>${esc(sigs[1][1])}</small></div>` : ''}
        </div>
      </div>
    </div>`;
}

// Uzun ad ya da açıklama belgeye sığmazsa yazılar adım adım küçültülür (okul adı ve imzalar kesilmesin)
function fitCerts(root) {
  let shrunk = 0;
  (root == null) || root.querySelectorAll('.cert .inner').forEach(inner => {
    let k = 1;
    inner.style.setProperty('--k', k);
    while (inner.scrollHeight > inner.clientHeight + 1 && k > 0.55) { k -= 0.05; inner.style.setProperty('--k', k.toFixed(2)); }
    if (k < 1) shrunk++;
  });
  return shrunk;
}
function renderPreview() {
  const list = people();
  S.page = Math.min(S.page, Math.max(0, list.length - 1));
  $('#cnt').textContent = `${list.length} belge`;
  OA.renderPaper($('#stage'), certHTML(list[S.page] || { name: '' }), { orient: 'landscape', margin: '0' });
  fitCerts($('#stage'));
  $('#pager').innerHTML = list.length > 1 ? `<button class="btn sm" data-pg="-1">‹</button> ${S.page + 1} / ${list.length} · ${esc(list[S.page].name)} <button class="btn sm" data-pg="1">›</button>` : '';
}
function renderAll() { renderForm(); renderPreview(); }

$('#form').addEventListener('click', e => {
  var _OA$classes$get;
  const b = e.target.closest('button');if (!b) return;
  const d = b.dataset;
  if (d.type) { S.type = d.type; S.title = TYPES[d.type][2]; S.text = TYPES[d.type][3]; if (S.emoji) S.emoji = TYPES[d.type][0]; S.sub = d.type === 'ayin' ? 'Sevgili' : 'Sayın'; }
  else if (d.design) S.design = d.design;
  else if (d.acc) S.accent = d.acc;
  else if (d.emoji != null) S.emoji = d.emoji;
  else if (d.mode) S.mode = d.mode;
  else if (b.id === 'allOn') S.off = {};
  else if (b.id === 'allOff') S.off = Object.fromEntries(((((_OA$classes$get = OA.classes.get(S.classId)) == null) ? void 0 : _OA$classes$get.students) || []).map(s => [s.id, 1]));
  else return;
  save();renderAll();
});
$('#form').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.k) { S[t.dataset.k] = t.value; OA.markDate(S, t.dataset.k, t.value); if (t.dataset.k === 'accent') document.querySelectorAll('[data-acc]').forEach(b => b.classList.remove('on')); }
  else if (t.dataset.sid) { t.checked ? delete S.off[t.dataset.sid] : (S.off[t.dataset.sid] = 1); }
  else return;
  save(); renderPreview();
});
$('#form').addEventListener('change', e => {
  if (e.target.id !== 'cls' || e.target.value === '__manage') return;
  S.classId = e.target.value; S.off = {}; S.page = 0; OA.classes.setActive(S.classId); save(); renderAll();
});
$('#pager').addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (b) { S.page = (S.page + +b.dataset.pg + people().length) % people().length; save(); renderPreview(); } });
$('#btnPrint').onclick = () => {
  const list = people().filter(p => p.name);
  if (!list.length) return OA.toast('Önce belge verilecek kişiyi yazın');
  if (list.length > 1 && !confirm(`${list.length} belge (${list.length} sayfa) yazdırılacak. Devam edilsin mi?

İpucu: yazdırma penceresinde önce birkaç sayfayı kontrol edin ya da "PDF olarak kaydet"i seçin.`)) return;
  OA.renderPaper(null, list.map(certHTML).join(''), { orient: 'landscape', margin: '0' });
  // Yazdırma alanı ekranda gizli; ölçebilmek için kısa süre görünmez bir yerde açılır
  const ph = document.querySelector('.print-holder');
  ph.style.cssText = 'display:block!important;position:absolute;left:-99999px;top:0';
  const shrunk = fitCerts(ph);
  ph.style.cssText = '';
  if (shrunk) OA.toast(`${shrunk} belgede uzun yazı sığsın diye küçültüldü`, { ms: 4000 });
  // Önizleme ancak yazdırma bitince tek sayfaya döner; aksi halde bazı tarayıcılar yalnızca ilk belgeyi basar
  window.addEventListener('afterprint', renderPreview, { once: true });
  window.print();
};
renderAll();
