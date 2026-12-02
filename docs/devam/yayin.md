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
4. TestFlight'ta Internal Testing grubu olustur ve kendini ekle.
5. APNs push anahtarinin Apple Developer hesabinda VAR OLDUGUNU ve EAS
   credentials'a kayitli oldugunu dogrula — o anahtar olmadan kod ne olursa olsun
   gercek cihaza bildirim GITMEZ.
6. M5: `npm audit` 15 zafiyet (5 low / 3 moderate / 7 high). `audit fix`
   KOSTURULMADI, kirma riski olculmedi -> store build'inden ONCE karar.
