---
name: kod-animasyon
description: Sabit bir maskotla, tamamen kodla çizilen dikey (1080x1920) animasyonlu Reels/Shorts videoları yapar. Kullanıcı bir konu, metin ya da seslendirme verip "video yap", "Reels yap", "animasyon yap" dediğinde kullan.
---

# Kodla animasyon (Reels / Shorts)

Bütün video kodla çizilir: HTML + SVG + GSAP ile sahneler, Playwright ile kare kare render, ffmpeg ile birleştirme. Görsel ya da video üreten bir yapay zekâ modeli kullanılmaz.

## Kurulum (ilk seferde bir kez)

Çalışma klasöründe:

```
npm init -y
npm i gsap@3.12.5 roughjs@4.6.6 @fontsource/patrick-hand playwright
npx playwright install chromium
```

ffmpeg kurulu değilse kullanıcının işletim sistemine göre kur (Windows: `winget install ffmpeg`, Mac: `brew install ffmpeg`). Kurulumdan sonra her aracın çalıştığını tek tek doğrula.

Klasörde şu dosyalar olmalı: `sablon.html` (çalışan örnek sahne), `render.js` (kare render aracı), bu `SKILL.md`.

## Stil kuralları (her videoda aynı)

1. **Tek kâğıt.** Bütün video aynı açık kâğıt zeminde geçer, arka plan hiç değişmez.
2. **En fazla 4 renk:** mürekkep siyahı, bir vurgu rengi, sarı, kâğıt. Kartlar beyaz olabilir. Onay işaretleri için yeşil serbest.
3. **Söylendiği kelimede gelir.** Ekranda ne varsa seslendirmede adı geçtiği an belirir. "Kalem" denince kalem çıkar, önce değil.
4. **Önce çizgi, sonra dolgu.** Şekillerin çizgisi elle çiziliyormuş gibi akar, dolgusu sonra belirir. Yazılar soldan sağa açılır.
5. **Kamera her cümlede en fazla bir kez** kayar ya da yakınlaşır.
6. **Hiçbir şey üst üste binmez ya da kadrajdan taşmaz.** Önemli her şey ortadaki 1080x1440 alanda kalır (Instagram profil ızgarası 3:4 kırpar).
7. **Yazılarda gölge, parlama, glow yok.** El yazısı font (Patrick Hand) kullanılır.
8. **Anlatıcı hep aynı maskottur.** Poz ve göz ifadesi cümlenin duygusuna göre seçilir.
9. **Format:** 1080x1920, 30 fps.

## Maskot

- Karakter herkesin anında tanıdığı bir **tip** olmalı (ninja, astronot, aşçı, dedektif gibi). Sadece "kafası farklı bir çöp adam" akılda kalmaz.
- Büyük kafa, küçük dolu gövde, kalın kol ve bacak, tek bir renkli detay.
- Karakter bir kez, **parametrik** bir fonksiyon olarak yazılır: kol açısı bir sayı, göz şekli bir kelime. Pozlar sadece bu ayarlardan oluşur, bu yüzden her videoda birebir aynı görünür. `sablon.html` içindeki `bot()` fonksiyonu basit bir örnek.
- Önce 5-6 pozluk bir sayfa çizip kullanıcıya göster, onay gelmeden videoya geçme.

## Çalışma akışı

1. **Metin.** Kullanıcı konu verdiyse 30-60 saniyelik metni yaz: ilk cümle merak uyandıran bir kanca, sonra numaralı adımlar ya da problemler, sonda tek bir çağrı (kaydet / gönder / yorum yaz). Kısa cümleler. Metni kullanıcıya göster, onay al.
2. **Sahne planı.** Her cümle için bir satır: ekranda ne olacak, hangi kelimede gelecek, maskot hangi pozda.
3. **Seslendirme.** Kullanıcı ses dosyası verir (kendi kaydı ya da bir seslendirme aracından). Ses yoksa önce tahmini zamanlamayla sessiz bir taslak yap.
4. **Zamanlama.** Cümle aralarını bul:
   `ffmpeg -i ses.mp3 -af silencedetect=noise=-35dB:d=0.12 -f null -`
   Duraklamaları cümle sonlarına eşle, cümle içindeki kelimelere süreyi harf sayısına göre dağıt. Her animasyonu bir kelimenin başlangıç saniyesine bağla.
5. **Sayfa.** `sablon.html`'i kopyalayıp sahneleri yaz. Kural: sayfada **duraklatılmış** bir GSAP timeline, `window.seek = t => { tl.seek(t,false); ... };` (süslü parantezle, değer döndürmemeli) ve en sonda `window.ready = true` olmalı.
6. **Kontrol.** Render almadan önce birkaç kareye bak:
   `node render.js sayfa.html test 1 2,5,9,14`
   Çakışma, taşma ya da yanlış zamanlanmış öğe varsa düzelt.
7. **Render.** `node render.js sayfa.html kareler SURE_SN`
8. **Ses efektleri.** Yazı girişine pop/click, sahne geçişine whoosh, çizilen şeye kalem sesi, onay anına ding. Bir anda en fazla bir efekt çalar. Efektler konuşmanın altında kalır, sesi asla bastırmaz. Efekt indirilecekse sadece CC0 lisanslı olanlar kullanılır (ör. Openverse'te `license=cc0`), yoksa basit efektleri kodla üret.
9. **Birleştirme.**
   `ffmpeg -framerate 30 -i kareler/%05d.png -i mix.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest video.mp4`
   Ses seviyesi Instagram için: `-af loudnorm=I=-14:TP=-1.5`.

## Düzeltme

Kullanıcı bir editöre konuşur gibi söyler ("giriş daha sert olsun", "şu yazı büyüsün"). Sadece o kısmı değiştir, birkaç kareyle kontrol et, yeniden render al.

## İpuçları

- İlk seferde 20 saniyelik bir parça yap, beğenilirse uzat.
- Her videoyu aynı şablonla basma: tarz sabit kalsın, sahne fikri her seferinde yeni olsun.
