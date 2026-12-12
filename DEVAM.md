# DEVAM — sonraki oturuma devir notu

Bu dosya, sohbet temizlendiginde kaybolmamasi gereken OLCULMUS gercekleri tasir.
Tahmin yok; her satir ya olculdu ya "OLCULMEDI" diye isaretli.

## 0. YONLENDIRME TABLOSU — hangi is hangi MD dosyasina yazilir

Oturum basinda YALNIZ bu dosya okunur. Asagidaki dosyalar **okunmaz**; is o alana
girdiginde ILGILI SATIRDAKI dosya acilir ve olcum ORAYA yazilir. Hepsini birlikte
yuklemek GEREKMEZ.

| Is hangi alandaysa | Yazilacak dosya |
|---|---|
| Skor dilimleri, `config.js` agirlik/esik, `tests/engine.mjs` EXPORTS, uretilen motor, parite/baseline | `docs/devam/motor.md` |
| `api/*.js` uclari, yeni uc, 12-fonksiyon butcesi, `vercel.json` yeniden-yazim, saglayici secimi | `docs/devam/uclar.md` |
| `mobile/**` ekran/bilesen/rota, SDK surumu, typed-routes, APP=WEB parite | `docs/devam/native.md` |
| ASC kaydi, `ascAppId`, EAS submit, App Privacy, TestFlight, magaza metni/gorseli | `docs/devam/yayin.md` |
| Renk/tipografi, kart yapisi, animasyon, ikonografi, ekran sunumu | `docs/devam/tasarim.md` |
| OTA/`expo-updates`, kanallar, `runtimeVersion`, hangi degisiklik nereye gider | `docs/devam/ota.md` |
| Ortam degiskeni, anahtar, Vercel projesi, hiz siniri | `docs/devam/ortam.md` |
| Kapanan ariza + dersi | `docs/devam/arizalar.md` |
| Gun sonu OLCUM DOKUMU (uzun cikti, kapi sayilari, tam gunluk) | `docs/devam-arsiv/<yil>-<ay>.md` |
| Web surum notu (v43+) | `docs/web-surum-gecmisi.md` |
| Oneri motoru tarihcesi | `docs/oneri-motoru-gecmisi.md` |
| DEVAM.md kucultme tarihcesi | `docs/devam-arsiv/kucultme-gunlugu.md` |

**BU DOSYADA KALANLAR (disari CIKMAZ — oturum basinda yalniz bu dosya okundugu
icin, cikarsa gelecek oturum motoru bozar):** §2 mimari tuzaklari · §3 kapi kumesi ·
§5 itilmemis is · §6 siradaki is · §8 dil/politika kurallari · §9 acik teklifler ·
§14 guncel durum · §15 onay/maliyet yan listesi · §17 canli kalemler.

Yeni bir alan acilirsa: once bu tabloya SATIR eklenir, sonra dosya yazilir.
Dosyanin basina "oturum basinda OKUNMAZ" yorumu konur.

## 1. Proje nedir
PROcess. Web surumu (`app.js` + `styles.css` + `api/`) artik GELISTIRME LABORATUVARI.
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

## 4. Durum dokumu (2026-10-29) — ARSIVDE
Bolum 14 bu dokumu BAYAT ilan etti; tam hali `docs/devam-arsiv/2026-10.md`
sonunda. Yasayan durum: §14 · bekleyen karar: §15 ve §17.

## 5. Itilmemis is
**2026-12-12 PROcess AD TEMIZLIGI (548fee2, push+deploy TAMAM):** Vercel alan adi `processapp.vercel.app` eklendi (ayni proje; `day-starter.vercel.app` calismaya devam, mobil API tabani orada kaldi). gizlilik.html->privacy.html, destek.html->support.html (git mv; vercel.json redirects: /gizlilik(.html)->/privacy, /destek(.html)->/support, 308); magaza URLleri processapp.vercel.app/privacy + /support; sayfalardan `com.sabahbulteni.app` metni kalkti; UA `PROcess/1.0`; CORS iki uretim kaynagini birebir kabul eder (_bildirim, watchlist); poll click linki processapp. GitHub repo homepage+aciklama guncellendi. eas.json `ascAppId: 6846394813` eklendi. PUSH_SECRET Vercel+GitHub ayni (poll-kap elle kosuldu: semboller/dagit 200, 0 cihaz). Redeploy yapildi. OLCULDU: uretim-test 73, parity FARK 0/29, uc-test 90/2658 (taban ile ayni), node --check tum api, api sayisi 12. DEGISMEYEN ic kimlikler: bundleId, slug, scheme, EAS proje adi.
**2026-12-12 HABER ILGISI DUZELTMESI (8e0d42d + bu commit, push+deploy TAMAM):** /api/news symbols modu ve /api/neden artik `sembolHaberCek` (_haber.js) kullanir: Yahoo kunyesi (`chartKunye` _degisim.js; longName+instrumentType, 2.5 sn) -> sorgu adla (`"ad" stock`, ETF: `"ad" OR "SYM ETF"`); manset ancak ad / $SYM / (SYM) / BORSA:SYM / 2+ harfli kod buyuk harf tam sozcuk eslesirse doner. Elenen: opsiyon/kotasyon sayfalari (SAYFA_DESENI), sondaki ' - Yayinci' eslesmeye girmez, ETF ihraccilari + 'intuitive' GENEL_SOZCUK'te, tek sozcuklu ad buyuk/kucuk harfe duyarli (Visa != visa). OLCULDU: yerel 46/46 sembol ilgili manset (Excel 'Uc Sepetli Portfoy Dagilimi - PROcess.xlsx' yeniden uretildi); canli V/MA/UFO ilgili; tek sozcuklu adda ilk harf buyuk sarti (visa-vize elendi, "NVIDIA" adi "Nvidia" mansetini tutar); yerel 45/45 sembol dolu; uretim-test 73, parity FARK 0/29, uc-test 90/2658 taban ile ayni. iOS: build 3 (1.0.0) EAS'te bitti, `eas submit` App Store Connect'e yuklendi (Apple isliyor) -> SIRADA: TestFlight push testi, Submit for Review, magaza adi karari. Acik kalan: poll.js push sorgusu hala `${symbol} stock`.

**2026-12-09 BILDIRIM YENIDEN TASARIMI — c18089a ile itildi, a6866d7 merge; push anahtari olusturuldu. Eski not:**
ntfy + senkron kodu KALKTI. Push cihaz basina: iOS izin sorusu "evet" -> Expo token
-> `/api/bildirim` (`push:cihaz:<id>`, 90 gun). Profil › Notifications: ac/kapa,
siklik (anlik/1s/4s/gunluk), konular (haber/hareket/makro/takvim), kaynak (tum
evren | secili listeler), Gundem, Nabiz. Worker `mod=dagit` + `x-push-secret`.
`SenkronKart` gizli (dosya duruyor). uc-test ⑱ yeniden yazildi, 28g ters cevrildi.
OLCULDU: uc-test 2568✓/90✗ (hata kumesi HEAD ile AYNI) · parite 0/29 · uretim 73 ·
tsc 0 · motor-uret degisiklik yok. OLCULMEDI: gercek cihazda push (APNs+yapi lazim).
Ayrica `1f20574` itilmedi.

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
10. ~~VIX~~ KODLANDI 2026-12-06 (COMMIT YOK, DEPLOY YOK): Bugun > Briefing'de
    `VixKarti` (alim zamanlamasina BAGLAM, tavsiye degil). Motor `vixOkuma`/`VIX_BANT`
    (app.js -> _motor.js uretildi); `/api/chart?symbol=^VIX` yalniz bu sembolde `vix`
    ekler (yeni uc YOK, 12 fonksiyon). Skora GIRMEZ. Yerel handler 200 olculdu;
    uretim deploy'suz `bad_symbol` -> cihazda calismasi push (=deploy) onayi ister.
    Kapilar: parite FARK 0/29, uretim-test 73, uc-test 90/2648 hata = HEAD ile ayni (onceden).
    Gorsel (kullanici karari): 180 derece kadran, SOL yesil (dusuk VIX) -> SAG kirmizi;
    renk ANLAM tasir (Keynote kural 3 onayli istisna). VIX yukseldikce "karsit alim
    sinyali" 4 kademe (Weak/Neutral/Building/Strong = bolge etiketi, hesap yok).
    Ibre KALDIRILDI (merkez sayiyi kesiyordu) -> yalniz deger dugmesi. tsc/eslint temiz.
11. Profil ekrani KODLANDI 2026-12-06: sag ust `ProfilDugmesi` (ScreenShell `sagUst`
    prop'u, varsayilan her ekranda) -> `/profil` (6. sekme DEGIL). Icerik kisa:
    kimlik (Misafir), yatirimci profili, gorunum (Auto/System/Light/Dark, KALICI DEGIL),
    bildirimler, veri kaynaklari, gizlilik, hakkinda. Detaylandirma sonra.
12. Tasarim: First light RESMI tema (2026-12-06), port + acik kalemler -> docs/devam/tasarim.md; ASC oncesi -> docs/devam/yayin.md; magaza metinleri -> docs/devam/magaza-metni.md.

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
5. **Yayin adimlari AYRI DOSYADA**: `docs/devam/yayin.md` (ASC kaydi/kategori
   Finance, gizlilik+destek URL'si, App Privacy anketi, TestFlight grubu, APNs
   anahtari dogrulamasi, `npm audit` karari). Tikayici olan TEK kalem: ASC kaydi
   -> `ascAppId`. Apple ID sifresi ve 2FA kodu sohbete YAZILMAZ.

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

## 10. Ortam degiskenleri — AYRI DOSYADA
`docs/devam/ortam.md` (ANTHROPIC_API_KEY, `api/theme.js`, Vercel projesi,
hiz siniri). Anahtar ASLA loglanmaz/istemciye gitmez. Maliyet: §15.2 M6.

## 11. Telefona guncelleme / OTA — AYRI DOSYADA
`docs/devam/ota.md` (expo-updates, `updates.url`, `runtimeVersion`, kanallar,
hangi degisiklik web'e hangisi telefona gider). OTA 2026-11-30'da KURULDU;
o dosyadaki "expo-updates YOK" olcumu 2026-10-29 tarihli ve BAYAT.

## 12. Kapanan arizalar — AYRI DOSYADA
`docs/devam/arizalar.md`. Yasayan ders: sure olcumu `--resolve` ile IP
sabitlemeden yapilirsa olculen sey uc degil, yerel DNS olur (~13 sn sisme).

## 13. Olcum gunlukleri ARSIVDE — tarihce AYRI DOSYADA
Kucultme tarihcesi (4124 -> 1800 -> 397 satir, hangi bolum nereye gitti):
`docs/devam-arsiv/kucultme-gunlugu.md`. **Tek satir bile silinmedi.**

**KURAL: bu dosya 400 satiri GECMEZ.** Olcum dokumu buraya YAZILMAZ; ayni gun
`docs/devam-arsiv/<yil>-<ay>.md` sonuna yazilir. Kokteki DEVAM.md yalniz
YASAYAN gercegi tasir: mimari tuzaklari, kapi kumesi, bekleyen is, politika,
acik teklifler. Bitmis is burada BIRIKMEZ.

Atif kurali: bu dosyadaki `§16`-`§24` atiflari **arsive** bakar
(`docs/devam-arsiv/2026-10.md` ve `2026-11.md`).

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

## 16. (bos — tarihce §13'e tasindi 2026-12-02)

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