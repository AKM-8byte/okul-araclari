var _C$active;
// siniflar sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '📚', title: 'Sınıflarım',
  help: {
    key: 'siniflar', emoji: '📚', title: 'Ortak sınıf listeleriniz',
    intro: 'Öğrenci listelerini bir kez girersiniz, tüm araçlar aynı listeyi kullanır. Şu şekilde kullanılır:',
    steps: [
      { icon: '➕', title: 'Sınıf oluşturun', text: '"Yeni sınıf" ile sınıf ekleyin ve adını (ör. 9-A) yazın.' },
      { icon: '👥', title: 'Öğrencileri ekleyin', text: 'Numara, isim ve kız/erkek bilgisini tek tek girin, toplu yapıştırın ya da Excel dosyasından yükleyin. E-Okul\'dan aldığınız listeyi de kullanabilirsiniz.' },
      { icon: '🔗', title: 'Araçlarda kullanın', text: 'Diğer araçlarda "Sınıflarımdan" düğmesi ya da sınıf seçme kutusu bu listeleri getirir.' },
      { icon: '📥', title: 'Yedekleyin', text: 'Listeyi Excel\'e aktararak saklayabilir, başka bir bilgisayara taşıyabilirsiniz.' }
    ]
  }
});

const $ = s => document.querySelector(s);
const esc = OA.esc, toast = OA.toast, C = OA.classes;
let sel = (((_C$active = C.active()) == null) ? void 0 : _C$active.id) || null;
let sortBy = '';

// Kız / Erkek düğmeleri; seçili olana tekrar basmak bilgiyi temizler
const gpick = (v, who) => `<span class="gpick" role="group" aria-label="${esc(who)}">${Object.entries(OA.GENDER).map(([g, t]) =>
  `<button type="button" data-g="${g}" class="${v === g ? 'on' : ''}" aria-pressed="${v === g}">${t}</button>`).join('')}</span>`;
function setPick(el, v) {
  el.querySelectorAll('[data-g]').forEach(b => { const on = b.dataset.g === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}
const countText = c => OA.genderSummary(c.students) || 'Kız/erkek bilgisi girilmemiş';

function renderList() {
  const list = C.list();
  $('#clist').innerHTML = list.length ? list.map(c => `
    <button class="citem ${c.id === sel ? 'on' : ''}" data-id="${c.id}">
      <span class="ci" style="--h:${OA.hue(c.name)}">${esc(c.name.slice(0, 4))}</span>
      <span><b>${esc(c.name)}</b><small>${c.students.length} öğrenci${OA.genderSummary(c.students) ? ' · ' + OA.genderSummary(c.students) : ''}</small></span>
    </button>`).join('') : '<div class="small">Henüz sınıf yok. "+ Yeni sınıf" ile başlayın.</div>';
}

function renderEditor() {
  const c = C.get(sel);
  if (!c) {
    $('#editor').innerHTML = `<div class="empty"><div class="big">🏫</div>Soldan bir sınıf seçin ya da yeni sınıf oluşturun.<br><br><button class="btn primary" data-new-class>+ Yeni sınıf</button></div>`;
    $('#editor').querySelector('[data-new-class]').onclick = newClass;
    return;
  }
  let st = [...c.students];
  if (sortBy === 'no') st.sort((a, b) => (+a.no || 1e9) - (+b.no || 1e9));
  if (sortBy === 'name') st.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  $('#editor').innerHTML = `
    <div class="ed-head">
      <input class="input" id="cname" value="${esc(c.name)}" aria-label="Sınıf adı">
      <span class="chip">${c.students.length} öğrenci</span>
      ${c.students.length ? `<span class="chip" id="gcount">${countText(c)}</span>` : ''}
      <span class="spacer"></span>
      <button class="btn sm" id="btnPaste">📋 Yapıştır</button>
      <button class="btn sm" id="btnXls">📂 Excel'den</button>
      <button class="btn sm" id="btnFrom">🔄 Diğer araçlardan</button>
      <button class="btn sm" id="btnExport">📥 Excel'e aktar</button>
      <button class="btn sm danger" id="btnDel">🗑️ Sınıfı sil</button>
      <input type="file" id="file" accept=".xlsx,.xls,.csv" hidden>
    </div>
    <div class="row add-row">
      <input class="input" id="newNo" placeholder="No" aria-label="Okul numarası" style="width:84px;flex:none">
      <input class="input" id="newName" placeholder="Öğrenci adı yazıp Enter'a basın…" aria-label="Öğrenci adı">
      <span id="newG">${gpick('', 'Yeni öğrenci kız mı erkek mi')}</span>
      <button class="btn" id="btnAdd">Ekle</button>
    </div>
    <div class="twrap">${st.length ? `
      <table class="stu-tbl">
        <thead><tr><th class="ix">#</th><th><button class="btn ghost sm" data-sort="no">No ↕</button></th><th><button class="btn ghost sm" data-sort="name">Ad Soyad ↕</button></th><th>Kız / Erkek</th><th></th></tr></thead>
        <tbody>${st.map((s, i) => `<tr data-id="${s.id}">
          <td class="ix">${i + 1}</td>
          <td class="no"><input value="${esc(s.no)}" data-f="no" aria-label="Okul numarası"></td>
          <td><div class="row" style="flex-wrap:nowrap"><span class="av" style="--h:${OA.hue(s.name)}">${esc(OA.initials(s.name))}</span><input value="${esc(s.name)}" data-f="name" aria-label="Ad soyad"></div></td>
          <td class="g">${gpick(s.cins || '', s.name)}</td>
          <td style="width:40px"><button class="x" data-del title="Sil">✕</button></td></tr>`).join('')}
        </tbody></table>` : '<div class="empty"><div class="big">👥</div>Bu sınıfta henüz öğrenci yok.</div>'}
    </div>`;
  bindEditor(c);
}

// Aynı ad + aynı numara atlanır; aynı adlı farklı numaralı öğrenciler eklenir (bkz. OA.mergeStudents)
function addTo(c, rows) {
  const res = OA.mergeStudents(c.students, rows);
  C.save(c); renderAll();
  return res;
}

function bindEditor(c) {
  var _$, _$2;
  $('#cname').addEventListener('input', e => { c.name = e.target.value; C.save(c); renderList(); });
  ((_$ = $('#editor tbody')) == null) || _$.addEventListener('input', e => {
    const tr = e.target.closest('tr'), s = c.students.find(x => x.id === tr.dataset.id);
    s[e.target.dataset.f] = e.target.value; C.save(c);
  });
  ((_$2 = $('#editor tbody')) == null) || _$2.addEventListener('change', e => {
    if (e.target.dataset.f !== 'name') return;
    const s = c.students.find(x => x.id === e.target.closest('tr').dataset.id);
    s.name = e.target.value = OA.up(e.target.value); C.save(c);
  });
  $('#editor').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.g) {
      const tr = b.closest('tr'), v = b.classList.contains('on') ? '' : b.dataset.g;
      setPick(b.parentElement, v);
      if (!tr) return $('#newName').focus();
      c.students.find(x => x.id === tr.dataset.id).cins = v; C.save(c);
      $('#gcount').textContent = countText(c); renderList();
    } else if (b.dataset.del != null) {
      const s = c.students.find(x => x.id === b.closest('tr').dataset.id);
      if (!confirm(`${s.name} silinsin mi?`)) return;
      c.students = c.students.filter(x => x !== s); C.save(c); renderAll();
    } else if (b.dataset.sort) { sortBy = sortBy === b.dataset.sort ? '' : b.dataset.sort; renderEditor(); }
  };
  const addOne = () => {
    var _$3;
    if (!$('#newName').value.trim()) return;
    const res = addTo(c, [{ no: $('#newNo').value, name: $('#newName').value, cins: ((_$3 = $('#newG .on')) == null) ? void 0 : _$3.dataset.g }]);
    if (res.dup) toast('Bu ad ve numarayla kayıtlı bir öğrenci zaten var. Aynı adlı başka bir öğrenciyse numarasını yazın.', { ms: 5000 });
    $('#newNo').focus();
  };
  $('#btnAdd').onclick = addOne;
  $('#newName').addEventListener('keydown', e => { if (e.key === 'Enter') addOne(); });
  $('#newNo').addEventListener('keydown', e => { if (e.key === 'Enter') $('#newName').focus(); });
  $('#btnDel').onclick = () => {
    var _C$active2;
    if (!confirm(`"${c.name}" sınıfı ve tüm öğrenci listesi silinsin mi?`)) return;
    C.remove(c.id);sel = (((_C$active2 = C.active()) == null) ? void 0 : _C$active2.id) || null;renderAll();
  };
  $('#btnPaste').onclick = () => pasteDialog(c);
  $('#btnFrom').onclick = () => fromTools(c);
  $('#btnXls').onclick = () => $('#file').click();
  $('#file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) readExcel(f, c); };
  $('#btnExport').onclick = () => {
    if (typeof XLSX === 'undefined') return toast('Excel aracı yüklenemedi; sayfayı yenileyip tekrar deneyin');
    const ws = XLSX.utils.aoa_to_sheet([['No', 'Ad Soyad', 'Cinsiyet'], ...c.students.map(s => [s.no, s.name, OA.GENDER[s.cins] || ''])]);
    ws['!cols'] = [{ wch: 8 }, { wch: 28 }, { wch: 10 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Öğrenciler');
    XLSX.writeFile(wb, `${c.name.replace(/[\\/:*?"<>|\s]+/g, '-') || 'sinif'}.xlsx`);
  };
}

function pasteDialog(c) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-back';
  wrap.innerHTML = `
    <div class="modal">
      <div class="modal-hero"><div class="modal-emoji">📋</div><div><div class="eyebrow">Toplu ekle</div><h2>Listeyi yapıştırın</h2></div></div>
      <p class="modal-intro">Her satıra bir öğrenci. Excel'den "No" ve "Ad Soyad" sütunlarını birlikte kopyalarsanız numaralar da alınır. Cinsiyet sütunu (K / E ya da Kız / Erkek) varsa onu da kopyalayabilir, elle yazarken adın sonuna (K) ya da (E) ekleyebilirsiniz.</p>
      <textarea class="input" rows="10" placeholder="123	AHMET YILMAZ	E&#10;124	AYŞE KAYA	K"></textarea>
      <div class="modal-foot" style="margin-top:14px"><button class="btn" data-no>Vazgeç</button><button class="btn primary" data-ok>Ekle</button></div>
    </div>`;
  document.body.appendChild(wrap);
  const ta = wrap.querySelector('textarea'); ta.focus();
  wrap.querySelector('[data-no]').onclick = () => wrap.remove();
  wrap.querySelector('[data-ok]').onclick = () => {
    wrap.remove(); toast(addTo(c, OA.parseStudentLines(ta.value)).msg, { ms: 5000 });
  };
}

function fromTools(c) {
  var _OA$store$get, _OA$store$get2;
  const sira = (((_OA$store$get = OA.store.get('siraAyarlama.v1', null)) == null) ? void 0 : _OA$store$get.students) || [];
  const not = (((_OA$store$get2 = OA.store.get('oa.notCizelgesi', null)) == null) ? void 0 : _OA$store$get2.students) || [];
  if (!sira.length && !not.length) return toast('Diğer araçlarda kayıtlı öğrenci bulunamadı');
  const res = addTo(c, [...not.map(s => ({ no: s.no, name: s.name })), ...sira.map(s => ({ name: s.name, cins: s.cins }))]);
  toast(`${res.msg} (Sınıf Oturma Düzeni ve Not Çizelgesi'nden)`, { ms: 5000 });
}

function readExcel(f, c) {
  if (typeof XLSX === 'undefined') return toast('Excel okuyucu yüklenemedi; sayfayı yenileyip tekrar deneyin');
  const rd = new FileReader();
  rd.onload = ev => {
    try {
      const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }).filter(r => r.some(x => String(x).trim()));
      const col = OA.findStudentColumns(rows);
      if (col.nameCol < 0) return toast('Ad sütunu bulunamadı. İlk satırda "Adı Soyadı" ya da "Adı" ve "Soyadı" başlıkları olmalı.', { ms: 6000 });
      toast(addTo(c, col.data.map(col.student)).msg, { ms: 5000 });
    } catch (err) { console.error(err); toast('Dosya okunamadı: ' + err.message); }
  };
  rd.readAsArrayBuffer(f);
}

function newClass() {
  const c = C.create(`${C.list().length + 1}. Sınıf`);
  sel = c.id; C.setActive(c.id); renderAll();
  $('#cname').select();
}
$('#btnNew').onclick = newClass;
$('#clist').addEventListener('click', e => {
  const b = e.target.closest('[data-id]'); if (!b) return;
  sel = b.dataset.id; C.setActive(sel); renderAll();
});

function renderAll() { renderList(); renderEditor(); }
renderAll();
