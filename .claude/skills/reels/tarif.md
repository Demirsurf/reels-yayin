# animasyon.py tarif biçimi

```json
{"motor": "oto", "ezgi": 1, "muzik_ses": 0.32,
 "karakterler": {"pilot": {"ad": "PİLOT", "ses": "b", "tur": "kask", "renk": "#e3222c", "numara": "22"}},
 "sahneler": [ ... ], "js": ["ozel.js"]}
```
- **motor**: `oto` (Gemini anahtarı varsa doğal ses, yoksa ücretsiz piper), `gemini`, `piper`, `yok` (sessiz; her sahneye `sure` ver).
- **ezgi**: 0-2, araçta üretilen müzik.
- **karakter**: `tur` = `kulaklik` | `kask` | `sorfcu`; `ses` = `a` | `b`; `renk`, `ten`, `golge`, `sac`, `sakal`, `numara`.

## Her sahnede
| Alan | Anlam |
|---|---|
| `tip` | `karakter`, `klip`, `yazi`, `kapanis` ya da `js` dosyasındaki tip |
| `kim`, `duygu` | karakter; `normal` `saskin` `kizgin` `rahat` `bezgin` |
| `soyle` | seslendirilecek metin, okunduğu gibi ("Üç yüz otuz beş", "Ef yüz bir") |
| `yazi` | ekrandaki yazı; `\n` satır böler |
| `denet` | duyulması şart olan sözcük; duyulmazsa çıktıda `BAK` yazar |
| `ton` | Gemini için oyunculuk notu |
| `okuma_hizi` | piper hızı, varsayılan 1.08; anlaşılmazsa 1.0 |
| `telsiz` | `true`: telsiz sesi ve bip |
| `sure`, `ek`, `on` | en kısa süre, sondaki ve baştaki boşluk (saniye). Süre normalde cümleden gelir |
| `sarsinti` | `[saniye, güç]`, güç 10-30 |
| `efektler` | `[["pat", 0.1]]`: `bip` `vis` `pat` `pop` `lastik` `motor` `ding` |
| `gecis` | `yok`: beyaz geçiş parlamasını kapatır |

## Tipe özel
- **karakter**: `arka` = `sade` (`renk1`, `renk2`) | `pit` (`alarm`) | `kokpit` (`gosterge`; `dur: true` araç duruyor) | `deniz`.
- **klip**: `kaynak` (`drive:<kimlik>`, sohbete yüklenip `~/.cache/reels-kaynak/` içine kopyalanan kayıt için `ham:<dosya>` ya da tarif dosyasına göre yol), `bas` (saniye), `hiz`, `kirp` `[x, y, genişlik, yükseklik]` (kaynak pikseli; 10:11 oranı pencereyi doldurur), `yakinlas`, `isaret` `{"x","y","r"` (0-1), `"yazi","bas","aci"}` ok ve halka çizer; `sira` `[[0,"P1"],[0.8,"P5"]]` yarış sırası rozeti (kayıttaki gerçek sırayla aynı olmalı).
- **kapanis**: `ad`, `rozet`, `yazi`, `kim`.
- **yazi**: `boy`, `arka`.

## Yeni animasyon
Hazır tipler yetmezse senaryonun yanına bir `.js` dosyası koy, `js` listesine ekle: `TIP.dalga = (s, t, L, im) => {...}` ya da `ARKA.liman = (s, t) => {...}`. 1080x1920 tuvale `c` ile çizilir, yardımcılar `araclar/cizim.js` içinde. Çizim yalnız `t` değerine bağlı olmalı (Math.random ve saat yok), çünkü kareler paralel işlenir.
