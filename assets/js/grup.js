var _OA$classes$active, _OA$classes$active2;
// grup sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '👥', title: 'Grup Oluşturucu',
  help: {
    key: 'grup', emoji: '👥', title: 'Bu bir grup oluşturma aracıdır',
    intro: 'Sınıfınızı birkaç saniyede dengeli gruplara ayırır. Şu şekilde kullanılır:',
    steps: [
      { icon: '🏫', title: 'Sınıfı seçin', text: 'Sınıflarım\'dan bir sınıf seçin ya da isimleri elle yazın. Gelmeyenlerin üstüne tıklayın.' },
      { icon: '🔢', title: 'Grup sayısını belirleyin', text: 'Kaç grup olacağını ya da her grupta kaç kişi olacağını seçin.' },
      { icon: '⚙️', title: 'Kuralları ekleyin', text: 'Ayrı oturması gereken (🔹) öğrencileri farklı gruplara dağıtın, aynı grupta olmaması gereken ikilileri ekleyin, başkan seçtirin.' },
      { icon: '🔀', title: '"Grupları Oluştur"a basın', text: 'Beğenmezseniz tekrar basın. Öğrencileri sürükleyerek gruplar arasında taşıyabilir, ⭐ ile başkanı değiştirebilirsiniz.' },
      { icon: '🖨️', title: 'Paylaşın', text: 'Tam ekranla tahtaya yansıtın, yazdırın ya da metin olarak kopyalayıp mesajla gönderin.' }
    ]
  }
});

const KEY = 'oa.grup';
const $ = s => document.querySelector(s);
const esc = OA.esc;
const COLORS = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#ef4444', '#0ea5e9', '#eab308', '#ec4899', '#14b8a6', '#6366f1', '#84cc16', '#f43f5e'];
const FUN = [['🦁', 'Aslanlar'], ['🦅', 'Kartallar'], ['🐬', 'Yunuslar'], ['🐯', 'Kaplanlar'], ['🦉', 'Baykuşlar'], ['🐼', 'Pandalar'], ['🦊', 'Tilkiler'], ['🐧', 'Penguenler'], ['🦒', 'Zürafalar'], ['🐢', 'Kaplumbağalar'], ['🐝', 'Arılar'], ['🦋', 'Kelebekler']];
let S = { classId: (((_OA$classes$active = OA.classes.active()) == null) ? void 0 : _OA$classes$active.id) || '__manual', manual: '', mode: 'count', num: 4, fun: true, leader: true, splitTalk: false, absent: {}, pairs: [], groups: [], ...OA.store.get(KEY, {}) };
// Silinmiş bir sınıf seçili kaldıysa etkin / ilk sınıfa geçilir (yoksa liste boş görünürdü)
if (S.classId !== '__manual' && !OA.classes.get(S.classId)) S.classId = (((_OA$classes$active2 = OA.classes.active()) == null) ? void 0 : _OA$classes$active2.id) || '__manual';
// "Gelmedi" işaretleri yalnızca o gün için geçerlidir; ertesi gün herkes yeniden havuzdadır
if (S.absentDay !== OA.today()) { S.absent = {}; S.absentDay = OA.today(); }
const save = () => OA.store.set(KEY, S);

function students() {
  var _OA$classes$get;
  if (S.classId === '__manual') return S.manual.split(/\r?\n/).map(x => x.trim()).filter(Boolean).map((name, i) => ({ id: 'm' + i + name, name }));
  return (((_OA$classes$get = OA.classes.get(S.classId)) == null) ? void 0 : _OA$classes$get.students) || [];
}
const byId = () => Object.fromEntries(students().map(s => [s.id, s]));
const talkers = () => {
  var _OA$store$get;
  return new Set(((((_OA$store$get = OA.store.get('siraAyarlama.v1', null)) == null) ? void 0 : _OA$store$get.students) || []).filter(s => s.talk).map(s => OA.up(s.name)));
};

// ---------- Kenar çubuğu ----------
function renderSide() {
  if (!OA.classes.list().length && S.classId !== '__manual') S.classId = '__manual';
  OA.fillClassSelect($('#cls'), S.classId, { manual: true });
  $('#manual').style.display = S.classId === '__manual' ? '' : 'none';
  $('#manual').value = S.manual;
  const list = students();
  $('#chips').innerHTML = list.map(s => `<button class="schip ${S.absent[s.id] ? 'absent' : ''}" data-id="${esc(s.id)}">${esc(s.name)}</button>`).join('') || '<span class="small">Liste boş.</span>';
  document.querySelectorAll('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  $('#num').value = S.num;
  const present = list.filter(s => !S.absent[s.id]).length;
  const g = S.mode === 'count' ? Math.min(S.num, present) : Math.ceil(present / Math.max(1, S.num));
  $('#numHint').textContent = present ? (S.mode === 'count' ? `grup → her grupta ~${Math.floor(present / Math.max(1, g))}-${Math.ceil(present / Math.max(1, g))} kişi` : `kişi → ${g} grup`) : '';
  $('#fun').checked = S.fun; $('#leader').checked = S.leader; $('#splitTalk').checked = S.splitTalk;
  const opts = '<option value="">Öğrenci…</option>' + list.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
  $('#pa').innerHTML = opts; $('#pb').innerHTML = opts;
  const map = byId();
  S.pairs = S.pairs.filter(([a, b]) => map[a] && map[b]);
  $('#pairs').innerHTML = S.pairs.map(([a, b], i) => `<div class="pair"><span>${esc(map[a].name)} ⇹ ${esc(map[b].name)}</span><button class="x" data-i="${i}">✕</button></div>`).join('') || '<div class="small">Yok</div>';
}

// ---------- Grup oluşturma ----------
function make() {
  const list = students().filter(s => !S.absent[s.id]);
  if (list.length < 2) return OA.toast('Grup oluşturmak için en az 2 öğrenci gerekli');
  const g = Math.max(1, Math.min(list.length, S.mode === 'count' ? S.num : Math.ceil(list.length / Math.max(1, S.num))));
  const shuffle = OA.shuffle;
  const talk = talkers();
  const isTalk = s => S.splitTalk && talk.has(OA.up(s.name));
  // Ayrı oturmalılar önce sırayla dağıtılır, sonra diğerleri; böylece gruplar hem eşit hem dengeli olur
  const order = [...shuffle(list.filter(isTalk)), ...shuffle(list.filter(s => !isTalk(s)))];
  const groups = Array.from({ length: g }, () => []);
  order.forEach((s, i) => groups[i % g].push(s.id));
  // Ayrı tutulacak ikililer için takas ile düzelt
  const where = () => Object.fromEntries(groups.flatMap((m, gi) => m.map(id => [id, gi])));
  const conflicts = () => { const w = where(); return S.pairs.filter(([a, b]) => w[a] != null && w[a] === w[b]); };
  for (let t = 0; t < 400 && conflicts().length; t++) {
    const [a] = conflicts()[0], w = where(), ga = w[a];
    const gb = (ga + 1 + (Math.random() * (g - 1) | 0)) % g;
    const cand = groups[gb][Math.random() * groups[gb].length | 0];
    if (cand == null || isTalk(byId()[a]) !== isTalk(byId()[cand])) continue;
    groups[ga][groups[ga].indexOf(a)] = cand; groups[gb][groups[gb].indexOf(cand)] = a;
  }
  const funNames = shuffle([...FUN]);
  S.groups = groups.map((m, i) => ({
    name: S.fun ? funNames[i % FUN.length][1] : `${i + 1}. Grup`,
    emoji: S.fun ? funNames[i % FUN.length][0] : '',
    color: COLORS[i % COLORS.length],
    members: m,
    leader: S.leader ? m[Math.random() * m.length | 0] : null
  }));
  save(); renderGroups();
  const c = conflicts().length;
  if (c) OA.toast(`${c} ikili aynı grupta kalmak zorunda kaldı`);
}

function renderGroups() {
  var _OA$classes$get2;
  const map = byId();
  $('#printHead').textContent = `${S.classId === '__manual' ? '' : ((((_OA$classes$get2 = OA.classes.get(S.classId)) == null) ? void 0 : _OA$classes$get2.name) || '') + ' · '}Gruplar`;
  if (!S.groups.length) {
    $('#groups').innerHTML = '<div class="empty"><div class="big">👥</div>Ayarları yapıp "Grupları Oluştur"a basın.</div>';
    return;
  }
  $('#groups').innerHTML = `<div class="groups">${S.groups.map((g, gi) => `
    <div class="gcard" data-g="${gi}" style="--gc:${g.color}">
      <div class="ghead">${g.emoji ? `<span class="ge">${g.emoji}</span>` : ''}<input value="${esc(g.name)}" data-gname="${gi}" aria-label="Grup adı"><span class="cnt">${g.members.length} kişi</span></div>
      <ul class="members">${g.members.filter(id => map[id]).map(id => `
        <li class="mem ${g.leader === id ? 'leader' : ''}" draggable="true" data-id="${esc(id)}">
          <span class="av" style="--h:${OA.hue(map[id].name)}">${esc(OA.initials(map[id].name))}</span>${esc(map[id].name)}
          <span class="star ${g.leader === id ? 'on' : ''}" data-star title="Grup başkanı yap">⭐</span></li>`).join('')}
      </ul>
    </div>`).join('')}</div>`;
}

// ---------- Etkileşim ----------
$('#cls').addEventListener('change', e => {
  if (e.target.value === '__manage') return;
  S.classId = e.target.value; S.absent = {}; S.groups = []; S.pairs = [];
  if (S.classId !== '__manual') OA.classes.setActive(S.classId);
  save(); renderSide(); renderGroups();
});
$('#manual').addEventListener('input', e => { S.manual = e.target.value; save(); renderSide(); });
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('[data-id]'); if (!b) return;
  S.absent[b.dataset.id] ? delete S.absent[b.dataset.id] : (S.absent[b.dataset.id] = 1);
  save(); renderSide();
});
$('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.mode = b.dataset.mode; save(); renderSide(); } });
$('#num').addEventListener('input', e => { S.num = Math.max(1, Math.min(20, +e.target.value || 1)); save(); renderSide(); });
for (const k of ['fun', 'leader', 'splitTalk']) $('#' + k).onchange = e => { S[k] = e.target.checked; save(); };
$('#btnPair').onclick = () => {
  const a = $('#pa').value, b = $('#pb').value;
  if (!a || !b || a === b) return OA.toast('İki farklı öğrenci seçin');
  if (!S.pairs.some(p => p.includes(a) && p.includes(b))) S.pairs.push([a, b]);
  save(); renderSide();
};
$('#pairs').addEventListener('click', e => { if (e.target.dataset.i != null) { S.pairs.splice(+e.target.dataset.i, 1); save(); renderSide(); } });
$('#btnMake').onclick = make;

const gw = $('#groups');
gw.addEventListener('input', e => { if (e.target.dataset.gname) { S.groups[+e.target.dataset.gname].name = e.target.value; save(); } });
gw.addEventListener('click', e => {
  if (e.target.dataset.star == null) return;
  const li = e.target.closest('.mem'), g = S.groups[+li.closest('.gcard').dataset.g];
  g.leader = g.leader === li.dataset.id ? null : li.dataset.id; save(); renderGroups();
});
gw.addEventListener('dragstart', e => { const li = e.target.closest('.mem'); if (li) e.dataTransfer.setData('text/plain', li.dataset.id); });
gw.addEventListener('dragover', e => { const c = e.target.closest('.gcard'); if (c) { e.preventDefault(); c.classList.add('over'); } });
gw.addEventListener('dragleave', e => { const c = e.target.closest('.gcard'); if (c && !c.contains(e.relatedTarget)) c.classList.remove('over'); });
gw.addEventListener('drop', e => {
  const c = e.target.closest('.gcard'); if (!c) return;
  e.preventDefault(); c.classList.remove('over');
  const id = e.dataTransfer.getData('text/plain'), to = S.groups[+c.dataset.g];
  for (const g of S.groups) { g.members = g.members.filter(x => x !== id); if (g.leader === id && g !== to) g.leader = null; }
  to.members.push(id); save(); renderGroups();
});

$('#btnCopy').onclick = async () => {
  if (!S.groups.length) return OA.toast('Önce grupları oluşturun');
  const map = byId();
  const txt = S.groups.map(g => `${g.emoji ? g.emoji + ' ' : ''}${g.name}\n` + g.members.filter(id => map[id]).map(id => `- ${map[id].name}${g.leader === id ? ' ⭐' : ''}`).join('\n')).join('\n\n');
  try { await navigator.clipboard.writeText(txt); OA.toast('Gruplar panoya kopyalandı'); } catch (_unused) { OA.toast('Kopyalanamadı'); }
};
$('#btnFull').onclick = () => {
  var _w$requestFullscreen;
  const w = $('#groupsWrap');document.fullscreenElement ? document.exitFullscreen() : ((_w$requestFullscreen = w.requestFullscreen) == null) ? void 0 : _w$requestFullscreen.call(w);
};
$('#btnPrint').onclick = () => window.print();

renderSide();renderGroups();
