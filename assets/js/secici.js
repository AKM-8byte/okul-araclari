var _OA$classes$active, _OA$classes$active2;
// secici sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '🎲', title: 'Rastgele Öğrenci Seçici',
  help: {
    key: 'secici', emoji: '🎲', title: 'Bu bir rastgele öğrenci seçicidir',
    intro: 'Sınıftan adil ve eğlenceli bir şekilde öğrenci seçer. Şu şekilde kullanılır:',
    steps: [
      { icon: '🏫', title: 'Sınıfı seçin', text: 'Üstten Sınıflarım\'daki bir sınıfı seçin ya da "Elle liste yaz" ile isimleri yazın.' },
      { icon: '🙅', title: 'Gelmeyenleri işaretleyin', text: 'Sağdaki listede gelmeyen öğrencinin adına tıklayın; seçime katılmaz.' },
      { icon: '🎲', title: '"Seç!"e basın', text: 'İsimler döner ve biri seçilir. Boşluk tuşuyla da seçebilirsiniz. İsterseniz aynı anda 2-5 kişi seçin.' },
      { icon: '🔁', title: 'Herkese sıra gelsin', text: '"Seçilen tekrar çıkmasın" açıkken herkes seçilene kadar kimse ikinci kez çıkmaz.' },
      { icon: '⛶', title: 'Tahtaya yansıtın', text: '"Tam ekran" ile seçim ekranını büyütün.' }
    ]
  }
});

const KEY = 'oa.secici';
const $ = s => document.querySelector(s);
const esc = OA.esc;
let S = { classId: (((_OA$classes$active = OA.classes.active()) == null) ? void 0 : _OA$classes$active.id) || '__manual', manual: '', count: 1, noRepeat: true, sound: true, absent: {}, picked: [], history: [], ...OA.store.get(KEY, {}) };
// Silinmiş bir sınıf seçili kaldıysa etkin / ilk sınıfa geçilir (yoksa liste boş görünürdü)
if (S.classId !== '__manual' && !OA.classes.get(S.classId)) S.classId = (((_OA$classes$active2 = OA.classes.active()) == null) ? void 0 : _OA$classes$active2.id) || '__manual';
// "Gelmedi" işaretleri yalnızca o gün için geçerlidir; ertesi gün herkes yeniden havuzdadır
if (S.absentDay !== OA.today()) { S.absent = {}; S.absentDay = OA.today(); }
const save = () => OA.store.set(KEY, S);
let rolling = false;

function students() {
  var _OA$classes$get;
  if (S.classId === '__manual') return S.manual.split(/\r?\n/).map(x => x.trim()).filter(Boolean).map((name, i) => ({ id: 'm' + i + name, name, no: '' }));
  return (((_OA$classes$get = OA.classes.get(S.classId)) == null) ? void 0 : _OA$classes$get.students) || [];
}
const pool = () => {
  const present = students().filter(s => !S.absent[s.id]);
  const fresh = present.filter(s => !S.picked.includes(s.id));
  return S.noRepeat ? fresh : present;
};

function renderControls() {
  OA.fillClassSelect($('#cls'), S.classId, { manual: true });
  if (!OA.classes.list().length && S.classId !== '__manual') S.classId = '__manual';
  $('#cls').value = S.classId;
  $('#countSeg').innerHTML = [1, 2, 3, 4, 5].map(n => `<button data-n="${n}" class="${S.count === n ? 'on' : ''}">${n}</button>`).join('');
  $('#noRepeat').checked = S.noRepeat; $('#sound').checked = S.sound;
  $('#manualBox').style.display = S.classId === '__manual' ? '' : 'none';
  $('#manual').value = S.manual;
}
function renderSide() {
  const list = students();
  $('#chips').innerHTML = list.map(s => `
    <button class="schip ${S.absent[s.id] ? 'absent' : ''} ${S.picked.includes(s.id) ? 'picked' : ''}" data-id="${esc(s.id)}" title="${S.absent[s.id] ? 'Gelmedi — eklemek için tıklayın' : 'Gelmedi olarak işaretlemek için tıklayın'}">
      <span class="av" style="--h:${OA.hue(s.name)}">${esc(OA.initials(s.name))}</span>${esc(s.name)}</button>`).join('')
    || '<div class="small">Liste boş. Sınıf seçin ya da isim yazın.</div>';
  const p = pool().length, present = list.filter(s => !S.absent[s.id]).length;
  $('#remain').textContent = S.noRepeat ? `Kalan: ${p} / ${present}` : `${present} öğrenci`;
  $('#hist').innerHTML = S.history.slice().reverse().map(h => `<li><span>${esc(h.names.join(', '))}</span><small>${h.t}</small></li>`).join('') || '<li class="small">Henüz seçim yapılmadı.</li>';
}

// ---------- Ses ----------
let ac;
function beep(freq, dur, type = 'square', vol = .04) {
  if (!S.sound) return;
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  } catch (_unused) {}
}
const chime = () => { [660, 880, 1320].forEach((f, i) => setTimeout(() => beep(f, .35, 'sine', .12), i * 120)); };

function confetti() {
  const colors = ['#fff', '#fde68a', '#bbf7d0', '#bfdbfe', '#fbcfe8'];
  $('#confetti').innerHTML = Array.from({ length: 70 }, (_, i) =>
    `<i style="left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-delay:${Math.random() * .4}s;animation-duration:${1.4 + Math.random()}s"></i>`).join('');
  setTimeout(() => $('#confetti').innerHTML = '', 2600);
}

const pickCard = (s, cls = '') => `
  <div class="pick ${cls}"><div class="big-av">${esc(OA.initials(s.name))}</div><div class="nm">${esc(s.name)}</div>${s.no ? `<div class="no">No: ${esc(s.no)}</div>` : ''}</div>`;

function go() {
  if (rolling) return;
  let p = pool();
  if (S.noRepeat && !p.length && students().some(s => !S.absent[s.id])) {
    OA.toast('Herkes seçildi, liste yeniden başlıyor 🔁'); S.picked = []; p = pool();
  }
  if (!p.length) return OA.toast('Seçilecek öğrenci yok');
  const n = Math.min(S.count, p.length);
  const chosen = OA.shuffle(p).slice(0, n);
  rolling = true; $('#btnGo').disabled = true;
  const box = $('#display');
  let delay = 45, elapsed = 0;
  const step = () => {
    const shown = Array.from({ length: n }, () => p[Math.random() * p.length | 0]);
    box.innerHTML = `<div class="picks ${n > 1 ? 'many' : ''}">${shown.map(s => pickCard(s, 'rolling')).join('')}</div>`;
    beep(900 + Math.random() * 300, .03);
    elapsed += delay; delay *= 1.12;
    if (elapsed < 2300) setTimeout(step, delay);
    else {
      box.innerHTML = `<div class="picks ${n > 1 ? 'many' : ''}">${chosen.map(s => pickCard(s, 'done')).join('')}</div>`;
      chime(); confetti();
      S.picked.push(...chosen.map(s => s.id));
      S.history.push({ names: chosen.map(s => s.name), t: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) });
      S.history = S.history.slice(-50);
      save(); renderSide();
      rolling = false; $('#btnGo').disabled = false;
    }
  };
  step();
}

$('#btnGo').onclick = go;
document.addEventListener('keydown', e => {
  // Boşluk: odak bir düğmedeyse de (ör. "Tam ekran" tıklandıktan sonra) seçim yapılır; yazı kutularında yazı yazılır
  if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    var _document$activeEleme, _document$activeEleme2;
    e.preventDefault();((_document$activeEleme = (_document$activeEleme2 = document.activeElement).blur) == null) || _document$activeEleme.call(_document$activeEleme2);go();
  }
});
$('#cls').addEventListener('change', e => {
  if (e.target.value === '__manage') return;
  S.classId = e.target.value; S.picked = []; S.absent = {};
  if (S.classId !== '__manual') OA.classes.setActive(S.classId);
  save(); renderControls(); renderSide();
});
$('#manual').addEventListener('input', e => { S.manual = e.target.value; save(); renderSide(); });
$('#countSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.count = +b.dataset.n; save(); renderControls(); } });
$('#noRepeat').onchange = e => { S.noRepeat = e.target.checked; save(); renderSide(); };
$('#sound').onchange = e => { S.sound = e.target.checked; save(); };
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('[data-id]'); if (!b) return;
  const id = b.dataset.id;
  S.absent[id] ? delete S.absent[id] : (S.absent[id] = 1);
  save(); renderSide();
});
$('#btnReset').onclick = () => { S.picked = []; save(); renderSide(); $('#display').innerHTML = '<div class="idle"><b>🎲</b>Liste sıfırlandı. Hazır!</div>'; };
$('#btnClearHist').onclick = () => { S.history = []; save(); renderSide(); };
$('#btnFull').onclick = () => {
  var _st$requestFullscreen;
  const st = $('#stage');
  document.fullscreenElement ? document.exitFullscreen() : ((_st$requestFullscreen = st.requestFullscreen) == null) ? void 0 : _st$requestFullscreen.call(st);
};

renderControls();renderSide();
