<!-- BU DOSYA DEVAM.md'DEN AYRILDI (2026-12-02). Oturum basinda OKUNMAZ;
     yalniz ilgili is basladiginda okunur. Kokteki DEVAM.md isaret eder. -->

# Native (mobile/Expo) gunlugu

**Buraya ne yazilir:** `mobile/**` ekranlari ve bilesenleri, expo-router rotalari,
SDK/paket surumleri, typed-routes uretimi, APP=WEB parite durumu ve kalan farklar,
typecheck/lint olcumleri.

**Buraya YAZILMAZ:** skor matematigi (native'de skor/gosterge matematigi YOK),
yayin/magaza isi (`yayin.md`), OTA (`ota.md`), tasarim dili (`tasarim.md`).

## Degismez kurallar
- **5'li menu degismez: Listeler · Bugun · Kesfet · Analiz · Arama;
  `mobile/src/app/(tabs)/_layout.tsx` ACILMAZ.**
- Native'de skor/gosterge matematigi YOK; uc ham sayi doner, ekran basar.
- **Olculmeyen sayi basilmaz** — eksik veri `null`, asla `0`. Sorulmayan alan
  SATIR CIZMEZ; tanimsiz rota anahtari DUGME CIZMEZ ve hic istek yapmaz.
- Yeni bagimlilik yok (`npm install` yasak); `expo-haptics` yok, kullanilmaz.
- `npx expo install` kullanilir, npm/yarn add ASLA. `ios/`/`android/` elle
  duzenlenmez (CNG). Rota olmayan kod `src/app/` icine girmez.
- Hermes `Intl` kisitli -> tr-TR bicimleyiciler `mobile/src/lib/format.ts` icinde;
  `toLocaleDateString`/`toLocaleTimeString` native'de ASLA kullanilmaz.
- expo-router 57 kokten `Stack` EXPORT ETMIYOR; `src/app/_layout.tsx` `Slot`
  kullanir -> yeni ekranlar `(tabs)` DISINDA tam ekran rota, `router.push` ile
  acilir, tepesinde geri dugmesi olur.
- Typed routes `.expo/types/router.d.ts` icine URETILIR (tsconfig onu dahil eder).
  Bayat dosya `router.push({ pathname: '/kripto/[id]' })` uzerinde TS2322 verir.
  Ayri typegen komutu YOK; recete: 75 sn zaman asimiyla
  `npx expo start --offline` cikti dosyasina yonlendirilir (EXIT=124 BEKLENIR).
- Kapi: mobile icinden `node ./node_modules/typescript/bin/tsc --noEmit -p tsconfig.json`
  EXIT 0 (kokte `npx tsc` tsc@2.0.4 kurar ve YANLIS gecer) artI `npx expo lint`
  (basarida HICBIR SEY basmaz -> ciktiyi yonlendir ve cikis kodunu yaz).
- `mobile/AGENTS.md` kancasi: Expo DEGISTI, egitim verisine guvenme;
  `package.json`'daki `expo` ana surumunu oku ve resmi surum belgesini getir.

## Olculen durum (2026-12-02)
APP=WEB iki olculmus bosluk KAPANDI: donem degisim seridi (`be2726a`) ve
kripto/metal detay ekranlari (`6c86545`). Gezinme sozlesmesi
`mobile/src/lib/gezinme.ts`: `hisseAc(sembol, pazar?)` · `kriptoAc(id)` ·
`metalAc(anahtar)`. Yetkili rota anahtari tablosu:
`mobile/src/app/metal/[anahtar].tsx:88-116` (`METAL_TABLO` + `anahtarMi`).

Web'de olup native'e KASTEN gecmeyen dort kalem: turetilmis gram altin
(ons x usd / troy ons gram) ve uzerine kurulu sapma cumlesi · "Makro Rejim"
paneli · kripto "Deger & Tokenomik" skoru (`/api/deger` kripto modu govdede
CoinGecko `/coins/{id}` belgesini ister; o belgeyi olcen mobil uc YOK).
Web'e GERI tasinmayan native kalem: risk profili anketi (`anket/AnketEkrani`,
`ProfilKart`) — native'e ozel kalir.

OLCULMEDI: hicbir ekran CIHAZDA goruldu diye isaretlenemez.
ACIK KUSUR: depo genelinde `npx eslint .` EXIT 1 — tek kaynak
`mobile/scripts/ikon-uret.mjs` (11 x `no-undef 'Buffer'`).

## Konsept B kodlamasi (2026-12-04) — 98d4d27, b47dcb2
Yapildi: gece/sabah paleti + `dawn` (yalniz zaman) · `aile.serif/mono`
(sistem Georgia/Menlo) · `lib/seans.ts` NYSE ET + 2026-27 tatil ·
`SeansUfku` ScreenShell'de her ekranda · `lib/dil.ts` (useDil='en') ·
ScoreGauge -> vade seridi. Faz 1 ucretsiz (Forecast "—").
Sirada: alt sekme cipleri · Takvim sayfasi · kripto/BIST gizle · ince
satirlar + basliklı Bugun · EN metinler. Acik kararlar: tasarim.md degil,
sohbette soruldu (sekme etiketleri/_layout, font paketi, Bugun basligi
kaynagi, kripto/BIST sil-gizle, tema ET saati, TR secici, 2028 tatil).

## First light portu (2026-12-06) — `6405714`, deploy edildi
bugun.tsx tarih eyebrow ("SUNDAY, DEC 6" OLCULDU 390pt) · profil.tsx yeni ekran (yalniz
"Profile and settings" dugmesiyle; dogrudan /profil -> / yonlenir) · arama.tsx cam hap + cipler.
Kapilar: parity 0/29 · uretim 73 · uc-test 2558/90 (HEAD ile ayni, onceden) · nabiz-yon 40 ·
nabiz-alan 128 · motor-uret degisiklik yok · mobil tsc OK · dokunulan dosyalarda eslint OK.
VIX karti prod'da "Invalid ticker" -> api/_girdi.js + api/chart.js deploy edilmeden normal.
Ek tur: _layout.tsx cam sekme cubugu + RadarKart EN; kapilar ayni (uc-test 2558/90, fonksiyon 12).

## Ad = PROcess (2026-12-06) — `6405714`, deploy edildi (merge `a961161`)
Gorunen "Sabah Bulteni" -> PROcess: index.html, manifest.json (name+short_name), app.js bildirim
basliklari, gizlilik.html, destek.html. app.json name zaten PROcess. KASTEN DEGISMEYEN ic kimlikler:
bundleId/package `com.sabahbulteni.app`, slug `sabah-bulteni` (EAS projectId'ye bagli), scheme,
`day-starter.vercel.app` alan adi, sunucu UA dizgeleri. bundleId ASC kaydindan SONRA degismez -> karar kullanicinin.
Deploy sonrasi OLCULDU: `/api/chart?symbol=^VIX` -> `vix` {son 21.67, bolge "yuksek", adet 23};
/ ve /gizlilik basligi "PROcess". Push oncesi uzak 13 poller commit'i (yalniz worker/) merge ile alindi, rebase yok.
