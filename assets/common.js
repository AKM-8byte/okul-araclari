// Okul Araçları — tüm sayfaların ortak yardımcıları
// Eski tarayıcı desteği (ör. akıllı tahtalardaki eski Chromium/Firefox): eksik fonksiyonları tamamlar
if (!Object.fromEntries) Object.fromEntries = function (it) { var o = {}; Array.from(it, function (kv) { o[kv[0]] = kv[1]; }); return o; };
if (!Array.prototype.flatMap) Object.defineProperty(Array.prototype, 'flatMap', { configurable: true, writable: true, value: function (fn, t) { return [].concat.apply([], this.map(fn, t)); } });
(function () {
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (_unused) { return fallback; }
    },
    // Depolama dolarsa (ör. büyük logo/fotoğraf) değişiklik sessizce kaybolmasın: kullanıcıyı bir kez uyarır
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); return true; }
      catch (_unused2) {
        const now = Date.now();
        if (now - (store._warned || 0) > 15000) {
          store._warned = now;
          setTimeout(() => toast('⚠️ Kaydedilemedi: tarayıcı depolaması dolu. Büyük görselleri kaldırın, yedek alıp eski verileri temizleyin.', { ms: 7000 }), 0);
        }
        return false;
      }
    }
  };

  // Seçilen tema sayfa çizilmeden önce uygulanır
  const saved = store.get('oa.theme', null);
  if (saved) document.documentElement.dataset.theme = saved;

  const esc = s => String(s != null ? s : '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Kısa bilgi balonu; ms ile süresi, action ({label, run}) ile bir düğme verilebilir
  function toast(msg, { ms = 2600, action } = {}) {
    let t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div'); t.className = 'toast no-print';
      t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    if (action) {
      const b = document.createElement('button');
      b.className = 'toast-btn'; b.textContent = action.label;
      b.onclick = () => { t.classList.remove('show'); action.run(); };
      t.appendChild(b);
    }
    t.classList.add('show');
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), ms);
  }

  // Pencereler için ortak Escape ile kapatma; kapatınca dinleyiciyi kaldıran fonksiyonu döndürür
  function onEscape(fn) {
    const h = e => { if (e.key === 'Escape') fn(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }

  function toggleTheme() {
    const root = document.documentElement;
    const cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = cur === 'dark' ? 'light' : 'dark';
    store.set('oa.theme', root.dataset.theme);
  }

  const PAGE_ICONS = {
    sira: 'chair', yoklama: 'fact_check', secici: 'casino', grup: 'groups', zamanlayici: 'timer', 'not-cizelgesi': 'table_chart',
    'not-hesapla': 'calculate', 'sinav-puan': 'scoreboard', 'sinav-plani': 'meeting_room', 'ders-programi': 'calendar_view_week',
    'yillik-plan': 'view_timeline', nobet: 'shield_person', 'belirli-gunler': 'event', duyuru: 'campaign', sertifika: 'workspace_premium',
    'resmi-yazi': 'mail', tutanak: 'edit_note', katilim: 'how_to_reg', siniflar: 'school'
  };
  // Sayfanın en üstüne site çubuğunu ekler; help verilirse ❔ düğmesi rehberi açar
  function topbar({ emoji, title, home = '../index.html', help, about } = {}) {
    // Ana sayfadaki "Son kullandıklarınız" için açılan araç kaydedilir
    if (title) {
      const page = location.pathname.split('/').pop();
      store.set('oa.home.recent', [page, ...store.get('oa.home.recent', []).filter(p => p !== page)].slice(0, 4));
    }
    const bar = document.createElement('header');
    bar.className = 'topbar no-print';
    // Başlık simgesi ana sayfadaki araç simgesiyle aynıdır (yerel Material Symbols); bulunamazsa emoji kalır
    const page = location.pathname.split('/').pop().replace('.html', '');
    const ic = PAGE_ICONS[page];
    const head = ic ? `<span class="mi page-ic" aria-hidden="true">${ic}</span>` : emoji ? emoji + ' ' : '';
    bar.innerHTML = `
      <a class="brand" href="${home}" title="Ana sayfa"><img class="brand-ic" src="${home.replace('index.html', '')}assets/icons/icon-192.png" alt=""><span class="brand-txt">Okul Araçları</span></a>
      ${title ? `<span class="crumb">›</span><h1 class="page-title">${head}${esc(title)}</h1>` : ''}
      <span class="spacer"></span>
      ${about ? '<button class="icon-btn" data-about title="Hakkında" aria-label="Hakkında">ℹ️</button>' : ''}
      ${help ? '<button class="icon-btn" data-help title="Nasıl kullanılır?" aria-label="Nasıl kullanılır?">❔</button>' : ''}
      <button class="icon-btn" data-backup title="Yedekle / geri yükle" aria-label="Yedekle / geri yükle">💾</button>
      <button class="icon-btn" data-theme-btn title="Açık / koyu tema" aria-label="Açık / koyu tema">🌗</button>`;
    document.body.prepend(bar);
    // Telefonda önizleme formun çok altında kalır: yazdırma düğmesi olan araçlarda altta sabit bir çubuk çıkar
    setTimeout(() => {
      const pr = document.getElementById('btnPrint'), view = document.querySelector('#stage, #doc, .paper-stage');
      if (!pr || !view || document.querySelector('.mbar')) return;
      const mb = document.createElement('div');
      mb.className = 'mbar no-print';
      mb.innerHTML = '<button class="btn" data-mprev>👁️ Önizleme</button><button class="btn primary" data-mprint>🖨️ Yazdır / PDF</button>';
      mb.querySelector('[data-mprev]').onclick = () => view.scrollIntoView({ behavior: 'smooth', block: 'start' });
      mb.querySelector('[data-mprint]').onclick = () => pr.click();
      document.body.appendChild(mb);
    }, 0);
    bar.querySelector('[data-theme-btn]').onclick = toggleTheme;
    bar.querySelector('[data-backup]').onclick = backupDialog;
    if (about) bar.querySelector('[data-about]').onclick = aboutDialog;
    if (help) {
      bar.querySelector('[data-help]').onclick = () => welcome(help, true);
      welcome(help);
    }
  }

  // İlk girişte "nasıl kullanılır" rehberi; Tamam'a basınca bir daha kendiliğinden açılmaz
  function welcome(opts, force) {
    const seenKey = 'oa.welcome.' + opts.key;
    if (!force && store.get(seenKey, false)) return;
    const wrap = document.createElement('div');
    wrap.className = 'modal-back no-print';
    wrap.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="wl-title">
        <div class="modal-hero">
          <div class="modal-emoji">${opts.emoji}</div>
          <div><div class="eyebrow">Hoş geldiniz!</div><h2 id="wl-title">${esc(opts.title)}</h2></div>
        </div>
        <p class="modal-intro">${esc(opts.intro)}</p>
        <ol class="steps">${opts.steps.map(s => `
          <li><span class="step-n">${s.icon}</span><div><b>${esc(s.title)}</b><p>${esc(s.text)}</p></div></li>`).join('')}
        </ol>
        <div class="modal-foot">
          <span class="small">Bu rehbere sağ üstteki ❔ düğmesinden tekrar ulaşabilirsiniz.</span>
          <button class="btn primary" data-ok>Tamam, başlayalım 🚀</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    const close = () => { store.set(seenKey, true); wrap.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    wrap.querySelector('[data-ok]').onclick = close;
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    wrap.querySelector('[data-ok]').focus();
  }

  // ===== Hakkında mesajı: geliştirici bilgileri (boş bırakılan alanlar görünmez) =====
  const ABOUT = {
    name: 'Ahmet Kayra Maden',
    role: 'Okul Araçları\'nın geliştiricisi',
    school: '',
    email: 'ahmetkayramaden@gmail.com',
    icon: '👨‍💻'   // yuvarlak simgede gösterilir; boşsa addan baş harfler alınır
  };
  function aboutDialog() {
    const wrap = document.createElement('div');
    wrap.className = 'modal-back no-print';
    const who = [ABOUT.role, ABOUT.school].filter(Boolean).map(esc).join(' · ');
    wrap.innerHTML = `
      <div class="modal about-msg" role="dialog" aria-modal="true" aria-labelledby="ab-title">
        <div class="modal-hero">
          <div class="modal-emoji">👋</div>
          <div><div class="eyebrow">Hakkında</div><h2 id="ab-title">Merhaba, hoş geldiniz!</h2></div>
        </div>
        <p>Okul Araçları'nı, okulda her gün tekrar eden işleri kısaltmak için hazırladım. Oturma planı, not çizelgesi, tutanak, afiş, nöbet listesi, dilekçe… Bunların her biri birkaç dakika sürüyor ama hepsi bir araya gelince öğretmenin derse ve öğrenciye ayıracağı zamandan çalıyor.</p>
        <p>Amacım bu yükü hafifletmek: <b>öğretmenler, idareciler ve öğrenciler</b> için Türkiye'deki okul düzenine uygun, kolay ve ücretsiz araçlar sunmak.</p>
        <div class="about-chips">
          <span>🔒 Verileriniz yalnızca bu cihazda kalır</span><span>🆓 Ücretsiz, üyelik yok</span><span>🖨️ Yazdırmaya hazır</span><span>📱 Telefonda da çalışır</span>
        </div>
        <p>Önerileriniz ve bulduğunuz hatalar sitenin gelişmesine yardım eder. Kullandığınız için teşekkür ederim.</p>
        <div class="about-sign">
          <div class="about-av">${ABOUT.icon ? esc(ABOUT.icon) : ABOUT.name ? esc(initials(ABOUT.name)) : '🧑‍🏫'}</div>
          <div><b>${esc(ABOUT.name || 'Okul Araçları geliştiricisi')}</b>${who ? `<small>${who}</small>` : ''}${ABOUT.email ? `<a href="mailto:${esc(ABOUT.email)}">${esc(ABOUT.email)}</a>` : ''}</div>
        </div>
        <div class="modal-foot" style="justify-content:flex-end"><button class="btn primary" data-ok>Kapat</button></div>
      </div>`;
    document.body.appendChild(wrap);
    const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    wrap.querySelector('[data-ok]').onclick = close;
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);
    wrap.querySelector('[data-ok]').focus();
  }

  // Not → harf/derece karşılığı (MEB 5'li sistem)
  function band(score) {
    if (score == null || isNaN(score)) return null;
    if (score >= 85) return { n: 5, label: 'Pekiyi', cls: 'ok' };
    if (score >= 70) return { n: 4, label: 'İyi', cls: 'ok' };
    if (score >= 60) return { n: 3, label: 'Orta', cls: 'info' };
    if (score >= 50) return { n: 2, label: 'Geçer', cls: 'warn' };
    return { n: 1, label: 'Geçmez', cls: 'bad' };
  }

  // MEB: dönem puanı virgülden sonra 4 basamakla hesaplanır; yarım ve üstü kesir bir üst tam sayıya yuvarlanır (69,6 → 70).
  // Takdir / teşekkür için kullanılan ağırlıklı ortalama yuvarlanmaz (84,98 takdir almaz).
  const roundScore = x => x == null || isNaN(x) ? null : Math.floor(+(+x).toFixed(4) + 0.5);
  const fmt = (n, d = 2) => n == null || isNaN(n) ? '—' : (+n.toFixed(d)).toLocaleString('tr-TR');

  let uidN = 0;
  const uid = () => Date.now().toString(36) + (uidN++).toString(36) + Math.random().toString(36).slice(2, 5);
  const up = s => String(s != null ? s : '').trim().replace(/\s+/g, ' ').toLocaleUpperCase('tr');
  const initials = name => {
    var _w$;
    const w = String(name).split(' ').filter(Boolean);return ((((_w$ = w[0]) == null) ? void 0 : _w$[0]) || '?') + (w.length > 1 ? w[w.length - 1][0] : '');
  };
  const hue = name => [...String(name)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
  // Yerel tarih (YYYY-MM-DD). toISOString UTC verdiği için Türkiye'de gece 00-03 arası bir önceki günü yazar.
  const isoLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => isoLocal();
  // Belge tarihi: kullanıcı elle seçmediyse (obj.<key>Elle) her açılışta bugüne çekilir; eski tarihli belge çıkmaz
  const freshDate = (obj, key = 'tarih') => { if (!obj[key + 'Elle'] || !obj[key]) obj[key] = today(); return obj; };
  const markDate = (obj, key, value) => { if (key === 'tarih') obj.tarihElle = !!value && value !== today(); };
  // Fisher-Yates: her sıralama eşit olasılıklı (sort(() => Math.random() - .5) listenin başını kayırır)
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const eduYear = () => { const d = new Date(), y = d.getFullYear(); return d.getMonth() >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`; };
  const trDate = (v, opts = { day: '2-digit', month: '2-digit', year: 'numeric' }) => {
    if (!v) return '';
    const d = new Date(v + 'T00:00');
    return isNaN(d) ? v : d.toLocaleDateString('tr-TR', opts);
  };

  // ---------- Ortak sınıf listeleri: bir kez girilen sınıf tüm araçlarda kullanılır ----------
  const CL_KEY = 'oa.siniflar';
  const classes = {
    data() { return store.get(CL_KEY, null) || { active: null, list: [] }; },
    list() { return this.data().list; },
    get(id) { return this.list().find(c => c.id === id) || null; },
    active() { const d = this.data(); return d.list.find(c => c.id === d.active) || d.list[0] || null; },
    setActive(id) { const d = this.data(); d.active = id; store.set(CL_KEY, d); },
    save(cls) {
      const d = this.data(), i = d.list.findIndex(c => c.id === cls.id);
      if (i >= 0) d.list[i] = cls; else d.list.push(cls);
      store.set(CL_KEY, d);
      return cls;
    },
    remove(id) {
      var _d$list$;
      const d = this.data();d.list = d.list.filter(c => c.id !== id);if (d.active === id) d.active = (((_d$list$ = d.list[0]) == null) ? void 0 : _d$list$.id) || null;store.set(CL_KEY, d);
    },
    create(name, students = []) {
      return this.save({ id: uid(), name: name || 'Yeni Sınıf', students: students.map(s => {
        var _s$no;

        return ({
          id: uid(),
          no: String((_s$no = s.no) != null ? _s$no : '').trim(),
          name: up(s.name),
          cins: parseGender(s.cins)
        });
      }).filter(s => s.name) });
    }
  };

  // ---------- Kız / erkek bilgisi: öğrencide cins alanı 'K', 'E' ya da '' (belirtilmemiş) ----------
  const GENDER = { K: 'Kız', E: 'Erkek' };
  function parseGender(v) {
    const t = up(v).replace(/[().]/g, '');
    return /^(K|KIZ|KADIN|BAYAN)$/.test(t) ? 'K' : /^(E|ERKEK|BAY)$/.test(t) ? 'E' : '';
  }
  // "12 kız · 10 erkek · 2 belirtilmemiş"; hiç bilgi girilmemişse boş döner
  function genderSummary(list) {
    const n = g => list.filter(s => (s.cins || '') === g).length, k = n('K'), e = n('E'), b = n('');
    return k + e ? `${k} kız · ${e} erkek` + (b ? ` · ${b} belirtilmemiş` : '') : '';
  }

  // ---------- Öğrenci listesi içe aktarma (Sınıflarım, Not Çizelgesi, Oturma Düzeni ortak) ----------
  // Yapıştırılan metin: "12<TAB>AHMET<TAB>YILMAZ", "12. Ahmet Yılmaz", "12 Ahmet Yılmaz" ya da yalnızca ad.
  // Cinsiyet ayrı sütunda (K / E / Kız / Erkek) ya da satır sonunda parantez içinde, "(K)" biçiminde olabilir
  function parseStudentLines(text) {
    return String(text).split(/\r?\n/).map(l => {
      const parts = l.split('\t').map(x => x.trim()).filter(Boolean);
      let cins = '';
      const gi = parts.findIndex((p, i) => i > 0 && parseGender(p) && parts.slice(0, i).some(x => !/^\d+$/.test(x)));
      if (gi > 0) cins = parseGender(parts.splice(gi, 1)[0]);
      else if (parts.length) {
        const last = parts[parts.length - 1], par = last.match(/\(([^()]+)\)$/);
        if (par && parseGender(par[1])) { cins = parseGender(par[1]); parts[parts.length - 1] = last.slice(0, par.index).trim(); }
      }
      if (parts.length > 1 && /^\d+$/.test(parts[0])) return { no: parts[0], name: parts.slice(1).join(' '), cins };
      const m = parts.join(' ').match(/^(\d+)[.)\s-]+(.+)$/);
      return m ? { no: m[1], name: m[2], cins } : { name: parts.join(' '), cins };
    }).filter(r => r.name || r.no);
  }
  // Excel satırlarında başlık, ad, soyad ve numara sütunlarını bulur (e-Okul: "Sıra No | Öğrenci No | Adı | Soyadı")
  function findStudentColumns(rows) {
    const isNum = v => v !== '' && v != null && !isNaN(+String(v).replace(',', '.'));
    const low = r => r.map(x => String(x != null ? x : '').toLocaleLowerCase('tr').trim());
    const NAME = /^(ad[ıi]?|ad[ıi]? ?soyad[ıi]?|ad[ıi]? ve soyad[ıi]?|isim|isim soyisim|öğrenci( ad[ıi]?)?|ogrenci( adi)?|öğrencinin ad[ıi]( soyad[ıi])?|name)$/;
    const hi = rows.slice(0, 8).findIndex(r => low(r).some(h => NAME.test(h) || /^soyad/.test(h)));
    const head = hi >= 0 ? low(rows[hi]) : [];
    const data = hi >= 0 ? rows.slice(hi + 1) : rows;
    const width = Math.max(0, ...rows.map(r => r.length));
    // Cinsiyet sütunu: başlığından ya da (başlık yoksa) dolu hücrelerin hepsi K / E / Kız / Erkek olmasından anlaşılır
    let cinsCol = head.findIndex(h => /^(c[iı]ns[iı]yet[iı]?|k[ıi]z ?\/ ?erkek|erkek ?\/ ?k[ıi]z|k ?\/ ?e|e ?\/ ?k)$/.test(h));
    if (cinsCol < 0 && hi < 0) for (let k = 0; k < width && cinsCol < 0; k++) {
      const v = data.map(r => {
        var _r$k;
        return String((_r$k = r[k]) != null ? _r$k : '').trim();
      }).filter(Boolean);
      if (v.length > data.length / 2 && v.every(parseGender)) cinsCol = k;
    }
    const surCol = head.findIndex(h => /^soyad[ıi]?$/.test(h));
    let nameCol = head.findIndex((h, i) => i !== surCol && NAME.test(h));
    if (nameCol < 0) for (let k = 0; k < width && nameCol < 0; k++)
      if (k !== surCol && k !== cinsCol && data.filter(r => {
        var _r$k2;
        return String((_r$k2 = r[k]) != null ? _r$k2 : '').trim() && !isNum(r[k]);
      }).length > data.length / 2) nameCol = k;
    let noCol = head.findIndex(h => /^(no|numara|okul no|okul numaras[ıi]|öğrenci no|ogrenci no|öğrenci numaras[ıi])$/.test(h));
    if (noCol < 0 && hi < 0 && nameCol > 0 && data.every(r => {
      var _r;
      return !String((_r = r[nameCol - 1]) != null ? _r : '').trim() || isNum(r[nameCol - 1]);
    })) noCol = nameCol - 1;
    return { hi, head, data, nameCol, surCol, noCol, cinsCol, isNum,
      student: r => {
        var _r$noCol;

        return ({
          cins: cinsCol >= 0 ? parseGender(r[cinsCol]) : '',
          no: noCol >= 0 ? String((_r$noCol = r[noCol]) != null ? _r$noCol : '').trim() : '',
          name: [r[nameCol], surCol >= 0 ? r[surCol] : ''].map(x => String(x != null ? x : '').trim()).filter(Boolean).join(' ')
        });
      } };
  }
  // Satırları listeye ekler. Aynı ad + aynı numara tekrar sayılıp atlanır; aynı adlı ama farklı numaralı
  // öğrenciler (ör. iki "AYŞE YILMAZ") ayrı eklenir. Numarası ya da cinsiyeti boş kayıtlı öğrenciye bu bilgi gelirse tamamlanır.
  function mergeStudents(list, rows, make = (no, name) => ({ id: uid(), no, name })) {
    let added = 0, dup = 0, bad = 0, filled = 0, gendered = 0;
    for (const r of rows) {
      var _r$no;
      const name = up(r.name), no = String((_r$no = r.no) != null ? _r$no : '').trim(), cins = parseGender(r.cins);
      if (!name || /^\d+$/.test(name)) { bad++; continue; }
      const same = list.filter(s => up(s.name) === name);
      const twin = same.find(s => {
        var _s$no2;
        return String((_s$no2 = s.no) != null ? _s$no2 : '').trim() === no;
      }) || (!no && same[0]);
      if (twin) {
        if (r.sid && !twin.sid) twin.sid = r.sid;
        if (cins && !twin.cins) { twin.cins = cins; gendered++; } else dup++;
        continue;
      }
      const blank = same.find(s => {
        var _s$no3;
        return !String((_s$no3 = s.no) != null ? _s$no3 : '').trim();
      });
      if (blank) { blank.no = no; if (cins && !blank.cins) blank.cins = cins; if (r.sid && !blank.sid) blank.sid = r.sid; filled++; continue; }
      const s = make(no, name);if (r.sid) s.sid = r.sid;if (cins) s.cins = cins;
      list.push(s);added++;
    }
    const msg = `${added} öğrenci eklendi` + (filled ? `, ${filled} numarası tamamlandı` : '') + (gendered ? `, ${gendered} öğrencinin kız/erkek bilgisi tamamlandı` : '') +
      (dup ? `, ${dup} tekrar atlandı (aynı ad ve numara)` : '') + (bad ? `, ${bad} satır okunamadı` : '');
    return { added, dup, bad, filled, gendered, msg };
  }

  // Sınıf seçme penceresi; seçilen sınıfla (ya da vazgeçilirse null ile) çözülür
  function pickClass({ title = 'Sınıf seçin', manage = 'siniflar.html' } = {}) {
    return new Promise(resolve => {
      const list = classes.list();
      const wrap = document.createElement('div');
      wrap.className = 'modal-back no-print';
      wrap.innerHTML = `
        <div class="modal">
          <div class="modal-hero"><div class="modal-emoji">📚</div><div><div class="eyebrow">Sınıflarım</div><h2>${esc(title)}</h2></div></div>
          ${list.length ? `<div class="stack" style="gap:8px">${list.map(c => `
            <button class="btn" data-id="${esc(c.id)}" style="justify-content:space-between;width:100%">
              <span>🏫 ${esc(c.name)}</span><span class="chip">${c.students.length} öğrenci</span></button>`).join('')}</div>`
            : '<p class="modal-intro">Henüz kayıtlı sınıfınız yok. Sınıflarım sayfasından bir kez sınıf listesi oluşturun; tüm araçlar onu kullanabilsin.</p>'}
          <div class="modal-foot" style="margin-top:16px"><a class="btn ghost" href="${manage}">⚙️ Sınıflarımı yönet</a><button class="btn" data-no>Vazgeç</button></div>
        </div>`;
      document.body.appendChild(wrap);
      const off = onEscape(() => done(null));
      const done = v => { off(); wrap.remove(); resolve(v); };
      wrap.querySelector('[data-no]').onclick = () => done(null);
      wrap.addEventListener('click', e => {
        if (e.target === wrap) return done(null);
        const b = e.target.closest('[data-id]');
        if (b) { classes.setActive(b.dataset.id); done(classes.get(b.dataset.id)); }
      });
    });
  }

  // Araçların üstündeki sınıf açılır listesini doldurur
  function fillClassSelect(sel, selectedId, { manual = false, manage = 'siniflar.html' } = {}) {
    const list = classes.list();
    sel.innerHTML = (list.length ? '' : '<option value="">— Kayıtlı sınıf yok —</option>') +
      list.map(c => `<option value="${esc(c.id)}" ${c.id === selectedId ? 'selected' : ''}>🏫 ${esc(c.name)} (${c.students.length})</option>`).join('') +
      (manual ? `<option value="__manual" ${selectedId === '__manual' ? 'selected' : ''}>✍️ Elle liste yaz</option>` : '') +
      '<option value="__manage">⚙️ Sınıflarımı yönet…</option>';
    if (!sel.dataset.bound) {
      sel.dataset.bound = '1';
      sel.addEventListener('change', () => { if (sel.value === '__manage') location.href = manage; });
    }
  }

  // ---------- Kâğıt önizleme + yazdırma ----------
  // html: bir ya da birden çok .paper; stage içinde ölçeklenmiş önizleme gösterilir, yazdırınca sadece kâğıtlar çıkar
  function renderPaper(stage, html, { orient = 'portrait', margin = '14mm' } = {}) {
    let holder = document.querySelector('.print-holder');
    if (!holder) {
      holder = document.createElement('div'); holder.className = 'print-holder';
      document.body.appendChild(holder); document.body.classList.add('has-print');
    }
    holder.innerHTML = html;
    let ps = document.getElementById('oaPage');
    if (!ps) { ps = document.createElement('style'); ps.id = 'oaPage'; document.head.appendChild(ps); }
    ps.textContent = `@page{size:A4 ${orient};margin:${margin}}`;
    if (!stage) return;
    let sc = stage.querySelector('.paper-scaler');
    if (!sc) { sc = document.createElement('div'); sc.className = 'paper-scaler'; stage.appendChild(sc); }
    sc.innerHTML = html;
    fitPaper(stage);
    if (!stage._ro) { stage._ro = new ResizeObserver(() => fitPaper(stage)); stage._ro.observe(stage); }
  }
  function fitPaper(stage) {
    const sc = stage.querySelector('.paper-scaler'); if (!sc) return;
    sc.style.transform = 'none'; sc.style.width = 'max-content'; sc.style.height = '';
    const w = sc.offsetWidth, h = sc.offsetHeight;
    const k = Math.min(1, (stage.clientWidth - 36) / w);
    sc.style.transform = `scale(${k})`;
    sc.style.width = w * k + 'px'; sc.style.height = h * k + 'px';
  }

  // ---------- Yedekle / geri yükle ----------
  // Tüm araç verileri tarayıcıda durduğu için tek bir .json dosyasına alınıp başka cihaza taşınabilir
  const isOurKey = k => k.startsWith('oa.') || k === 'siraAyarlama.v1';
  const backup = {
    keys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (isOurKey(k) && k !== 'oa.lastBackup') out.push(k); } } catch (_unused3) {} return out; },
    hasData() { return this.keys().some(k => !k.startsWith('oa.welcome.') && k !== 'oa.theme' && k !== 'oa.home.role'); },
    last() { return store.get('oa.lastBackup', null); },
    download(name = 'yedek', quiet = false) {
      const data = {};
      for (const k of this.keys()) data[k] = localStorage.getItem(k);
      const blob = new Blob([JSON.stringify({ app: 'okul-araclari', version: 1, date: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `okul-araclari-${name}-${today()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      if (!quiet) { store.set('oa.lastBackup', new Date().toISOString()); toast('Yedek dosyası indirildi 💾'); }
    },
    // Dosyayı okur ve doğrular; onaylanırsa önce mevcut verileri ayrı bir dosyaya indirir, sonra yedeği yazar.
    // Bir kayıt yazılamazsa (depolama dolu) yapılan tüm değişiklikler geri alınır. Yüklenen kayıt sayısını döndürür.
    async restore(file) {
      const fail = msg => { toast(msg, { ms: 8000 }); return 0; };
      if (file.size > 20 * 1024 * 1024) return fail('Dosya çok büyük (20 MB üstü). Okul Araçları yedek dosyaları genellikle 1 MB’tan küçüktür.');
      let json;
      try { json = JSON.parse(await file.text()); }
      catch (_unused4) { return fail('Dosya okunamadı. Adı "okul-araclari-yedek-….json" olan, 💾 Yedek al ile indirdiğiniz dosyayı seçin.'); }
      const data = (json == null) ? void 0 : json.data;
      if (((json == null) ? void 0 : json.app) !== 'okul-araclari' || !data || typeof data !== 'object' || Array.isArray(data))
        return fail('Bu bir Okul Araçları yedek dosyası değil. 💾 Yedek al ile indirdiğiniz .json dosyasını seçin.');
      // Yalnızca bizim anahtarlarımız; her değer geçerli JSON metni olmalı (bozuk değer aracı çökertmesin)
      const keys = Object.keys(data).filter(k => isOurKey(k) && k !== 'oa.lastBackup');
      const bad = keys.filter(k => { if (typeof data[k] !== 'string') return true; try { JSON.parse(data[k]); return false; } catch (_unused5) { return true; } });
      const good = keys.filter(k => !bad.includes(k));
      if (!good.length) return fail('Yedek dosyasında yüklenebilecek veri bulunamadı.');
      const d = json.date ? new Date(json.date) : null;
      const when = d && !isNaN(d) ? d.toLocaleString('tr-TR') : 'tarihi bilinmeyen';
      if (!confirm(`${when} tarihli yedek yüklensin mi?\n\nBu cihazdaki aynı araç verileri (${good.length} kayıt) yedektekilerle değiştirilecek.` +
        (bad.length ? `\n${bad.length} bozuk kayıt atlanacak.` : '') +
        (this.hasData() ? '\n\nGüvenlik için önce bu cihazdaki mevcut veriler "okul-araclari-yuklemeden-once-….json" adıyla indirilecek.' : ''))) return 0;
      if (this.hasData()) this.download('yuklemeden-once', true);
      const prev = Object.fromEntries(good.map(k => [k, localStorage.getItem(k)]));
      try { for (const k of good) localStorage.setItem(k, data[k]); }
      catch (_unused6) {
        for (const k of good) { try { prev[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, prev[k]); } catch (_unused7) {} }
        return fail('Yedek yüklenemedi: tarayıcı depolaması dolu ya da kapalı. Hiçbir veri değiştirilmedi.');
      }
      toast(`Yedek yüklendi (${good.length} kayıt) ✔`);
      return good.length;
    },
    // Dosya seçtirip geri yükler; bitince sayfayı yeniler
    pickAndRestore() {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = '.json,application/json';
      inp.onchange = async () => { if (inp.files[0] && (await backup.restore(inp.files[0]))) setTimeout(() => location.reload(), 900); };
      inp.click();
    }
  };

  function backupDialog() {
    const last = backup.last();
    const wrap = document.createElement('div');
    wrap.className = 'modal-back no-print';
    wrap.innerHTML = `
      <div class="modal">
        <div class="modal-hero"><div class="modal-emoji">💾</div><div><div class="eyebrow">Verilerim</div><h2>Yedekle / Geri yükle</h2></div></div>
        <p class="modal-intro">Sınıf listeleri, notlar, programlar ve tüm araç ayarları yalnızca bu tarayıcıda saklanır. Tarayıcı verileri silinirse kaybolmasın diye ara sıra yedek alın; yedek dosyasıyla başka bilgisayara da taşıyabilirsiniz.</p>
        <ol class="steps">
          <li><span class="step-n">⬇️</span><div><b>Yedek al</b><p>Tüm verileri tek bir dosya olarak indirir. ${last ? `Son yedek: ${new Date(last).toLocaleString('tr-TR')}` : 'Henüz hiç yedek alınmadı.'}</p></div></li>
          <li><span class="step-n">⬆️</span><div><b>Yedekten geri yükle</b><p>Daha önce indirdiğiniz yedek dosyasını seçin. Bu cihazdaki aynı veriler yedektekilerle değiştirilir.</p></div></li>
        </ol>
        <div class="modal-foot"><button class="btn" data-no>Kapat</button><span class="row"><button class="btn" data-restore>⬆️ Geri yükle</button><button class="btn primary" data-dl>⬇️ Yedek al</button></span></div>
      </div>`;
    document.body.appendChild(wrap);
    const off = onEscape(() => close());
    const close = () => { off(); wrap.remove(); };
    wrap.querySelector('[data-no]').onclick = close;
    wrap.querySelector('[data-dl]').onclick = () => { backup.download(); close(); };
    wrap.querySelector('[data-restore]').onclick = () => { close(); backup.pickAndRestore(); };
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  }

  window.OA = { store, esc, toast, onEscape, roundScore, today, isoLocal, freshDate, markDate, shuffle, topbar, welcome, aboutDialog, toggleTheme, band, fmt, uid, up, initials, hue, eduYear, trDate, classes, GENDER, parseGender, genderSummary, parseStudentLines, findStudentColumns, mergeStudents, pickClass, fillClassSelect, renderPaper, backup, backupDialog };
})();

// PWA: çevrimdışı çalışma için service worker kaydı (yalnızca http/https üzerinde)
(function () {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  const src = document.currentScript && document.currentScript.src;
  if (!src) return;
  // Yeni sürüm arka planda kurulunca kullanıcıya "Yenile" düğmeli bir bildirim gösterilir
  const hadController = !!navigator.serviceWorker.controller;
  let shown = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || shown || !window.OA) return;
    shown = true;
    OA.toast('✨ Okul Araçları güncellendi.', { ms: 15000, action: { label: 'Yenile', run: () => location.reload() } });
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('../sw.js', src)).then(r => r.update()).catch(() => {});
  });
})();
