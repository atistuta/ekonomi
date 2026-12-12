<!-- BU DOSYA DEVAM.md'DEN AYRILDI (2026-12-02). Oturum basinda OKUNMAZ;
     yalniz ilgili is basladiginda okunur. Kokteki DEVAM.md isaret eder. -->

# Yayin — App Store Connect / EAS submit

**Buraya ne yazilir:** App Store Connect kaydi, `ascAppId`, EAS submit profilleri,
App Privacy anketi, TestFlight gruplari, magaza metinleri ve ekran goruntuleri,
APNs anahtari, surum/yapi numaralari.

**Buraya YAZILMAZ:** OTA/kanal yapilandirmasi (`ota.md`), ortam degiskenleri
(`ortam.md`), native ekran isi (`native.md`).

## Degismez kurallar
- Yayin hedefi YALNIZ Apple App Store. Google Play kalemleri plandan CIKTI.
- Apple ID sifresini ve 2FA kodunu KULLANICI kendi sekmesinde girer; sohbete YAZILMAZ.
- Magaza/arayuz dilinde yasak: kazandirir, al/sat sinyali, garanti, kar,
  oneri/tavsiye (vaat olarak), firsat (vaat olarak), kazanc.
- Her kullanici ekraninda "Bilgi amaclidir, yatirim tavsiyesi degildir."

## Kullanicinin kendi yapacaklari (DEVAM.md §7'den tasindi 2026-12-02)
1. App Store Connect'te uygulamayi olustur; kategori **Finance**.
   Bu TEK TIKAYICI: `ascAppId` cikmadan `submit.production.ios` dolmaz,
   TestFlight baslamaz.
2. Gizlilik URL'si `https://day-starter.vercel.app/gizlilik`,
   destek URL'si `https://day-starter.vercel.app/destek`.
3. App Privacy anketi: Other User Content -> Collected **Yes**, App Functionality,
   **Not Linked to You**, **Not Used for Tracking**
   (senkron `code`'unda kimlik dogrulama yok).
   + 2026-12-09: **Identifiers -> Device ID** de Yes (push jetonu; App Functionality, Not Linked, No Tracking).
     Gerekce: `mobile/src/api/bildirim.ts` izin alininca rastgele cihaz kimligi + Expo push jetonu + tercihler + kapsanan semboller (<=60) `/api/bildirim`e yaziyor; senkron kodu GEREKMEZ (2026-12-09). gizlilik.html §2a/§6 buna gore.
     Other User Content Yes satirinin aciklamasina bildirim tercihleri/sembolleri de eklenir.
4. TestFlight'ta Internal Testing grubu olustur ve kendini ekle.
5. APNs push anahtarinin Apple Developer hesabinda VAR OLDUGUNU ve EAS
   credentials'a kayitli oldugunu dogrula — o anahtar olmadan kod ne olursa olsun
   gercek cihaza bildirim GITMEZ.
6. M5: `npm audit` 15 zafiyet (5 low / 3 moderate / 7 high). `audit fix`
   KOSTURULMADI, kirma riski olculmedi -> store build'inden ONCE karar.

## ASC oncesi durum (2026-12-06)
Hazir: yeni ikon/splash (First light), userInterfaceStyle automatic, `npx expo config --type public` gecerli,
bundleId com.sabahbulteni.app, ITSAppUsesNonExemptEncryption false. SUBMIT YAPILMADI.
Kalan (kullanici): yukaridaki 1-6; ozellikle ASC uygulamasi -> `ascAppId` eas.json submit.production.ios'a.
Magaza metinleri HAZIR: `docs/devam/magaza-metni.md` (ad/altbaslik/anahtar kelime/aciklama/review notu).
Kalan YALNIZ kullanici: 1-6 + `eas build -p ios --profile production` (Apple girisi kendi sekmesinde) +
6.9" ekran goruntuleri iOS simulatorunden + gizlilik/destek sayfalari TR -> EN karari.
