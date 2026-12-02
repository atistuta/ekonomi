<!-- BU DOSYA DEVAM.md'DEN AYRILDI (2026-12-02). Oturum basinda OKUNMAZ;
     yalniz ilgili is basladiginda okunur. Kokteki DEVAM.md isaret eder. -->

# Telefona guncelleme — OTA / EAS olculmus durumu

## 11. Telefona guncelleme — olculmus durum ve uc yol
OLCULDU 2026-10-29 (`mobile/package.json`, `app.json`, `eas.json`):
`expo-updates` YOK · `expo-dev-client` YOK · `app.json`'da `updates` /
`runtimeVersion` anahtari YOK · `cihaz` profilinde `channel` YOK
(development/preview/production'da var). Sonuc: cihazdaki yapi OTA guncelleme
ALAMAZ; her `mobile/**` degisikligi yeni yapi + Safari'den yeniden kurulum.

Hangi degisiklik nereye gider (`.vercelignore` olculdu):
| Degisen | Web sitesi | Telefon |
|---|---|---|
| `app.js`, `config.js`, `styles.css`, `index.html` | push -> aninda canli | etkilenmez |
| `api/**` | push -> aninda canli | **aninda canli** (ayni uclar) |
| `mobile/**` | HIC gitmez (`.vercelignore`) | yeni yapi gerek |

Uc yol (ucu de ucretsiz):
- **A — Expo Go**: `npx expo start` + QR, kaydettigim an yenilenir. Yapi yok,
  yeni bagimlilik yok. Laptop acik ve ayni wifi'de olmali; bagimsiz uygulama degil.
  `@expo/ui` ve `expo-glass-effect` Expo Go'da yok ama `src/` icinde HIC import
  edilmemis (olculdu, 0 eslesme) -> engel degil. **Expo Go'da acildigi OLCULMEDI.**
- **B — EAS Update / OTA**: `expo-updates` kurulur, `cihaz` profiline kanal eklenir,
  BIR kez yeni yapi; sonra her JS degisikligi `eas update` ile kendi kendine iner.
  Expo ucretsiz katmaninda var. Sarti: **yeni bagimlilik** -> acik "evet" gerek
  (`expo-updates` daha once REDDEDILMISTI). Native degisiklik (yeni paket, ikon,
  izin, bundle adi) ASLA OTA gitmez, hep yeni yapi ister.
- **C — Simdiki duzen**: her turda yeni ad-hoc yapi + yeniden kurulum.

Kurulum notu: ad-hoc iOS kurulumu `itms-services` protokolu kullanir -> link
telefonda **Safari'de** acilmali; QR okuyucu/uygulama ici goruntuleyici calismaz.
Yapi sayfasi (olculdu, HTTP 200 / 49769 bayt):
`https://expo.dev/accounts/atahanpharma/projects/sabah-bulteni/builds/db01122d-ba13-4108-bb8c-8348b7a007d3`

Sonra `preview` ve `development` icin ayni komut tekrarlanir, ardindan
`vercel --prod` ile yeniden yayina alinir. Yerel deneme icin `.env.local`
(git tarafindan yoksayiliyor; `.gitignore:33`).
