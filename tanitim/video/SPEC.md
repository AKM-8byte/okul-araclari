# Okul Araçları tanıtım filmleri — SPEC

İki film, aynı biçim: **Öğretmen** (A: "Pazartesi 08.12") ve **Müdür** ("Açılıştan bir hafta önce").
Seslendirmeli; ses saattir (her sahne kendi cümlesinin başında başlar). Metinler `ANLATIM.md` içinde.

```text
GOAL:    İzleyen öğretmen / müdür "sınıf listemi bir kez girip okul işlerimin hepsini buradan yapabilirim" der ve adresi açar.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps. Sonra 1080 x 1920 dikey kesim.
TIME:    Öğretmen ~52 sn (1560 kare), Müdür ~52 sn (1560 kare). Müzik 96–104 bpm, vuruş başına ~18 kare.
LOOK:    Zemin uygulamanın açık teması #fff7ed; mürekkep #2b1d14; vurgu degrade #c2410c→#e11d48 yalnızca
         başlık sahnesi, doruk anı ve son kartta. Başlık yazısı Nunito 900, 96 px, -1% harf aralığı;
         alt yazı Nunito 800, 40 px. Ortam: gerçek ürün ekranı (yerel sunucudan kaydedilmiş, 1920x1080),
         tam kadraj ya da 1.6–2x yakın plan; gölge 0 18px 40px rgba(60,20,0,.28). Kumlanma yok, vinyet yok.
OBJECTS: Gerçek arayüz (Sınıflarım, Yoklama, Oturma Düzeni, Not Çizelgesi, Ders Programı, Nöbet,
         Sınav Planı, Yıllık Plan, Tutanak). Eski yol: çizgili defter kâğıdı (#fffdf6, 45 px mavi çizgi,
         kırmızı kenar çizgisi), elle yazılmış isimler (Patrick Hand), kırmızı karalama. Saat: gerçek
         duvar saati değil, telefon kilit ekranı gibi büyük "08.12" rakamları. Uygulama logosu: assets/icons/icon-512.png.
MOTION:  Giriş power3.out 18 kare; kamera itişleri power2.inOut 15–18 kare; çıkış power2.in 10 kare;
         imleç uygulamanın kendi kaydındaki imleç (ekran %4). Sahne geçişleri ekrandaki nesneden:
         tıklanan düğme bir sonraki ekranı açar; 3–4 geçiş türü (itiş, kaydırma, maske silme, kâğıt çıkışı).
SHOTS:   ANLATIM.md'deki her satır bir çekim; çekim süresi = cümle süresi + 0.4 sn.
BANNED:  koyu boşluk zemin; parıltı, parçacık; mor/mavi degrade, cam kartlar; üç kart yan yana;
         köşeye yapışık logo; her şeyin aşağıdan kayarak gelmesi; uydurma arayüz; eğik 3D ekran;
         okunurken kayan yazı; "saniyeler içinde", "zahmetsiz", "devrim" sözcükleri; ölçülmemiş sayı.
QA:      Her çekimin ilk ve son karesi; doruk karesi (kâğıt çıkışı / çarşaf); son kartın son 2 sn'si;
         her alt yazı en az 28 px ve %80 başlık güvenli alanında; ses: anlatım -16 LUFS civarı, müzik 0.14.
```

## Ses
Yayınlanan sürüm **sessiz**dir (kullanıcı kararı): anlatım cümleleri alt yazı olarak her sahnede görünür.
İleride ses eklenirse: anlatım (kendi ses ya da HeyGen Türkçe), sakin 96–104 bpm müzik, yalnızca gerçek tıklamalarda efekt.

## Yeniden üretme
1. Yerel sunucuyu açın (proje kökünde `python -m http.server 5500`).
2. `cd tanitim/video/kayit && npm install && node kaydet.js` — gerçek ekran kayıtları `klipler/` içine.
3. `cd tanitim/video && node olustur.js` — `ogretmen/` ve `mudur/` HyperFrames projeleri.
4. Her projede `npx hyperframes render -o ../cikti/<ad>.mp4`.
