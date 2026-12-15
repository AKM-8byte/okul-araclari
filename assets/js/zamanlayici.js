// zamanlayici sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '⏳', title: 'Sınıf Zamanlayıcı',
  help: {
    key: 'zamanlayici', emoji: '⏳', title: 'Bu bir sınıf zamanlayıcısıdır',
    intro: 'Etkinlik, sınav ya da grup çalışması için tahtaya yansıtılabilir büyük bir sayaç. Şu şekilde kullanılır:',
    steps: [
      { icon: '⏱️', title: 'Süreyi seçin', text: 'Hazır sürelerden birine tıklayın ya da dakika/saniye yazıp "Ayarla"ya basın.' },
      { icon: '▶', title: 'Başlatın', text: '"Başlat" ya da boşluk tuşu ile başlatıp duraklatın. "+1 dk" ile süre ekleyin.' },
      { icon: '🎨', title: 'Renklere dikkat', text: 'Son 1 dakikada sayaç sarıya, son 10 saniyede kırmızıya döner; süre dolunca alarm çalar.' },
      { icon: '⛶', title: 'Tahtaya yansıtın', text: 'Tam ekran düğmesi ya da F tuşu ile sayacı büyütün. Kronometre sekmesinde tur da kaydedebilirsiniz.' }
    ]
  }
});

const KEY = 'oa.zamanlayici';
const $ = s => document.querySelector(s);
const PRESETS = [1, 2, 3, 5, 10, 15, 20, 30, 40];
const CIRC = 2 * Math.PI * 140;
let S = { mode: 'down', dur: 300, label: '', sound: true, ...OA.store.get(KEY, {}) };
const save = () => OA.store.set(KEY, S);
// Çalışma durumu: geri sayımda kalan ms, kronometrede geçen ms; çalışırken başlangıç zamanına göre hesaplanır
// Zaman duvar saatine (Date.now) göre tutulur: sayfa yenilense ya da sekme arka planda kalsa da sayaç doğru devam eder
let running = false, base = 0, startedAt = 0, laps = [], alarmed = false, raf;
const saveRun = () => { S.run = { running, base, startedAt, mode: S.mode }; save(); };

const fmt = ms => {
  const t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s).padStart(2, '0');
};
const fmtUp = ms => { const cs = Math.floor(ms / 10) % 100; return fmt(Math.floor(ms / 1000) * 1000) + ',' + String(cs).padStart(2, '0'); };
const now = () => running ? (S.mode === 'down' ? base - (Date.now() - startedAt) : base + (Date.now() - startedAt)) : base;

let ac;
function beep(freq, dur, vol = .15) {
  if (!S.sound) return;
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  } catch (_unused) {}
}
const alarm = () => { for (let r = 0; r < 3; r++) [0, 1, 2].forEach(i => setTimeout(() => beep(i % 2 ? 660 : 990, .25), r * 900 + i * 220)); };

function draw() {
  const v = now(), t = $('#timer');
  if (S.mode === 'down') {
    const left = Math.max(0, v);
    $('#time').textContent = fmt(left);
    $('#fg').style.strokeDashoffset = CIRC * (1 - left / Math.max(1, S.dur * 1000));
    t.classList.toggle('warn', left > 10000 && left <= 60000 && S.dur > 60);
    t.classList.toggle('danger', left > 0 && left <= 10000);
    if (running && left <= 0) {
      running = false; base = 0; t.classList.add('done'); $('#sub').textContent = 'Süre doldu! ⏰';
      if (!alarmed) { alarmed = true; alarm(); }
      saveRun(); updateBtns();
      if (document.hidden) document.title = '⏰ Süre doldu! · Sınıf Zamanlayıcı';
    }
    if (running && left > 0 && left <= 10000 && Math.ceil(left / 1000) !== draw.lastTick) { draw.lastTick = Math.ceil(left / 1000); beep(880, .08, .08); }
  } else {
    $('#time').textContent = fmtUp(v);
    $('#fg').style.strokeDashoffset = CIRC * (1 - (v % 60000) / 60000);
    t.classList.remove('warn', 'danger');
  }
  if (running && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
}
// Sekme arka plandayken ya da pencere küçültülmüşken requestAnimationFrame durur; süre dolumu bu aralıklı
// kontrolle her durumda yakalanır ve alarm zamanında çalar (rAF yalnızca akıcı görüntü içindir)
setInterval(() => { if (running) draw(); }, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { document.title = TITLE; draw(); } });
const TITLE = document.title;

function updateBtns() {
  $('#btnStart').textContent = running ? '⏸ Duraklat' : (S.mode === 'down' && base <= 0 ? '▶ Yeniden' : '▶ Başlat');
  $('#btnSound').textContent = S.sound ? '🔊' : '🔇';
  $('#btnPlus').style.display = S.mode === 'down' ? '' : 'none';
  $('#btnLap').style.display = S.mode === 'up' ? '' : 'none';
  $('#presets').style.display = $('#custom').style.display = S.mode === 'down' ? '' : 'none';
  $('#laps').innerHTML = S.mode === 'up' ? laps.map((l, i) => `<li><span>${i + 1}. tur</span><span>${fmtUp(l - (laps[i - 1] || 0))}</span><span>${fmtUp(l)}</span></li>`).reverse().join('') : '';
  if (!$('#timer').classList.contains('done')) $('#sub').textContent = S.mode === 'down' ? `${fmt(S.dur * 1000)} süre` : 'Kronometre';
}

function reset() {
  running = false; cancelAnimationFrame(raf); alarmed = false; laps = [];
  base = S.mode === 'down' ? S.dur * 1000 : 0;
  $('#timer').classList.remove('done', 'warn', 'danger');
  saveRun(); updateBtns(); draw();
}
function toggle() {
  if (S.mode === 'down' && base <= 0) reset();
  if (running) { base = now(); running = false; cancelAnimationFrame(raf); }
  else { try { ac = ac || new AudioContext(); ac.resume(); } catch (_unused2) {} startedAt = Date.now(); running = true; }
  $('#timer').classList.remove('done');
  saveRun(); updateBtns(); draw();
}
function setDur(sec) { S.dur = Math.max(1, Math.min(180 * 60, sec)); save(); $('#mm').value = Math.floor(S.dur / 60); $('#ss').value = S.dur % 60; reset(); }

$('#presets').innerHTML = PRESETS.map(m => `<button data-m="${m}">${m} dk</button>`).join('');
$('#presets').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setDur(+b.dataset.m * 60); });
$('#btnSet').onclick = () => setDur((+$('#mm').value || 0) * 60 + (+$('#ss').value || 0));
$('#btnStart').onclick = toggle;
$('#btnReset').onclick = () => confirmReset() && reset();
const confirmReset = () => !running || confirm('Çalışan sayaç sıfırlansın mı?');
$('#btnPlus').onclick = () => { if (running) base += 60000; else base = Math.max(0, base) + 60000; if (base / 1000 > S.dur) S.dur = Math.ceil(base / 1000); $('#timer').classList.remove('done'); alarmed = false; saveRun(); draw(); updateBtns(); };
$('#btnLap').onclick = () => { if (running) { laps.push(now()); updateBtns(); } };
$('#btnSound').onclick = () => { S.sound = !S.sound; save(); updateBtns(); };
$('#btnFull').onclick = () => {
  var _$$requestFullscreen, _$;
  document.fullscreenElement ? document.exitFullscreen() : ((_$$requestFullscreen = (_$ = $('#timer')).requestFullscreen) == null) ? void 0 : _$$requestFullscreen.call(_$);
};
$('#label').value = S.label;
$('#label').addEventListener('input', e => { S.label = e.target.value; save(); });
$('#modeSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.mode = b.dataset.mode; save();
  document.querySelectorAll('#modeSeg button').forEach(x => x.classList.toggle('on', x.dataset.mode === S.mode));
  reset();
});
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  // Odaktaki düğme bırakılır; yoksa boşluk hem kısayolu hem düğmeyi tetikleyip iki kez çalışırdı
  if (e.code === 'Space') {
    var _document$activeEleme, _document$activeEleme2;
    e.preventDefault();((_document$activeEleme = (_document$activeEleme2 = document.activeElement).blur) == null) || _document$activeEleme.call(_document$activeEleme2);toggle();
  }
  else if ((e.key === 'r' || e.key === 'R') && confirmReset()) reset();
  else if (e.key === 'f' || e.key === 'F') $('#btnFull').click();
});

$('#fg').style.strokeDasharray = CIRC;
document.querySelectorAll('#modeSeg button').forEach(x => x.classList.toggle('on', x.dataset.mode === S.mode));
$('#mm').value = Math.floor(S.dur / 60); $('#ss').value = S.dur % 60;
reset.restore = S.run;
reset();
// Sayfa yenilendiyse (ya da kapatılıp açıldıysa) çalışan / duraklatılmış sayaç kaldığı yerden sürer
if (reset.restore && reset.restore.mode === S.mode && (reset.restore.running || reset.restore.base !== base)) {
  ({ running, base, startedAt } = reset.restore);
  // Süre çok önce dolduysa (sayfa sonradan açıldı) alarm çalmadan "doldu" gösterilir
  if (S.mode === 'down' && running && now() < -60000) alarmed = true;
  saveRun(); updateBtns(); draw();
}
