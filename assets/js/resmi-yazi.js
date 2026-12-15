// resmi-yazi sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '✉️', title: 'Resmî Yazı ve Dilekçe',
  help: {
    key: 'resmi-yazi', emoji: '✉️', title: 'Bu bir resmî yazı ve dilekçe hazırlama aracıdır',
    intro: 'Okulda sık kullanılan dilekçe ve yazıları resmî biçimde hazırlar. Şu şekilde kullanılır:',
    steps: [
      { icon: '🧩', title: 'Belge türünü seçin', text: 'Üstten izin dilekçesi, veli izin belgesi, görevlendirme yazısı gibi bir şablon seçin.' },
      { icon: '✍️', title: 'Boşlukları doldurun', text: 'Soldaki alanları doldurun; önizlemede turuncu görünen yerler henüz doldurulmamış alanlardır.' },
      { icon: '📚', title: 'Öğrenciyi listeden seçin', text: 'Öğrenciyle ilgili belgelerde "Sınıflarımdan öğrenci seç" ile ad, numara ve sınıf otomatik dolar.' },
      { icon: '🖨️', title: 'Yazdırın', text: 'Metni istediğiniz gibi düzenleyip "Yazdır / PDF" ile çıktı alın.' }
    ]
  }
});

const KEY = 'oa.resmiYazi';
const $ = s => document.querySelector(s);
const esc = OA.esc;
const today = OA.today;
const COMMON = [['okul', 'Okul adı', 'text', 'ör. Atatürk Ortaokulu'], ['ilce', 'İlçe / il', 'text', 'ör. Çankaya / ANKARA'], ['tarih', 'Tarih', 'date']];
const ph = (v, label) => v ? esc(v) : `<span class="ph">${esc(label)}</span>`;
const d = v => OA.trDate(v);
const cap = s => s ? s.charAt(0).toLocaleUpperCase('tr') + s.slice(1) : s;
// Bitiş başlangıçtan önceyse gün sayısı yazılmaz (eksi gün çıkmasın); formda kutu kırmızıyla işaretlenir
const dayCount = (a, b) => { if (!a || !b) return ''; const n = Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5) + 1; return n > 0 ? n : ''; };
const badRange = v => v.bas && v.bit && v.bit < v.bas;

const TEMPLATES = {
  izin: {
    ic: '🧑‍🏫', name: 'Öğretmen izin dilekçesi', desc: 'Mazeret / sağlık izni',
    fields: [['ad', 'Ad Soyad', 'text'], ['brans', 'Branş', 'text', 'ör. Matematik'], ['tur', 'İzin türü', 'select', ['mazeret', 'sağlık', 'yıllık', 'refakat']],
      ['bas', 'İzin başlangıcı', 'date'], ['bit', 'İzin bitişi', 'date'], ['neden', 'Gerekçe', 'text', 'ör. ailevi sebepler'], ['adres', 'Adres', 'textarea'], ['tel', 'Telefon', 'text']],
    build: v => ({
      kind: 'dilekce', to: `${v.okul || 'OKUL'} MÜDÜRLÜĞÜNE`,
      body: [`Okulunuzda ${ph(v.brans, 'branş')} öğretmeni olarak görev yapmaktayım. ${ph(cap(v.neden), 'gerekçe')} nedeniyle ${ph(d(v.bas), 'başlangıç')} – ${ph(d(v.bit), 'bitiş')} tarihleri arasında ${dayCount(v.bas, v.bit) || ph('', 'gün')} gün ${esc(v.tur || 'mazeret')} izni kullanmak istiyorum.`, 'Gereğini bilgilerinize arz ederim.'],
      sig: [v.ad, 'Ad Soyad / İmza'], left: [['Adres', v.adres], ['Telefon', v.tel]]
    })
  },
  veli: {
    ic: '👨‍👩‍👧', name: 'Veli mazeret dilekçesi', desc: 'Devamsızlık mazereti', student: true,
    fields: [['veli', 'Veli adı soyadı', 'text'], ['ogr', 'Öğrenci adı soyadı', 'text'], ['sinif', 'Sınıfı', 'text'], ['no', 'Numarası', 'text'],
      ['bas', 'Gelmediği ilk gün', 'date'], ['bit', 'Gelmediği son gün', 'date'], ['neden', 'Mazeret', 'text', 'ör. rahatsızlığı'], ['adres', 'Adres', 'textarea'], ['tel', 'Telefon', 'text'], ['ek', 'Ekler', 'text', 'ör. Doktor raporu']],
    build: v => ({
      kind: 'dilekce', to: `${v.okul || 'OKUL'} MÜDÜRLÜĞÜNE`,
      body: [`Okulunuzun ${ph(v.sinif, 'sınıf')} sınıfında ${ph(v.no, 'no')} numarayla öğrenim gören ${ph(v.ogr, 'öğrenci adı')} adlı öğrencinin velisiyim. Öğrencim ${ph(v.neden, 'mazeret')} nedeniyle ${ph(d(v.bas), 'başlangıç')}${v.bit && v.bit !== v.bas ? ` – ${d(v.bit)}` : ''} tarih${v.bit && v.bit !== v.bas ? 'leri arasında' : 'inde'} okula gelememiştir.`, 'Devamsızlığının özürlü sayılması hususunda gereğini arz ederim.'],
      sig: [v.veli, 'Veli Ad Soyad / İmza'], left: [['Adres', v.adres], ['Telefon', v.tel]], ek: v.ek
    })
  },
  gezi: {
    ic: '🚌', name: 'Gezi veli izin belgesi', desc: 'Okul gezisine katılım izni', student: true,
    fields: [['gezi', 'Gezi / etkinlik adı', 'text', 'ör. Anıtkabir gezisi'], ['yer', 'Gidilecek yer', 'text'], ['gtarih', 'Gezi tarihi', 'date'], ['saat', 'Saat aralığı', 'text', 'ör. 08.30 – 16.00'],
      ['ogr', 'Öğrenci adı soyadı', 'text'], ['sinif', 'Sınıfı', 'text'], ['no', 'Numarası', 'text'], ['veli', 'Veli adı soyadı', 'text'], ['tel', 'Veli telefonu', 'text']],
    build: v => ({
      kind: 'dilekce', to: `${v.okul || 'OKUL'} MÜDÜRLÜĞÜNE`, title: 'VELİ İZİN BELGESİ',
      body: [`Velisi bulunduğum, okulunuzun ${ph(v.sinif, 'sınıf')} sınıfında ${ph(v.no, 'no')} numarayla öğrenim gören ${ph(v.ogr, 'öğrenci adı')} adlı öğrencinin ${ph(d(v.gtarih), 'tarih')} tarihinde ${v.saat ? esc(v.saat) + ' saatleri arasında ' : ''}düzenlenecek olan ${ph(v.gezi, 'gezi adı')} (${ph(v.yer, 'yer')}) etkinliğine katılmasına izin veriyorum.`, 'Bilgilerinize arz ederim.'],
      sig: [v.veli, 'Veli Ad Soyad / İmza'], left: [['Veli telefonu', v.tel]]
    })
  },
  belge: {
    ic: '🪪', name: 'Öğrenci belgesi talebi', desc: 'Öğrenci belgesi istemi', student: true,
    fields: [['veli', 'Veli adı soyadı', 'text'], ['ogr', 'Öğrenci adı soyadı', 'text'], ['sinif', 'Sınıfı', 'text'], ['no', 'Numarası', 'text'], ['kurum', 'Verileceği yer', 'text', 'ör. ilgili makama'], ['adres', 'Adres', 'textarea'], ['tel', 'Telefon', 'text']],
    build: v => ({
      kind: 'dilekce', to: `${v.okul || 'OKUL'} MÜDÜRLÜĞÜNE`,
      body: [`Okulunuzun ${ph(v.sinif, 'sınıf')} sınıfında ${ph(v.no, 'no')} numarayla öğrenim gören ${ph(v.ogr, 'öğrenci adı')} adlı öğrencinin velisiyim. ${ph(v.kurum, 'verileceği yer')} verilmek üzere öğrenci belgesi düzenlenmesi hususunda gereğini arz ederim.`],
      sig: [v.veli, 'Veli Ad Soyad / İmza'], left: [['Adres', v.adres], ['Telefon', v.tel]]
    })
  },
  gorev: {
    ic: '📌', name: 'Görevlendirme yazısı', desc: 'Kurum içi resmî yazı',
    fields: [['sayi', 'Sayı', 'text', 'ör. 12345678-100-E.123'], ['konu', 'Konu', 'text', 'ör. Görevlendirme'], ['hitap', 'Kime', 'text', 'ör. Sayın Ayşe YILMAZ (Matematik Öğretmeni)'],
      ['ilgi', 'İlgi (varsa, her satıra bir tane)', 'textarea'], ['metin', 'Yazı metni', 'textarea'], ['mudur', 'Okul müdürü', 'text'],
      ['ek', 'Ekler (varsa, her satıra bir tane)', 'textarea'], ['dagitim', 'Gereği / Bilgi', 'text', 'ör. Gereği: İlgili öğretmen']],
    defaults: { konu: 'Görevlendirme', metin: '…/…/20.. tarihinde okulumuzda yapılacak ………… etkinliğinde görevlendirilmiş bulunmaktasınız.\nBilgilerinizi ve gereğini rica ederim.' },
    build: v => ({
      kind: 'resmi', to: v.hitap || '', body: String(v.metin || '').split(/\n+/).map(esc),
      sig: [v.mudur, 'Okul Müdürü'], meta: { sayi: v.sayi, konu: v.konu }, dagitim: v.dagitim,
      ilgi: String(v.ilgi || '').split(/\n+/).map(x => x.trim()).filter(Boolean), ekler: String(v.ek || '').split(/\n+/).map(x => x.trim()).filter(Boolean)
    })
  },
  genel: {
    ic: '📝', name: 'Genel dilekçe', desc: 'Serbest konulu dilekçe',
    fields: [['kime', 'Kime', 'text', 'ör. OKUL MÜDÜRLÜĞÜNE'], ['metin', 'Dilekçe metni', 'textarea'], ['ad', 'Ad Soyad', 'text'], ['adres', 'Adres', 'textarea'], ['tel', 'Telefon', 'text'], ['ek', 'Ekler', 'text']],
    defaults: { metin: 'Dilekçe metninizi buraya yazın.\nGereğini bilgilerinize arz ederim.' },
    build: v => ({
      kind: 'dilekce', to: v.kime || `${v.okul || 'OKUL'} MÜDÜRLÜĞÜNE`, body: String(v.metin || '').split(/\n+/).map(esc),
      sig: [v.ad, 'Ad Soyad / İmza'], left: [['Adres', v.adres], ['Telefon', v.tel]], ek: v.ek
    })
  }
};

let S = { tpl: 'izin', common: { tarih: today() }, v: {}, ...OA.store.get(KEY, {}) };
OA.freshDate(S.common);
const save = () => OA.store.set(KEY, S);
// Okul adı "… Müdürlüğü" diye yazılsa da (Tutanak'taki gibi) belgede "Müdürlüğü Müdürlüğü" çıkmasın
const okulAdi = s => String(s || '').trim().replace(/\s+m[üu]d[üu]rl[üu][ğg][üu](ne)?$/i, '');
const vals = () => { const v = { ...TEMPLATES[S.tpl].defaults, ...S.common, ...S.v[S.tpl] }; v.okul = okulAdi(v.okul); return v; };

function input([k, label, type, extra]) {
  var _vals$k;
  const v = (_vals$k = vals()[k]) != null ? _vals$k : '';
  if (type === 'textarea') return `<label class="field">${label}<textarea class="input" rows="${k === 'metin' ? 6 : 2}" data-k="${k}">${esc(v)}</textarea></label>`;
  if (type === 'select') return `<label class="field">${label}<select class="input" data-k="${k}">${extra.map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  return `<label class="field">${label}<input class="input" type="${type}" data-k="${k}" value="${esc(v)}" placeholder="${esc(extra || '')}"></label>`;
}

function renderForm() {
  $('#tpls').innerHTML = Object.entries(TEMPLATES).map(([k, t]) => `<button class="tpl ${S.tpl === k ? 'on' : ''}" data-tpl="${k}"><span>${t.ic}</span><b>${t.name}</b><small>${t.desc}</small></button>`).join('');
  const T = TEMPLATES[S.tpl];
  const studs = OA.classes.list().filter(c => c.students.length);
  $('#form').innerHTML = `
    <h2><span><span class="h-ic">${T.ic}</span> ${T.name}</span></h2>
    <div class="stack">
      ${T.student && studs.length ? `<label class="field">📚 Sınıflarımdan öğrenci seç<select class="input" id="pickStu"><option value="">— Öğrenci seçin —</option>${studs.map(c => `<optgroup label="${esc(c.name)}">${c.students.map(s => `<option value="${c.id}|${s.id}">${esc(s.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>` : ''}
      ${T.fields.map(input).join('')}
      <div class="psec"><div class="grid2">${COMMON.map(input).join('')}</div></div>
      <button class="btn sm danger" id="btnReset" style="align-self:flex-start">Bu belgeyi temizle</button>
    </div>`;
}

function renderDoc() {
  const v = vals(), b = TEMPLATES[S.tpl].build(v);
  let html;
  if (b.kind === 'resmi') {
    var _b$ilgi, _b$ekler;
    html = `
      <div class="paper serif doc">
        <div class="hdr">T.C.<br>${v.ilce ? esc(v.ilce.split('/')[0].trim()).toLocaleUpperCase('tr') + ' KAYMAKAMLIĞI<br>' : ''}${ph(v.okul, 'Okul adı')} Müdürlüğü</div>
        <div class="meta"><span><b>Sayı :</b> ${ph(b.meta.sayi, 'sayı')}</span><span>${ph(d(v.tarih), 'tarih')}</span></div>
        <div class="meta"><span><b>Konu :</b> ${ph(b.meta.konu, 'konu')}</span></div>
        <div class="to" style="margin-top:36px">${ph(b.to, 'Kime')}</div>
        ${((_b$ilgi = b.ilgi) != null) && _b$ilgi.length ? `<div class="meta" style="margin-top:14px;display:block"><b>İlgi :</b> ${b.ilgi.length === 1 ? esc(b.ilgi[0]) : b.ilgi.map((x, i) => `<div style="margin-left:18px">${'abcdefgh'[i]}) ${esc(x)}</div>`).join('')}</div>` : ''}
        <div class="body" style="margin-top:20px">${b.body.map(p => `<p>${p}</p>`).join('')}</div>
        <div class="sig"><div class="ln"></div><b>${ph(b.sig[0], 'Ad Soyad')}</b><br>${b.sig[1]}</div>
        ${((_b$ekler = b.ekler) != null) && _b$ekler.length ? `<div class="left"><b>Ek${b.ekler.length > 1 ? 'ler' : ''}:</b>${b.ekler.map((x, i) => `<div>${b.ekler.length > 1 ? i + 1 + '- ' : ''}${esc(x)}</div>`).join('')}</div>` : ''}
        ${b.dagitim ? `<div class="left"><b>Dağıtım:</b><div>${esc(b.dagitim)}</div></div>` : ''}
      </div>`;
  } else {
    html = `
      <div class="paper serif doc">
        <div class="date">${ph(d(v.tarih), 'tarih')}</div>
        ${b.title ? `<div class="to" style="margin-top:30px;text-decoration:underline">${b.title}</div>` : ''}
        <div class="to">${esc(b.to).toLocaleUpperCase('tr')}</div>
        <div class="city">${v.ilce ? esc(v.ilce).toLocaleUpperCase('tr') : ''}</div>
        <div class="body">${b.body.map(p => `<p>${p}</p>`).join('')}</div>
        <div class="sig"><div class="ln"></div><b>${ph(b.sig[0], 'Ad Soyad')}</b><br>${b.sig[1]}</div>
        ${(b.left || []).some(([, x]) => x) ? `<div class="left">${b.left.filter(([, x]) => x).map(([k, x]) => `<div><b>${k}:</b> <span style="white-space:pre-line">${esc(x)}</span></div>`).join('')}</div>` : ''}
        ${b.ek ? `<div class="ek"><b>Ek:</b> ${esc(b.ek)}</div>` : ''}
      </div>`;
  }
  OA.renderPaper($('#stage'), html, { margin: '20mm 22mm' });
}

$('#tpls').addEventListener('click', e => { const b = e.target.closest('[data-tpl]'); if (b) { S.tpl = b.dataset.tpl; save(); renderForm(); renderDoc(); } });
$('#form').addEventListener('input', e => {
  const k = e.target.dataset.k; if (!k) return;
  if (COMMON.some(c => c[0] === k)) { S.common[k] = e.target.value; OA.markDate(S.common, k, e.target.value); }
  else { S.v[S.tpl] = S.v[S.tpl] || {}; S.v[S.tpl][k] = e.target.value; }
  if (k === 'bas' || k === 'bit') {
    const bad = badRange(vals());
    document.querySelectorAll('[data-k="bas"],[data-k="bit"]').forEach(el => el.classList.toggle('bad-in', bad));
    if (bad) OA.toast('Bitiş tarihi başlangıçtan önce olamaz', { ms: 3000 });
  }
  save(); renderDoc();
});
$('#form').addEventListener('change', e => {
  if (e.target.id !== 'pickStu' || !e.target.value) return;
  const [cid, sid] = e.target.value.split('|'), c = OA.classes.get(cid), s = c.students.find(x => x.id === sid);
  S.v[S.tpl] = { ...S.v[S.tpl], ogr: s.name, no: s.no, sinif: c.name };
  save(); renderForm(); renderDoc();
});
$('#form').addEventListener('click', e => {
  if (e.target.id !== 'btnReset') return;
  if (!confirm('Bu belgedeki alanlar temizlensin mi?')) return;
  delete S.v[S.tpl]; save(); renderForm(); renderDoc();
});
$('#btnPrint').onclick = () => { renderDoc(); window.print(); };
renderForm(); renderDoc();
