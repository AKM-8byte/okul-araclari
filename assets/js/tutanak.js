// tutanak sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '📝', title: 'Toplantı Tutanağı',
  help: {
    key: 'tutanak', emoji: '📝', title: 'Bu bir toplantı tutanağı hazırlama aracıdır',
    intro: 'Kurul ve veli toplantıları için resmî biçimde, imza tablosu hazır bir tutanak oluşturur. Şu şekilde kullanılır:',
    steps: [
      { icon: '🏫', title: 'Genel bilgileri girin', text: 'Okul adı, toplantı türü, tarih, saat ve yeri yazın. Eğitim-öğretim yılı kendiliğinden gelir.' },
      { icon: '👥', title: 'Katılımcıları ekleyin', text: 'Ad soyad ve görevleriyle birlikte ekleyin; başkanı ve yazmanı (raportör) seçin. İmza tablosu bunlardan oluşur.' },
      { icon: '📋', title: 'Gündemi yazın', text: '"Hazır gündem" ile toplantı türüne uygun maddeleri tek tıkla ekleyin, her maddenin altına görüşmeleri yazın.' },
      { icon: '✅', title: 'Kararları ekleyin', text: 'Toplantıda alınan kararları madde madde girin.' },
      { icon: '🖨️', title: 'Yazdırın', text: 'Sağdaki önizleme kâğıtta nasıl görüneceğini gösterir. "Yazdır / PDF" ile çıktı alın ya da PDF kaydedin.' }
    ]
  }
});

const KEY = 'oa.tutanak';
const $ = s => document.querySelector(s);
const esc = OA.esc;
const eduYear = () => { const d = new Date(), y = d.getFullYear(); return d.getMonth() >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`; };
const HAZIR = {
  'Öğretmenler Kurulu': ['Açılış ve yoklama', 'Bir önceki toplantı kararlarının değerlendirilmesi', 'Mevzuat değişikliklerinin okunması', 'Eğitim-öğretim faaliyetlerinin değerlendirilmesi', 'Dilek ve temenniler', 'Kapanış'],
  'Zümre Öğretmenler Kurulu': ['Açılış ve yoklama', 'Bir önceki zümre kararlarının değerlendirilmesi', 'Yıllık planların incelenmesi', 'Ortak sınavların planlanması', 'Dilek ve temenniler', 'Kapanış'],
  'Şube Öğretmenler Kurulu': ['Açılış ve yoklama', 'Sınıfın genel başarı durumunun değerlendirilmesi', 'Öğrencilerin devam-devamsızlık durumları', 'Rehberliğe ihtiyaç duyan öğrencilerin belirlenmesi', 'Dilek ve temenniler', 'Kapanış'],
  'Veli Toplantısı': ['Açılış ve tanışma', 'Okul ve sınıf kurallarının paylaşılması', 'Öğrenci başarı durumlarının değerlendirilmesi', 'Velilerin görüş ve önerileri', 'Kapanış'],
  'Diğer': ['Açılış', 'Dilek ve temenniler', 'Kapanış']
};
const blank = () => ({
  okul: '', tur: 'Öğretmenler Kurulu', turDiger: '', yil: eduYear(), no: '', tarih: OA.today(), saat: '', yer: '',
  kisiler: [{ ad: '', gorev: 'Okul Müdürü', rol: 'Başkan' }, { ad: '', gorev: 'Öğretmen', rol: 'Üye' }],
  gundem: [{ baslik: '', metin: '' }],
  kararlar: ['']
});
let S = OA.store.get(KEY, null) || blank();
OA.freshDate(S);
const save = () => OA.store.set(KEY, S);

function trDate(v) {
  if (!v) return '';
  const d = new Date(v + 'T00:00');
  return isNaN(d) ? v : d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function renderForm() {
  document.querySelectorAll('[data-f]').forEach(el => {
    var _S$el$dataset$f;
    el.value = (_S$el$dataset$f = S[el.dataset.f]) != null ? _S$el$dataset$f : '';
  });
  $('#turDigerWrap').style.visibility = S.tur === 'Diğer' ? 'visible' : 'hidden';
  $('#kisiler').innerHTML = S.kisiler.map((k, i) => `
    <div class="person">
      <input class="input" placeholder="Ad Soyad" value="${esc(k.ad)}" data-l="kisiler" data-i="${i}" data-p="ad">
      <input class="input" placeholder="Görevi" value="${esc(k.gorev)}" data-l="kisiler" data-i="${i}" data-p="gorev">
      <select class="input" data-l="kisiler" data-i="${i}" data-p="rol">${['Başkan', 'Üye', 'Raportör'].map(r => `<option ${k.rol === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
      <button class="x" data-rm="kisiler" data-i="${i}" title="Sil">✕</button>
    </div>`).join('');
  $('#gundem').innerHTML = S.gundem.map((g, i) => `
    <div class="item">
      <div class="item-head"><span class="item-n">${i + 1}</span><input class="input" placeholder="Gündem maddesi" value="${esc(g.baslik)}" data-l="gundem" data-i="${i}" data-p="baslik"></div>
      <textarea class="input" rows="3" placeholder="Bu maddede neler görüşüldü?" data-l="gundem" data-i="${i}" data-p="metin">${esc(g.metin)}</textarea>
      <button class="x" data-rm="gundem" data-i="${i}" title="Sil">✕</button>
    </div>`).join('');
  $('#kararlar').innerHTML = S.kararlar.map((k, i) => `
    <div class="item">
      <div class="item-head"><span class="item-n">${i + 1}</span><textarea class="input" rows="2" placeholder="Alınan karar" data-l="kararlar" data-i="${i}">${esc(k)}</textarea></div>
      <button class="x" data-rm="kararlar" data-i="${i}" title="Sil">✕</button>
    </div>`).join('');
}

function renderDoc() {
  const tur = S.tur === 'Diğer' ? (S.turDiger || 'Toplantı') : S.tur;
  const ph = t => `<span class="placeholder">${t}</span>`;
  const gundem = S.gundem.filter(g => g.baslik || g.metin);
  const kararlar = S.kararlar.filter(k => k.trim());
  const kisiler = S.kisiler.filter(k => k.ad || k.gorev);
  const baskan = kisiler.find(k => k.rol === 'Başkan');
  // Başkan imza tablosunda en sona gelir; kimse imza listesinden düşmez
  const ordered = [...kisiler.filter(k => k.rol !== 'Başkan'), ...kisiler.filter(k => k.rol === 'Başkan')];
  $('#doc').innerHTML = `
    <div class="d-head">
      T.C.<br>${S.okul ? esc(S.okul).toLocaleUpperCase('tr') : ph('OKUL ADI')}<br>
      ${esc(S.yil)} EĞİTİM-ÖĞRETİM YILI
      <div class="tt">${esc(tur).toLocaleUpperCase('tr')} TOPLANTI TUTANAĞI</div>
    </div>
    <table class="meta">
      <tr><td>Toplantı No</td><td>${esc(S.no) || ph('—')}</td><td>Tarih</td><td>${trDate(S.tarih) || ph('—')}</td></tr>
      <tr><td>Toplantı Yeri</td><td>${esc(S.yer) || ph('—')}</td><td>Saat</td><td>${esc(S.saat) || ph('—')}</td></tr>
      <tr><td>Başkan</td><td colspan="3">${baskan ? `${esc(baskan.ad)}${baskan.gorev ? ' (' + esc(baskan.gorev) + ')' : ''}` : ph('Katılımcılardan başkanı seçin')}</td></tr>
      <tr><td>Katılımcılar</td><td colspan="3">${kisiler.length ? kisiler.map(k => esc(k.ad || '…')).join(', ') : ph('Katılımcı ekleyin')}</td></tr>
    </table>

    <h4>GÜNDEM MADDELERİ</h4>
    ${gundem.length ? `<ol>${gundem.map(g => `<li>${esc(g.baslik) || ph('Gündem maddesi')}</li>`).join('')}</ol>` : ph('Gündem maddesi ekleyin')}

    <h4>GÜNDEM MADDELERİNİN GÖRÜŞÜLMESİ</h4>
    ${gundem.length ? gundem.map((g, i) => `
      <div class="g-item"><b>${i + 1}. ${esc(g.baslik)}</b><p>${esc(g.metin) || ph('Görüşmeler yazılmadı.')}</p></div>`).join('') : ph('—')}

    <h4>ALINAN KARARLAR</h4>
    ${kararlar.length ? `<ol>${kararlar.map(k => `<li style="white-space:pre-line">${esc(k)}</li>`).join('')}</ol>` : ph('Karar ekleyin')}

    <div class="signs">${ordered.map(k => `
      <div class="sign"><div class="line"></div><b>${esc(k.ad) || '&nbsp;'}</b><i>${esc(k.gorev)}${k.rol !== 'Üye' ? ` · ${esc(k.rol)}` : ''}</i></div>`).join('')}
    </div>`;
}

const form = document.querySelector('.form-panel');
form.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f) { S[t.dataset.f] = t.value; OA.markDate(S, t.dataset.f, t.value); if (t.dataset.f === 'tur') $('#turDigerWrap').style.visibility = S.tur === 'Diğer' ? 'visible' : 'hidden'; }
  else if (t.dataset.l) {
    const list = S[t.dataset.l], i = +t.dataset.i;
    if (t.dataset.p) list[i][t.dataset.p] = t.value; else list[i] = t.value;
    // Toplantının tek başkanı olur: yeni başkan seçilince önceki başkan üye olur
    if (t.dataset.p === 'rol' && t.value === 'Başkan') {
      const prev = S.kisiler.filter((k, j) => j !== i && k.rol === 'Başkan');
      prev.forEach(k => { k.rol = 'Üye'; });
      if (prev.length) { renderForm(); OA.toast(`${prev.map(k => k.ad || 'Önceki başkan').join(', ')} üye yapıldı (tek başkan olur)`); }
    }
  } else return;
  save(); renderDoc();
});
form.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.add === 'kisi') S.kisiler.push({ ad: '', gorev: 'Öğretmen', rol: 'Üye' });
  else if (b.dataset.add === 'gundem') S.gundem.push({ baslik: '', metin: '' });
  else if (b.dataset.add === 'karar') S.kararlar.push('');
  else if (b.dataset.rm) S[b.dataset.rm].splice(+b.dataset.i, 1);
  else if (b.id === 'btnHazir') {
    const filled = S.gundem.some(g => g.baslik || g.metin);
    if (filled && !confirm('Mevcut gündem maddeleri hazır maddelerle değiştirilsin mi?')) return;
    S.gundem = HAZIR[S.tur].map(baslik => ({ baslik, metin: '' }));
  } else return;
  save(); renderForm(); renderDoc();
});
// Katılımcıları toplu ekleme: yapıştırma ("Ad Soyad<TAB>Görev" ya da "Ad Soyad - Görev") veya diğer araçlardaki öğretmenler
function otherTeachers() {
  var _OA$store$get, _OA$store$get2;
  const dp = (((_OA$store$get = OA.store.get('oa.dersDagitim', null)) == null) ? void 0 : _OA$store$get.teachers) || [], nb = (((_OA$store$get2 = OA.store.get('oa.nobet', null)) == null) ? void 0 : _OA$store$get2.teachers) || [];
  const seen = new Set(), out = [];
  for (const t of [...dp.map(t => ({ ad: t.name, gorev: t.branch ? `${t.branch} Öğretmeni` : 'Öğretmen' })), ...nb.map(t => ({ ad: t.name, gorev: t.brans ? `${t.brans} Öğretmeni` : 'Öğretmen' }))]) {
    const k = OA.up(t.ad); if (!k || seen.has(k)) continue; seen.add(k); out.push(t);
  }
  return out;
}
function addPeople(list) {
  const have = new Set(S.kisiler.map(k => OA.up(k.ad)));
  S.kisiler = S.kisiler.filter(k => k.ad || k.rol === 'Başkan' || k.gorev !== 'Öğretmen'); // boş satırları at
  let n = 0;
  for (const p of list) { if (!p.ad || have.has(OA.up(p.ad))) continue; have.add(OA.up(p.ad)); S.kisiler.push({ ad: p.ad, gorev: p.gorev || 'Öğretmen', rol: 'Üye' }); n++; }
  save(); renderForm(); renderDoc();
  OA.toast(`${n} katılımcı eklendi`);
}
$('#btnKisiPaste').onclick = () => {
  var _wrap$querySelector;
  const others = otherTeachers();
  const wrap = document.createElement('div');
  wrap.className = 'modal-back no-print';
  wrap.innerHTML = `
    <div class="modal">
      <div class="modal-hero"><div class="modal-emoji">👥</div><div><div class="eyebrow">Katılımcılar</div><h2>Toplu ekle</h2></div></div>
      <p class="modal-intro">Her satıra bir kişi yazın. Görevi aynı satıra sekme ya da " - " ile ekleyebilirsiniz (ör. "Ayşe Yılmaz - Matematik Öğretmeni").</p>
      <textarea class="input" rows="9" placeholder="Ayşe Yılmaz - Matematik Öğretmeni&#10;Mehmet Kaya - Türkçe Öğretmeni"></textarea>
      <div class="modal-foot" style="margin-top:14px">
        ${others.length ? `<button class="btn" data-others>🧑‍🏫 Ders Programı / Nöbet'teki ${others.length} öğretmeni ekle</button>` : '<span></span>'}
        <span class="row"><button class="btn" data-no>Vazgeç</button><button class="btn primary" data-ok>Ekle</button></span>
      </div>
    </div>`;
  document.body.appendChild(wrap);
  const ta = wrap.querySelector('textarea');ta.focus();
  const offEsc = OA.onEscape(() => close()), close = () => { offEsc(); wrap.remove(); };
  wrap.querySelector('[data-no]').onclick = close;
  ((_wrap$querySelector = wrap.querySelector('[data-others]')) == null) || _wrap$querySelector.addEventListener('click', () => { close(); addPeople(others); });
  wrap.querySelector('[data-ok]').onclick = () => {
    const rows = ta.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const [ad, gorev = ''] = l.split(/\t| - /).map(x => x.trim()); return { ad, gorev }; });
    close(); addPeople(rows);
  };
};

$('#btnPrint').onclick = () => window.print();
$('#btnNew').onclick = () => {
  if (!confirm('Mevcut tutanak silinip yeni, boş bir tutanak açılsın mı?')) return;
  const keep = { okul: S.okul };
  S = { ...blank(), ...keep }; save(); renderForm(); renderDoc();
};

renderForm(); renderDoc();
