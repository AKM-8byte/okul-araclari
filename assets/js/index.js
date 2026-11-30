// index sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({ home: 'index.html', about: true });

const ROLE = { ogrenci: '🎓 Öğrenci', ogretmen: '🧑‍🏫 Öğretmen', mudur: '🏫 Müdür' };
const TOOLS = [
  { href: 'araclar/sira.html', ic: '🪑', title: 'Sınıf Oturma Düzeni', desc: 'Öğrencileri kurallarınıza göre sıralara otomatik yerleştirin; işaretleri tek tıkla gizleyin.', roles: ['ogretmen', 'mudur'] },
  { href: 'araclar/not-hesapla.html', ic: '🧮', title: 'Not / Ortalama Hesaplayıcı', desc: 'Ders notu, dönem ortalaması, yıl sonu ve ağırlıklı ortalama. Kaç alman gerektiğini de söyler.', roles: ['ogrenci', 'ogretmen'] },
  { href: 'araclar/not-cizelgesi.html', ic: '📊', title: 'Sınıf Not Çizelgesi', desc: 'Sınıf listesiyle notları girin; ortalamalar, istatistikler ve Excel çıktısı hazır.', roles: ['ogretmen'] },
  { href: 'araclar/duyuru.html', ic: '📢', title: 'Duyuru Afişi', desc: 'Hazır şablonlarla dikkat çekici, yazdırılabilir duyuru afişleri hazırlayın.', roles: ['mudur', 'ogretmen'] },
  { href: 'araclar/tutanak.html', ic: '📝', title: 'Toplantı Tutanağı', desc: 'Gündem, görüşmeler, kararlar ve imza tablosuyla resmî tutanak oluşturun.', roles: ['mudur', 'ogretmen'] },
  { href: 'araclar/yillik-plan.html', ic: '🗂️', title: 'Yıllık Plan Oluşturucu', desc: 'Ünite ve kazanımları haftalara dağıtın; tatiller ve belirli günler otomatik, yazdırma ve Excel.', roles: ['ogretmen'] },
  { href: 'araclar/belirli-gunler.html', ic: '📅', title: 'Belirli Gün ve Haftalar', desc: 'Yıl boyu kutlanacak günler, sorumlu öğretmen çizelgesi ve tek tıkla afiş.', roles: ['mudur', 'ogretmen'] },
  { href: 'araclar/yoklama.html', ic: '📋', title: 'Yoklama Çizelgesi', desc: 'Tıklayarak yoklama alın; devamsızlıklar sayılır, sınıra yaklaşanlar uyarılır.', roles: ['ogretmen', 'mudur'] },
  { href: 'araclar/sinav-plani.html', ic: '🏛️', title: 'Ortak Sınav Oturma Planı', desc: 'Sınıfları salonlara karıştırarak yerleştirin; kapı listesi ve imza çizelgesi hazır.', roles: ['mudur', 'ogretmen'] },
  { href: 'araclar/secici.html', ic: '🎲', title: 'Rastgele Öğrenci Seçici', desc: 'Animasyonlu, adil öğrenci seçimi. Gelmeyenleri çıkarır, herkese sıra gelir.', roles: ['ogretmen'] },
  { href: 'araclar/grup.html', ic: '👥', title: 'Grup Oluşturucu', desc: 'Sınıfı dengeli gruplara ayırın, ayrı oturması gerekenleri dağıtın, başkan seçin.', roles: ['ogretmen'] },
  { href: 'araclar/zamanlayici.html', ic: '⏳', title: 'Sınıf Zamanlayıcı', desc: 'Tahtaya yansıtılabilir büyük geri sayım ve kronometre, sesli uyarı.', roles: ['ogretmen', 'ogrenci'] },
  { href: 'araclar/ders-programi.html', ic: '🗓️', title: 'Ders Programı (Okul Geneli)', desc: 'Tüm sınıfların programını öğretmen çakışması olmadan otomatik dağıtın; sınıf, öğretmen ve çarşaf görünümü.', roles: ['mudur', 'ogretmen'] },
  { href: 'araclar/sinav-puan.html', ic: '🎯', title: 'LGS / YKS Puan Hesaplayıcı', desc: 'Doğru-yanlıştan net ve tahmini LGS, TYT, AYT puanı.', roles: ['ogrenci', 'ogretmen'] },
  { href: 'araclar/nobet.html', ic: '🛡️', title: 'Nöbet Çizelgesi', desc: 'Öğretmen nöbetlerini günlere ve yerlere adil dağıtın.', roles: ['mudur'] },
  { href: 'araclar/resmi-yazi.html', ic: '✉️', title: 'Resmî Yazı ve Dilekçe', desc: 'İzin, veli mazeret, gezi izni, görevlendirme ve genel dilekçe şablonları.', roles: ['mudur', 'ogretmen'] },
  { href: 'araclar/sertifika.html', ic: '🏅', title: 'Belge ve Sertifika', desc: 'Teşekkür, takdir, katılım belgeleri; tüm sınıfa toplu çıktı.', roles: ['mudur', 'ogretmen'] },
  { href: 'araclar/katilim.html', ic: '✅', title: 'Etkinlik Katılım Listesi', desc: 'Gezi ve törenler için imzalı, veli izinli katılım listesi.', roles: ['mudur', 'ogretmen'] }
];

const hour = new Date().getHours();
document.getElementById('greet').textContent =
  hour < 6 ? 'İyi geceler 🌙' : hour < 12 ? 'Günaydın ☀️' : hour < 18 ? 'İyi günler 👋' : 'İyi akşamlar 🌆';

let role = OA.store.get('oa.home.role', '');
const norm = s => s.toLocaleLowerCase('tr');

function render() {
  const q = norm(document.getElementById('q').value.trim());
  const list = TOOLS.filter(t => (!role || t.roles.includes(role)) && (!q || norm(t.title + ' ' + t.desc).includes(q)));
  document.getElementById('tools').innerHTML = list.map(t => `
    <${t.soon ? 'div' : `a href="${t.href}"`} class="tool-card${t.soon ? ' soon' : ''}">
      <div class="row" style="justify-content:space-between">
        <span class="tool-ic">${t.ic}</span>
        ${t.soon ? '<span class="chip">Yakında</span>' : '<span class="go">Aç →</span>'}
      </div>
      <h3>${t.title}</h3>
      <p>${t.desc}</p>
      <div class="roles">${t.roles.map(r => `<span class="chip">${ROLE[r]}</span>`).join('')}</div>
    </${t.soon ? 'div' : 'a'}>`).join('') || '<div class="empty">Aramanıza uyan araç bulunamadı 🙈</div>';
  document.querySelectorAll('#roles button').forEach(b => b.classList.toggle('on', b.dataset.role === role));
}

const cl = OA.classes.list();
if (cl.length) document.getElementById('clsInfo').textContent = `${cl.length} sınıf, ${cl.reduce((n, c) => n + c.students.length, 0)} öğrenci kayıtlı: ${cl.map(c => c.name).join(', ')}`;

let instEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEvt = e; document.getElementById('instWrap').hidden = false; });
window.addEventListener('appinstalled', () => { document.getElementById('instWrap').hidden = true; });
document.getElementById('instLink').onclick = async e => { e.preventDefault(); if (!instEvt) return; instEvt.prompt(); await instEvt.userChoice; instEvt = null; document.getElementById('instWrap').hidden = true; };
document.getElementById('bkLink').onclick = e => { e.preventDefault(); OA.backupDialog(); };
document.getElementById('abLink').onclick = e => { e.preventDefault(); OA.aboutDialog(); };

// Veri var ama 2 haftadır (ya da hiç) yedek alınmadıysa hatırlat
const lastBk = OA.backup.last();
if (OA.backup.hasData() && (!lastBk || Date.now() - new Date(lastBk) > 14 * 864e5)) {
  document.getElementById('backupNote').innerHTML = `
    <div class="hint" style="justify-content:space-between;flex-wrap:wrap">
      <span>💾 ${lastBk ? 'Son yedeğinizin üzerinden 2 haftadan fazla geçti.' : 'Verileriniz yalnızca bu tarayıcıda duruyor; henüz yedek almadınız.'}</span>
      <button class="btn sm primary" id="bkNow">Şimdi yedek al</button>
    </div>`;
  document.getElementById('bkNow').onclick = () => { OA.backup.download(); document.getElementById('backupNote').innerHTML = ''; };
}

document.getElementById('q').addEventListener('input', render);
document.getElementById('roles').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  role = b.dataset.role; OA.store.set('oa.home.role', role); render();
});
render();
