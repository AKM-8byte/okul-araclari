// index sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({ home: 'index.html', about: true });

const ROLE = { ogrenci: '🎓 Öğrenci', ogretmen: '🧑‍🏫 Öğretmen', mudur: '🏫 Müdür' };
// Araçlar işe göre gruplanır; simgeler yerel Material Symbols yazı tipinden gelir (her cihazda aynı görünür)
const GROUPS = {
  sinif: { title: 'Sınıfta', ic: 'groups', color: '#0d9488' },
  not: { title: 'Not ve sınav', ic: 'scoreboard', color: '#2563eb' },
  plan: { title: 'Planlama', ic: 'calendar_view_week', color: '#7c3aed' },
  belge: { title: 'Belge ve duyuru', ic: 'description', color: '#c2410c' }
};
const TOOLS = [
  { g: 'sinif', href: 'araclar/sira.html', ic: 'chair', title: 'Sınıf Oturma Düzeni', desc: 'Öğrencileri kurallarınıza göre sıralara otomatik yerleştirin; işaretleri tek tıkla gizleyin.', roles: ['ogretmen', 'mudur'] },
  { g: 'sinif', href: 'araclar/yoklama.html', ic: 'fact_check', title: 'Yoklama Çizelgesi', desc: 'Tıklayarak yoklama alın; devamsızlıklar sayılır, sınıra yaklaşanlar uyarılır.', roles: ['ogretmen', 'mudur'] },
  { g: 'sinif', href: 'araclar/secici.html', ic: 'casino', title: 'Rastgele Öğrenci Seçici', desc: 'Animasyonlu, adil öğrenci seçimi. Gelmeyenleri çıkarır, herkese sıra gelir.', roles: ['ogretmen'] },
  { g: 'sinif', href: 'araclar/grup.html', ic: 'groups', title: 'Grup Oluşturucu', desc: 'Sınıfı dengeli gruplara ayırın, ayrı oturması gerekenleri dağıtın, başkan seçin.', roles: ['ogretmen'] },
  { g: 'sinif', href: 'araclar/zamanlayici.html', ic: 'timer', title: 'Sınıf Zamanlayıcı', desc: 'Tahtaya yansıtılabilir büyük geri sayım ve kronometre, sesli uyarı.', roles: ['ogretmen', 'ogrenci'] },
  { g: 'not', href: 'araclar/not-cizelgesi.html', ic: 'table_chart', title: 'Sınıf Not Çizelgesi', desc: 'Her sınıf, ders ve dönem için not çizelgesi; ortalamalar, istatistikler ve Excel çıktısı.', roles: ['ogretmen'] },
  { g: 'not', href: 'araclar/not-hesapla.html', ic: 'calculate', title: 'Not / Ortalama Hesaplayıcı', desc: 'Ders notu, dönem ortalaması, yıl sonu ve ağırlıklı ortalama. Kaç alman gerektiğini de söyler.', roles: ['ogrenci', 'ogretmen'] },
  { g: 'not', href: 'araclar/sinav-puan.html', ic: 'scoreboard', title: 'LGS / YKS Puan Hesaplayıcı', desc: 'Doğru-yanlıştan net ve tahmini LGS, TYT, AYT puanı.', roles: ['ogrenci', 'ogretmen'] },
  { g: 'not', href: 'araclar/sinav-plani.html', ic: 'meeting_room', title: 'Ortak Sınav Oturma Planı', desc: 'Sınıfları salonlara karıştırarak yerleştirin; kapı listesi ve imza çizelgesi hazır.', roles: ['mudur', 'ogretmen'] },
  { g: 'plan', href: 'araclar/ders-programi.html', ic: 'calendar_view_week', title: 'Ders Programı (Okul Geneli)', desc: 'Tüm sınıfların programını öğretmen çakışması olmadan otomatik dağıtın; sınıf, öğretmen ve çarşaf görünümü.', roles: ['mudur', 'ogretmen'] },
  { g: 'plan', href: 'araclar/yillik-plan.html', ic: 'view_timeline', title: 'Yıllık Plan Oluşturucu', desc: 'Ünite ve kazanımları haftalara dağıtın; tatiller, bayramlar ve belirli günler otomatik.', roles: ['ogretmen'] },
  { g: 'plan', href: 'araclar/nobet.html', ic: 'shield_person', title: 'Nöbet Çizelgesi', desc: 'Öğretmen nöbetlerini günlere ve yerlere, haftalar boyunca adil dağıtın.', roles: ['mudur'] },
  { g: 'plan', href: 'araclar/belirli-gunler.html', ic: 'event', title: 'Belirli Gün ve Haftalar', desc: 'Yıl boyu kutlanacak günler, sorumlu öğretmen çizelgesi ve tek tıkla afiş.', roles: ['mudur', 'ogretmen'] },
  { g: 'belge', href: 'araclar/duyuru.html', ic: 'campaign', title: 'Duyuru Afişi', desc: 'Hazır şablonlarla dikkat çekici, yazdırılabilir duyuru afişleri hazırlayın.', roles: ['mudur', 'ogretmen'] },
  { g: 'belge', href: 'araclar/sertifika.html', ic: 'workspace_premium', title: 'Belge ve Sertifika', desc: 'Teşekkür, takdir, katılım belgeleri; tüm sınıfa toplu çıktı.', roles: ['mudur', 'ogretmen'] },
  { g: 'belge', href: 'araclar/resmi-yazi.html', ic: 'mail', title: 'Resmî Yazı ve Dilekçe', desc: 'İzin, veli mazeret, gezi izni, görevlendirme ve genel dilekçe şablonları.', roles: ['mudur', 'ogretmen'] },
  { g: 'belge', href: 'araclar/tutanak.html', ic: 'edit_note', title: 'Toplantı Tutanağı', desc: 'Gündem, görüşmeler, kararlar ve imza tablosuyla resmî tutanak oluşturun.', roles: ['mudur', 'ogretmen'] },
  { g: 'belge', href: 'araclar/katilim.html', ic: 'how_to_reg', title: 'Etkinlik Katılım Listesi', desc: 'Gezi ve törenler için imzalı, veli izinli katılım listesi.', roles: ['mudur', 'ogretmen'] }
];
const esc = OA.esc, $ = s => document.querySelector(s);

const hour = new Date().getHours();
$('#greet').textContent = hour < 6 ? 'İyi geceler 🌙' : hour < 12 ? 'Günaydın ☀️' : hour < 18 ? 'İyi günler 👋' : 'İyi akşamlar 🌆';

let role = OA.store.get('oa.home.role', '');
const norm = s => s.toLocaleLowerCase('tr');
const card = t => `
  <a href="${t.href}" class="tool-card" style="--gc:${GROUPS[t.g].color}">
    <span class="tool-ic"><span class="mi" aria-hidden="true">${t.ic}</span></span>
    <span class="tool-txt"><h3>${t.title}</h3><p>${t.desc}</p></span>
  </a>`;

function render() {
  var _$;
  const q = norm($('#q').value.trim());
  const list = TOOLS.filter(t => (!role || t.roles.includes(role)) && (!q || norm(t.title + ' ' + t.desc).includes(q)));
  $('#tools').innerHTML = list.length ? Object.entries(GROUPS).map(([g, G]) => {
    const items = list.filter(t => t.g === g);
    return items.length ? `<section class="group" style="--gc:${G.color}"><h2 class="group-title"><span class="mi" aria-hidden="true">${G.ic}</span>${G.title}</h2><div class="tools">${items.map(card).join('')}</div></section>` : '';
  }).join('') : '<div class="empty">Aramanıza uyan araç bulunamadı 🙈</div>';
  document.querySelectorAll('#roles button').forEach(b => { b.classList.toggle('on', b.dataset.role === role); b.setAttribute('aria-pressed', b.dataset.role === role); });
  // Süzgeç açıkken bazı araçların gizli olduğu açıkça söylenir (yoksa "araç kayboldu" sanılıyordu)
  const hidden = TOOLS.length - TOOLS.filter(t => !role || t.roles.includes(role)).length;
  $('#filterNote').innerHTML = role && hidden ? `<span>${ROLE[role]} araçları gösteriliyor; ${hidden} araç gizli.</span> <button class="btn sm" id="clearRole">Tümünü göster</button>` : '';
  $('#filterNote').hidden = !(role && hidden);
  ((_$ = $('#clearRole')) == null) || _$.addEventListener(
    'click',
    () => { role = ''; OA.store.set('oa.home.role', role); render(); }
  );
}

// Son kullanılan araçlar: tek tıkla geri dönmek için
function renderRecent() {
  const rec = OA.store.get('oa.home.recent', []).map(p => TOOLS.find(t => t.href.endsWith('/' + p))).filter(Boolean);
  $('#recent').hidden = !rec.length;
  $('#recent').innerHTML = rec.length ? `<span class="rec-label"><span class="mi" aria-hidden="true">history</span>Son kullandıklarınız</span>${rec.map(t => `<a class="rec" href="${t.href}" style="--gc:${GROUPS[t.g].color}"><span class="mi" aria-hidden="true">${t.ic}</span>${t.title}</a>`).join('')}` : '';
}

// Sınıflarım durumu: ilk açılışta "nereden başlanır" rehberi, sonrasında kayıtlı sınıf özeti
const cl = OA.classes.list();
if (cl.length) $('#clsInfo').textContent = `${cl.length} sınıf, ${cl.reduce((n, c) => n + c.students.length, 0)} öğrenci kayıtlı: ${cl.map(c => c.name).join(', ')}`;
else $('#start').hidden = false;

// Hero altında küçük durum satırı: yedek bilgisi
const lastBk = OA.backup.last();
const days = lastBk ? Math.floor((Date.now() - new Date(lastBk)) / 864e5) : null;
// (Yedek eksikse aşağıdaki hatırlatma çıkar; burada yalnızca güncel yedek bilgisi gösterilir)
$('#status').textContent = '🔒 Hesap yok, verileriniz yalnızca bu cihazda.' +
  (OA.backup.hasData() && lastBk && days <= 14 ? ` · 💾 Son yedek ${days ? days + ' gün önce' : 'bugün'}` : '');

// Veri var ama 2 haftadır (ya da hiç) yedek alınmadıysa hatırlat
if (OA.backup.hasData() && (!lastBk || days > 14)) {
  $('#backupNote').innerHTML = `
    <div class="hint" style="justify-content:space-between;flex-wrap:wrap">
      <span>💾 ${lastBk ? 'Son yedeğinizin üzerinden 2 haftadan fazla geçti.' : 'Verileriniz yalnızca bu tarayıcıda duruyor; henüz yedek almadınız.'}</span>
      <button class="btn sm primary" id="bkNow">Şimdi yedek al</button>
    </div>`;
  $('#bkNow').onclick = () => { OA.backup.download(); $('#backupNote').innerHTML = ''; };
}

// Uygulama olarak kurma: Chrome / Edge kendi penceresini açar; diğer tarayıcılar için adım adım anlatım gösterilir
let instEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEvt = e; });
window.addEventListener('appinstalled', () => { $('#instWrap').hidden = true; });
if (matchMedia('(display-mode: standalone)').matches) $('#instWrap').hidden = true;
$('#instLink').onclick = async e => {
  e.preventDefault();
  if (instEvt) { instEvt.prompt(); await instEvt.userChoice; instEvt = null; return; }
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
  const steps = ios
    ? [['📤', 'Paylaş düğmesine dokunun', 'Safari\'de alttaki (iPad\'de üstteki) kare ve yukarı ok simgesi.'], ['➕', '"Ana Ekrana Ekle"yi seçin', 'Listede görünmüyorsa aşağı kaydırın.'], ['✅', '"Ekle"ye dokunun', 'Okul Araçları ana ekranınızda uygulama gibi açılır; internetsiz de çalışır.']]
    : /Firefox/.test(ua) && /Android/.test(ua)
      ? [['⋮', 'Menüyü açın', 'Sağ üstteki üç nokta.'], ['📲', '"Yükle" ya da "Ana ekrana ekle"', 'Firefox sürümüne göre adı değişebilir.'], ['✅', 'Onaylayın', 'Simge ana ekrana eklenir.']]
      : /Firefox/.test(ua)
        ? [['🌐', 'Edge ya da Chrome ile açın', 'Masaüstü Firefox uygulama kurmayı desteklemiyor. Bu adresi Edge veya Chrome\'da açıp tekrar deneyin.'], ['📌', 'Ya da yer imi ekleyin', 'Ctrl+D ile yer imlerine ekleyebilirsiniz; bir kez açıldıktan sonra internetsiz de çalışır.']]
        : [['🔗', 'Adres çubuğundaki "Yükle" simgesine tıklayın', 'Ekran ve aşağı ok ya da artı işaretli simge.'], ['⋮', 'Görünmüyorsa tarayıcı menüsünü açın', '"Uygulamalar → Bu siteyi uygulama olarak yükle" ya da "Okul Araçları\'nı yükle".']];
  const wrap = document.createElement('div');
  wrap.className = 'modal-back';
  wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="inst-t"><div class="modal-hero"><div class="modal-emoji">📲</div><div><div class="eyebrow">Kurulum</div><h2 id="inst-t">Uygulama olarak kur</h2></div></div>
    <ol class="steps">${steps.map(([i, t, p]) => `<li><span class="step-n">${i}</span><div><b>${esc(t)}</b><p>${esc(p)}</p></div></li>`).join('')}</ol>
    <div class="modal-foot" style="justify-content:flex-end"><button class="btn primary" data-ok>Tamam</button></div></div>`;
  document.body.appendChild(wrap);
  const off = OA.onEscape(() => close()), close = () => { off(); wrap.remove(); };
  wrap.querySelector('[data-ok]').onclick = close;
  wrap.addEventListener('click', ev => { if (ev.target === wrap) close(); });
};
$('#bkLink').onclick = e => { e.preventDefault(); OA.backupDialog(); };
$('#abLink').onclick = e => { e.preventDefault(); OA.aboutDialog(); };

$('#q').addEventListener('input', render);
$('#roles').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  role = b.dataset.role; OA.store.set('oa.home.role', role); render();
});
renderRecent(); render();
