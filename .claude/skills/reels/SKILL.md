---
name: reels
description: Yazılan metin, fikir ya da verilen videolardan animasyonlu, seslendirilmiş ve kurgulanmış Instagram Reels üretir, onaydan sonra Metricool ile yayınlar. Kullanıcı yeni video, Reels, animasyon, seslendirme ya da Instagram'da yayın istediğinde kullan.
argument-hint: "[metin ya da fikir] [Drive bağlantısı]"
---
# Reels: fikirden yayına

Kullanıcıyla sade Türkçe konuş. Teknik bilgi sorma; eksik ayrıntıya kendin karar ver, tek onay noktası yayındır.

## 1. Malzemeyi topla
- `gecmis.json` dosyasını oku. Aynı espri ve aynı kaynak saniyeleri tekrar kullanılmaz.
- Kullanıcının verdiği metin varsa cümlelerini koru; yalnız kısalt, sahnelere böl. Metin verilmediyse 3 fikir düşün, en güçlüsünü seç.
- Kaynak videolar kullanıcının Google Drive'ında durur (Drive aracıyla `mimeType contains 'video/'` ara). Tarifte `drive:<dosya kimliği>` yazılır, araç kendisi indirir. Dosya bağlantıyla paylaşıma açık değilse kullanıcıdan açmasını iste.
- Kaydı saniye saniye izle: `ffmpeg -ss 0 -t 33 -i kayit -vf "fps=1,scale=240:-1,tile=11x3" -frames:v 1 kontak.png` ve görüntüyü oku. Espri kayıtta gerçekten olan bir şeye dayanmalı.
- Kullanıcı "şunun gibi olsun" diye örnek video verirse aynı şekilde izle; tempo, sahne süresi, yazı yeri ve kancayı çıkar. Başkasının görüntüsünü, müziğini veya karakterini kopyalama, yalnız anlatım biçimini uygula.

## 2. Aracı seç
| İstek | Araç |
|---|---|
| Animasyon, karakter, konuşma (varsayılan) | `araclar/animasyon.py` |
| Yalnız oyun kaydı + yazı | `araclar/reel.py` |
| Hazır videoya ses eklemek | `araclar/seslendir.py` |

## 3. Senaryoyu yaz
`senaryolar/NN-oyun-konu.json` oluştur (NN sıradaki numara). Biçim: [tarif.md](tarif.md), çalışan örnek: `senaryolar/12-f101-telsiz.json`.
- 12-25 saniye, 6-11 sahne. İlk 1,5 saniyede olay başlasın; giriş, selam, logo yok.
- Bir sahne = bir kısa cümle (en çok 6-7 kelime). Esprinin vuruşu sondan bir önceki sahnede, kapanış 2-2,5 saniye.
- Oyun görüntüsü ile animasyon sahnesini dönüşümlü kullan.
- F101 rozeti "App Store'da ücretsiz", The Surf Master rozeti "Çok yakında". Doğrulamadığın iddia yazma. Gerçek kişi, takım veya marka adı ve logosu ekleme.

## 4. Üret ve denetle
```
python3 araclar/animasyon.py senaryolar/NN-ad.json NN-ad.mp4 2>&1 | grep -vE 'resampl|sample_rate|^$'
```
İlk çalışmada ses modelleri iner (1-2 dakika). Sonra:
- `BAK` yazan ya da duyulanla yazılanı farklı olan cümleyi yeniden yaz veya `okuma_hizi` değerini değiştir. Her cümle anlaşılmalı; "SON MIKS" satırı müzik altında duyulanı gösterir.
- `NN-ad.kontrol.jpg` dosyasını oku: taşan, kesilen, yüzü ya da oyundaki önemli yeri örten yazı var mı? Klip esprideki olayı gerçekten gösteriyor mu? Kusur kalmayana kadar düzelt.
- Üstte 220, altta 350 piksel Instagram düğmelerinin altında kalır; önemli şey koyma.

## 5. Göster ve onay al
Videoyu `SendUserFile` ile gönder. Yanında açıklama metnini ve önerdiğin yayın zamanını yaz, sonra yayın onayı iste. Kullanıcı bu video için baştan açıkça "sormadan yayınla" dediyse onayı bekleme.

Açıklama biçimi: kancalı bir cümle, yorum çağıran bir soru ("Yorumlara yaz 👇"), oyun satırı, 4-5 etiket.
Yayın zamanı: planlı gönderilere bak (`getScheduledPosts`), hafta içi 18.00 (Europe/Istanbul) boş olan ilk gün. Günde bir gönderi.

## 6. Yayınla
1. Videoyu, senaryoyu ve `gecmis.json` kaydını işle, çalışma dalına gönder. Depo herkese açık olduğu için videonun adresi `https://raw.githubusercontent.com/Demirsurf/reels-yayin/<commit>/NN-ad.mp4` olur. Adresin 200 döndüğünü denetle. Depo gizliye alınmışsa bu yol çalışmaz, kullanıcıya söyle.
2. `getBrandSettings` ile hesabı doğrula (devongamesstudio), sonra `createScheduledPost`: `autoPublish: true`, `draft: false`, `providers: [{"network":"instagram"}]`, `instagramData: {"type":"REEL","showReelOnFeed":true,"isAiGenerated":true}` (yapay ses varsa true), `videoCoverMilliseconds` en çarpıcı kare, `firstCommentText` kısa bir soru.
3. `getScheduledPosts` ile gönderinin tarihini ve videosunu yeniden oku; ancak ondan sonra "planlandı" de. `gecmis.json` içindeki `yayin` alanını tarihle güncelle ve gönder.

Zaten planlanmış bir gönderiyi kullanıcı istemeden değiştirme ya da silme.
