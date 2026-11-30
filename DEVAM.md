# DEVAM — sonraki oturuma devir notu

Bu dosya, sohbet temizlendiginde kaybolmamasi gereken OLCULMUS gercekleri tasir.
Tahmin yok; her satir ya olculdu ya "OLCULMEDI" diye isaretli.

## 1. Proje nedir
Sabah Bulteni. Web surumu (`app.js` + `styles.css` + `api/`) artik GELISTIRME LABORATUVARI.
Gercek urun = native RN/Expo mobil uygulama, YALNIZ Apple App Store.
Degismez kural: **motor -> API ayristir, native ince istemci**. Motorun urettigi
**skor degeri hicbir degisiklikte kaymayacak**.

## 2. Mimari tuzaklari (bunlari bilmeyen kod bozar)
- `api/_motor.js` ve `api/_ayar.js` **URETILMIS** dosyalar. ELLE DUZENLENMEZ.
  Degisiklik `app.js`/`config.js` icinde yapilir, sonra `node tools/motor-uret.mjs`.
- Motor bir FABRIKA: ust duzey ihracatlar yalniz `DILIMLER, IMZA, buildMotor`.
  Her sembol `buildMotor(H)` donusundedir. Kurulum kabugu `dead` ISTER
  (yoksa `TypeError: H.dead is not a function`), ve `MY_PROXY` bos olamaz.
- Motor ihracat yuzeyi ELLE yazilir: `tests/engine.mjs:150 export const EXPORTS = [...]`.
  Bir islevi app.js dilimine yazmak isin YARISI; `EXPORTS` girdisi olmadan sembol `undefined`.
- Dilim sinirlari `tests/engine.mjs` icinde **METIN ISARETI**, satir numarasi degil.
  Isaretler disindaki app.js duzenlemesi uretilen dosyayi degistirmez (uretici "degisiklik yok" der).
- Uretici satir sayisi ile dosya satir sayisi AYNI DEGIL (2713 vs 2827) — karsilastirma yapma.
- `app.js`, `styles.css`, `tests/uc-test.mjs` **CRLF**. Cok satirli eslesmede
  satir sonunu tespit et ve dizileri onunla birlestir (yoksa sessizce 0 eslesme).
  Commit: `git -c core.safecrlf=false commit`.
- Heredoc + JS kacis karakteri birlesimi ters bolu yer — bu ALTI kez kod bozdu.
  KURAL: yardimci betiklerde ters bolu/regex KULLANMA; duz `String.includes`,
  `String.fromCharCode(39)` tek tirnak icin, `String.fromCharCode(92)` ters bolu icin.
  Bash heredoc'u da ayni sebepten patliyor -> uzun dosyayi Write araciyla yaz.
- `node -e` bu Windows kabugunda ASCII disi karakteri bozuyor -> betigi scratchpad'e yaz.
- Vercel Hobby **12 fonksiyon/deploy**. Simdiki dosya sayimi tam 12. 13. sessizce patlar,
  hata yalniz preview deploy'da gorunur. Yeni uc icin `vercel.json` yeniden-yazimi:
  `/api/<ad>` -> `/api/proxy?__rota=<ad>`, `api/proxy.js` icindeki `HANDLERLAR[rota]`.
  `_` ile baslayan dosyalar modul, fonksiyon degil.
- `localhost` bu makinede cozulmuyor -> `127.0.0.1`.
- `grep -c` sifir eslesmede 1 dondurur, `&&` zincirini kirar.
- Mobil uygulama koku `mobile/src/app/` (`mobile/app/` YOK).
- Typecheck mobile icinden: `node ./node_modules/typescript/bin/tsc --noEmit -p tsconfig.json`
  (kokte `npx tsc` tsc@2.0.4 kurup yanlis gecer).
- Hermes'te `Intl` kisitli -> `mobile/src/lib/format.ts` kendi tr-TR bicimleyicilerini tasir;
  native'de `toLocaleDateString`/`toLocaleTimeString` KULLANILMAZ.

## 3. Kapi kumesi (her commit oncesi hepsi kosar)
| Komut | Beklenen |
|---|---|
| `node --check app.js` | sessiz |
| `node --check config.js` | sessiz |
| `node tools/motor-uret.mjs` | "degisiklik yok" (iki dosya) |
| `node tests/parity.mjs` | FARK 0 / 29 nokta |
| `node tests/uretim-test.mjs` | 73 |
| `node tests/uc-test.mjs` | 1341 (16 uc) |
| `node tests/nabiz-yon-test.mjs 2>&1 \| tail -4` | 40 |
| `node tests/nabiz-alan-test.mjs 2>&1 \| tail -4` | 128 |
| mobile typecheck | EXIT 0 |
| `ls api/*.js \| grep -v '/_' \| wc -l` | 12 (Hobby siniri 12) |

Mobile typecheck TAM komutu (kokte `npx tsc` tsc@2.0.4 kurar ve yanlis gecer):
`cd mobile && node ./node_modules/typescript/bin/tsc --noEmit -p tsconfig.json`

Test cikti tuzagi: her test en sona feragatname basar; `tail -1` onu yakalar.
Nabiz testlerinde `grep` de yaniltir -> `tail -4` kullan.
`tests/baseline.json` ASLA elle duzenlenmez (duzenlemek testi muhre cevirir).
`tests/capture.mjs` ASLA kosturulmaz (canli ag + fikstur uzerine yazar).
`tests/duman.mjs` tek canli-ag testi, elle, CI'da degil, fikstur yazmaz.
CRLF dosyalar: `app.js`, `config.js`, `styles.css`, `tests/uc-test.mjs`,
`mobile/eas.json` -> commit `git -c core.safecrlf=false commit` ile.

## 4. Durum dokumu (2026-10-29, commit `a9068c8`) — ARSIVDE

Bolum 14 bu dokumu BAYAT ilan etti; 89 satirlik tam hali
`docs/devam-arsiv/2026-10.md` sonunda. Yasayan durum icin bolum 14,
bekleyen karar icin bolum 15 ve 17.

## 5. Itilmemis is
OLCULDU 2026-10-29: calisma agaci temiz (yalniz izlenmeyen PDF/DOCX ve iki
referans klasoru kaldi), `main` ile `origin/main` ESIT.
Bu oturumda push onayi VERILDI ve KULLANILDI, dort commit:
`a9068c8` web -> native port (27 yol) · `d21986c` DEVAM.md yeniden yazimi ·
`852b930` uretim olcumu · `c4734c9` temettu 9 alan + yanlis "olculmedi" kalkti
(5 yol, yalniz `mobile/**`). Hepsi `git add -- <yol>` ile sahnelendi.

ONAY KAPSAMI: kullanici "bekleyen tum commit pushlara onay veriyorum" dedi; o onay
bu dort commit'te KULLANILDI. **Bundan sonraki degisiklikler icin AYRI, taze,
acik "evet" gerekir.** **Asla force-push yok, rebase yok.**
`git add -A` / `git add .` ASLA; yalniz `git add -- <yol>`.
Izlenmeyen ve git'e GIRMEYECEK olanlar: iki PDF, bir DOCX,
`financial-services-main/`, `total motor fikir/`.
Bot commit'i (`poll-kap.yml`) yalniz `worker/.movers.json` + `worker/.seen.json`
dokunur; once fetch, dosya cakismasi yok dogrula, sonra birlestir (rebase degil —
CRLF dosyalar icin `git -c core.safecrlf=false` ile).

DEPLOY: ayrı bir adim DEGIL — `main`'e push otomatik Vercel production deploy
tetikliyor (olculdu). Yani push onayi = deploy onayi; elle `vercel --prod` gereksiz.
`mobile/**` `.vercelignore` ile haric, web sitesine HIC gitmez (§11).

## 6. Siradaki is — siraya gore
1. ~~Deploy~~ TAMAM: push otomatik deploy tetikliyor, `/api/takvim` + `/api/arama`
   uretimde olculdu (§4). Elle `vercel --prod` GEREKMEDI.
2. ~~Ad-hoc yapi~~ TAMAM: `db01122d-ba13-4108-bb8c-8348b7a007d3`, `Build finished`,
   proje 6.8 MB sikistirilip yuklendi, QR + kurulum linki uretildi. Cihaz UDID
   `00008110-000848A614D1401E` profilde kayitli, dagitim sertifikasi
   `17C054173FB282BA0DBD0FF514DB3A76` 2027-06-25'e kadar gecerli, ad-hoc profil
   `S4264TB2H3` etkin, takim `K79M286U78`.
   **Bu yapida `c4734c9` temettu degisiklikleri YOK** (ZIP zaten yuklenmisti).
3. ~~OTA karari~~ TAMAM (dogrulandi 2026-11-30): `expo-updates ~57.0.27` kurulu,
   `app.json`'da `updates.url` + ios/android `runtimeVersion.policy="appVersion"`,
   dort EAS profilinin hepsinde kanal var (`development`/`cihaz`/`preview`/
   `production`). Arayuz degisikligi artik `eas update` ile gidiyor; yeni YAPI
   yalniz yerli kod / SDK degisiminde gerekiyor. Uclar (`api/**`) push ile
   aninda guncelleniyor. (Cihazdaki ESKI ad-hoc yapi OTA almaz -> bir kez
   yeniden kurulum sart.)
4. Kullanicinin cihaz geri bildirimini topla -> cila/optimizasyon listesi.
5. TestFlight: App Store Connect uygulama kaydi (KULLANICININ ISI, kategori
   **Finance**) -> tek tikayici. Ardindan `submit.production.ios` icin `ascAppId`,
   App Privacy anketi, Internal Testing grubu, magaza yapisi + `eas submit`.
6. Adli bosluklar: ~~`/api/causal` girdi ucu~~ TAMAM (§20.14 + §20.15) ·
   ~~liste donem % ham ucu~~ TAMAM (§24) ·
   ~~`depo.ts` `listeBildirimAyarla` yazicisi~~ TAMAM (§23) ·
   ~~APP=WEB son iki panel: Sahipler karti + fiyat/hacim grafigi hisse
   detayinda~~ TAMAM `24da891` (skora dokunmaz; `politikacilar` her zaman
   `null`) · ucuz yalniz-TA momentum ikizi (maliyet olcumu).
   (`app.js:255` KAP regexi IKI IKIZDE DE ONARILDI; eksik olan yalniz
   kullanicinin deploy'u -> §21 degil, bekleyen is degil.)
   (`YfinKunye` 9 temettu alani KAPANDI -> `c4734c9`.)
7. ~~`/api/theme` istemci basina hiz siniri~~ TAMAM, URETIMDE CANLI (olculdu
   2026-11-29): `HIZ_PENCERE_MS=60000` + `HIZ_TAVAN=12`, bellekte `_hizSayac`
   Map, 429 `rate_limit` kapisi onbellek-kacirmasindan SONRA ve faturalanan
   `askClaude` fetch'inden HEMEN ONCE. Kardesler: `api/watchlist.js` 30
   (`wl-yaz`), `api/_bildirim.js` 20 (`push-kayit`). DURUSTLUK: sayac BELLEKTE,
   her Vercel ornegi kendisini tasir -> en kotu durumda sinir ORNEK BASINA
   (N ornek = dakikada N×12; soguk acilis sifirlar). Kuresel kota paylasimli
   sayac (KV) ister -> FAZ isi, YAPILMADI.
8. ~~Ucretli katman maliyet hesabi (`/api/theme` LLM bacagi)~~ HESAPLANDI
   2026-11-29 -> §15.2 M6 (dokum: `docs/devam-arsiv/2026-11.md` §23).
9. FAZ 4-6: Supabase auth, RevenueCat/IAP.

Serit kurali (dosya sahipligi): **D/E** -> `api/_akis.js` + `tests/uc-test.mjs` ·
**F** -> yalniz `mobile/**` · **G** (ben) -> `app.js`, `config.js`, uretilen motor,
`tests/engine.mjs`, `DEVAM.md`. Uca esik/formul/Turkce cumle GIRMEZ (HAM SAYI
KURALI, `BAGIMLILIK_GRAFIGI.md` §5.1). Tarayici/preview erisimi EN FAZLA bir seride.
Subagent JSONL ciktisi kabuktan OKUNMAZ. Subagent onay VEREMEZ.
5'li menu degismez: Listeler · Bugun · Kesfet · Analiz · Arama;
`(tabs)/_layout.tsx` ACILMAZ.

## 7. Kullanicinin kendi yapacaklari (her biri bir cumle)
1. **Terminal sekmeleri c2, c3 ve c6'yi kendisi kapatmali** — icine yazildigi icin
   benim `stop_terminal_tab` cagrilarim reddediliyor (c4 ve c5 kapatildi).
   c2 `eas credentials ios` etkilesimli menude bekliyor, c6 bayat
   `Build in progress...` donuyor (yapinin kendisi `finished` olarak olculdu).
2. Deploy ve ad-hoc yapi kararlari KAPANDI. Siradaki tikayici karar: **OTA**
   (`expo-updates` yeni bagimliligi) ya da her turda yeni yapi (§11).
3. `ANTHROPIC_API_KEY` KAPANDI: kullanici kendisi ekledi, uretimde canli (§10).
   Isterse Preview/Development ortamlarina da kendisi ekler; anahtar sohbete YAZILMAZ.
4. `cd mobile && npx expo install --fix` ile SDK 57 yamalarini al
   (expo 57.0.28->31, expo-router 57.0.26->29, @expo/ui 57.0.23->26,
   expo-constants 57.0.21->22, expo-linking 57.0.12->13).
5. App Store Connect'te uygulamayi olustur; kategori **Finance**.
6. Gizlilik URL'si `https://day-starter.vercel.app/gizlilik`, destek URL'si `.../destek`.
7. App Privacy anketi: Other User Content -> Collected **Yes**, App Functionality,
   **Not Linked to You**, **Not Used for Tracking** (senkron `code`'unda kimlik dogrulama yok).
8. TestFlight'ta Internal Testing grubu olustur ve kendini ekle.
   Apple ID sifresini ve 2FA kodunu kullanici kendi sekmesinde girer; sohbete YAZILMAZ.

## 8. Degismez dil/politika kurallari
- Her kullanici ekraninda "Bilgi amaclidir, yatirim tavsiyesi degildir."
- Kisisellestirilmis yatirim tavsiyesi YASAK; lisansli danisman degilim.
- Magaza/arayuz dilinde yasak: kazandirir, al/sat sinyali, garanti, kar,
  oneri/tavsiye (vaat olarak), firsat (vaat olarak), kazanc.
- 5 menu duzeni degismez: Listeler · Bugun · Kesfet · Analiz · Arama.
  Renk korlugune uygun ▲/▼, `tabular-nums`.
- Native'de skor/gosterge matematigi YOK; ucta esik/agirlik/formul YOK.
- **Olculmeyen sayi basilmaz** — eksik veri `null`, asla `0`.
- Yeni bagimlilik yok (`npm install` yasak); `expo-haptics` yok, kullanilmaz.
- `git add -A` / `git add .` ASLA; yalniz `git add -- <yol>`.
  Izlenmeyen PDF/DOCX, `financial-services-main/`, `total motor fikir/` git'e ve deploy'a girmez.
- `atahasnokar@gmail.com` yalniz gizlilik/destek sayfasi iletisimi olarak gecer;
  UA/baslik/URL icine ASLA girmez (orada `iletisim@day-starter.vercel.app`).
- `api.anthropic.com` `api/_ag.js`'ye ASLA eklenmez.
- `ANTHROPIC_API_KEY` ASLA loglanmaz, istemciye gitmez, sohbete yazilmaz.
- `EXPO_PUBLIC_` ile baslayan her deger JS paketine gomulur ve HERKESE ACIKTIR;
  `service_role` orada ASLA yer almaz.
- UA/istek basligi olcmeden degistirilmez; ucuncu taraflara tekrar firtinasi yok (SEC 10 istek/sn).
- Commit mesaji Turkce, govdede OLCULDU ve OLCULMEDI bolumleri, sonda:
  `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`
  PR aciklamasi sonunda: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`

## 9. Bekleyen acik teklifler (kullanici cevap vermedi)
- ABD ETF / SEC kaydi olmayan sembol icin yedek panele `INSIDER_SLOT` ekleme (`app.js` ~5916).
- E1 `pct` -> `buyZoneProximity`; E2 `pct`/`atrPct` -> `SiraKayit`;
  E3 gun tahmini (**ONERMIYORUM**); E4 satir basina `karsilastirilabilir` bayragi
  (`cmp-best`/`cmp-worst` su an BIST TL nominal buyumesini ABD dolari ile ayni cetvelde siraliyor).
- `/api/compare` korelasyonu ertelendi (motor matematigi gerekiyor).
- `genislik` (breadth) sunucuda hesaplanamiyor: evren `localStorage`'a bagli ve
  sembol basina bir TA cagrisi `maxDuration: 10`'u asiyor. Bosluk kilidi kasten kirmizi.
- `stock-page-lists-search.md` (34 KB) OKUNMADAN ONCE PARCALANMALI.
- GitHub Pages'i de acmak (Vercel ile tekrar olur) — karar bekliyor.
- Hobby -> Pro karari ertelendi; yeniden-yazim hilesi sayesinde simdilik gereksiz.

## 10. ANTHROPIC_API_KEY — gerekli ortam
Okuyan tek yer: `api/theme.js:356`. Anahtar yoksa uc 200 ile
`{ candidates: [], error: 'no_key' }` doner (ariza degil, durum bildirimi).
Model: `process.env.THEME_MODEL || 'claude-haiku-4-5-20251001'`.
Vercel projesi baglanmis durumda: `day-starter`, org `team_GlSur06swQU4ceKpaegyyw9c`.
Vercel CLI 54.9.1 kurulu.

OLCULDU 2026-10-29: `vercel env ls production` -> `ANTHROPIC_API_KEY Encrypted
Production`. Anahtari KULLANICI kendisi ekledi; ben gormedim, loglamadim.
Canli kanit: `/api/theme?q=savunma sanayi` -> HTTP 200, 20.9 sn (bu sure ~13 sn
YEREL DNS gecikmesi iceriyor, gercek sunucu suresi ~8 sn -> §12),
`model: claude-haiku-4-5-20251001`, 5 aday (RTX, LMT, BA, GD, NOC) gerekce
metinleriyle. `no_key` dali KAPANDI.
Anahtar YALNIZ Production'da; Preview ve Development'ta YOK -> preview deploy'lari
ve yerel kosu hala `{candidates:[], error:'no_key'}` doner. Gerekirse kullanici
kendisi ekler (anahtar sohbete YAZILMAZ):

    vercel env add ANTHROPIC_API_KEY preview

**UYARI:** bu uc projenin TEK ucretli yuzeyi. Istemci basina hiz siniri ARTIK
VAR (60 sn / 12 faturalanan cagri, §6 7. adim) ve onbellek ayni sorguyu 86400 sn
tutuyor; ama sayac BELLEKTE oldugu icin tavan ORNEK BASINA. Maliyet: §15.2 M6.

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

## 12. "13 saniyelik uc" ARIZA DEGILDI — yerel DNS
OLCULDU 2026-10-29. `/api/arama?q=ASELS` uc kez ust uste 13.5-14.1 sn surdu, ama
faz dokumu suclunun uc OLMADIGINI gosterdi:

    dns=12.91s  baglanti=+0.03s  tls=+0.10s  ilkbayt=+0.30s  toplam=13.36s

Kanitlar:
- SIFIR is yapan cevaplar da ayni sureyi aldi: `/api/score` (400) 13.8 sn,
  `/api/news` (400) 14.2 sn, `/api/tarama` (405) 14.3 sn, 404 sayfasi 13.1 sn,
  statik `/` 13.4 sn. Yani sure HANDLER'DAN ONCE harcaniyor.
- `nslookup day-starter.vercel.app` varsayilan cozucuyle **3 kez zaman asimi**
  (10.1 sn); `nslookup day-starter.vercel.app 1.1.1.1` 0.138 sn -> `64.29.17.67`,
  `216.198.79.67`. `example.com` ilk bayt 0.25 sn (ag sağlam).
- IP sabitleyip DNS atlanınca GERCEK sunucu sureleri:
  `/api/arama?q=ASELS` **0.46 sn** · `/api/takvim` **0.25 sn** · statik `/` **0.30 sn**.

SONUC: bu gelistirme makinesinin/modeminin DNS cozucusu bu konak icin zaman
asimina dusuyor. Uçta ya da kodda onarilacak bir sey YOK; kod degisikligi
YAPILMADI. Cihazda farkli cozucuyle (mobil veri, 1.1.1.1) gorulmesi beklenmiyor
ama CIHAZDA OLCULMEDI.

**BU BOLUMUN GERIYE DONUK SONUCU:** bu oturumda DNS uzerinden alinan TUM sure
olcumleri ~13 sn sismis durumda (ornek: §10'daki `/api/theme` 20.9 sn -> gercegi
~8 sn). Sure olcumu yapacak her gelecek tur `--resolve` ile IP sabitlemeli ya da
cozucuyu degistirmeli; yoksa olculen sey uc degil, DNS olur.

## 13. Olcum gunlugu ARSIVDE (bu dosya kucultuldu 2026-11-17)
Bu dosya 4124 satira / 240 KB'a cikmisti ve her oturum bastan okunuyordu;
bagalamin buyuk bolumunu KAPANMIS islerin gunlugu yiyordu. Gunluk bolundu,
tek satir bile silinmedi:

- `docs/devam-arsiv/2026-10.md` — bolum 13-20: web<->native alan denetimi,
  serit 1-7, tasarim turu 1-2, hesabin istemciden motora tasinmasi.
- `docs/devam-arsiv/2026-11.md` — bolum 22-47: tez defteri, bildirim bayragi,
  donem yuzdesi, gelismeler/yazma eylemleri/sirket profili, bildirim senkronu,
  sepet + ust fiyat seridi + `/api/kur`, iceriden islemler, "neden hareket
  ediyor?", katalizor/risk, vade secici, nakit + hamle gunlugu, ani hareket ucu
  ve baglantisi, app'ten giden bildirim, web listelerinin aktarimi, deploy +
  iOS yapi hatasi, PROcess ad degisikligi, tasarim dili adim 3-4.

KURAL: bitmis is bu dosyada BIRIKMEZ. Kapanan bolum ayni gun ilgili ay
arsivine tasinir; kokteki DEVAM.md yalniz YASAYAN gercegi tasir
(mimari tuzaklari, kapi kumesi, bekleyen is, politika, acik teklifler).

## 14. Guncel durum (2026-11-17)
Bolum 4'teki olcum 2026-10-29 tarihli ve BAYAT; o gunun dokumu arsivde.
Bugun olculen: PROcess tasarim dili adim 1-4 TAMAM (mavi vurgu, rejim grafigi,
akilli etiket seridi + Wall Street hedef fiyati, tematik sonucta tek dokunus).
Kapilar: parite FARK 0/29 · uc-test 2469 (27 uc) · uretim 73 · nabiz-yon 40 ·
nabiz-alan 128/128 · engine EXIT 0 · metin-test EXIT 0 · duman EXIT 0 ·
mobile `tsc --noEmit -p tsconfig.json` EXIT 0 · dokunulan dosyalarda eslint EXIT 0.
Fonksiyon sayisi 12 (Vercel Hobby siniri; 13. sessizce patlar).
OLCULMEDI: hicbir ekran CIHAZDA goruntulenmedi; commit/push/yapi YOK.
ACIK KUSUR (bu farkin disinda): depo genelinde `npx eslint .` EXIT 1 —
tek kaynak `mobile/scripts/ikon-uret.mjs` (11 x `no-undef 'Buffer'`).
Tikayici: Adim 5 (yayin) tamamen kullanicinin Apple hesabina bagli —
`ascAppId`, APNs .p8 + `PUSH_SECRET`, App Privacy anketi.

## 15. ONAY / MALIYET BEKLEYENLER (yan liste - CANLI TUTULUYOR)

Kullanici talimati (2026-11-03): "maliyet hesaplarini ve benim onaylarimi
yanda bir listede beklet". Bu bolum sohbette tekrar edilmez; karar gerektiren
her sey BURAYA yazilir. Sutunlar: durum · hangi adimda cevaplanmasi gerekir.

### 15.1 Onay bekleyen kararlar

| # | Karar | Oneri | Ne zaman cevaplanmali |
|---|-------|-------|-----------------------|
| 7 | KriptoKart / MetalKart ekran yeri | TASIMA YOK - durduklari yerde kalsin | Tasarim turu 3'te (menu duzeni dokunulmadan) |
| 8 | OTA ilk acilis `fallbackToCacheTimeout` | 0 = onbellekten AC, guncellemeyi SESSIZ indir | Store build'i hazirlanmadan ONCE |
| 9 | Tez gunlugu nerede saklanacak | ~~Simdi CIHAZDA; Supabase FAZ 4'te~~ **UYGULANDI 2026-11-03** (§22): defter CIHAZDA (`sb:theses`, webin anahtari), yeni uc YOK, Vercel yuvasi harcanmadi. Webin ISTEMCIDEKI gosterge aritmetigi (`(price-stop)/(target-stop)`, `(target-price)/price*100`) PORTLANMADI -> "hedefe % kac kaldi" sayisi app'te YOK. | ACIK KALAN: cihazlar arasi senkron + yuzde uzakligi MOTORA tasima -> FAZ 4 (Supabase) karari |
| 10 | ~~`/api/theme` istemci basina hiz siniri~~ | **COZULDU** - kod CANLI (§6 7. adim). ACIK KALAN tek karar: bellekteki sayaci KV sayacina tasiyarak gercek kuresel kota (FAZ isi) | Parali katman acilmadan once (artik ENGELLEYICI DEGIL) |
| 11 | `/api/theme` modeli `claude-haiku-4-5` mi kalsin, `claude-haiku-5-5`'e mi gecsin | **GECIS ONERILIR**: ayni is 10 KAT daha ucuz ($1.00/$5.00 -> $0.10/$0.50 MTok). DIKKAT: (a) KV onbellek anahtari `model` iceriyor -> gecis tum tema onbellegini CÖPE ATAR, (b) model kimligi TARIH EKSIZ yazilir (`api/theme.js:219` su an `claude-haiku-4-5-20251001`), (c) 5.5'te `budget_tokens` 400 doner (bu uc dusunme KULLANMIYOR, sorun degil), (d) prefill `'['` 4.5'te kabul ediliyor; 5.5 icin cikti SEKLI yeniden olculmeli. TAZE "evet" ister | Parali katman fiyati belirlenmeden once |

### 15.2 Maliyet hesabi bekleyen kalemler

| # | Kalem | Olculen durum | Karar aninda |
|---|-------|---------------|--------------|
| M1 | `bigHeadlines` / `pmBig` 3. besleme | Sunucu yolu SU AN 6 paralel istek × 6 sn zaman asimi, `maxDuration 10` altinda. 7. istek bu aritmetigi DEGISTIRIR - olculmedi. | Nabiz karti "web = app" sayilmadan once; olcum yapilmadan eklenmez |
| M2 | Sabit evren uzerinde sembol basina TA maliyeti | `genislik` + `gunDegisimleri`ni sunucu yolunda uretmek icin gerekli. Sembol basina sure OLCULMEDI. | Sabit-evren seridi baslamadan once (ENGELLEYICI: olcum olmadan kod yazilmaz) |
| M3 | Vercel Hobby 12 fonksiyon tavani | TAVANDAYIZ. 13. fonksiyon sessizce patlatir, hata YALNIZ preview deploy'da gorunur. | Yeni uc gerektiren ilk kalemde ya da yayin aninda (Pro karari) |
| M4 | Parali katman maliyet modeli (LLM + RevenueCat + Supabase) | LLM bacagi HESAPLANDI -> M6. RevenueCat + Supabase bacaklari HALA hesaplanmadi. | FAZ 4 baslamadan once |
| M6 | `/api/theme` LLM bacagi — cagri basi maliyet (HESAPLANDI 2026-11-29) | **TAHMIN, olcum degil**: yerel kabukta `ANTHROPIC_API_KEY` YOK -> `messages.count_tokens` KOSTURULAMADI; sayilar karakter sayimindan (SYSTEM 1316 bayt, kullanici sablonu 79 + en cok 128 karakter sorgu, prefill `[`) ~4 krk/jeton (Ingilizce) ve ~2.6 krk/jeton (Turkce JSON) varsayimiyla cikarildi. GIRDI ~373 jeton · CIKTI ~652 jeton (14 aday; `max_tokens` tavani 1024). `claude-haiku-4-5` ($1.00/$5.00 MTok): **cagri basi ~$0.0036** (tavan cikti ile $0.0055). `claude-haiku-5-5` ($0.10/$0.50): **~$0.00036**. Tek istemci hiz tavanini SURGIT doyurursa (12/dk) 4.5'te $2.61/saat, $62.74/gun — ORNEK BASINA (bkz. §6 7). Onbellek ayni sorguyu 86400 sn tuttugu icin gercek fatura AYRI SORGU sayisiyla olceklenir: gunde 150 ayri sorgu = $16.34/ay (4.5) / $1.63/ay (5.5); gunde 1000 ayri sorgu = $108.92/ay (4.5) / $10.89/ay (5.5). Bos aday listesi onbellege YAZILMAZ -> basarisiz sorgu her denemede yeniden faturalanir. | Fiyat etiketi konmadan once; 15.1 #11 (model secimi) ONDEN cevaplanmali. Gercek jeton sayimi yalniz URETIMDE olculebilir (`response.usage` gunlugu) |
| M5 | `npm audit` 15 zafiyet (5 low / 3 moderate / 7 high) | `audit fix` KOSTURULMADI - kirma riski olculmedi. | Store build'inden once |

### 15.3 Bana kapali olanlar (kullanicinin kendi yapacagi)

- Commit / push: her degisiklik icin TAZE, acik "evet". Force-push yok, rebase yok.
- Deploy: kullanici kendisi yapacagini ilan etti.
- Apple ID sifresi ve 2FA kodu: kullanici kendi terminal sekmesinde girer.
- App Store Connect uygulama kaydi (kategori Finance) -> sonra `ascAppId`.

## 16. Olcum gunlukleri ARSIVDE (bu dosya 2026-11-29'da YENIDEN kucultuldu)

Dosya 2026-11-17'de kucultulmustu ama tekrar **1800 satira / 111 KB'a** cikti.
Eski bolum 16-22 (satir 418-1800, ~1400 satir = dosyanin %78'i) KAPANMIS isin
gunluguydu ve her oturum basta okunuyordu -> bagalam her defasinda ayni
seviyeye sisiyordu. Tek satir silinmedi, `docs/devam-arsiv/2026-11.md`
sonuna tasindi:

- **20.16-20.20** (2026-11-03) — `/api/degisim` + `/api/kripto` + `/api/metal`
  native baglantisi, uc yeni ucun kartlari, FA kriterinin cumlesi (#12),
  hisse haberleri sekmesi, momentum girisi.
- **16** (2026-11-19/20) — Sahipler paneli + hacim grafigi; BIST veri boslugu
  (ariza degil); ALIM BOLGESI metrikleri; Perplexity saglayici tablosu.
- **17** (2026-11-22) — Benjamin Graham formulu + fiyat belirteci; Graham tel
  katmani (`api/_akis.js`); native port; `sozluk.ts` sifirlanmasi ve kurtarma.
- **18** (2026-11-23) — NVDA bastan sona olcum (TA/FA/bantlar/adil deger/bileske).
- **19** (2026-11-24) — TA otorite kiyasi + Big 7 geriye donuk olcum;
  **onemli negatif bulgu: TA skoru o ornekte TERS yonlu**; deger ayagi doymus.
- **20** (2026-11-24) — 1-100 genel skor: Graham marji ayirt etme gucu,
  haber-gundem-konjonktur katmani, ilan edilen capalar, Karsilastir ekrani.
- **21** (2026-11-24) — ABD olaylar takvimi kaynak olcumu + ileriye donuk
  olay-beklenti motoru ham malzeme olcumu (kod yazilmadi).
- **22** (2026-11-25) — ABD olay takvimi CANLI + FOMC faiz beklentisi
  (kod YAZILDI, commit `7fe8210`); `an` ham basilamaz dersi; duman tezgahi.

Atif kurali: bu dosyadaki `§16`-`§24` atiflari artik **arsive** bakar
(`docs/devam-arsiv/2026-10.md` ve `2026-11.md`).

**KURAL (bolum 13'un tekrari, bu kez SAYI ile): bu dosya 400 satiri GECMEZ.**
Olcum dokumu buraya YAZILMAZ; ayni gun `docs/devam-arsiv/<yil>-<ay>.md`
sonuna yazilir. Kokteki DEVAM.md yalniz YASAYAN gercegi tasir: mimari
tuzaklari, kapi kumesi, bekleyen is, politika, acik teklifler.

## 17. Arsivden tasinan CANLI kalemler (gunluk gitti, karar kaldi)

Hepsi taze ve acik "evet" bekler; hicbiri yapilmadi.

| Kaynak | Kalem | Durum |
|---|---|---|
| 16.5 | Kesfet "Politikacilar" bolumu | Calisan UCRETSIZ kaynak YOK: house/senate stock-watcher S3 -> 403, clerk 2026FD.zip icinde SEMBOL ve TUTAR yok, ayrinti PDF'leri taranmis goruntu. STOCK Act zaten yalniz TUTAR ARALIGI verir -> "kac lot kac dolar" ucretli kaynakta da TAM yok. Saglayici karari bekliyor; secilince yalniz `politikaciCek()` dolar, cevap SEKLI degismez. |
| 16.7 | Volatilite/ATR agirligi motora | `config.js:116-141`: dort vadenin HICBIRINDE ATR agirligi YOK. Eklemek `config.js` + `app.js` skor dilimlerini degistirir, skoru KAYDIRIR -> `tests/parity.mjs` + `tests/baseline.json` kapilarina carpar. ELLENMEDI. |
| 17.4 | Graham karti CIHAZDA gorulmedi | Gorsel dogrulama deploy sonrasina kaldi. 1974 revizyonu icin AAA getirisi tasiyan IZINLI kaynak gerekiyor. |
| 19.8 | 1-100 "overall" katmani | UYGULANMADI. Kullanicinin istedigi kalemlerin cogu motorda ZATEN VAR (fcfPos, netTrend, accruals, roaUp, gmUp, crUp) -> tekrar koymak CIFT SAYMA. Gercekten yeni YALNIZ IKI kalem: (a) 5 yil ust uste kar artisi serisi, (b) capex/OCF yeniden yatirim orani. Veri zemini hazir, YENI ENDPOINT GEREKMIYOR. |
| 20.8 | ~~secTTM capraz-taban ARIZASI~~ | **KAPANDI 2026-11-30, `3caaacd`.** Iki bacak: (1) `secUniqPeriods` artik EN SON DOSYALANANI tutuyor (108/1551 kesim duzeldi, 1443 aynI); (2) `secTabanOlaylari`/`secTabanBelirsiz` bolunme penceresinde `null` donuyor. OLCEKLEME YOK (dal yazildi, 7x3x84 kesimde hic calismadi -> olu kod). Cop degerler gitti: GOOGL -18.89 -> null/4.56, NVDA -2.28 -> null, AMZN 7.60 -> 0.42, WMT -0.44 -> 1.92; AAPL 2021-08 5.12'de KALDI (yanlis pozitif yok). Maliyet: bolunmeden sonra ~4-7 ay HBK BOS (30/1551, %2) -> F/K, Graham, ortuk hisse sayisi, US DCF girdisi o pencerede yanlis DEGIL, bos. Skorlari bilerek oynatti (TSLA, JPM; TA ve BIST sifir), `tests/baseline.json` `--zorla` ile yenilendi. |
| 22.14 | B3 hisse bazli faiz duyarliligi | YAZILMADI. 1 yillik gunluk OLS (getiri % ~ ^TNX bp): NVDA +0.0278 r2 .002 · JPM -0.0282 r2 .008 · O -0.0773 r2 .111 · XLU -0.0750 r2 .120 · KO -0.0368 r2 .019. Yalniz faiz vekili isimler olculebilir; r2 esigi altinda katki `null`, asla 0. Kosum aninda OLS YOK. REDDEDILDI (kayda gecti): `computeOverall100`'e dorduncu "+-N olay" terimi. |

Not: eski bolum 15 icindeki alt basliklar `21.1/21.2/21.3` diye YANLIS
numaralanmisti ve 20.16-20.20 gunlugu bolum 15'in ICINE dusmustu;
alt basliklar `15.1/15.2/15.3` olarak duzeltildi, gunluk arsive tasindi.
