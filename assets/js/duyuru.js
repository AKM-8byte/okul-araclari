var _document$fonts, _document$fonts2;
// duyuru sayfasının kodu (CSP için satır içi script yerine ayrı dosya)
OA.topbar({
  emoji: '📢', title: 'Duyuru Afişi',
  help: {
    key: 'duyuru2', emoji: '📢', title: 'Bu bir duyuru afişi stüdyosudur',
    intro: 'Panoya asılacak, birbirinden farklı afişler tasarlarsınız. Şu şekilde kullanılır:',
    steps: [
      { icon: '🧩', title: 'Bir şablonla başlayın', text: 'Üstteki galeride her şablon farklı bir düzende; birine tıklayın. "Sadece tasarımı uygula" yazdıklarınızı korur.' },
      { icon: '📝', title: 'İçeriği yazın', text: 'Başlık, tarih/saat aralığı, yer, ek bilgiler, program, QR kod, logo ve fotoğraf ekleyin. Başlıkta *kelime* yazarak vurgulayın.' },
      { icon: '🎲', title: 'Sürpriz ve öneriler', text: '"Sürpriz tasarım" her basışta bambaşka bir afiş üretir; "6 öneri göster" içeriğiniz için altı farklı tasarımı yan yana gösterir.' },
      { icon: '🧭', title: '10 farklı düzen', text: 'Klasik, Bölünmüş, Dergi, Bilet, Minimal, Kart, Rozet, Defter, Mantar pano ve Çapraz şerit arasından seçin; zemin, süs, renk ve yazı tiplerini dilediğiniz gibi değiştirin.' },
      { icon: '✋', title: 'Afişin üzerinde düzenleyin', text: 'Yazılara çift tıklayıp yerinde değiştirin; "Öğeleri taşı" ile sürükleyin, "Ekle" sekmesinden serbest yazı ve çıkartma ekleyin.' },
      { icon: '↶', title: 'Rahatça deneyin', text: 'Geri al / ileri al ile her değişikliği geri dönebilirsiniz; beğendiğiniz tasarımı ⭐ ile kaydedin.' },
      { icon: '🖨️', title: 'Yazdırın', text: '"Yazdır / PDF" ile basın ya da PDF olarak kaydedin. İçerik uzarsa yazılar kendiliğinden küçülüp afişe sığar.' }
    ]
  }
});

const KEY = 'oa.duyuru';
const $ = s => document.querySelector(s);
const esc = OA.esc;
const yearsOfRepublic = new Date().getFullYear() - 1923;

// ---------------- Seçenek listeleri ----------------
const FONTS = {
  nunito: ['Yuvarlak', '"Nunito"'], baloo: ['Eğlenceli', '"Baloo 2"'], fredoka: ['Yumuşak', '"Fredoka"'], archivo: ['Kalın', '"Archivo Black"'],
  bebas: ['Afiş', '"Bebas Neue"'], righteous: ['Retro', '"Righteous"'], playfair: ['Zarif', '"Playfair Display"'], merri: ['Klasik', '"Merriweather"'],
  caveat: ['El yazısı', '"Caveat"'], patrick: ['Kara kalem', '"Patrick Hand"'], pacifico: ['Şirin', '"Pacifico"']
};
const BODY_FONTS = { nunito: ['Yuvarlak', '"Nunito"'], fredoka: ['Yumuşak', '"Fredoka"'], merri: ['Klasik', '"Merriweather"'], times: ['Resmî', '"Times New Roman"'], patrick: ['El yazısı', '"Patrick Hand"'] };
const PAIRS = [['Neşeli', 'baloo', 'nunito'], ['Güçlü', 'archivo', 'nunito'], ['Zarif', 'playfair', 'merri'], ['Afiş', 'bebas', 'nunito'], ['Defter', 'caveat', 'patrick'],
  ['Yumuşak', 'fredoka', 'fredoka'], ['Retro', 'righteous', 'nunito'], ['Resmî', 'merri', 'times'], ['Şirin', 'pacifico', 'nunito']];
const LAYOUTS = { klasik: 'Klasik', bolunmus: 'Bölünmüş', dergi: 'Dergi', bilet: 'Bilet', minimal: 'Minimal', kart: 'Kart', rozet: 'Rozet', defter: 'Defter', pano: 'Pano', serit: 'Şerit', gazete: 'Gazete', rota: 'Rota', tahta: 'Kara tahta', kolaj: 'Kolaj' };
const GROUNDS = { duz: 'Düz', gecis: 'Işıltılı', izgara: 'Kareli kâğıt', defter: 'Çizgili defter', mantar: 'Mantar pano', kraft: 'Kraft kâğıt' };
const DECOS = { yok: 'Yok', daire: 'Daireler', leke: 'Lekeler', dalga: 'Dalgalar', geo: 'Geometrik', isin: 'Işınlar', yildiz: 'Yıldızlar', karalama: 'Karalama' };
const PATTERNS = { duz: 'Desensiz', nokta: 'Noktalı', cizgi: 'Çizgili', kare: 'Kareli', dalga: 'Dalgalı', konfeti: 'Konfeti', yildiz: 'Yıldızlı' };
const EMOJI_POS = { rozet: '⭕ Ana simge', baslik: '🔤 Başlığın yanında', kose: '📐 Köşelerde', filigran: '🖼️ Arka planda büyük' };
const SHOWS = { logo: 'Logo', org: 'Kurum adı', kicker: 'Üst etiket', sub: 'Alt başlık', photo: 'Fotoğraf', info: 'Tarih/saat/yer', extras: 'Ek bilgiler', callout: 'Vurgu şeridi', text: 'Açıklama', program: 'Program', qr: 'QR kod', foot: 'Alt şerit / imza', count: 'Geri sayım' };
// [ad, vurgu1, vurgu2, yazı, zemin]
const PALETTES = [
  ['Gün batımı', '#fb923c', '#f43f5e', '#3b1d10', '#ffffff'], ['Okyanus', '#38bdf8', '#2563eb', '#0f1e3d', '#ffffff'], ['Orman', '#4ade80', '#15803d', '#052e16', '#ffffff'],
  ['Lavanta', '#c084fc', '#7c3aed', '#2e1065', '#ffffff'], ['Şeker', '#f9a8d4', '#db2777', '#500724', '#fff7fb'], ['Limon', '#facc15', '#ea580c', '#422006', '#fffdf5'],
  ['Turkuaz', '#2dd4bf', '#0d9488', '#042f2e', '#f8fffe'], ['Bordo', '#ef4444', '#991b1b', '#2a0a0a', '#fffaf7'], ['Mürekkep', '#818cf8', '#4338ca', '#1e1b4b', '#ffffff'],
  ['Toprak', '#e0a96d', '#9a3412', '#2b1a0e', '#fbf6ef'], ['Kömür', '#94a3b8', '#1e293b', '#0f172a', '#ffffff'], ['Nane', '#86efac', '#0891b2', '#083344', '#f7fffb'],
  ['Gece', '#38bdf8', '#f472b6', '#f8fafc', '#0f172a'], ['Siyah altın', '#fbbf24', '#f59e0b', '#fefce8', '#141414'], ['Neon', '#a3e635', '#22d3ee', '#ecfeff', '#18181b'], ['Kadife', '#fb7185', '#c084fc', '#fdf4ff', '#2e1065']
];
const EMOJIS = ['📢', '📣', '📝', '📚', '📖', '✏️', '🎓', '🏆', '🥇', '🎉', '🎊', '🎈', '🎁', '🌸', '🌻', '🍎', '💐', '❤️', '⭐', '✨',
  '🇹🇷', '🕊️', '🚌', '🏕️', '⚽', '🏀', '🏐', '🎵', '🎭', '🎨', '🧪', '🔬', '💻', '🌍', '🌱', '♻️', '🧁', '⚠️', '⏰', '📅', '👨‍👩‍👧', '🧑‍🏫', '🏫', '🎤', '🤖'];
const ICONS = ['campaign', 'notifications', 'info', 'warning', 'school', 'menu_book', 'auto_stories', 'edit_note', 'history_edu', 'calendar_month', 'schedule', 'location_on',
  'emoji_events', 'workspace_premium', 'military_tech', 'star', 'favorite', 'celebration', 'cake', 'redeem', 'groups', 'family_restroom', 'diversity_3', 'volunteer_activism',
  'directions_bus', 'hiking', 'park', 'local_florist', 'eco', 'recycling', 'music_note', 'mic', 'theater_comedy', 'palette', 'brush', 'photo_camera', 'science', 'biotech',
  'computer', 'public', 'flag', 'sports_soccer', 'sports_basketball', 'sports_volleyball', 'pool', 'restaurant', 'psychology', 'health_and_safety', 'attach_money', 'child_care'];
const PHRASES = ['Katılımlarınızı rica ederiz.', 'Tüm velilerimiz davetlidir.', 'Öğrencilerimizin dikkatine!', 'Ayrıntılı bilgi için sınıf öğretmeninize başvurunuz.', 'Hepinizi bekliyoruz!', 'Kayıtlar sınırlı sayıdadır.', 'Okul formasıyla gelinmesi gerekmektedir.', 'Bilgilerinize sunulur.'];
// Seçmeli düğme grupları: grup kimliği = ayar adı
const SEGS = ['header', 'patArea', 'align', 'orient', 'titleColor', 'bodyFont', 'infoStyle', 'border', 'footStyle', 'iconType', 'iconColor', 'hlStyle', 'photoShape', 'photoFilter', 'cdStyle'];
// "Tasarım" sayılan ayarlar: sürpriz, öneri, kaydedilen tasarımlar ve "sadece tasarımı uygula" bunları değiştirir
const DESIGN_KEYS = ['layout', 'c1', 'c2', 'ink', 'paper', 'ground', 'deco', 'seed', 'pattern', 'patArea', 'patOpacity', 'header', 'font', 'bodyFont', 'titleSize', 'textSize',
  'titleColor', 'titleUpper', 'titleShadow', 'titleOutline', 'tilt', 'letter', 'hlStyle', 'infoStyle', 'rad', 'border', 'footStyle', 'align', 'iconColor', 'emojiPos', 'photoShape', 'photoFilter'];
const CONTENT_KEYS = { kicker: '', title: '', sub: '', text: '', callout: '', extras: [], program: [] };
const clone = o => JSON.parse(JSON.stringify(o));

// ---------------- Şablonlar: her biri farklı düzende ----------------
const pal = name => { const p = PALETTES.find(x => x[0] === name); return { c1: p[1], c2: p[2], ink: p[3], paper: p[4] }; };
const D = (layout, palName, o = {}) => ({ layout, ...pal(palName), ground: 'duz', deco: 'yok', seed: 7, pattern: 'duz', patArea: 'ust', patOpacity: 100, header: 'dalga',
  font: 'nunito', bodyFont: 'nunito', titleSize: 64, textSize: 23, titleColor: 'c2', titleUpper: false, titleShadow: false, titleOutline: false, tilt: 0, letter: 0,
  hlStyle: 'marker', infoStyle: 'cerceve', rad: 20, border: 'yok', footStyle: 'acik', align: 'center', iconColor: 'c2', emoji: '📢', emojiPos: ['rozet'], ...o });
const CATS = { '': 'Tümü', okul: '🏫 Okul', ozel: '🎖️ Özel Günler', etkinlik: '🎉 Etkinlik' };
const TEMPLATES = [
  { id: 'genel', cat: 'okul', name: 'Genel Duyuru', c: { kicker: 'DUYURU', title: 'Önemli *Duyuru*', sub: 'Tüm öğrenci ve velilerimizin dikkatine', text: 'Duyuru metninizi buraya yazın.' },
    d: D('serit', 'Gün batımı', { font: 'archivo', deco: 'geo', titleSize: 70, hlStyle: 'renk', emoji: '📢' }) },
  { id: 'veli', cat: 'okul', name: 'Veli Toplantısı', c: { kicker: 'DAVET', title: 'Veli *Toplantısı*', sub: 'Sayın velilerimiz, toplantımıza davetlisiniz', text: 'Öğrencilerimizin akademik gelişimi ve dönem planlaması hakkında bilgilendirme yapılacaktır.',
      program: [{ time: '14.00', text: 'Açılış ve okul müdürünün konuşması' }, { time: '14.20', text: 'Dönem planı ve sınav takvimi' }, { time: '14.45', text: 'Sınıf öğretmenleriyle görüşmeler' }] },
    d: D('bolunmus', 'Okyanus', { font: 'fredoka', deco: 'daire', titleSize: 66, emoji: '👨‍👩‍👧', infoStyle: 'yumusak', footStyle: 'cizgi' }) },
  { id: 'sinav', cat: 'okul', name: 'Sınav Duyurusu', c: { kicker: 'SINAV TAKVİMİ', title: 'Ortak Sınav *Duyurusu*', sub: 'Tüm şubeler için', text: 'Öğrencilerimizin sınav saatinden 15 dakika önce sınıflarında hazır bulunmaları gerekmektedir.',
      extras: [{ ic: '✏️', label: 'Yanınızda olsun', value: 'Kurşun kalem, silgi' }, { ic: '⏱️', label: 'Süre', value: '40 dakika' }] },
    d: D('minimal', 'Mürekkep', { font: 'archivo', ground: 'izgara', titleSize: 62, titleColor: 'ink', hlStyle: 'kutu', emoji: '📝', iconType: 'icon', icon: 'edit_note' }) },
  { id: 'karne', cat: 'okul', name: 'Karne Töreni', c: { kicker: 'TÖREN', title: 'Karne *Töreni*', sub: 'Bir dönemin emeğini birlikte kutluyoruz', text: 'Tüm öğrencilerimizin ve velilerimizin törenimize katılımını bekliyoruz.' },
    d: D('dergi', 'Siyah altın', { font: 'playfair', bodyFont: 'merri', deco: 'yildiz', titleSize: 74, hlStyle: 'renk', emoji: '🎓', infoStyle: 'kapsul', footStyle: 'cizgi' }) },
  { id: 'kitap', cat: 'okul', name: 'Kitap Fuarı', c: { kicker: 'OKUMA ŞENLİĞİ', title: 'Kitap *Fuarı*', sub: 'Okudukça büyüyoruz!', text: 'Okul bahçemizde kurulacak kitap fuarına tüm öğrencilerimiz davetlidir. Kitap takası köşemize okuduğunuz kitapları getirebilirsiniz.' },
    d: D('defter', 'Orman', { font: 'caveat', bodyFont: 'patrick', ground: 'defter', titleSize: 92, titleColor: 'c2', hlStyle: 'marker', emoji: '📚', textSize: 26, infoStyle: 'yumusak', rad: 4 }) },
  { id: 'uyari', cat: 'okul', name: 'Önemli Uyarı', c: { kicker: 'ÖNEMLİ', title: '*Dikkat!*', sub: 'Lütfen okuyunuz', text: 'Uyarı metninizi buraya yazın.' },
    d: D('serit', 'Limon', { font: 'bebas', titleSize: 120, titleColor: 'ink', hlStyle: 'kutu', border: 'kalin', deco: 'geo', emoji: '⚠️', infoStyle: 'dolu', rad: 6 }) },
  { id: 'cumhuriyet', cat: 'ozel', name: '29 Ekim', c: { kicker: '29 EKİM CUMHURİYET BAYRAMI', title: `Cumhuriyetimizin ${yearsOfRepublic}. Yılı Kutlu Olsun!`, sub: 'Egemenlik kayıtsız şartsız milletindir', text: 'Cumhuriyet Bayramı kutlama programımıza tüm öğrenci ve velilerimiz davetlidir.' },
    d: D('klasik', 'Bordo', { header: 'egik', font: 'merri', bodyFont: 'merri', pattern: 'yildiz', deco: 'isin', titleSize: 58, emoji: '🇹🇷', border: 'ince' }) },
  { id: 'anma', cat: 'ozel', name: '10 Kasım Anma', c: { kicker: 'SAYGI VE ÖZLEMLE', title: '10 Kasım Atatürk\'ü Anma Töreni', sub: 'Ulu Önder Gazi Mustafa Kemal Atatürk\'ü vefatının yıl dönümünde anıyoruz', text: 'Saat 09.05\'te saygı duruşunun ardından okulumuzun konferans salonunda anma programı düzenlenecektir.' },
    d: D('minimal', 'Kömür', { font: 'playfair', bodyFont: 'merri', titleSize: 56, titleColor: 'ink', emoji: '🇹🇷', emojiPos: [], footStyle: 'cizgi' }) },
  { id: 'cocuk', cat: 'ozel', name: '23 Nisan', c: { kicker: '23 NİSAN', title: 'Ulusal Egemenlik ve *Çocuk Bayramımız* Kutlu Olsun!', sub: 'Dünya çocuklarına armağan', text: 'Bayram coşkusunu gösterilerimiz, şarkılarımız ve oyunlarımızla birlikte yaşayalım!',
      program: [{ time: '09.30', text: 'Saygı duruşu ve İstiklal Marşı' }, { time: '09.45', text: 'Şiirler ve konuşmalar' }, { time: '10.15', text: 'Halk oyunları gösterisi' }, { time: '10.45', text: 'Koro ve kapanış' }] },
    d: D('rozet', 'Gün batımı', { font: 'baloo', deco: 'isin', pattern: 'konfeti', patArea: 'sayfa', titleSize: 56, emoji: '🎈', emojiPos: ['rozet', 'kose'], hlStyle: 'renk' }) },
  { id: 'ogretmen', cat: 'ozel', name: '24 Kasım', c: { kicker: '24 KASIM', title: 'Öğretmenler Günü *Kutlu Olsun*', sub: 'Bize ışık olan tüm öğretmenlerimize teşekkürler', text: 'Öğretmenlerimize sevgi ve saygılarımızla…' },
    d: D('pano', 'Şeker', { font: 'caveat', bodyFont: 'patrick', ground: 'mantar', titleSize: 80, emoji: '🍎', textSize: 27, hlStyle: 'marker' }) },
  { id: 'senlik', cat: 'etkinlik', name: 'Bahar Şenliği', c: { kicker: 'ETKİNLİK', title: 'Bahar *Şenliği*', sub: 'Müzik, oyunlar ve sürprizler', text: 'Tüm öğrenci ve velilerimiz davetlidir. Hep birlikte eğlenceli bir gün geçirelim!',
      program: [{ time: '10.00', text: 'Açılış ve müzik dinletisi' }, { time: '11.00', text: 'Oyun istasyonları' }, { time: '13.00', text: 'Yarışmalar ve ödül töreni' }] },
    d: D('kart', 'Lavanta', { font: 'fredoka', bodyFont: 'fredoka', deco: 'leke', titleSize: 70, emoji: '🌸', rad: 28, infoStyle: 'yumusak' }) },
  { id: 'gezi', cat: 'etkinlik', name: 'Kültür Gezisi', c: { kicker: 'GEZİ', title: 'Kültür *Gezisi*', sub: 'Haydi birlikte keşfedelim!', text: 'Gezi izin belgelerinin sınıf öğretmenine teslim edilmesi gerekmektedir.', callout: 'Son kayıt: gezi tarihinden 3 gün önce',
      extras: [{ ic: '💰', label: 'Ücret', value: '150 TL' }, { ic: '🎒', label: 'Yanınıza alın', value: 'Su, şapka' }] },
    d: D('bilet', 'Turkuaz', { font: 'righteous', deco: 'dalga', titleSize: 64, emoji: '🚌', iconType: 'icon', icon: 'directions_bus' }) },
  { id: 'spor', cat: 'etkinlik', name: 'Spor Turnuvası', c: { kicker: 'TURNUVA', title: 'Sınıflar Arası *Futbol* Turnuvası', sub: 'Takımını kur, kaydını yaptır!', text: 'Kayıtlar beden eğitimi öğretmenlerimize yapılacaktır. Her sınıf bir takımla katılabilir.', callout: 'Son kayıt: 20 Kasım',
      extras: [{ ic: '👥', label: 'Takım', value: '7 asil + 3 yedek' }, { ic: '🏆', label: 'Ödül', value: 'Kupa ve madalya' }] },
    d: D('dergi', 'Neon', { font: 'bebas', deco: 'geo', titleSize: 96, emoji: '⚽', titleUpper: true, hlStyle: 'renk', infoStyle: 'dolu', rad: 4 }) },
  { id: 'kermes', cat: 'etkinlik', name: 'Okul Kermesi', c: { kicker: 'YARDIMLAŞMA', title: 'Okul *Kermesi*', sub: 'El ele, gönül gönüle', text: 'Kermesimizden elde edilecek gelir ihtiyaç sahibi öğrencilerimiz için kullanılacaktır.',
      extras: [{ ic: '🧁', label: 'Bağış kabulü', value: 'Bir gün önce' }] },
    d: D('kart', 'Toprak', { font: 'baloo', ground: 'kraft', titleSize: 74, emoji: '🧁', rad: 10 }) },
  { id: 'yarisma', cat: 'etkinlik', name: 'Bilgi Yarışması', c: { kicker: 'YARIŞMA', title: 'Bilgi *Yarışması*', sub: 'En çok bilen sınıf hangisi?', text: 'Her sınıftan üç kişilik takımlar yarışacaktır. Kazanan takımı sürpriz ödüller bekliyor!',
      extras: [{ ic: '👥', label: 'Takım', value: '3 kişi' }, { ic: '🎁', label: 'Ödül', value: 'Kitap seti' }] },
    d: D('rozet', 'Kadife', { font: 'righteous', deco: 'isin', titleSize: 64, emoji: '🏆', iconType: 'icon', icon: 'emoji_events', iconColor: 'c1', infoStyle: 'kapsul' }) },
  { id: 'mezuniyet', cat: 'okul', name: 'Mezuniyet Töreni', c: { kicker: 'MEZUNİYET', title: 'Yeni Yolculuklara *Uğurlar Olsun*', sub: '8. sınıf öğrencilerimizin mezuniyet töreni', text: 'Mezunlarımızı ve ailelerini bu özel günde aramızda görmekten mutluluk duyacağız.',
      program: [{ time: '17.00', text: 'Karşılama' }, { time: '17.30', text: 'Diploma töreni' }, { time: '18.30', text: 'Kep atma ve fotoğraf' }] },
    d: D('dergi', 'Gece', { font: 'playfair', bodyFont: 'merri', deco: 'yildiz', titleSize: 66, emoji: '🎓', iconType: 'icon', icon: 'school', hlStyle: 'renk', infoStyle: 'kapsul' }) },
  { id: 'kulup', cat: 'etkinlik', name: 'Kulüp Tanıtımı', c: { kicker: 'KULÜP', title: 'Bilim ve *Robotik* Kulübü', sub: 'Merak edenler, üretenler buraya!', text: 'Haftalık atölyelerde kodlama, robot yapımı ve deneyler yapıyoruz.',
      extras: [{ ic: '📅', label: 'Toplantı', value: 'Her Çarşamba' }, { ic: '🧑‍🏫', label: 'Danışman', value: 'Fen Bilimleri öğretmeni' }] },
    d: D('bolunmus', 'Nane', { font: 'fredoka', deco: 'karalama', titleSize: 64, emoji: '🤖', iconType: 'icon', icon: 'biotech', iconColor: 'c2', infoStyle: 'cizgi', hlStyle: 'alt' }) },
  { id: 'bilimfuari', cat: 'etkinlik', name: 'Bilim Fuarı', c: { kicker: 'BİLİM ŞENLİĞİ', title: 'Bilim *Fuarı*', sub: 'Öğrencilerimizin projelerini keşfedin', text: 'Okulumuz öğrencilerinin hazırladığı bilim projeleri sergilenecektir.',
      program: [{ time: '10.00', text: 'Açılış' }, { time: '10.30', text: 'Proje stantları' }, { time: '15.00', text: 'Kapanış' }] },
    d: D('minimal', 'Turkuaz', { font: 'archivo', ground: 'izgara', deco: 'geo', titleSize: 76, titleColor: 'ink', hlStyle: 'kutu', emoji: '🔬', iconType: 'icon', icon: 'science' }) },
  { id: 'bulten', cat: 'okul', name: 'Okul Bülteni', c: { kicker: 'ÖZEL HABER', title: 'Okulumuz *Bilim Olimpiyatında* Birinci!', sub: 'Öğrencilerimiz il genelinde 48 okul arasında birinci oldu', text: 'Fen bilimleri öğretmenlerimizin rehberliğinde aylardır hazırlanan proje ekibimiz, il bilim olimpiyatında birinci olarak büyük bir başarıya imza attı. Ekibimizi ve emeği geçen herkesi kutluyoruz. Ödül törenimize tüm okul ailemiz davetlidir.',
      extras: [{ ic: '🏆', label: 'Derece', value: 'İl birinciliği' }] },
    d: D('gazete', 'Kömür', { font: 'playfair', bodyFont: 'merri', titleSize: 58, titleColor: 'ink', hlStyle: 'alt', emojiPos: [], infoStyle: 'cizgi', rad: 0, footStyle: 'cizgi', emoji: '📰' }) },
  { id: 'yuruyus', cat: 'etkinlik', name: 'Doğa Yürüyüşü', c: { kicker: 'ROTA', title: 'Doğa *Yürüyüşü*', sub: 'Orman parkurunda keyifli bir gün', text: 'Rahat ayakkabı ve mevsime uygun kıyafet giyilmelidir.',
      program: [{ time: '08.30', text: 'Okuldan hareket' }, { time: '09.30', text: 'Parkur başlangıcı' }, { time: '11.00', text: 'Göl kenarında mola' }, { time: '12.30', text: 'Piknik ve dönüş' }] },
    d: D('rota', 'Orman', { font: 'righteous', titleSize: 66, emoji: '🥾', iconType: 'icon', icon: 'hiking', rad: 14, infoStyle: 'yumusak' }) },
  { id: 'hatirlatma', cat: 'okul', name: 'Sınıf Hatırlatması', c: { kicker: 'UNUTMA!', title: 'Yarın *Matematik* Sınavı Var', sub: '7-A sınıfı', text: 'Konular: kesirler, ondalık gösterim ve yüzdeler.\nCetvel ve gönye getirmeyi unutmayın!' },
    d: D('tahta', 'Limon', { font: 'caveat', bodyFont: 'patrick', titleSize: 84, emoji: '✏️', hlStyle: 'alt', textSize: 28, infoStyle: 'cerceve' }) },
  { id: 'sergi', cat: 'etkinlik', name: 'Resim Sergisi', c: { kicker: 'SERGİ', title: 'Renklerin *Dili*', sub: 'Görsel sanatlar yıl sonu sergisi', text: 'Öğrencilerimizin bir yıl boyunca hazırladığı eserler okul fuayesinde sergilenecektir.',
      extras: [{ ic: '🎨', label: 'Eser sayısı', value: '120+' }] },
    d: D('kolaj', 'Şeker', { font: 'pacifico', ground: 'kraft', titleSize: 64, emoji: '🎨', hlStyle: 'renk', rad: 4 }) }
];

// ---------------- Durum ----------------
const DEFAULTS = {
  tpl: 'veli', cat: '', ftab: 'tasarim', onlyDesign: false,
  org: '', sign: 'Okul Müdürlüğü', date: '', date2: '', time: '', time2: '', place: '', orient: 'portrait',
  qr: '', qrLabel: '', logo: '', photo: '', contact: '',
  show: Object.fromEntries(Object.keys(SHOWS).map(k => [k, k !== 'count'])),
  bgLogo: '', bgOpacity: 8, bgSize: 60, bgGray: false, iconType: 'emoji', icon: 'campaign', iconImg: '',
  saved: [], moves: {}, items: [], printSize: 'a4', cutLines: true, photoShape: 'kose', photoFilter: 'yok', cdStyle: 'rozet', cdLabel: 'gün kaldı',
  ...clone(CONTENT_KEYS), ...clone(TEMPLATES[1].c), ...clone(TEMPLATES[1].d)
};
let S = { ...DEFAULTS, ...OA.store.get(KEY, {}) };
S.show = { ...DEFAULTS.show, ...S.show };
// Önceki sürümlerin kayıtlarını yeni biçime çevir
for (const k of ['color']) delete S[k];
if (!Array.isArray(S.emojiPos)) S.emojiPos = ['rozet'];
for (const k of ['extras', 'program', 'saved', 'items']) if (!Array.isArray(S[k])) S[k] = [];
if (!S.moves || typeof S.moves !== 'object' || Array.isArray(S.moves)) S.moves = {};

// Okul kimliği: kurum adı, logo, iletişim, imza ve renkler bir kez kaydedilir, tüm afişlerde kullanılır
const KURUM_KEY = 'oa.kurum';
let kurum = OA.store.get(KURUM_KEY, null);
const lockColors = st => { if ((kurum != null) && kurum.lock && kurum.c1) { st.c1 = kurum.c1; st.c2 = kurum.c2; } return st; };
function applyKurum() {
  if (!kurum) return;
  Object.assign(S, { org: kurum.org || '', logo: kurum.logo || '', contact: kurum.contact || '', sign: kurum.sign || S.sign });
  S.show.org = true; if (kurum.logo) S.show.logo = true;
  lockColors(S);
}
if (kurum && !S.org && !S.logo) applyKurum();
if (!LAYOUTS[S.layout]) S.layout = 'klasik';
for (const k of DESIGN_KEYS) if (S[k] === undefined) S[k] = clone(TEMPLATES[1].d[k]);

// Belirli Gün ve Haftalar takviminden "Afiş" ile gelindiyse içerik hazır doldurulur
(() => {
  const pr = OA.store.get('oa.duyuru.preset', null);
  if (!pr) return;
  try { localStorage.removeItem('oa.duyuru.preset'); } catch (_unused) {}
  const t = TEMPLATES.find(x => x.id === pr.tpl) || TEMPLATES[0];
  S = { ...S, ...clone(t.d), ...clone(CONTENT_KEYS), tpl: t.id, onlyDesign: false };
  Object.assign(S, { kicker: pr.kicker, title: pr.title, sub: pr.sub, text: pr.text, date: pr.date, date2: pr.date2 || '', time: '', time2: '', place: '', emoji: pr.emoji, iconType: 'emoji', ftab: 'icerik' });
  lockColors(S);
  setTimeout(() => OA.toast(`"${pr.title}" afişi hazırlandı — saat ve yeri ekleyebilirsiniz`), 300);
})();

// ---------------- Geri al / ileri al ----------------
const hist = { past: [], future: [], last: JSON.stringify(S), timer: 0 };
function commit(now) {
  clearTimeout(hist.timer);
  const run = () => {
    const cur = JSON.stringify(S);
    if (cur === hist.last) return;
    hist.past.push(hist.last); if (hist.past.length > 60) hist.past.shift();
    hist.future = []; hist.last = cur; updUndo();
  };
  now ? run() : (hist.timer = setTimeout(run, 450));
}
function undo(dir) {
  commit(true);
  const from = dir < 0 ? hist.past : hist.future, to = dir < 0 ? hist.future : hist.past;
  if (!from.length) return;
  to.push(JSON.stringify(S));
  S = JSON.parse(from.pop()); hist.last = JSON.stringify(S);
  OA.store.set(KEY, S); renderAll();
}
function updUndo() { $('#btnUndo').disabled = !hist.past.length; $('#btnRedo').disabled = !hist.future.length; }
const save = () => { OA.store.set(KEY, S); commit(); };

// ---------------- Renk yardımcıları ----------------
const hex = h => { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) || 0); };
const toHex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
const lum = h => { const [r, g, b] = hex(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
// Sabit tohumlu rastgele (aynı tohum → aynı süsler)
function rng(seed) { let a = seed >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------------- Yardımcı metinler ----------------
const FLAG_SVG = '<svg class="flag" viewBox="0 0 1200 800" aria-label="Türk bayrağı"><rect width="1200" height="800" fill="#E30A17"/><circle cx="425" cy="400" r="200" fill="#fff"/><circle cx="475" cy="400" r="160" fill="#E30A17"/><path fill="#fff" d="M583.334 400l180.901 58.779-111.804-153.885v190.212l111.804-153.885z"/></svg>';
const emojiHTML = e => e === '🇹🇷' ? FLAG_SVG : esc(e);
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const WD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
function trDate(v) { if (!v) return ''; const d = new Date(v + 'T00:00'); return isNaN(d) ? v : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }); }
function dateText(a, b) {
  if (!a) return '';
  if (!b || b === a) return trDate(a);
  const d1 = new Date(a + 'T00:00'), d2 = new Date(b + 'T00:00');
  if (isNaN(d1) || isNaN(d2)) return `${a} – ${b}`;
  const [x, y] = d1 <= d2 ? [d1, d2] : [d2, d1];
  const full = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  if (x.getFullYear() !== y.getFullYear()) return `${full(x)} – ${full(y)}`;
  if (x.getMonth() !== y.getMonth()) return `${x.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} – ${full(y)}`;
  return `${x.getDate()} – ${full(y)}`;
}
const timeText = (a, b) => a && b ? `${a} – ${b}` : a || (b ? `${b}'e kadar` : '');
// Başlıktaki *kelime* vurgulanır
const hl = t => esc(t).replace(/\*([^*]+)\*/g, '<mark class="hl">$1</mark>').replace(/\*/g, '');
const qrCache = {};
function qrSrc(text) {
  var _div$querySelector;
  if (!text || typeof QRCode === 'undefined') return '';
  if (qrCache[text]) return qrCache[text];
  const div = document.createElement('div');
  try { new QRCode(div, { text, width: 300, height: 300, correctLevel: QRCode.CorrectLevel.M }); } catch (_unused2) { return ''; }
  const c = div.querySelector('canvas');
  return (qrCache[text] = c ? c.toDataURL('image/png') : (((_div$querySelector = div.querySelector('img')) == null) ? void 0 : _div$querySelector.src) || '');
}
function readImage(file, max, type) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL(type, .85));
    };
    img.onerror = fail; img.src = URL.createObjectURL(file);
  });
}

// ---------------- Süsler (tohumlu SVG) ----------------
function decoSVG(st, W, H) {
  const k = st.deco; if (!k || k === 'yok') return '';
  const R = rng((st.seed || 1) * 7919 + Object.keys(DECOS).indexOf(k) * 31), c = [st.c1, st.c2], pick = () => c[R() * 2 | 0];
  const sc = Math.min(W, H) / 794;
  let g = '';
  if (k === 'daire') for (let i = 0; i < 11; i++) {
    const r = (30 + R() * 170) * sc, x = R() * W, y = R() * H;
    g += R() < .35 ? `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${pick()}" stroke-width="${(6 + R() * 10) * sc}" opacity="${.18 + R() * .2}"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${pick()}" opacity="${.08 + R() * .14}"/>`;
  }
  else if (k === 'leke') for (let i = 0; i < 5; i++) {
    const cx = R() * W, cy = R() * H, rr = (110 + R() * 190) * sc, n = 7, pts = [];
    for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, r = rr * (.65 + R() * .5); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    let d = `M${(pts[n - 1][0] + pts[0][0]) / 2},${(pts[n - 1][1] + pts[0][1]) / 2}`;
    for (let j = 0; j < n; j++) { const p = pts[j], q = pts[(j + 1) % n]; d += `Q${p[0]},${p[1]} ${(p[0] + q[0]) / 2},${(p[1] + q[1]) / 2}`; }
    g += `<path d="${d}Z" fill="${pick()}" opacity="${.1 + R() * .12}"/>`;
  }
  else if (k === 'dalga') for (let i = 0; i < 3; i++) {
    const base = H - (60 + i * 70 + R() * 40) * sc, amp = (20 + R() * 30) * sc, wl = (260 + R() * 200) * sc, ph = R() * 400;
    let d = `M0,${H} L0,${base}`; for (let x = 0; x <= W + 20; x += 20) d += ` L${x},${base + Math.sin((x + ph) / wl * Math.PI * 2) * amp}`;
    g += `<path d="${d} L${W},${H} Z" fill="${c[i % 2]}" opacity="${.12 + i * .06}"/>`;
  }
  else if (k === 'geo') for (let i = 0; i < 14; i++) {
    const x = R() * W, y = R() * H, s = (24 + R() * 70) * sc, rot = R() * 360, col = pick(), op = .18 + R() * .25, t = R();
    if (t < .66) g += `<g transform="translate(${x},${y}) rotate(${rot})" fill="${R() < .5 ? col : 'none'}" stroke="${col}" stroke-width="${5 * sc}" opacity="${op}">${t < .33 ? `<polygon points="0,${-s} ${s * .87},${s / 2} ${-s * .87},${s / 2}"/>` : `<rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}"/>`}</g>`;
    else g += `<path transform="translate(${x},${y}) rotate(${rot})" d="M${-s / 2},0H${s / 2}M0,${-s / 2}V${s / 2}" stroke="${col}" stroke-width="${s / 5}" stroke-linecap="round" opacity="${op}"/>`;
  }
  else if (k === 'isin') {
    const cx = W / 2, cy = H * (.2 + R() * .15), n = 24, L = Math.hypot(W, H);
    for (let i = 0; i < n; i += 2) { const a1 = i / n * Math.PI * 2, a2 = (i + 1) / n * Math.PI * 2; g += `<path d="M${cx},${cy} L${cx + Math.cos(a1) * L},${cy + Math.sin(a1) * L} L${cx + Math.cos(a2) * L},${cy + Math.sin(a2) * L} Z" fill="${st.c1}" opacity=".13"/>`; }
  }
  else if (k === 'yildiz') for (let i = 0; i < 22; i++) {
    const x = R() * W, y = R() * H, s = (8 + R() * 26) * sc, pts = [];
    for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2 - Math.PI / 2, r = j % 2 ? s * .45 : s; pts.push(`${x + Math.cos(a) * r},${y + Math.sin(a) * r}`); }
    g += `<polygon points="${pts.join(' ')}" fill="${pick()}" opacity="${.25 + R() * .4}"/>`;
  }
  else if (k === 'karalama') for (let i = 0; i < 9; i++) {
    const x = R() * W, y = R() * H, len = (80 + R() * 160) * sc, amp = (8 + R() * 12) * sc, rot = R() * 360;
    let d = 'M0,0'; for (let t = 0; t <= len; t += 10 * sc) d += ` L${t},${Math.sin(t / (14 * sc)) * amp}`;
    g += `<path transform="translate(${x},${y}) rotate(${rot})" d="${d}" fill="none" stroke="${pick()}" stroke-width="${6 * sc}" stroke-linecap="round" opacity=".35"/>`;
  }
  return `<svg class="layer" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
}
// Konfeti / yıldız desenleri her çizimde aynı görünsün diye sabit tohumlu rastgele
function scatter(kind, n, colors, seed) {
  const R = rng(seed); let out = '';
  for (let i = 0; i < n; i++) {
    const x = R() * 100, y = R() * 100, rot = R() * 360, c = colors[i % colors.length];
    out += kind === 'konfeti'
      ? `<span style="left:${x}%;top:${y}%;width:${8 + R() * 10}px;height:${4 + R() * 5}px;background:${c};border-radius:2px;transform:rotate(${rot}deg)"></span>`
      : `<span style="left:${x}%;top:${y}%;font-size:${10 + R() * 22}px;color:${c};transform:rotate(${rot}deg)">★</span>`;
  }
  return out;
}
function patternLayer(kind, onColor, st) {
  if (!kind || kind === 'duz') return '';
  const pc = onColor ? 'rgba(255,255,255,.22)' : rgba(st.c1, .14);
  if (kind === 'konfeti' || kind === 'yildiz') {
    const colors = onColor ? ['rgba(255,255,255,.7)', 'rgba(255,255,255,.4)', '#fde68a'] : [st.c1, st.c2, '#facc15'];
    return `<div class="pat" style="opacity:calc(${onColor ? 1 : .4} * var(--po,1))">${scatter(kind, onColor ? 26 : 60, colors, onColor ? 7 : 13)}</div>`;
  }
  return `<div class="pat pat-${kind}" style="--pc:${pc}"></div>`;
}

// ---------------- Afiş üretimi ----------------
function iconHTML(st) {
  if (st.iconType === 'icon') return st.icon ? `<span class="mi" style="color:${{ c1: st.c1, c2: st.c2, ink: st.ink, white: '#fff' }[st.iconColor] || st.c2}">${esc(st.icon)}</span>` : '';
  if (st.iconType === 'image') return st.iconImg ? `<img class="ii" src="${st.iconImg}" alt="">` : '';
  return emojiHTML(st.emoji || '');
}
function posterVars(st) {
  const dark = lum(st.paper) < .45;
  return {
    '--c1': st.c1, '--c2': st.c2, '--ink': st.ink, '--paper': st.paper,
    '--c1s': mix(st.paper, st.c1, dark ? .28 : .16), '--c1x': mix(st.paper, st.c1, dark ? .14 : .07), '--paper2': mix(st.paper, st.c2, .1),
    '--c1a': rgba(st.c1, .55), '--c1h': rgba(st.c1, .45), '--c2a': rgba(st.c2, .24), '--c2d': mix(st.c2, '#000000', .35),
    '--ink15': rgba(st.ink, .16), '--ink08': rgba(st.ink, .08), '--tape': rgba(mix(st.c1, '#ffffff', .4), .8),
    '--notch': st.ground === 'duz' ? mix(st.c1, st.c2, .5) : 'rgba(0,0,0,.25)',
    '--tc': st.titleColor === 'grad' ? st.c2 : ({ c1: st.c1, c2: st.c2, ink: st.ink }[st.titleColor] || st.c2),
    '--ts': st.titleSize + 'px', '--xs': st.textSize + 'px', '--tf': (FONTS[st.font] || FONTS.nunito)[1], '--bf': (BODY_FONTS[st.bodyFont] || BODY_FONTS.nunito)[1],
    '--rad': st.rad + 'px', '--po': st.patOpacity / 100, '--tilt': (st.tilt || 0) + 'deg', '--ls': ((st.letter || 0) / 100) + 'em'
  };
}
function parts(st) {
  const sh = st.show, pos = new Set(st.emojiPos), ic = iconHTML(st);
  const boxes = [...(sh.info ? [['📅 Tarih', dateText(st.date, st.date2), 'date'], ['⏰ Saat', timeText(st.time, st.time2), 'time'], ['📍 Yer', st.place]].filter(([, v]) => v) : []),
    ...(sh.extras ? st.extras.filter(x => x.label || x.value).map(x => [`${x.ic || ''} ${x.label}`.trim(), x.value]) : [])];
  const cd = sh.count && st.date ? countdown(st.date, st.cdLabel) : null;
  if (cd && st.cdStyle === 'kutu') boxes.push(['⏳ Geri sayım', cd.line]);
  const infoHTML = bs => bs.length ? `<div class="p-info">${bs.map(([k, v]) => `<div><small>${esc(k)}</small>${esc(v)}</div>`).join('')}</div>` : '';
  const prog = sh.program ? st.program.filter(x => x.time || x.text) : [];
  const qr = sh.qr && st.qr ? qrSrc(st.qr) : '';
  const tEmo = pos.has('baslik') && ic ? `<span class="t-emo">${ic}</span>` : '';
  const P = {
    ic, pos, boxes, prog, qr,
    logo: sh.logo && st.logo ? `<img class="p-logo" src="${st.logo}" alt="">` : '',
    org: sh.org && st.org ? `<div class="p-org">${esc(st.org)}</div>` : '',
    kicker: sh.kicker && st.kicker ? `<div class="p-kicker">${esc(st.kicker)}</div>` : '',
    title: `<h1 class="p-title">${tEmo}${hl(st.title)}${tEmo}</h1>`,
    sub: sh.sub && st.sub ? `<p class="p-sub">${hl(st.sub)}</p>` : '',
    photo: sh.photo && st.photo ? `<img class="p-photo phx" src="${st.photo}" alt="">` : '',
    info: infoHTML(boxes),
    callout: sh.callout && st.callout ? `<div class="p-callout">${esc(st.callout)}</div>` : '',
    text: sh.text && st.text ? `<p class="p-text">${esc(st.text)}</p>` : '<div style="flex:1"></div>',
    progBox: prog.length ? `<div class="p-prog"><h3>Program</h3>${prog.map(x => `<div>${x.time ? `<b>${esc(x.time)}</b>` : ''}<span>${esc(x.text)}</span></div>`).join('')}</div>` : '',
    qrBox: qr ? `<div class="p-qr"><img src="${qr}" alt="QR kod">${st.qrLabel ? `<span>${esc(st.qrLabel)}</span>` : ''}</div>` : '',
    iconBadge: pos.has('rozet') && ic ? `<div class="p-icon">${ic}</div>` : '',
    foot: sh.foot ? `<div class="p-foot"><span>${esc(st.org)}</span>${st.contact ? `<span class="mid">${esc(st.contact)}</span>` : ''}<span>${esc(st.sign)}</span></div>` : ''
  };
  P.row2 = (o = {}) => (P.progBox || (!o.noQr && P.qrBox)) ? `<div class="p-row2">${P.progBox}${o.noQr ? '' : P.qrBox}</div>` : '';
  P.stack = (o = {}) => {
    var _o$infoHtml;
    return [o.noTitle ? '' : P.title, o.noSub ? '' : P.sub, o.noPhoto ? '' : P.photo, o.noInfo ? '' : ((_o$infoHtml = o.infoHtml) != null ? _o$infoHtml : P.info), P.callout, P.text, P.row2(o)].join('');
  };
  P.countRozet = cd && st.cdStyle !== 'kutu' ? `<div class="p-count ${cd.n > 1 ? '' : 'w'}"><b>${cd.big}</b>${cd.small ? `<span>${esc(cd.small)}</span>` : ''}</div>` : '';
  // Büyük tarih bloğu gösteren düzenlerde tarih ve saat kutuları tekrar edilmez
  P.infoNoDate = infoHTML(boxes.filter(b => !b[2] || (b[2] === 'date' && st.date2)));
  P.date = st.date ? (() => { const d = new Date(st.date + 'T00:00'); return isNaN(d) ? null : { d: d.getDate(), m: MONTHS[d.getMonth()], y: d.getFullYear(), w: WD[d.getDay()] }; })() : null;
  return P;
}
// Her düzen parçaları kendi iskeletine yerleştirir
const LAYOUT_HTML = {
  klasik: (st, P) => `
    <div class="p-top z">${patternLayer(st.patArea !== 'sayfa' && st.header !== 'cerceve' ? st.pattern : '', true, st)}${P.logo}${P.org}${P.kicker}</div>
    ${P.iconBadge}
    <div class="p-body"><div class="p-inner">${P.stack()}</div></div>${P.foot}`,
  bolunmus: (st, P) => `
    <aside class="side z">${patternLayer(st.patArea !== 'sayfa' ? st.pattern : '', true, st)}${P.logo}${P.org}${P.kicker}${P.iconBadge}
      ${P.date && st.show.info ? `<div class="dblock"><div class="d">${P.date.d}</div><div class="m">${P.date.m} ${P.date.y}</div><div class="w">${P.date.w}${st.time ? ' · ' + esc(timeText(st.time, st.time2)) : ''}</div></div>` : ''}</aside>
    <div class="main z"><div class="p-body"><div class="p-inner">${P.stack(P.date && st.show.info ? { infoHtml: P.infoNoDate } : {})}</div></div>${P.foot}</div>`,
  dergi: (st, P) => `
    <div class="hero z">${st.show.photo && st.photo ? `<img class="ph phx" src="${st.photo}" alt="">` : ''}<div class="shade"></div>${patternLayer(st.patArea !== 'sayfa' && !st.photo ? st.pattern : '', true, st)}
      <div class="mast">${P.org || '<span></span>'}${P.logo}</div>${P.iconBadge}
      <div>${P.kicker}${P.title}${P.sub}</div></div>
    <div class="p-body z"><div class="p-inner">${P.stack({ noTitle: 1, noSub: 1, noPhoto: 1 })}</div></div>${P.foot}`,
  bilet: (st, P) => `
    <div class="ticket">
      <div class="t-main"><div class="t-top">${P.iconBadge}${P.logo}${P.org}${P.kicker}</div>
        <div class="p-body"><div class="p-inner">${P.stack({ noInfo: 1, noQr: 1 })}</div></div></div>
      <div class="t-stub"><div class="stub-info">${P.boxes.map(([k, v]) => `<div><small>${esc(k)}</small>${esc(v)}</div>`).join('') || '<div><small>Bilgi</small>Tarih ve yeri ekleyin</div>'}</div>
        ${P.qr ? `<div class="stub-qr"><img src="${P.qr}" alt="QR"></div>` : '<div class="barcode"></div>'}</div>
      ${st.show.foot ? `<div class="t-sign"><span>${esc(st.contact || '')}</span><span>${esc(st.sign)}</span></div>` : ''}
    </div>`,
  minimal: (st, P) => `
    <div class="mn-top z"><span>${P.org || '&nbsp;'}</span>${P.kicker}</div><div class="mn-bar z"></div>
    ${P.pos.has('rozet') && P.ic ? `<div class="mn-sq">${P.ic}</div>` : ''}
    <div class="p-body"><div class="p-inner">${P.title}${P.sub}
      ${P.date && st.show.info ? `<div class="mn-date"><span class="d">${String(P.date.d).padStart(2, '0')}</span><span class="r">${P.date.m} ${P.date.y}<br>${P.date.w}${st.time ? ' · ' + esc(timeText(st.time, st.time2)) : ''}</span></div>` : ''}
      ${P.photo}${P.date && st.show.info ? P.infoNoDate : P.info}${P.callout}${P.text}${P.row2()}</div></div>${P.foot}`,
  kart: (st, P) => `
    <div class="card">
      <div class="c-media">${patternLayer(!st.photo ? st.pattern : '', true, st)}${st.show.photo && st.photo ? `<img class="ph phx" src="${st.photo}" alt="">` : P.iconBadge}${P.org}${P.logo}</div>
      <div class="p-body"><div class="p-inner">${P.kicker}${P.stack({ noPhoto: 1 })}</div></div>
      ${st.show.foot ? `<div class="c-foot"><span>${esc(st.contact || '')}</span><span>${esc(st.sign)}</span></div>` : ''}
    </div>
    <span class="tape" style="left:50%;margin-left:-75px;top:40px;transform:rotate(-3deg)"></span>`,
  rozet: (st, P) => `
    <div class="rz-top z">${P.logo}${P.org}</div>
    <div class="rz-badge z">${P.pos.has('rozet') && P.ic ? `<span class="ic">${P.ic}</span>` : ''}${P.kicker}</div>
    <div class="rz-ribbon z">${P.title}</div>
    <div class="p-body"><div class="p-inner">${P.stack({ noTitle: 1 })}</div></div>${P.foot}`,
  defter: (st, P) => `
    <div class="holes"></div>${P.pos.has('rozet') && P.ic ? `<div class="doodle">${P.ic}</div>` : ''}
    <span class="tape" style="right:130px;top:22px;transform:rotate(4deg)"></span>
    <div class="p-body"><div class="p-inner">${P.logo}${P.org}${P.kicker}${P.stack()}</div></div>${P.foot}`,
  pano: (st, P) => `
    <div class="note"><span class="pin"></span>${P.logo ? `<div style="display:flex;justify-content:center">${P.logo}</div>` : ''}${P.org}
      <div class="p-body"><div class="p-inner">${P.kicker}${P.stack({ noInfo: 1, noPhoto: 1 })}</div></div>
      ${st.show.foot ? `<div class="n-foot"><span>${esc(st.contact || '')}</span><span>${esc(st.sign)}</span></div>` : ''}</div>
    ${P.boxes.length ? `<div class="sticky">${P.boxes.map(([k, v]) => `<div><b>${esc(k)}</b>${esc(v)}</div>`).join('')}</div>` : ''}
    ${st.show.photo && st.photo ? `<div class="polaroid"><img class="phx" src="${st.photo}" alt=""></div>` : ''}`,
  serit: (st, P) => `
    <span class="tri a"></span><span class="tri b"></span>
    <div class="s-head">${P.logo || '<span></span>'}<span>${esc(st.contact || '')}</span></div>
    <div class="band2"></div><div class="band"><span>${esc(st.show.kicker ? st.kicker : '')}</span>${st.show.org && st.org ? `<span>·</span><span>${esc(st.org)}</span>` : ''}</div>
    <div class="p-body"><div class="p-inner">${P.iconBadge}${P.stack()}</div></div>${P.foot}`,
  gazete: (st, P) => `
    <div class="gz-top z"><span>${P.date ? `${P.date.d} ${P.date.m} ${P.date.y}, ${P.date.w}` : esc(st.place || '')}</span><span>${st.show.kicker ? esc(st.kicker) : ''}</span><span>${esc(st.contact || '')}</span></div>
    <div class="gz-mast z">${P.logo}${P.iconBadge}<span class="p-org">${esc(st.show.org && st.org ? st.org : 'Okul Bülteni')}</span></div>
    <div class="p-body"><div class="p-inner">${P.title}${P.sub}
      <div class="gz-grid"><div class="gz-main">${P.photo}${P.text}${P.progBox}</div>
        <div class="gz-side">${P.info || P.callout || P.qr ? '<h4>Bilgi</h4>' : ''}${P.info}${P.callout}${P.qrBox}</div></div>
    </div></div>${st.show.foot ? `<div class="gz-foot"><span>${esc(st.sign)}</span></div>` : ''}`,
  rota: (st, P) => {
    const stops = P.prog.length ? P.prog.map(x => [x.time, x.text]) : P.boxes;
    const route = stops.length ? `<div class="route">${stops.map(([a, b], i) => `<div class="stop"><i><span>${i === stops.length - 1 && stops.length > 1 ? '★' : i + 1}</span></i><div><small>${esc(a || '')}</small>${esc(b || '')}</div></div>`).join('')}</div>` : '';
    return `${topoSVG(st)}
    <div class="rt-head z">${P.logo}${P.org}${P.kicker}</div>
    <div class="p-body"><div class="p-inner">
      <div class="rt-top">${P.iconBadge}<div class="rt-tt">${P.title}${P.sub}</div></div>
      <div class="rt-grid ${route ? '' : 'one'}">${route}<div class="rt-side">${P.prog.length ? P.info : ''}${P.photo}${P.callout}${P.text}${P.qrBox}</div></div>
    </div></div>${P.foot}`;
  },
  tahta: (st, P) => `
    <div class="board">
      <div class="bd-head">${P.logo}${P.org}${P.kicker}</div>
      <div class="p-body"><div class="p-inner">${P.iconBadge}${P.stack()}</div></div>
      ${st.show.foot ? `<div class="bd-foot"><span>${esc(st.contact || '')}</span><span>${esc(st.sign)}</span></div>` : ''}
      <div class="tray"><i></i><i></i><b></b></div>
    </div>`,
  kolaj: (st, P) => `
    <div class="kj-head z">${P.logo || '<span></span>'}${P.org}</div>
    <div class="p-body"><div class="p-inner">
      <div class="kj kj-title">${P.kicker}${P.title}${P.sub}</div>
      ${P.photo ? `<div class="kj kj-photo">${P.photo}</div>` : ''}
      ${P.boxes.length ? `<div class="kj-row">${P.boxes.map(([k, v], i) => `<div class="kj kj-box" style="--r:${[-3, 2.5, -1.5, 3, -2][i % 5]}deg"><small>${esc(k)}</small>${esc(v)}</div>`).join('')}</div>` : ''}
      ${P.callout}
      ${st.show.text && st.text ? `<div class="kj kj-text">${P.text}</div>` : '<div style="flex:1"></div>'}
      ${P.row2()}
    </div></div>${P.iconBadge ? `<div class="kj-ic">${P.iconBadge}</div>` : ''}${P.foot}`
};
function smoothPath(pts) {
  const n = pts.length; let d = `M${(pts[n - 1][0] + pts[0][0]) / 2},${(pts[n - 1][1] + pts[0][1]) / 2}`;
  for (let j = 0; j < n; j++) { const p = pts[j], q = pts[(j + 1) % n]; d += `Q${p[0]},${p[1]} ${(p[0] + q[0]) / 2},${(p[1] + q[1]) / 2}`; }
  return d + 'Z';
}
// Rota düzeninin harita zemini: tohumlu eş yükselti çizgileri
function topoSVG(st) {
  const land = st.orient === 'landscape', W = land ? 1123 : 794, H = land ? 794 : 1123, R = rng((st.seed || 1) * 131 + 7);
  let g = '';
  for (let c = 0; c < 3; c++) {
    const cx = R() * W, cy = R() * H, n = 9, base = 34 + R() * 30, ph = Array.from({ length: n }, () => .8 + R() * .4);
    for (let k = 1; k <= 7; k++) g += `<path d="${smoothPath(ph.map((f, j) => { const a = j / n * Math.PI * 2, r = base * k * f; return [Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]; }))}" fill="none" stroke="${st.c1}" stroke-width="2.2" opacity="${(.3 - k * .025).toFixed(3)}"/>`;
  }
  return `<svg class="layer" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
}
function countdown(v, label) {
  const d = new Date(v + 'T00:00'); if (isNaN(d)) return null;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const n = Math.round((d - t) / 864e5); if (n < 0) return null;
  if (n === 0) return { n, big: 'BUGÜN', small: '', line: 'Bugün!' };
  if (n === 1) return { n, big: 'YARIN', small: '', line: 'Yarın!' };
  const l = label || 'gün kaldı';
  return { n, big: n, small: l, line: `${n} ${l}` };
}
// ---------------- Serbest yazı ve çıkartmalar ----------------
const ITEM_TYPES = { text: ['🔤', 'Yazı', 'Yeni yazı', 'c2'], badge: ['💥', 'Patlama', 'YENİ!', 'c2'], bubble: ['💬', 'Konuşma balonu', 'Hepinizi bekliyoruz!', 'c1'], stamp: ['🔵', 'Mühür', 'ÜCRETSİZ', 'kirmizi'],
  tag: ['🏷️', 'Etiket', 'SON GÜN', 'c2'], emoji: ['😀', 'Emoji', '🎉', 'c2'], arrow: ['↪️', 'Ok', '', 'c2'], circle: ['⭕', 'Daire çiz', '', 'kirmizi'], star: ['⭐', 'Yıldız', '', 'sari'], heart: ['❤️', 'Kalp', '', 'kirmizi'] };
const FX_COLORS = [['c1', 'Vurgu 1'], ['c2', 'Vurgu 2'], ['ink', 'Yazı rengi'], ['beyaz', 'Beyaz'], ['sari', 'Sarı'], ['kirmizi', 'Kırmızı']];
const fxColor = (k, st) => ({ c1: st.c1, c2: st.c2, ink: st.ink, beyaz: '#ffffff', sari: '#facc15', kirmizi: '#ef4444' })[k] || st.c2;
const BURST = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 38 : 50; return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
function itemHTML(it, st) {
  var _badge$arrow$circle$s;
  const txt = `<span class="fx-t">${it.t === 'emoji' ? emojiHTML(it.txt || '🎉') : esc(it.txt || '')}</span>`, F = 'style="fill:var(--fc)"', K = 'style="stroke:var(--fc)"';
  const inner = (_badge$arrow$circle$s = {
    badge: `<svg viewBox="0 0 100 100"><polygon points="${BURST}" ${F}/></svg>${txt}`,
    arrow: `<svg viewBox="0 0 160 90"><path d="M8 72C40 12 100 2 140 40" fill="none" ${K} stroke-width="7" stroke-linecap="round"/><path d="M116 42L143 44L139 17" fill="none" ${K} stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    circle: `<svg viewBox="0 0 220 110"><path d="M30 60C20 20 120 4 180 22C220 36 214 84 150 98C90 110 20 96 18 58C16 34 60 16 110 14" fill="none" ${K} stroke-width="6" stroke-linecap="round"/></svg>`,
    star: `<svg viewBox="0 0 100 100"><polygon points="50,4 61,37 96,37 68,58 78,92 50,72 22,92 32,58 4,37 39,37" ${F}/></svg>`,
    heart: `<svg viewBox="0 0 100 92"><path d="M50 88C20 66 2 50 2 28A24 24 0 0 1 50 16A24 24 0 0 1 98 28C98 50 80 66 50 88Z" ${F}/></svg>`
  }[it.t]) != null ? _badge$arrow$circle$s : txt;
  return `<div class="fx fx-${it.t}" data-fx="${it.id}" data-part="fx:${it.id}" style="left:${it.x}px;top:${it.y}px;transform:rotate(${it.r || 0}deg) scale(${it.s || 1});--fc:${fxColor(it.c, st)}">${inner}</div>`;
}
let duoSeq = 0;
function posterMarkup(st) {
  const P = parts(st), land = st.orient === 'landscape', W = land ? 1123 : 794, H = land ? 794 : 1123;
  const pos = P.pos, ic = P.ic;
  const cls = ['poster', 'L-' + st.layout, land && 'land', 'g-' + (st.ground || 'duz'), 'hs-' + st.header, st.align === 'left' && 'al-left', 'ib-' + st.infoStyle, 'bd-' + st.border, 'ft-' + st.footStyle,
    st.titleColor === 'grad' && 'tgrad', st.titleUpper && 'tup', st.titleShadow && 'tshadow', st.titleOutline && 'tout', 'hl-' + (st.hlStyle || 'marker'),
    st.layout === 'pano' && P.boxes.length && 'has-sticky', 'ps-' + (st.photoShape || 'kose'), 'pf-' + (st.photoFilter || 'yok')].filter(Boolean).join(' ');
  // Renk tonu filtresi: fotoğraf iki vurgu rengiyle yeniden boyanır
  let duo = null;
  if (st.photoFilter === 'ton' && st.photo) {
    const id = 'duo' + (++duoSeq), a = hex(mix(st.c2, '#000000', .35)).map(v => (v / 255).toFixed(3)), b = hex(mix(st.c1, '#ffffff', .5)).map(v => (v / 255).toFixed(3));
    duo = { id, svg: `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${a[i]} ${b[i]}"/>`).join('')}</feComponentTransfer></filter></svg>` };
  }
  const style = Object.entries(posterVars(st)).map(([k, v]) => `${k}:${v}`).join(';') + (duo ? `;--duo:url(#${duo.id})` : '');
  const pagePat = (st.patArea !== 'ust' || ['minimal', 'defter', 'pano', 'serit', 'rozet', 'bilet'].includes(st.layout)) ? patternLayer(st.pattern, false, st) : '';
  const corners = pos.has('kose') && ic ? ['left:30px;top:30px;transform:rotate(-14deg)', 'right:30px;top:30px;transform:rotate(12deg)', 'left:30px;bottom:30px;transform:rotate(10deg)', 'right:30px;bottom:30px;transform:rotate(-12deg)']
    .map(s => `<span class="corner" style="${s}">${ic}</span>`).join('') : '';
  const html = `${decoSVG(st, W, H)}${pagePat}
    ${st.bgLogo ? `<img class="bglogo" src="${st.bgLogo}" alt="" style="width:${st.bgSize}%;opacity:${st.bgOpacity / 100};${st.bgGray ? 'filter:grayscale(1)' : ''}">` : ''}
    ${pos.has('filigran') && ic ? `<div class="wm">${ic}</div>` : ''}
    ${(LAYOUT_HTML[st.layout] || LAYOUT_HTML.klasik)(st, P)}${corners}${P.countRozet}${duo ? duo.svg : ''}${(st.items || []).map(it => itemHTML(it, st)).join('')}`;
  return { cls, style, html };
}
function paint(el, st) { const m = posterMarkup(st); el.className = m.cls; el.setAttribute('style', m.style); el.innerHTML = m.html; }

// İçerik sığmazsa gövde kademeli küçültülür (ölçekleme düzeni etkilemediği için ölçüm güvenilir)
function autoFit(root, noteEl) {
  let worst = 1;
  root.querySelectorAll('.p-body').forEach(body => {
    const inner = body.querySelector('.p-inner'); if (!inner) return;
    const cs = getComputedStyle(body), avail = body.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const apply = z => { inner.style.width = inner.style.minHeight = z < 1 ? (100 / z) + '%' : ''; inner.style.transform = z < 1 ? `scale(${z})` : ''; };
    let z = 1; apply(1);
    while (z > .5 && inner.offsetHeight * z > avail + 1) { z -= .03; apply(z); }
    worst = Math.min(worst, z);
  });
  if (noteEl) noteEl.textContent = worst < 1 ? `ℹ️ İçerik afişe sığsın diye yazılar %${Math.round(worst * 100)} oranında küçültüldü.${worst <= .51 ? ' Yine de taşıyor; biraz metin kısaltın.' : ''}` : '';
}
function renderPoster() {
  const p = $('#poster');
  paint(p, S);
  $('#pageSize').textContent = `@page{size:A4 ${S.orient};margin:0}`;
  fit(); autoFit(p, $('#fitNote')); applyMoves(); renderMoveBar();
  p.querySelectorAll('img').forEach(img => { if (!img.complete) img.addEventListener('load', () => { autoFit(p, $('#fitNote')); applyMoves(); }, { once: true }); });
}
function fit() {
  const stage = $('#stage'), p = $('#poster'), sc = $('#scaler');
  const w = p.offsetWidth, h = p.offsetHeight, k = Math.min(1, (stage.clientWidth - 36) / w);
  sc.style.transform = `scale(${k})`; sc.style.width = w * k + 'px'; sc.style.height = h * k + 'px';
}
// Küçük önizleme kartı (şablon galerisi ve öneriler)
function thumbHTML(st, w, attrs, label, on) {
  const land = st.orient === 'landscape', W = land ? 1123 : 794, H = land ? 794 : 1123, k = w / W;
  const m = posterMarkup(st);
  return `<button class="tcard ${on ? 'on' : ''}" ${attrs} style="width:${w + 4}px"><div class="thumb" style="width:${w}px;height:${Math.round(H * k)}px"><div class="${m.cls}" style="${m.style.replace(/"/g, '&quot;')};transform:scale(${k})">${m.html}</div></div>${label}</button>`;
}
function fitThumbs(container) { container.querySelectorAll('.thumb .poster').forEach(p => autoFit(p)); }

// ---------------- Sürpriz ve öneriler ----------------
function randomDesign(R, base) {
  const pk = a => a[R() * a.length | 0];
  const p = pk(PALETTES), pr = pk(PAIRS), layout = pk(Object.keys(LAYOUTS));
  const dark = lum(p[4]) < .45;
  let ground = dark ? 'duz' : pk(['duz', 'duz', 'gecis', 'izgara', 'kraft']);
  if (!dark && layout === 'pano') ground = 'mantar';
  if (!dark && layout === 'defter') ground = 'defter';
  if (!dark && layout === 'kolaj') ground = pk(['kraft', 'izgara', 'mantar']);
  const big = ['bebas', 'archivo', 'caveat'].includes(pr[1]);
  return {
    layout, c1: p[1], c2: p[2], ink: p[3], paper: p[4], ground,
    deco: pk(['yok', 'daire', 'leke', 'dalga', 'geo', 'isin', 'yildiz', 'karalama']), seed: 1 + (R() * 9999 | 0),
    pattern: pk(['duz', 'duz', 'duz', 'nokta', 'cizgi', 'kare', 'dalga', 'konfeti', 'yildiz']), patArea: pk(['ust', 'ust', 'sayfa']), patOpacity: 40 + (R() * 60 | 0),
    header: pk(['dalga', 'duz', 'egik', 'cerceve']), font: pr[1], bodyFont: pr[2],
    titleSize: (big ? 78 : 56) + (R() * 22 | 0), textSize: 21 + (R() * 5 | 0),
    titleColor: pk(['c2', 'c2', 'c1', 'ink', 'grad']), titleUpper: R() < (pr[1] === 'bebas' ? .9 : .2), titleShadow: R() < .25, titleOutline: false,
    tilt: layout === 'defter' || layout === 'pano' ? -2 + (R() * 4 | 0) : (R() < .15 ? -3 : 0), letter: R() < .2 ? 4 : 0,
    hlStyle: pk(['marker', 'renk', 'alt', 'kutu']), infoStyle: pk(['cerceve', 'dolu', 'yumusak', 'cizgi', 'kapsul']), rad: pk([0, 6, 14, 20, 28, 36]),
    border: pk(['yok', 'yok', 'yok', 'ince', 'cift', 'kesik']), footStyle: pk(['acik', 'koyu', 'renkli', 'cizgi']), iconColor: pk(['c1', 'c2']), align: 'center',
    emojiPos: base.emojiPos.length ? base.emojiPos.filter(x => x !== 'kose' || R() < .5) : ['rozet']
  };
}
const designOf = st => Object.fromEntries(DESIGN_KEYS.map(k => [k, clone(st[k])]));
let variants = [];
function showVariants() {
  const R = rng(Date.now() & 0xffffff);
  const layouts = Object.keys(LAYOUTS).sort(() => R() - .5).slice(0, 6); // altı farklı düzen
  variants = layouts.map(l => { const v = { ...S, ...randomDesign(R, S), layout: l }; if (l === 'pano' && lum(v.paper) > .45) v.ground = 'mantar'; if (l === 'defter' && lum(v.paper) > .45) v.ground = 'defter'; if (l === 'kolaj' && lum(v.paper) > .45) v.ground = 'kraft'; return lockColors(v); });
  $('#varisWrap').style.display = '';
  const w = Math.max(110, Math.floor(($('#varis').clientWidth || 600) / 3) - 14);
  $('#varis').innerHTML = variants.map((v, i) => {
    var _PALETTES$find, _PAIRS$find;
    return thumbHTML(v, w, `data-vi="${i}"`, `<div class="tname">${LAYOUTS[v.layout]}<small>${(((_PALETTES$find = PALETTES.find(p => p[1] === v.c1 && p[2] === v.c2)) == null) ? void 0 : _PALETTES$find[0]) || ''} · ${(((_PAIRS$find = PAIRS.find(p => p[1] === v.font)) == null) ? void 0 : _PAIRS$find[0]) || ''}</small></div>`);
  }).join('');
  fitThumbs($('#varis'));
}

// ---------------- Galeri ----------------
function renderGallery() {
  $('#cats').innerHTML = Object.entries(CATS).map(([k, v]) => `<button data-cat="${k}" class="${S.cat === k ? 'on' : ''}">${v}</button>`).join('');
  $('#gallery').innerHTML = TEMPLATES.filter(t => !S.cat || t.cat === S.cat).map(t => {
    const st = { ...DEFAULTS, ...clone(CONTENT_KEYS), ...clone(t.c), ...clone(t.d), org: S.org, logo: '', photo: '', bgLogo: '', qr: '', show: DEFAULTS.show, iconType: t.d.iconType || 'emoji', icon: t.d.icon || 'campaign', orient: 'portrait' };
    return thumbHTML(st, 120, `data-tpl="${t.id}"`, `<div class="tname">${esc(t.name)}<small>${LAYOUTS[t.d.layout]}</small></div>`, S.tpl === t.id);
  }).join('');
  fitThumbs($('#gallery'));
  $('#onlyDesign').checked = !!S.onlyDesign;
}

// ---------------- Form ----------------
const LAYOUT_ICONS = {
  klasik: '<rect width="40" height="56" fill="#fff"/><path d="M0 0h40v16q-20 8-40 0z" fill="#f97316"/><circle cx="20" cy="18" r="6" fill="#fff" stroke="#f97316"/><rect x="8" y="28" width="24" height="4" rx="2" fill="#f43f5e"/><rect x="10" y="36" width="20" height="3" rx="1.5" fill="#cbd5e1"/><rect x="0" y="50" width="40" height="6" fill="#fde2cc"/>',
  bolunmus: '<rect width="40" height="56" fill="#fff"/><rect width="15" height="56" fill="#2563eb"/><text x="7.5" y="44" font-size="9" text-anchor="middle" fill="#fff" font-weight="900">12</text><rect x="19" y="10" width="17" height="4" rx="2" fill="#2563eb"/><rect x="19" y="18" width="14" height="3" rx="1.5" fill="#cbd5e1"/><rect x="19" y="25" width="16" height="3" rx="1.5" fill="#cbd5e1"/>',
  dergi: '<rect width="40" height="56" fill="#fff"/><rect width="40" height="32" fill="#7c3aed"/><rect x="4" y="4" width="32" height="1.5" fill="#fff"/><rect x="4" y="20" width="26" height="6" rx="1" fill="#fff"/><rect x="4" y="38" width="22" height="3" rx="1.5" fill="#cbd5e1"/><rect x="4" y="45" width="28" height="3" rx="1.5" fill="#cbd5e1"/>',
  bilet: '<rect width="40" height="56" fill="#14b8a6"/><rect x="4" y="5" width="32" height="46" rx="4" fill="#fff"/><path d="M4 38h32" stroke="#94a3b8" stroke-dasharray="2 2"/><circle cx="4" cy="38" r="2.5" fill="#14b8a6"/><circle cx="36" cy="38" r="2.5" fill="#14b8a6"/><rect x="8" y="12" width="22" height="4" rx="2" fill="#0d9488"/><rect x="8" y="42" width="10" height="5" fill="#334155"/>',
  minimal: '<rect width="40" height="56" fill="#fff"/><rect x="4" y="5" width="10" height="2" fill="#4338ca"/><rect x="4" y="11" width="22" height="8" fill="#1e1b4b"/><rect x="28" y="9" width="8" height="8" fill="#4338ca"/><path d="M4 26h32M4 34h32" stroke="#1e1b4b"/><text x="5" y="33" font-size="7" font-weight="900" fill="#4338ca">23</text>',
  kart: '<rect width="40" height="56" fill="#ede9fe"/><g transform="rotate(-3 20 28)"><rect x="6" y="6" width="28" height="44" rx="3" fill="#fff"/><rect x="6" y="6" width="28" height="16" rx="3" fill="#a855f7"/><rect x="10" y="27" width="20" height="4" rx="2" fill="#7c3aed"/></g><rect x="15" y="3" width="10" height="4" fill="#fde68a" opacity=".9"/>',
  rozet: '<rect width="40" height="56" fill="#fff7ed"/><path d="M20 16L0 0h8zM20 16L40 0h-8zM20 16L0 30v-8zM20 16L40 30v-8z" fill="#fdba74" opacity=".6"/><circle cx="20" cy="16" r="9" fill="#fff" stroke="#f97316" stroke-width="2"/><path d="M5 29h30l-2 4 2 4H5l2-4z" fill="#e11d48"/>',
  defter: '<rect width="40" height="56" fill="#fff"/><path d="M0 12h40M0 18h40M0 24h40M0 30h40M0 36h40M0 42h40M0 48h40" stroke="#bfdbfe"/><path d="M10 0v56" stroke="#f87171"/><circle cx="4" cy="10" r="1.5" fill="#cbd5e1"/><circle cx="4" cy="22" r="1.5" fill="#cbd5e1"/><circle cx="4" cy="34" r="1.5" fill="#cbd5e1"/><rect x="13" y="8" width="20" height="5" fill="#15803d" opacity=".8"/>',
  pano: '<rect width="40" height="56" fill="#c49a6c"/><g transform="rotate(-2 18 30)"><rect x="5" y="9" width="26" height="40" fill="#fff"/></g><circle cx="18" cy="9" r="2.2" fill="#db2777"/><g transform="rotate(5 31 12)"><rect x="25" y="5" width="12" height="12" fill="#fde68a"/></g>',
  serit: '<rect width="40" height="56" fill="#fff"/><path d="M-4 12L44 4v8L-4 20z" fill="#facc15"/><path d="M-4 15L44 7v4L-4 19z" fill="#ea580c"/><rect x="5" y="27" width="28" height="6" fill="#422006"/><path d="M40 56V40L24 56z" fill="#facc15" opacity=".6"/>',
  gazete: '<rect width="40" height="56" fill="#fafaf9"/><rect x="4" y="4" width="32" height="1" fill="#111"/><text x="20" y="13" font-size="7" text-anchor="middle" font-weight="900" font-family="serif" fill="#111">GAZETE</text><rect x="4" y="15" width="32" height="1.5" fill="#111"/><rect x="4" y="19" width="32" height="5" fill="#111"/><path d="M4 29h14M4 32h14M4 35h14M4 38h14M4 41h14M4 44h14" stroke="#9ca3af"/><rect x="22" y="28" width="14" height="17" fill="#e11d48" opacity=".75"/>',
  rota: '<rect width="40" height="56" fill="#f0fdf4"/><path d="M5 50C15 40 5 30 18 26S30 12 34 8" fill="none" stroke="#16a34a" stroke-width="1.6" stroke-dasharray="2 2"/><circle cx="5" cy="50" r="2.6" fill="#15803d"/><path d="M34 2a3.4 3.4 0 0 1 3.4 3.4c0 2.3-3.4 5.6-3.4 5.6s-3.4-3.3-3.4-5.6A3.4 3.4 0 0 1 34 2z" fill="#e11d48"/><circle cx="22" cy="40" r="7" fill="none" stroke="#86efac"/><circle cx="22" cy="40" r="11" fill="none" stroke="#bbf7d0"/>',
  tahta: '<rect width="40" height="56" fill="#8b5a2b"/><rect x="3" y="3" width="34" height="48" fill="#2c4a3e"/><rect x="8" y="12" width="24" height="4" rx="1" fill="#f1f5f0" opacity=".9"/><rect x="11" y="20" width="18" height="2" fill="#f1f5f0" opacity=".6"/><rect x="9" y="26" width="22" height="2" fill="#f1f5f0" opacity=".6"/><rect x="8" y="51" width="7" height="2" fill="#fff"/>',
  kolaj: '<rect width="40" height="56" fill="#d8c09a"/><g transform="rotate(-4 20 14)"><rect x="5" y="6" width="30" height="14" fill="#fff"/></g><g transform="rotate(5 14 32)"><rect x="6" y="26" width="14" height="12" fill="#fde68a"/></g><g transform="rotate(-6 29 34)"><rect x="22" y="28" width="13" height="12" fill="#fff"/></g><rect x="14" y="4" width="10" height="3" fill="#fca5a5" opacity=".8"/><g transform="rotate(2 20 47)"><rect x="6" y="43" width="28" height="8" fill="#fff"/></g>'
};
const fmtVal = (k, v) => k === 'tilt' ? v + '°' : ['patOpacity', 'bgOpacity', 'bgSize'].includes(k) ? v + '%' : v;
function renderForm() {
  document.querySelectorAll('#ftabs button').forEach(b => b.classList.toggle('on', b.dataset.ft === S.ftab));
  document.querySelectorAll('[data-fp]').forEach(p => p.style.display = p.dataset.fp === S.ftab ? '' : 'none');
  document.querySelectorAll('[data-f]').forEach(el => {
    var _S$el$dataset$f;
    if (document.activeElement !== el) el.value = (_S$el$dataset$f = S[el.dataset.f]) != null ? _S$el$dataset$f : '';
  });
  document.querySelectorAll('[data-c]').forEach(el => { el.value = S[el.dataset.c]; });
  document.querySelectorAll('[data-n]').forEach(el => { el.value = S[el.dataset.n]; });
  document.querySelectorAll('[data-v-of]').forEach(el => { el.textContent = fmtVal(el.dataset.vOf, S[el.dataset.vOf]); });
  document.querySelectorAll('[data-b]').forEach(el => { el.checked = !!S[el.dataset.b]; });
  $('#layouts').innerHTML = Object.entries(LAYOUTS).map(([k, n]) => `<button class="lay ${S.layout === k ? 'on' : ''}" data-layout="${k}"><svg viewBox="0 0 40 56">${LAYOUT_ICONS[k]}</svg>${n}</button>`).join('');
  $('#klasikOpts').style.display = S.layout === 'klasik' ? '' : 'none';
  $('#pals').innerHTML = PALETTES.map(([n, a, b, ink, paper]) => `<button class="pal ${S.c1 === a && S.c2 === b && S.paper === paper ? 'on' : ''}" data-pal="${n}"><i><b style="background:${paper}"></b><b style="background:${a}"></b><b style="background:${b}"></b><b style="background:${ink}"></b></i>${n}</button>`).join('');
  $('#grounds').innerHTML = Object.entries(GROUNDS).map(([k, n]) => `<button class="opt ${S.ground === k ? 'on' : ''}" data-ground="${k}"><span class="sw g-${k}" style="--paper:${S.paper};--ink08:${rgba(S.ink, .12)};--c1s:${mix(S.paper, S.c1, .3)}"></span>${n}</button>`).join('');
  $('#decos').innerHTML = Object.entries(DECOS).map(([k, n]) => `<button class="opt ${S.deco === k ? 'on' : ''}" data-deco="${k}"><span class="sw" style="background:${S.paper}">${decoSVG({ ...S, deco: k }, 300, 120)}</span>${n}</button>`).join('');
  $('#patterns').innerHTML = Object.entries(PATTERNS).map(([k, n]) => `<button class="opt ${S.pattern === k ? 'on' : ''}" data-pattern="${k}"><span class="sw" style="background:linear-gradient(135deg,${S.c1},${S.c2})">${patternLayer(k, true, S)}</span>${n}</button>`).join('');
  $('#pairs').innerHTML = PAIRS.map(([n, t, b]) => `<button class="pair ${S.font === t && S.bodyFont === b ? 'on' : ''}" data-pair="${t},${b}"><b style="font-family:${FONTS[t][1]}">${n}</b><small style="font-family:${BODY_FONTS[b][1]}">Metin yazısı</small></button>`).join('');
  $('#fonts').innerHTML = Object.entries(FONTS).map(([k, [n, ff]]) => `<button class="opt ${S.font === k ? 'on' : ''}" data-font="${k}"><span class="fs" style="font-family:${ff}">Başlık</span>${n}</button>`).join('');
  $('#bodyFont').innerHTML = Object.entries(BODY_FONTS).map(([k, [n]]) => `<button data-v="${k}">${n}</button>`).join('');
  for (const key of SEGS) document.querySelectorAll('#' + key + ' button').forEach(b => b.classList.toggle('on', b.dataset.v === String(S[key])));
  $('#saved').innerHTML = S.saved.map((d, i) => `<span><i style="background:linear-gradient(135deg,${d.c1},${d.c2})"></i><button data-load="${i}" title="Bu tasarımı uygula">${esc(d.name)}</button><button data-unsave="${i}" title="Sil">✕</button></span>`).join('') + '<button class="btn sm" data-act="saveDesign">⭐ Şu anki tasarımı kaydet</button>';
  $('#shows').innerHTML = Object.entries(SHOWS).map(([k, v]) => `<label><input type="checkbox" data-show="${k}" ${S.show[k] ? 'checked' : ''}> ${v}</label>`).join('');
  $('#phrases').innerHTML = PHRASES.map(p => `<button data-phrase="${esc(p)}">+ ${esc(p)}</button>`).join('');
  $('#emojiPos').innerHTML = Object.entries(EMOJI_POS).map(([k, v]) => `<label><input type="checkbox" data-epos="${k}" ${S.emojiPos.includes(k) ? 'checked' : ''}> ${v}</label>`).join('');
  $('#emojis').innerHTML = EMOJIS.map(e => `<button class="${S.emoji === e ? 'on' : ''}" data-emoji="${e}">${emojiHTML(e)}</button>`).join('');
  $('#icons').innerHTML = ICONS.map(n => `<button class="${S.icon === n ? 'on' : ''}" data-icon="${n}" title="${n}"><span class="mi">${n}</span></button>`).join('');
  for (const [id, t] of [['#pickEmoji', 'emoji'], ['#pickIcon', 'icon'], ['#pickImage', 'image']]) $(id).style.display = S.iconType === t ? '' : 'none';
  $('#photoFx').style.display = S.photo ? '' : 'none';
  renderKurum();
  document.querySelectorAll('[data-show]').forEach(el => { el.checked = !!S.show[el.dataset.show]; });
  $('#adds').innerHTML = Object.entries(ITEM_TYPES).map(([k, [ic, n]]) => `<button class="opt" data-additem="${k}"><span class="fs">${ic}</span>${n}</button>`).join('');
  $('#printSize').value = S.printSize; $('#cutLines').checked = !!S.cutLines; $('#cutWrap').style.display = S.printSize.startsWith('x') ? '' : 'none';
  renderLists();
}
function renderKurum() {
  $('#kurumBox').innerHTML = kurum ? `
    <div class="kurum-row">${kurum.logo ? `<img src="${kurum.logo}" alt="">` : '🏫'}<div style="flex:1;min-width:0"><b>${esc(kurum.org || 'Okul kimliği')}</b><small>${esc(kurum.contact || 'Okul kimliği kayıtlı')}</small></div>
      <button class="btn sm" data-kurum="apply" title="Kayıtlı kurum adı, logo, iletişim ve imzayı bu afişe uygular">📥 Uygula</button><button class="btn sm" data-kurum="save" title="Şu anki kurum adı, logo, iletişim, imza ve renklerle günceller">💾 Güncelle</button></div>
    <div class="checks"><label><input type="checkbox" data-kurumlock ${kurum.lock ? 'checked' : ''}> Okul renklerini (<i style="background:${kurum.c1}"></i><i style="background:${kurum.c2}"></i>) şablon ve sürprizlerde koru</label></div>`
    : `<div class="kurum-row">🏫<div style="flex:1;min-width:0"><b>Okul kimliği</b><small>Kurum adı, logo, iletişim, imza ve renkleri bir kez kaydedin; tüm afişlerinize kendiliğinden gelsin.</small></div><button class="btn sm primary" data-kurum="save">💾 Kaydet</button></div>`;
}
function renderLists() {
  $('#itemList').innerHTML = S.items.length ? S.items.map(it => {
    const T = ITEM_TYPES[it.t] || ['', ''];
    return `<div class="lrow it"><button class="btn sm" data-selitem="${it.id}" title="Afişte seç">${T[0]} ${T[1]}</button><input class="input" value="${esc(it.txt || '')}" data-itxt="${it.id}" ${T[2] ? '' : 'disabled placeholder="—"'}><button class="x" data-delitem="${it.id}" title="Sil">✕</button></div>`;
  }).join('') : '<p class="hint">Henüz ekleme yok. Yukarıdan bir öğe seçin.</p>';
  $('#extras').innerHTML = S.extras.map((x, i) => `
    <div class="lrow ex"><input class="input em" value="${esc(x.ic)}" data-ex="${i}" data-x="ic" maxlength="4" title="Simge">
      <input class="input" value="${esc(x.label)}" data-ex="${i}" data-x="label" placeholder="Başlık (ör. Ücret)">
      <input class="input" value="${esc(x.value)}" data-ex="${i}" data-x="value" placeholder="Bilgi (ör. 50 TL)">
      <button class="x" data-del="extras" data-i="${i}" title="Sil">✕</button></div>`).join('');
  $('#program').innerHTML = S.program.map((x, i) => `
    <div class="lrow pg"><input class="input" value="${esc(x.time)}" data-pg="${i}" data-x="time" placeholder="09.00">
      <input class="input" value="${esc(x.text)}" data-pg="${i}" data-x="text" placeholder="Etkinlik (ör. Açılış konuşması)">
      <button class="x" data-del="program" data-i="${i}" title="Sil">✕</button></div>`).join('');
  const LBL = { logo: 'Logo', photo: 'Fotoğraf', bgLogo: 'Logo', iconImg: 'Resim' };
  for (const [k, box] of [['logo', '#logoBox'], ['photo', '#photoBox'], ['bgLogo', '#bgBox'], ['iconImg', '#iconImgBox']])
    $(box).innerHTML = S[k]
      ? `<img src="${S[k]}" alt=""><button class="btn sm" data-img="${k}">Değiştir</button><button class="btn sm danger" data-imgdel="${k}">Kaldır</button>`
      : `<button class="btn sm" data-img="${k}">📷 ${LBL[k]} yükle</button>${k === 'bgLogo' && S.logo ? '<button class="btn sm" data-uselogo>🏫 Okul logosunu kullan</button>' : ''}`;
}
function renderAll() { renderGallery(); renderForm(); renderPoster(); updUndo(); }

function pickImage(kind) {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      const png = kind !== 'photo';
      S[kind] = await readImage(f, png ? 500 : 1000, png ? 'image/png' : 'image/jpeg');
      if (kind in S.show) S.show[kind] = true;
      if (kind === 'iconImg') { S.iconType = 'image'; if (!S.emojiPos.length) S.emojiPos = ['rozet']; }
      commit(true); save(); renderForm(); renderPoster();
    } catch (_unused3) { OA.toast('Resim okunamadı'); }
  };
  inp.click();
}

// ---------------- Öğeleri elle taşıma ----------------
// Taşımalar düzene göre ayrı saklanır: S.moves[düzen][öğe] = { x, y, a: hazır konum, s: boyut }
const PARTS = [
  ['icon', 'Simge', ['.kj-ic', '.p-icon', '.mn-sq', '.doodle', '.rz-badge']], ['title', 'Başlık', ['.rz-ribbon', '.kj-title', '.p-title']], ['kicker', 'Üst etiket', ['.band', '.p-kicker']],
  ['org', 'Kurum adı', ['.p-org']], ['logo', 'Logo', ['.p-logo']], ['sub', 'Alt başlık', ['.p-sub']], ['photo', 'Fotoğraf', ['.polaroid', '.kj-photo', '.p-photo']],
  ['date', 'Büyük tarih', ['.dblock', '.mn-date']], ['info', 'Bilgi kutuları', ['.sticky', '.stub-info', '.kj-row', '.p-info']], ['callout', 'Vurgu şeridi', ['.p-callout']],
  ['text', 'Açıklama', ['.kj-text', '.p-text']], ['program', 'Program', ['.route', '.p-prog']], ['qr', 'QR kod', ['.stub-qr', '.p-qr']], ['count', 'Geri sayım', ['.p-count']],
  ['foot', 'Alt şerit / imza', ['.p-foot', '.c-foot', '.n-foot', '.t-sign', '.gz-foot', '.bd-foot']]
];
const HIDE = { kicker: 'kicker', org: 'org', logo: 'logo', sub: 'sub', photo: 'photo', info: 'info', callout: 'callout', text: 'text', program: 'program', qr: 'qr', foot: 'foot', count: 'count' };
const ANCHORS = [['tl', '↖', 'Sol üst'], ['tc', '↑', 'Üst orta'], ['tr', '↗', 'Sağ üst'], ['ml', '←', 'Sol orta'], ['mc', '•', 'Tam orta'], ['mr', '→', 'Sağ orta'], ['bl', '↙', 'Sol alt'], ['bc', '↓', 'Alt orta'], ['br', '↘', 'Sağ alt']];
let editMode = false, selPart = '', drag = null;
const movesOf = () => {
  var _S$moves, _S$layout;
  return (_S$moves = S.moves)[_S$layout = S.layout] || (_S$moves[_S$layout] = {});
};
const selItem = () => selPart.startsWith('fx:') ? S.items.find(i => i.id === selPart.slice(3)) || null : null;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function tagParts(p) {
  for (const [id, , sels] of PARTS) for (const sel of sels) { const el = p.querySelector(sel); if (el) { el.dataset.part = id; break; } }
}
function applyMoves() {
  const p = $('#poster'); tagParts(p);
  p.classList.toggle('editing', editMode);
  const mv = S.moves[S.layout] || {}, P = p.getBoundingClientRect().width / p.offsetWidth || 1;
  let any = false;
  p.querySelectorAll('.mv-up').forEach(a => a.classList.remove('mv-up'));
  p.querySelectorAll('[data-part]').forEach(el => {
    const id = el.dataset.part, m = mv[id];
    el.classList.toggle('sel', editMode && id === selPart);
    if (id.startsWith('fx:')) return;
    el.style.translate = el.style.scale = el.style.zIndex = '';
    if (!m) return;
    any = true;
    const s = m.s || 1; if (s !== 1) el.style.scale = s;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.zIndex = 20;
    // Taşınan öğe, şerit gibi üstteki katmanların altında kalmasın
    for (let a = el.parentElement; a && a !== p; a = a.parentElement) a.classList.add('mv-up');
    let x = m.x || 0, y = m.y || 0;
    if (m.a) {
      // Hazır konum: öğenin doğal yeri ölçülür, hedefe olan fark kaydırma olarak eklenir
      const pr = p.getBoundingClientRect(), r = el.getBoundingClientRect(), ls = (r.width / P) / (el.offsetWidth * s) || 1;
      const W = p.offsetWidth, H = p.offsetHeight, M = 40, w = r.width / P, h = r.height / P;
      const tx = { l: M, c: (W - w) / 2, r: W - M - w }[m.a[1]], ty = { t: M, m: (H - h) / 2, b: H - M - h }[m.a[0]];
      x += (tx - (r.left - pr.left) / P) / ls; y += (ty - (r.top - pr.top) / P) / ls;
    }
    el.style.translate = `${x}px ${y}px`;
  });
  p.classList.toggle('has-moves', any);
}
function renderMoveBar() {
  const b = $('#btnMove');
  b.classList.toggle('primary', editMode); b.textContent = editMode ? '✓ Taşımayı bitir' : '✋ Öğeleri taşı';
  $('#moveBar').style.display = editMode ? '' : 'none';
  if (!editMode) return;
  const mv = S.moves[S.layout] || {}, it = selItem(), m = it || mv[selPart] || {};
  const present = PARTS.filter(([id]) => posterEl.querySelector(`[data-part="${id}"]`));
  $('#partSel').innerHTML = '<option value="">— Afişte bir öğeye tıklayın —</option>'
    + present.map(([id, n]) => `<option value="${id}" ${id === selPart ? 'selected' : ''}>${n}${mv[id] ? ' (taşındı)' : ''}</option>`).join('')
    + S.items.map(x => {
    var _ITEM_TYPES$x$t;
    return `<option value="fx:${x.id}" ${'fx:' + x.id === selPart ? 'selected' : ''}>➕ ${(((_ITEM_TYPES$x$t = ITEM_TYPES[x.t]) == null) ? void 0 : _ITEM_TYPES$x$t[1]) || ''}${x.txt && x.t !== 'emoji' ? ': ' + esc(x.txt.slice(0, 18)) : ''}</option>`;
  }).join('');
  $('#anchors').innerHTML = ANCHORS.map(([k, a, t]) => `<button data-anchor="${k}" title="${t}" class="${!it && m.a === k ? 'on' : ''}" ${selPart ? '' : 'disabled'}>${a}</button>`).join('');
  $('#mbSize').textContent = '%' + Math.round((m.s || 1) * 100);
  document.querySelectorAll('#moveBar [data-need]').forEach(x => x.disabled = !selPart);
  $('#partRow').style.display = it ? 'none' : '';
  $('#fxRow').style.display = it ? '' : 'none';
  $('#mbHide').style.display = !selPart || HIDE[selPart] || selPart === 'icon' ? '' : 'none';
  if (it) {
    var _ITEM_TYPES$it$t;
    $('#fxTxtWrap').style.display = ((_ITEM_TYPES$it$t = ITEM_TYPES[it.t]) != null) && _ITEM_TYPES$it$t[2] ? '' : 'none';
    if (document.activeElement !== $('#fxTxt')) $('#fxTxt').value = it.txt || '';
    $('#fxColor').innerHTML = FX_COLORS.map(([k, n]) => `<button data-fc="${k}" class="${(it.c || 'c2') === k ? 'on' : ''}" title="${n}"><i style="background:${fxColor(k, S)}"></i></button>`).join('');
    if (document.activeElement !== $('#fxRot')) $('#fxRot').value = it.r || 0;
    $('#fxRotV').textContent = (it.r || 0) + '°';
  }
}
function addItem(t) {
  const T = ITEM_TYPES[t], n = S.items.length % 6;
  const it = { id: newId(), t, txt: T[2], c: T[3], s: 1, r: { badge: -8, stamp: -12, tag: -4 }[t] || 0, x: 0, y: 0 };
  S.items.push(it); editMode = true; selPart = 'fx:' + it.id;
  renderPoster();
  // Yeni öğe afişin ortasına, öncekilerle üst üste binmeyecek şekilde konur
  const el = posterEl.querySelector(`[data-fx="${it.id}"]`);
  it.x = Math.round((posterEl.offsetWidth - el.offsetWidth) / 2 + n * 26);
  it.y = Math.round(posterEl.offsetHeight * .42 - el.offsetHeight / 2 + n * 26);
  commit(true); OA.store.set(KEY, S); renderForm(); renderPoster();
  OA.toast('Eklendi — afişte sürükleyin, yazısını çift tıklayarak değiştirin');
  if (innerWidth < 1100) $('#stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function placeItem(it, a) {
  const el = posterEl.querySelector(`[data-fx="${it.id}"]`); if (!el) return;
  const ow = el.offsetWidth, oh = el.offsetHeight, s = it.s || 1, w = ow * s, h = oh * s, W = posterEl.offsetWidth, H = posterEl.offsetHeight, M = 40;
  const L = { l: M, c: (W - w) / 2, r: W - M - w }[a[1]], T = { t: M, m: (H - h) / 2, b: H - M - h }[a[0]];
  it.x = Math.round(L - (ow - w) / 2); it.y = Math.round(T - (oh - h) / 2);
}
function guides(xs, ys) {
  posterEl.querySelectorAll('.guide').forEach(g => g.remove());
  posterEl.insertAdjacentHTML('beforeend', xs.map(x => `<div class="guide v" style="left:${x - 1}px"></div>`).join('') + ys.map(y => `<div class="guide h" style="top:${y - 1}px"></div>`).join(''));
}
const posterEl = $('#poster');
posterEl.addEventListener('pointerdown', e => {
  if (!editMode || e.button > 0 || e.target.closest('[contenteditable="true"]')) return;
  const el = e.target.closest('[data-part]');
  if (!el) { selPart = ''; applyMoves(); renderMoveBar(); return; }
  e.preventDefault();
  selPart = el.dataset.part;
  const P = posterEl.getBoundingClientRect().width / posterEl.offsetWidth || 1, it = selItem();
  if (it) drag = { it, el, x0: it.x, y0: it.y, eff: P };
  else {
    var _movesOf, _selPart;
    const m = (_movesOf = movesOf())[_selPart = selPart] || (_movesOf[_selPart] = {});
    drag = { m, x0: m.x || 0, y0: m.y || 0, eff: el.getBoundingClientRect().width / (el.offsetWidth * (m.s || 1)) || 1 };
  }
  Object.assign(drag, { P, sx: e.clientX, sy: e.clientY, moved: false });
  // Hizalama hedefleri: afişin ortası, kenar boşlukları ve diğer öğelerin kenarları
  const pr = posterEl.getBoundingClientRect(), W = posterEl.offsetWidth, H = posterEl.offsetHeight;
  drag.gx = [W / 2, 40, W - 40]; drag.gy = [H / 2, 40, H - 40];
  posterEl.querySelectorAll('[data-part]').forEach(o => {
    if (o === el || o.contains(el) || el.contains(o)) return;
    const r = o.getBoundingClientRect(), l = (r.left - pr.left) / P, t = (r.top - pr.top) / P, w = r.width / P, h = r.height / P;
    drag.gx.push(l, l + w / 2, l + w); drag.gy.push(t, t + h / 2, t + h);
  });
  try { posterEl.setPointerCapture(e.pointerId); } catch (_unused4) {}
  applyMoves(); renderMoveBar();
});
function setDrag(x, y) {
  if (drag.it) { drag.it.x = x; drag.it.y = y; drag.el.style.left = x + 'px'; drag.el.style.top = y + 'px'; }
  else { drag.m.x = x; drag.m.y = y; applyMoves(); }
}
posterEl.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = (e.clientX - drag.sx) / drag.eff, dy = (e.clientY - drag.sy) / drag.eff;
  if (!drag.moved && Math.hypot(dx, dy) < 2) return;
  drag.moved = true;
  const x = Math.round(drag.x0 + dx), y = Math.round(drag.y0 + dy);
  setDrag(x, y);
  if (e.altKey) return guides([], []);
  // En yakın hizalama çizgisine yapışır (Alt tuşu basılıyken kapalı)
  const el = posterEl.querySelector(`[data-part="${selPart}"]`); if (!el) return;
  const pr = posterEl.getBoundingClientRect(), r = el.getBoundingClientRect(), P = drag.P;
  const l = (r.left - pr.left) / P, t = (r.top - pr.top) / P, w = r.width / P, h = r.height / P;
  const best = (edges, targets) => { let b = null; for (const v of edges) for (const g of targets) { const d = g - v; if (Math.abs(d) <= 6 && (!b || Math.abs(d) < Math.abs(b.d))) b = { d, g }; } return b; };
  const bx = best([l, l + w / 2, l + w], drag.gx), by = best([t, t + h / 2, t + h], drag.gy);
  const k = drag.it ? 1 : P / drag.eff; // afiş pikselinden öğenin kendi birimine
  if (bx || by) setDrag(x + (bx ? bx.d * k : 0), y + (by ? by.d * k : 0));
  guides(bx ? [bx.g] : [], by ? [by.g] : []);
});
const endDrag = () => {
  if (!drag) return;
  const d = drag; drag = null; guides([], []);
  if (d.m && !d.m.x && !d.m.y && !d.m.a && !d.m.s) delete movesOf()[selPart];
  OA.store.set(KEY, S); commit(true); renderMoveBar();
};
posterEl.addEventListener('pointerup', endDrag);
posterEl.addEventListener('pointercancel', endDrag);
$('#btnMove').onclick = () => {
  editMode = !editMode; if (!editMode) selPart = '';
  applyMoves(); renderMoveBar();
  if (editMode) OA.toast('Afişteki bir öğeye tıklayıp sürükleyin — pembe çizgiler hizalamaya yardım eder');
};
$('#partSel').onchange = e => { selPart = e.target.value; applyMoves(); renderMoveBar(); };
$('#fxTxt').addEventListener('input', e => { const it = selItem(); if (!it) return; it.txt = e.target.value; save(); renderPoster(); renderLists(); });
$('#fxRot').addEventListener('input', e => { const it = selItem(); if (!it) return; it.r = +e.target.value; save(); renderPoster(); });
$('#moveBar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset, mv = movesOf(), it = selItem();
  if (d.anchor && it) placeItem(it, d.anchor);
  else if (d.anchor) mv[selPart] = { ...mv[selPart], a: d.anchor, x: 0, y: 0 };
  else if (d.size) {
    var _selPart2;
    const m = it || ((mv[_selPart2 = selPart] || (mv[_selPart2] = {})));m.s = Math.min(3, Math.max(.3, Math.round(((m.s || 1) + +d.size) * 10) / 10));
  }
  else if (d.fc && it) it.c = d.fc;
  else if (d.mb === 'dup' && it) { const c = { ...clone(it), id: newId(), x: it.x + 30, y: it.y + 30 }; S.items.push(c); selPart = 'fx:' + c.id; }
  else if (d.mb === 'del' && it) { S.items = S.items.filter(x => x !== it); selPart = ''; }
  else if (d.mb === 'free') {
    var _$;
    const m = mv[selPart];if (!((m != null) && m.a)) return OA.toast('Bu öğe zaten serbest');
    const t = ((((_$ = $(`#poster [data-part="${selPart}"]`)) == null) ? void 0 : _$.style.translate) || '0px').split(' ').map(parseFloat);
    m.x = Math.round(t[0] || 0);m.y = Math.round(t[1] || 0);delete m.a;
  }
  else if (d.mb === 'reset') delete mv[selPart];
  else if (d.mb === 'hide') {
    if (selPart === 'icon') S.emojiPos = S.emojiPos.filter(x => x !== 'rozet'); else S.show[HIDE[selPart]] = false;
    delete mv[selPart]; selPart = '';
    OA.toast('Gizlendi — İçerik sekmesindeki "Afişte görünsün" bölümünden geri açabilirsiniz');
  }
  else if (d.mb === 'all') { if (!confirm('Bu düzendeki tüm taşımalar sıfırlansın mı?')) return; delete S.moves[S.layout]; }
  else return;
  commit(true); OA.store.set(KEY, S); renderForm(); renderPoster();
});
document.addEventListener('keydown', e => {
  const ae = document.activeElement;
  if (!editMode || !selPart || /INPUT|TEXTAREA|SELECT/.test(ae.tagName) || ae.isContentEditable) return;
  if (e.key === 'Escape') { selPart = ''; applyMoves(); renderMoveBar(); return; }
  const it = selItem();
  if ((e.key === 'Delete' || e.key === 'Backspace') && it) {
    e.preventDefault(); S.items = S.items.filter(x => x !== it); selPart = '';
    commit(true); OA.store.set(KEY, S); renderForm(); renderPoster(); return;
  }
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
  e.preventDefault();
  const k = e.shiftKey ? 10 : 2;
  if (it) { it.x += d[0] * k; it.y += d[1] * k; renderPoster(); }
  else {
    var _movesOf2, _selPart3;
    const m = (_movesOf2 = movesOf())[_selPart3 = selPart] || (_movesOf2[_selPart3] = {});m.x = (m.x || 0) + d[0] * k;m.y = (m.y || 0) + d[1] * k;applyMoves();
  }
  save();
});

// ---------------- Afiş üzerinde yazı düzenleme ----------------
const EDITABLE = [['.p-title', 'title'], ['.p-sub', 'sub'], ['.p-text', 'text'], ['.p-kicker', 'kicker'], ['.p-callout', 'callout'], ['.p-org', 'org']];
posterEl.addEventListener('dblclick', e => {
  var _ITEM_TYPES$it$t2;
  let el = e.target.closest('.fx-t'), key = el ? 'fx:' + el.closest('[data-fx]').dataset.fx : '';
  if (!el) for (const [sel, f] of EDITABLE) { el = e.target.closest(sel); if (el) { key = f; break; } }
  if (!el || el.isContentEditable || (key === 'org' && !S.org && S.layout === 'gazete')) return;
  const it = key.startsWith('fx:') ? S.items.find(i => i.id === key.slice(3)) : null;
  if (it && !(((_ITEM_TYPES$it$t2 = ITEM_TYPES[it.t]) != null) && _ITEM_TYPES$it$t2[2])) return;
  const raw = it ? it.txt || '' : S[key] || '';
  el.textContent = raw;el.contentEditable = 'true';el.classList.add('inline-edit');el.focus();
  const sel = getSelection(), rg = document.createRange();rg.selectNodeContents(el);sel.removeAllRanges();sel.addRange(rg);
  let cancel = false;
  el.addEventListener('keydown', ev => {
    ev.stopPropagation();
    if (ev.key === 'Escape') { cancel = true; el.blur(); }
    // Tek satırlık alanlarda Enter bitirir; açıklama ve eklenen yazılarda Shift+Enter gerekmez
    else if (ev.key === 'Enter' && !ev.shiftKey && key !== 'text' && !it) { ev.preventDefault(); el.blur(); }
  });
  el.addEventListener('blur', () => {
    const v = el.innerText.replace(/\n+$/, '');
    if (!cancel && v !== raw) { if (it) it.txt = v; else S[key] = v; commit(true); OA.store.set(KEY, S); }
    renderForm(); renderPoster();
  }, { once: true });
});

// ---------------- Olaylar ----------------
$('#cats').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.cat = b.dataset.cat; save(); renderGallery(); } });
$('#onlyDesign').addEventListener('change', e => { S.onlyDesign = e.target.checked; save(); });
$('#gallery').addEventListener('click', e => {
  const b = e.target.closest('[data-tpl]'); if (!b) return;
  const t = TEMPLATES.find(x => x.id === b.dataset.tpl);
  S = { ...S, ...clone(t.d), tpl: t.id, iconType: t.d.iconType || 'emoji', icon: t.d.icon || S.icon, moves: { ...S.moves, [t.d.layout]: undefined } };
  if (!S.onlyDesign) { for (const [k, def] of Object.entries(CONTENT_KEYS)) {
    var _t$c$k;
    S[k] = clone((_t$c$k = t.c[k]) != null ? _t$c$k : def);
  } S.items = []; }
  lockColors(S);
  commit(true); OA.store.set(KEY, S); renderAll();
});

const form = document.querySelector('.form');
form.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f) S[t.dataset.f] = t.value;
  else if (t.dataset.c) S[t.dataset.c] = t.value;
  else if (t.dataset.n) { S[t.dataset.n] = +t.value; const o = document.querySelector(`[data-v-of="${t.dataset.n}"]`); if (o) o.textContent = fmtVal(t.dataset.n, t.value); }
  else if (t.dataset.b) S[t.dataset.b] = t.checked;
  else if (t.dataset.show) S.show[t.dataset.show] = t.checked;
  else if (t.dataset.epos) S.emojiPos = Object.keys(EMOJI_POS).filter(k => k === t.dataset.epos ? t.checked : S.emojiPos.includes(k));
  else if (t.dataset.ex != null) S.extras[+t.dataset.ex][t.dataset.x] = t.value;
  else if (t.dataset.pg != null) S.program[+t.dataset.pg][t.dataset.x] = t.value;
  else if (t.dataset.itxt) { const it = S.items.find(i => i.id === t.dataset.itxt); if (it) it.txt = t.value; }
  else if (t.dataset.kurumlock != null) { kurum.lock = t.checked; OA.store.set(KURUM_KEY, kurum); lockColors(S); renderForm(); }
  else return;
  save(); renderPoster();
});
form.addEventListener('change', e => { if (e.target.dataset.c || e.target.dataset.epos || e.target.dataset.f === 'emoji') renderForm(); });
form.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.ft) { S.ftab = d.ft; OA.store.set(KEY, S); renderForm(); return; }
  if (d.act) return action(d.act);
  if (d.additem) return addItem(d.additem);
  if (d.selitem) { editMode = true; selPart = 'fx:' + d.selitem; applyMoves(); renderMoveBar(); if (innerWidth < 1100) $('#stage').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (d.delitem) { S.items = S.items.filter(i => i.id !== d.delitem); if (selPart === 'fx:' + d.delitem) selPart = ''; commit(true); save(); renderLists(); renderPoster(); return; }
  if (d.kurum === 'save') {
    kurum = { org: S.org, logo: S.logo, contact: S.contact, sign: S.sign, c1: S.c1, c2: S.c2, lock: !!((kurum != null) && kurum.lock) };
    OA.store.set(KURUM_KEY, kurum); OA.toast('🏫 Okul kimliği kaydedildi — yeni afişlerinize kendiliğinden gelecek'); renderForm(); return;
  }
  if (d.kurum === 'apply') { applyKurum(); OA.toast('Okul kimliği uygulandı'); }
  else if (d.layout) S.layout = d.layout;
  else if (d.pal) Object.assign(S, pal(d.pal));
  else if (d.ground) S.ground = d.ground;
  else if (d.deco) S.deco = d.deco;
  else if (d.pattern) S.pattern = d.pattern;
  else if (d.pair) [S.font, S.bodyFont] = d.pair.split(',');
  else if (d.font) S.font = d.font;
  else if (d.emoji) { S.emoji = d.emoji; S.iconType = 'emoji'; if (!S.emojiPos.length) S.emojiPos = ['rozet']; }
  else if (d.icon) { S.icon = d.icon; S.iconType = 'icon'; if (!S.emojiPos.length) S.emojiPos = ['rozet']; }
  else if (d.uselogo != null) S.bgLogo = S.logo;
  else if (d.phrase) S.text = (S.text ? S.text.replace(/\s*$/, '') + '\n' : '') + d.phrase;
  else if (d.add === 'extras') { S.extras.push({ ic: 'ℹ️', label: '', value: '' }); save(); renderLists(); renderPoster(); $('#extras').lastElementChild.querySelectorAll('input')[1].focus(); return; }
  else if (d.add === 'program') { S.program.push({ time: '', text: '' }); save(); renderLists(); renderPoster(); $('#program').lastElementChild.querySelector('input').focus(); return; }
  else if (d.del) { S[d.del].splice(+d.i, 1); commit(true); save(); renderLists(); renderPoster(); return; }
  else if (d.img) return pickImage(d.img);
  else if (d.imgdel) S[d.imgdel] = '';
  else if (d.load != null) { Object.assign(S, clone(S.saved[+d.load].d)); OA.toast(`"${S.saved[+d.load].name}" tasarımı uygulandı`); }
  else if (d.unsave != null) { if (!confirm('Bu kayıtlı tasarım silinsin mi?')) return; S.saved.splice(+d.unsave, 1); }
  else if (d.v != null) { const key = SEGS.includes(b.parentElement.id) ? b.parentElement.id : null; if (!key) return; S[key] = d.v; }
  else return;
  commit(true); save(); renderForm(); renderPoster();
});
document.querySelector('.preview-wrap').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act) return action(b.dataset.act);
  if (b.dataset.vi != null) { Object.assign(S, designOf(variants[+b.dataset.vi])); commit(true); save(); renderForm(); renderPoster(); OA.toast('Tasarım uygulandı — beğenmezseniz ↶ ile geri alın'); }
});
function action(a) {
  if (a === 'surprise') {
    let next; do { next = randomDesign(rng(Date.now() + Math.random() * 1e6 | 0), S); } while (next.layout === S.layout && Math.random() < .8);
    Object.assign(S, next); lockColors(S); OA.toast(`🎲 ${LAYOUTS[S.layout]} düzeni — tekrar basarak başka tasarım deneyin`);
  }
  else if (a === 'varis') return showVariants();
  else if (a === 'closeVaris') { $('#varisWrap').style.display = 'none'; return; }
  else if (a === 'swap') [S.c1, S.c2] = [S.c2, S.c1];
  else if (a === 'randColor') { const p = PALETTES[Math.random() * PALETTES.length | 0]; Object.assign(S, { c1: p[1], c2: p[2], ink: p[3], paper: p[4] }); }
  else if (a === 'reseed') { S.seed = 1 + (Math.random() * 9999 | 0); if (S.deco === 'yok') S.deco = 'daire'; }
  else if (a === 'saveDesign') {
    const name = prompt('Tasarıma bir ad verin:', `${LAYOUTS[S.layout]} ${S.saved.length + 1}`); if (!((name != null) && name.trim())) return;
    S.saved.push({ name: name.trim().slice(0, 24), c1: S.c1, c2: S.c2, d: designOf(S) }); OA.toast('⭐ Tasarım kaydedildi');
  }
  commit(true); save(); renderForm(); renderPoster();
}
$('#btnUndo').onclick = () => undo(-1);
$('#btnRedo').onclick = () => undo(1);
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || /INPUT|TEXTAREA/.test(document.activeElement.tagName) || document.activeElement.isContentEditable) return;
  if (e.key === 'z' || e.key === 'Z') { e.preventDefault(); undo(e.shiftKey ? 1 : -1); }
  else if (e.key === 'y' || e.key === 'Y') { e.preventDefault(); undo(1); }
});
$('#btnPrint').onclick = () => window.print();
$('#printSize').onchange = e => { S.printSize = e.target.value; save(); renderForm(); if (S.printSize === 'a3') OA.toast('A3 için yazıcı ayarlarında kâğıt boyutunu A3 seçin'); };
$('#cutLines').onchange = e => { S.cutLines = e.target.checked; save(); };

// ---------------- Baskı: boyut ve çoklu kopya ----------------
const PRINT_SIZES = { a4: ['A4', 1], a3: ['A3', 1], a5: ['A5', 1], x2: ['A4', 2], x4: ['A4', 4] };
const PAPER = { A3: [297, 420], A4: [210, 297], A5: [148, 210] };
const sheet = document.createElement('div');sheet.className = 'print-sheet';document.body.appendChild(sheet);
function buildSheet() {
  const [paper, n] = PRINT_SIZES[S.printSize] || PRINT_SIZES.a4, land = S.orient === 'landscape';
  // 2'li baskıda kâğıt afişin tersine döner: dikey afişler yan yana, yatay afişler alt alta
  const pageLand = n === 2 ? !land : land;
  let [pw, ph] = PAPER[paper]; if (pageLand) [pw, ph] = [ph, pw];
  const cols = n === 1 ? 1 : n === 4 ? 2 : (pageLand ? 2 : 1), rows = n / cols, H = ph - .6;
  $('#pageSize').textContent = `@page{size:${paper} ${pageLand ? 'landscape' : 'portrait'};margin:0}`;
  const src = $('#poster'), mm = 96 / 25.4;
  const z = Math.min(pw / cols * mm / src.offsetWidth, H / rows * mm / src.offsetHeight) * (n > 1 ? .96 : 1);
  sheet.innerHTML = `<div class="ps-page ${n > 1 && S.cutLines ? 'ps-cut' : ''}" style="width:${pw}mm;height:${H}mm;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)"></div>`;
  for (let i = 0; i < n; i++) {
    const c = src.cloneNode(true);
    c.removeAttribute('id'); c.classList.remove('editing'); c.style.zoom = z;
    c.querySelectorAll('.sel,.inline-edit').forEach(x => x.classList.remove('sel', 'inline-edit'));
    c.querySelectorAll('.guide').forEach(x => x.remove());
    // Gizli asıl afişteki filtreye bağlı kalmasın diye her kopyanın filtresi yeni ad alır
    c.querySelectorAll('filter[id]').forEach(f => { f.id += 'p' + i; c.style.setProperty('--duo', `url(#${f.id})`); });
    const cell = document.createElement('div'); cell.className = 'ps-cell'; cell.appendChild(c);
    sheet.firstChild.appendChild(cell);
  }
}
addEventListener('beforeprint', buildSheet);
addEventListener('afterprint', () => { sheet.innerHTML = ''; });
new ResizeObserver(fit).observe($('#stage'));

renderAll();
((_document$fonts = document.fonts) == null) || _document$fonts.ready.then(
  () => { fit(); autoFit($('#poster'), $('#fitNote')); applyMoves(); fitThumbs($('#gallery')); }
);
((_document$fonts2 = document.fonts) == null) ? void 0 : _document$fonts2.addEventListener(
  'loadingdone',
  () => { fit(); autoFit($('#poster'), $('#fitNote')); applyMoves(); }
);
