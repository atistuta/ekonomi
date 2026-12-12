// =====================================================================
//  SÖZLÜK — makine kodu → Türkçe cümle
// =====================================================================
//  NİYE VAR: HAM SAYI KURALI uç ile native arasında serbest Türkçe metin
//  taşımayı yasaklıyor (BAGIMLILIK_GRAFIGI.md §5.1). Uç motorun kendi
//  çıktısını SABİT KÜMELİ bir koda çeviriyor; cümleyi istemci BURADAN
//  seçiyor. Böylece eşik/ağırlık YALNIZ motorda kalıyor.
//
//  BU DOSYADA HESAP YOK: ne eşik, ne ağırlık, ne formül, ne karşılaştırma.
//  Yalnız kod → cümle eşlemesi. Kod sözlükte yoksa cümle de yok (`null`) —
//  uydurma cümle basılmaz.
//
//  SÖZCÜK SEÇİMİ BİLİNÇLİ: webdeki metinler ('🔥 Güçlü Fırsat',
//  '⛔ Uzak dur') VAAT ve TAVSİYE dili; native'de yasak. Burada aynı
//  kapalı küme ÖLÇÜM diliyle yazıldı: hangi bantta olduğunu bildirir,
//  ne yapılacağını söylemez.
// =====================================================================

import type {
  BildirimErrorCode,
  DuyarlilikKod,
  FirsatCls,
  GrahamNeden,
  GrahamRozet,
  HareketErrorCode,
  HareketKodu,
  KatalizorTarihTuru,
  KatalizorTemettuKodu,
  IceridenDurumKodu,
  IceridenIliskiKodu,
  IceridenKaynakKodu,
  IceridenYonKodu,
  MaliDurumKodu,
  MaliKalemKodu,
  NedenHareketKodu,
  NedenHaberYonKodu,
  NedenKutupKodu,
  NedenUzlasmaKodu,
  NedenYonKodu,
  OverallBant,
  OverallGuven,
  PushIzin,
  PushKurSebep,
  Vade,
  VarlikSinifi,
} from '@/api';

/**
 * `oppTag().cls` (app.js:9111) → bant cümlesi. Eşikler (66/56/52/48/44)
 * motorda; burada sayı YOK, yalnız bandın ADI geçiyor.
 */
export const FIRSAT_SOZLUK: Record<FirsatCls, string> = {
  strong: 'Composite score in the top band',
  good: 'Composite score in the upper band',
  watch: 'Composite score in the upper-middle band',
  neutral: 'Composite score in the neutral band',
  weak: 'Composite score in the lower band',
  risk: 'Composite score in the bottom band',
};

/** Rozete sığan kısa biçim — aynı kapalı küme, aynı ton. */
export const FIRSAT_ROZET: Record<FirsatCls, string> = {
  strong: 'top band',
  good: 'upper band',
  watch: 'upper-middle band',
  neutral: 'neutral band',
  weak: 'lower band',
  risk: 'bottom band',
};

/**
 * `api/news.js DUYARLILIK_KODU` → cümle. `cls` ile seçilemiyor: motorun
 * beş cümlesi üç `cls`e düşüyor (ÖLÇÜLDÜ, uc-test ⑭j). `'yok'` hiç
 * sinyal veren manşet olmadığını, `'notr'` sinyallerin birbirini
 * götürdüğünü söyler — ikisi de `cls: 'neutral'`, ayrı cümle.
 */
export const DUYARLILIK_SOZLUK: Record<DuyarlilikKod, string> = {
  pos_guclu: 'Positive news flow',
  pos_hafif: 'Slightly positive news flow',
  notr: 'Neutral news flow (signals offset each other)',
  neg_hafif: 'Slightly negative news flow',
  neg_guclu: 'Negative news flow',
  yok: 'No news signal',
};

/** Rozete sığan kısa biçim. */
export const DUYARLILIK_ROZET: Record<DuyarlilikKod, string> = {
  pos_guclu: 'positive',
  pos_hafif: 'slightly positive',
  notr: 'neutral',
  neg_hafif: 'slightly negative',
  neg_guclu: 'negative',
  yok: 'no signal',
};

/**
 * `atrVolKod().kod` (motor, Ş8 #14) → oynaklık bandı cümlesi. Eşikler
 * (2 / 4) motorda; burada sayı YOK, yalnız bandın ADI geçiyor.
 *
 * TON: webdeki cümle "yüksek volatilite" diyordu; anlamı aynı, dili
 * ÖLÇÜM. Ne yapılacağını söylemiyor.
 */
export const OYNAKLIK_SOZLUK: Record<string, string> = {
  yuksek: 'In the high-volatility band',
  orta: 'In the medium-volatility band',
  dusuk: 'In the low-volatility band',
};

/** Rozete / satır notuna sığan kısa biçim — aynı kapalı küme. */
export const OYNAKLIK_ROZET: Record<string, string> = {
  yuksek: 'high volatility',
  orta: 'medium volatility',
  dusuk: 'low volatility',
};

/**
 * `atrPlanKod().kod` (motor, Ş8 #14) → plan/stop bandı cümlesi. İKİ kod
 * var, ÜÇÜNCÜ YOK: motor orta bantta `null` döndürüyor ve o halde ekranda
 * CÜMLE BASILMIYOR (web `fillCatalysts` ile birebir — orada da arada
 * hiçbir madde eklenmiyordu). Sözlüğe "orta" girdisi eklemek webdeki
 * SESSİZLİĞİ bozardı.
 */
export const ATR_PLAN_SOZLUK: Record<string, string> = {
  genis: 'Price zones measure wide — entry and exit ranges are spread out',
  sakin: 'Price action measures calm — zone boundaries sit close together',
};

/**
 * ⚡ GÜN İÇİ NABIZ (`/api/chart` → `gunici`, Ş8 #1/#6) → cümle.
 *
 * UÇTAN GELEN ALANLAR BOOLEAN: `sudden` (saatlik VEYA günlük eşik
 * aşıldı), `bigDay` (yalnız günlük eşik), `breakout` (gün içi önceki
 * en yükseği aştı). EŞİK SAYILARI MOTORDA (`PULSE_TH`) — native hiçbir
 * eşiği ne taşıyor ne karşılaştırıyor; yalnız motorun verdiği
 * boolean'ı cümleye çeviriyor.
 *
 * "SAKİN" GİRDİSİ YOK: üçü de `false` ise ekranda CÜMLE BASILMIYOR
 * (ATR orta bandıyla aynı kural — ölçüm var, söylenecek bir şey yok).
 */
export const GUNICI_SOZLUK: Record<string, string> = {
  gun_buyuk: 'Daily move crossed the engine threshold',
  ani_saatlik: 'Last hourly move crossed the engine threshold',
  kirilim: 'Price broke above the prior intraday high',
};

/**
 * Boolean üçlüsü → TEK kod. SAF ve eşiksiz: burada hiçbir sayı
 * karşılaştırılmıyor, yalnız hangi cümlenin basılacağına karar
 * veriliyor (günlük > saatlik > kırılım). `null` → satır çizilmez.
 *
 * NİYE BURADA: karar cümle seçimidir, bileşenin işi değil — aynı
 * sıralama iki kartta ayrı ayrı yazılmasın diye tek yerde.
 */
export function guniciNabizKodu(
  o: { sudden?: boolean; bigDay?: boolean; breakout?: boolean } | null | undefined,
): string | null {
  if (!o) return null;
  if (o.bigDay === true) return 'gun_buyuk';
  if (o.sudden === true) return 'ani_saatlik';
  if (o.breakout === true) return 'kirilim';
  return null;
}

/**
 * `guniciKod` SESSİZLİKLERİ. İKİ kod var, sözlükte BİR tane:
 *   · `mum_az`           → ÖLÇEMEDİM (3'ten az mum) — yazılır.
 *   · `adim_uygun_degil` → SORMADIM (adım 5m değil) — CÜMLE YOK,
 *     ekranda hiç satır çizilmez. Kullanıcıya sormadığımız bir şeyi
 *     "ölçemedim" diye yazmak yalan olurdu.
 */
export const GUNICI_SESSIZLIK_SOZLUK: Record<string, string> = {
  mum_az: 'intraday pulse unavailable — fewer than 3 bars in the series',
};

/**
 * ⚠️ FİYAT YALANLAMA kaynak kodları → Türkçe ÖLÇÜM cümlesi.
 * CÜMLELER ÖLÇÜM DİLİNDE: ne tavsiye ne vaat. Sayıları BU SÖZLÜK
 * YAZMAZ — çağıran ham sayıyı kendi biçimleyip cümlenin yanına koyar.
 * EVREN AÇIKÇA YAZILI: cümle "senin evrenin" demiyor — ölçüm sabit
 * bir evren üzerinden alınıyor.
 */
export const GERCEKLIK_SOZLUK: Record<string, string> = {
  genislik_zayif: 'weak breadth — average technical score below neutral',
  genislik_guclu: 'strong breadth — average technical score above neutral',
  satirlar_eksi: 'most measured symbols are down today',
  satirlar_arti: 'most measured symbols are up today',
};

/**
 * `eksikGerceklik` kodları → NESİ ÖLÇÜLMEDİ cümlesi. Bu dizi
 * BOŞLUĞU DÜRÜSTLEŞTİRİR: kaynağın düşmesi "fiyat duruşu
 * onayladı" DEĞİL, "ölçemedim" demek.
 */
export const GERCEKLIK_EKSIK_SOZLUK: Record<string, string> = {
  genislik: 'breadth not measured',
  genislikYas: 'breadth age unknown — stale data not used',
  gunDegisimleri: 'daily moves not measured',
};

/**
 * ⚠️ MAKRO YORUM kodları → Türkçe ÖLÇÜM cümlesi (motor
 * `pulseMakroYorumKod`). TAVSİYE DEĞİL: cümleler ne al/sat der ne
 * vaat eder — yalnız manşetlerden OKUNAN yönü anlatır.
 * EŞİK SAYISI YOK: eşik motorda kalır; buraya yalnız `inflIsinma` /
 * `inflSoguma` boolean'ı gelir.
 */
export const MAKRO_YORUM_SOZLUK: Record<string, string> = {
  sakin: 'no notable rates/inflation headlines — macro is quiet',
  hawk: 'rates headlines read hawkish',
  dove: 'rates headlines read dovish',
  notr: 'rates direction unclear — hawkish and dovish headlines balance out',
};

/**
 * Yorumun YAN CÜMLELERİ. Hepsi ayrı anahtar: ekran hangisini
 * basacağını uctan gelen boolean'a göre seçiyor, cümle kurmuyor.
 */
export const MAKRO_YORUM_EK_SOZLUK: Record<string, string> = {
  inflIsinma: 'inflation also heating up',
  inflSoguma: 'inflation also cooling',
  taze: 'from the last 2 days',
  bayat: 'from older headlines',
};

/**
 * `eksikYorum` kodları → NESİ ÖLÇÜLMEDİ cümlesi.
 */
export const MAKRO_YORUM_EKSIK_SOZLUK: Record<string, string> = {
  satirlar: 'big-mover rows not sent — alignment not checked',
};

/**
 * ⚠️ Ani-hareket satırının makro etiketi (motor
 * `pulseMakroEtiketKod`) → Türkçe. SEKTÖR KARŞILAŞTIRMASI MOTORDA
 * yapıldı; burada yalnız kodun karşılığı var.
 */
export const MAKRO_ETIKET_SOZLUK: Record<string, string> = {
  faiz_baski: 'rates/inflation headwind',
  faiz_ruzgar: 'rates/inflation tailwind',
};

/**
 * `/api/gundem` KONSEPT ANAHTARI → Türkçe başlık. Anahtarlar motorun
 * `AGENDA_LEXICON`ından (api/_motor.js:3329) BİREBİR kopyalandı; metinler
 * motordaki `label` alanlarının aynısı — emoji ALıNMADI (native'de
 * rozet metni emoji taşımıyor).
 *
 * `emg-` ANAHTARLARI BURADA YOK ve OLMAYACAK: onlar motorun ONCEDEN
 * TANIMLANMAMIŞ, manşetlerden ÇIKARDIĞI sözcükler (`emg-deprem`). Uç
 * onları `yeni: true` + `sozcuk` alanıyla ayrı işaretliyor; ekran
 * `sozcuk`u OLDUĞU GİBİ basar, sözlükten cümle aramaz.
 */
export const GUNDEM_KONSEPT_SOZLUK: Record<string, string> = {
  rates: 'Rates / Central Banks',
  inflation: 'Inflation / Price Pressure',
  oil: 'Oil / Energy Supply',
  gold: 'Gold / Safe Haven',
  geopolitics: 'Geopolitics / Conflict',
  trade: 'Trade / Tariffs',
  'ai-boom': 'AI Investment / Chips',
  'ai-risk': 'AI Regulation / Safety Risk',
  rotation: 'Value Rotation / Market Top',
  crypto: 'Crypto / Bitcoin',
  software: 'Software / Cybersecurity / Cloud',
  biotech: 'Pharma / Biotech / Health',
  materials: 'Metals / Mining / Rare Earths',
  earnings: 'Earnings Season',
  recession: 'Recession / Growth Worries',
  jobs: 'Jobs / Labor',
  currency: 'FX / Dollar',
  realestate: 'Housing / Real Estate',
  'energy-transition': 'Clean Energy / EV',
  china: 'China Economy',
  bigtech: 'Big Tech / Regulation',
  defense: 'Defense / NATO',
  politics: 'Elections / Politics / Budget',
};

/**
 * Konseptin `sectors` çiftlerindeki SEKTÖR KODU → Türkçe. Kodlar
 * motorun `SECTORS` sözlüğünden (app.js:10443) birebir; `SEK_META` ile
 * KARIŞTIRILMASIN — o Yahoo'nun sektör adları, bu gündem şeridinin
 * KISA kod kümesi.
 */
export const GUNDEM_SEKTOR_SOZLUK: Record<string, string> = {
  energy: 'Energy/Oil',
  defense: 'Defense',
  tech: 'Technology',
  semis: 'Semiconductors',
  clean: 'Clean Energy',
  gold: 'Gold/Precious Metals',
  banks: 'Banks/Financials',
  staples: 'Consumer Staples',
  auto: 'Autos',
  reit: 'Real Estate',
  utilities: 'Utilities/Infrastructure',
  space: 'Space/Satellite',
  biotech: 'Biotech/Health',
  industrials: 'Industrials',
  intl: 'Global/Emerging Markets',
  software: 'Software/Cyber',
  crypto: 'Crypto/Blockchain',
  materials: 'Metals/Mining',
};

/** Sektör çiftinin YÖNÜ (`'up'`/`'down'`) → ölçüm dili. */
export const GUNDEM_YON_SOZLUK: Record<string, string> = {
  up: 'in focus',
  down: 'under pressure',
};

/**
 * Konseptin `heat` bandı. EŞİK MOTORDA (başlık sayısı + tazelik
 * ağırlığı); burada yalnız bandın ADI.
 */
export const GUNDEM_ISI_SOZLUK: Record<string, string> = {
  hot: 'heavy headline flow',
  warm: 'moderate headline flow',
  cool: 'light headline flow',
};

/** Konseptin risk yönü (`AGENDA_LEXICON[].risk`). */
export const GUNDEM_RISK_SOZLUK: Record<string, string> = {
  on: 'concept cited with risk-on tone',
  off: 'concept cited with risk-off tone',
};

/**
 * ÖZETiN `moodKod`u — motorun `agendaScore().summary.moodCls`i.
 * EŞİK MOTORDA (risk-on/risk-off ağırlık farkı); burada sayı YOK.
 */
export const GUNDEM_HAVA_SOZLUK: Record<string, string> = {
  bull: 'Headlines lean risk-on',
  bear: 'Headlines lean risk-off',
  neutral: 'Headlines balanced between both sides',
};

/**
 * Konseptin `toneKod`u — motorun `sentiLabel().cls`i (api/_motor.js:2726).
 * `GUNDEM_HAVA_SOZLUK` ile AYNI KOD KÜMESİ, AYRI CÜMLE: biri PiYASANIN
 * tamamını, bu TEK konseptin manşet tonunu anlatıyor.
 */
export const GUNDEM_TON_SOZLUK: Record<string, string> = {
  bull: 'positive headline tone',
  bear: 'negative headline tone',
  neutral: 'neutral headline tone',
};

/**
 * `ozet.rotasyon.hisseKod` — NEDEN hisse listesi BOŞ geliyor.
 * Burada TEK kod var çünkü uç şu an tek sebep bildiriyor: sabit bir
 * hisse evreni ÖLÇÜLMEDİ. Kod geldiğinde ekran bunu YAZAR, boş liste
 * basmaz — "ölçtüm, eşleşme yok" demek yanıltıcı olurdu.
 */
export const GUNDEM_EVREN_SOZLUK: Record<string, string> = {
  evren_olculmedi: 'Stock mapping not measured (no fixed universe on this endpoint)',
};

/**
 * ABD olay takviminin `tur` kodu → Türkçe etiket.    (B1, 2026-11-25)
 *
 * NİYE VAR: `/api/takvim?kapsam=abd` maddeleri MAKİNE KODU taşıyor
 * (`api/_takvim.js` `ABD_TUR_ESLEME`). Ucun kendi başlığı "bu dosya
 * skora dokunmaz" ve uçta Türkçe yazılmıyor; cümle TEK YERDE, burada.
 *
 * DOKUZ KOD, EKSİKSİZ: `ABD_TUR_ESLEME` on kaynak türü dokuz koda
 * eşliyor (`other` ve `none` İKİSİ DE `'diger'`). Kaynak tanımadığı
 * bir tür yazarsa uç onu da `'diger'` yapıyor ve SATIRI ATMIYOR — bu
 * yüzden `'diger'` gerçekten kullanılan bir kod, artık değil.
 *
 * ETKİ DERECESİ YOK: Investing.com'un "üç boğa" rozetini veren
 * ücretsiz ve belgeli bir kaynak ÖLÇÜLEMEDİ, o yüzden bu sözlükte
 * "yüksek etki" gibi bir derece YAZILI DEĞİL — ölçülmeyen şeyi
 * etiketlemek veri uydurmak olurdu.
 *
 * KOD SÖZLÜKTE YOKSA ETİKET DE YOK (`sozluktenSec` → `null`).
 */
export const ABD_TAKVIM_TUR_SOZLUK: Record<string, string> = {
  fomc: 'FOMC meeting',
  veri: 'Data release',
  bej: 'Beige Book',
  konusma: 'Speech',
  ifade: 'Congressional testimony',
  kurul: 'Board meeting',
  konferans: 'Conference',
  etkinlik: 'Event',
  diger: 'Other',
};

/**
 * FOMC faiz beklentisi `kod`u → Türkçe cümle.
 *
 * `kod: null` = ÖLÇÜLDÜ; o hâlde bu sözlüğe HİÇ BAŞVURULMAZ, ekran
 * sayıyı basar. Sözlük yalnız ÖLÇÜLEMEDİ dallarının NEDENİNİ söylüyor.
 *
 * BU SÖZLÜKTE SAYI YOK: baz puan, eşik, ağırlık yazılmadı. Beklenen
 * değişimin kendisi `faiz.degisimBp`te HAM hâliyle duruyor ve
 * biçimlemesi `lib/format.ts`in işi.
 *
 * `onceki_ay_toplantili` NİYE ÖLÇÜM DEĞİL: ölçüm, karar ayından önceki
 * ayın sözleşmesinin SABİT bir oran taşımasına dayanıyor. O ayda da
 * toplantı varsa o fiyat iki oranın karışımı olur ve çıkarım geçersiz
 * olur — bu yüzden uç sayı basmıyor, sessizce yanlış sayı basmak yerine
 * ölçemediğini söylüyor.
 */
export const FAIZ_KOD_SOZLUK: Record<string, string> = {
  toplanti_yok: 'No upcoming rate decision on the calendar',
  onceki_ay_toplantili: 'Prior month also has a decision — futures price cannot be separated',
  fiyat_okunamadi: 'Futures price could not be read',
};

/**
 * Faiz beklentisinin YÖNÜ → Türkçe. Yön `faiz.yon` alanından geliyor
 * (+1 · 0 · −1); sayıyı ekranda yeniden yorumlamak yerine uçtan gelen
 * işaret okunuyor. `null` → cümle yok.
 */
export const FAIZ_YON_SOZLUK: Record<string, string> = {
  '1': 'Rate hike priced in',
  '0': 'No rate change priced in',
  '-1': 'Rate cut priced in',
};

/**
 * Ağırlık sözleşmesi → Türkçe. Hangi günden itibaren yeni oranın
 * geçerli sayıldığını söylüyor; EŞİK DEĞİL, sayma kuralı.
 */
export const FAIZ_AGIRLIK_SOZLUK: Record<string, string> = {
  'ertesi-gun': 'New rate counted from the day after the decision',
  'toplanti-gunu': 'New rate counted from decision day',
};

/**
 * Kod → cümle. Kod `null`/`undefined`/sözlükte yok ise `null` döner:
 * çağıran "ölçülemedi" dalını çizer, cümle UYDURMAZ.
 */
export function sozluktenSec<K extends string>(
  sozluk: Record<K, string>,
  kod: string | null | undefined,
): string | null {
  if (typeof kod !== 'string' || !kod) return null;
  return Object.prototype.hasOwnProperty.call(sozluk, kod) ? sozluk[kod as K] : null;
}

/**
 * FA kriterinin `kod`u → Türkçe cümle.                      (#12, 2026-11-03)
 *
 * NİYE VAR: web'de her kriterin bir `note` cümlesi vardı (`app.js`
 * `bistFundamentalModel` / `secFetchModel`), ama `api/_akis.js` kriteri
 * `{key, weight, score}`e kırpıyordu — ne cümle ne de cümlenin dayandığı
 * ham sayı native'e ulaşıyordu. Artık uç cümle yerine MAKİNE KODU
 * (`c.kod`) ve HAM SAYILAR (`c.sayilar`) gönderiyor; cümle TEK YERDE,
 * burada kuruluyor.
 *
 * BU SÖZLÜKTE SAYI YOK: "çift haneli", "birin altında" gibi EŞİĞİ
 * açığa vuran ifadeler bilinçli olarak YAZILMADI. Eşik motorun
 * `faKriterKod()` dalında duruyor; onu burada tekrar yazmak, motor eşiği
 * değiştiğinde ekranın sessizce yanlış cümleyi basması olurdu. Cümleler
 * yalnız DALIN ADINI söylüyor ("güçlü kademede"), sayıyı değil — sayıyı
 * kullanıcı `sayilar`dan ham hâliyle görüyor.
 *
 * KOD SÖZLÜKTE YOKSA CÜMLE DE YOK (`sozluktenSec` → `null`): uç yeni bir
 * dal eklediğinde ekran uydurma cümle basmaz, sessizce hiçbir şey yazmaz.
 */
export const FA_KRITER_SOZLUK: Record<string, string> = {
  'netMargin.saglikli': 'Net margin in the strong tier',
  'netMargin.ince': 'Net margin positive but thin',
  'netMargin.zarar': 'Net margin negative — loss for the period',
  'ocfMargin.olculdu': 'Operating cash flow margin measured',
  'ebitdaMargin.olculdu': 'EBITDA margin measured',
  'roe.olculdu': 'Return on equity measured',
  // BIST ayağının TL ölçümü enflasyondan ARINDIRILMADI; motor bunu ayrı
  // bir kodla söylüyor çünkü aynı sayı ABD ayağında başka şey anlatıyor.
  'roe.nominal-try': 'Return on equity in nominal TRY — not inflation-adjusted',
  'roa.olculdu': 'Return on assets measured',
  'revYoY.olculdu': 'Year-over-year revenue change measured',
  'revYoY.nominal-try': 'Revenue change in nominal TRY — not inflation-adjusted',
  'revCagr.olculdu': 'Three-year revenue CAGR measured',
  'revCagr.nominal-try': 'Three-year growth in nominal TRY — not inflation-adjusted',
  'netTrend.artti': 'Net income rose vs. the prior period',
  'netTrend.azaldi': 'Net income fell vs. the prior period',
  // "ölçemedim" DEĞİL: borç kalemi sıfır olduğu için oran KURULAMIYOR.
  'cashLt.borc-yok': 'No long-term debt — ratio cannot be built',
  'cashLt.oran': 'Cash / long-term debt measured',
  'ndEbitda.net-nakit': 'No net debt — company holds net cash',
  'ndEbitda.dusuk': 'Net debt / EBITDA in the low tier',
  'ndEbitda.orta': 'Net debt / EBITDA in the middle tier',
  'ndEbitda.yuksek': 'Net debt / EBITDA in the high tier',
  'd2e.saglikli': 'Debt / equity in the low tier',
  'd2e.orta': 'Debt / equity in the middle tier',
  'd2e.yuksek': 'Debt / equity in the high tier',
  'curRatio.olculdu': 'Current ratio measured',
  'quickRatio.olculdu': 'Quick ratio measured — excludes inventory',
  'fcfPos.pozitif': 'Free cash flow positive',
  'fcfPos.negatif': 'Free cash flow negative',
  'accruals.nakit-destekli': 'Operating cash flow above net income',
  'accruals.donusmuyor': 'Operating cash flow below net income',
  'roaUp.iyilesiyor': 'Return on assets rose vs. the prior period',
  'roaUp.geriliyor': 'Return on assets fell vs. the prior period',
  'gmUp.gucleniyor': 'Gross margin rose vs. the prior period',
  'gmUp.zayifliyor': 'Gross margin fell vs. the prior period',
  'crUp.gucleniyor': 'Current ratio rose vs. the prior period',
  'crUp.zayifliyor': 'Current ratio fell vs. the prior period',
  'pe.olculdu': 'Price / earnings measured',
  'pe.negatif': 'P/E negative — ratio not meaningful for a loss-making company',
};

// ---------------------------------------------------------------------
//  BENJAMIN GRAHAM FORMULU — BİLEŞKE SKORA DAHİL DEĞİL
// ---------------------------------------------------------------------
//  NİYE AYRI: bu katman DCF ile aynı rafı paylaşıyor — SADECE BİLGİ.
//  Motor (`computeGraham`) değerin kendisini, fark yüzdesini ve rozeti
//  ÜRETİYOR; burada yalnız kod → cümle eşlemesi var.
//
//  SAYI YOK: formulün katsayıları (taban F/K, büyüme çarpanı, Graham
//  Sayısının sabiti) MOTORDA yaşıyor. Ekrana basılan çarpan ucun
//  gönderdiği `impliedPE`; etiketi burada, değeri orada.
//
//  TON: Graham büyüme formülünü hisse SEÇİMİ aracı olarak önermedi;
//  cümleler bu yüzden yalnız KONUM bildiriyor ("değerin altında"), ne
//  yapılacağını söylemiyor.

/** Fiyatın, formülün verdiği değere göre konumu. */
export const GRAHAM_ROZET_SOZLUK: Record<GrahamRozet, string> = {
  cheap: 'Price is below the formula value',
  fair: 'Price is near the formula value',
  expensive: 'Price is above the formula value',
};

/** Aynı konum, rozet boyunda. */
export const GRAHAM_ROZET: Record<GrahamRozet, string> = {
  cheap: 'below value',
  fair: 'near value',
  expensive: 'above value',
};

/**
 * Formülün KURULAMADIĞI haller. HİÇBİRİ HATA DEĞİL — ölçülemeyen
 * girdi `null` kalır, ekrana `0` BASILMAZ (DEVAM.md: "ölçülmeyen sayı
 * basılmaz"). Kod sözlükte yoksa cümle de yok.
 */
export const GRAHAM_NEDEN_SOZLUK: Record<GrahamNeden, string> = {
  'no-data': 'Price or EPS unavailable — formula could not be built.',
  'neg-eps': 'EPS is not positive; the growth formula does not apply to this stock.',
  'no-growth': 'Expected growth unavailable — the formula has no growth input.',
};

/** Aynı neden, rozet boyunda. */
export const GRAHAM_NEDEN_ROZET: Record<GrahamNeden, string> = {
  'no-data': 'no data',
  'neg-eps': 'EPS not positive',
  'no-growth': 'no growth',
};

// Etiketler — hepsi RAKAMSIZ: sayıyı uç gönderir, etiket burada durur.
export const GRAHAM_BASLIK = "Benjamin Graham's Formula";
export const GRAHAM_ALT_BASLIK = 'Price marker — information only, not part of the composite score';
export const GRAHAM_DEGER_ETIKET = 'Formula value';
export const GRAHAM_FARK_ETIKET = 'Price vs. value';
export const GRAHAM_CARPAN_ETIKET = 'P/E multiple applied';
export const GRAHAM_BUYUME_ETIKET = 'Growth used in formula';
export const GRAHAM_HAM_BUYUME_ETIKET = 'Raw measured growth';
export const GRAHAM_HBK_ETIKET = 'Earnings per share';
export const GRAHAM_DDB_ETIKET = 'Book value per share';
export const GRAHAM_SAYI_ETIKET = 'Graham Number';
export const GRAHAM_SAYI_NOTU =
  'The Graham Number is a SEPARATE, more conservative measure; not part of the growth formula.';
export const GRAHAM_KIRPMA_NOTU = 'Measured growth was capped at the formula limit.';
export const GRAHAM_ALTINDA = 'BELOW';
export const GRAHAM_USTUNDE = 'ABOVE';
export const GRAHAM_OLCULEMEDI = 'Formula could not be built for this stock.';
export const GRAHAM_GONDERILMEDI = 'This measurement was not returned.';
export const GRAHAM_UYARI =
  'Graham did not propose the growth formula as a stock-picking tool; it is not a decision rule on its own. For information only, not investment advice.';

// ---------------------------------------------------------------------
//  1-100 GENEL SKOR — BİLEŞKE + GRAHAM + HABER
// ---------------------------------------------------------------------
//  NİYE AYRI SÖZLÜK: bant kodları bileşke skorun (0-10) bant metinleriyle
//  AYNI kelimeleri kullanıyor ama AYNI ÖLÇEK DEĞİL. İki ölçeğin cümlesi
//  tek sözlüge karışsa, 1-100'lük "Destekleyici" ile 0-10'luk
//  "Destekleyici" aynı eşikten geliyormuş gibi okunurdu.
//
//  SAYI YOK: çapalar (0/4/5,5/7/8,5/10 → 1/20/40/60/80/100), ±4 ve ±8
//  tavanları, ±10 toplam sınırı MOTORDA. Etiketlerdeki "±4"/"±8"
//  yazıları ETİKETİN parçası; istemci onlarla hesap YAPMAZ.
//
//  TON: bant yalnız KOŞULU bildiriyor ("koşullar elverişli"), ne
//  yapılacağını söylemiyor — al/sat sinyali değil.

/** Bandın tam cümlesi. */
export const OVERALL_BANT_SOZLUK: Record<OverallBant, string> = {
  cok_elverisli: 'Conditions very favorable',
  destekleyici: 'Supportive',
  ilimli: 'Moderate / selective',
  zayif: 'Weak — cautious',
  olumsuz: 'Unfavorable',
};

/**
 * EK BİLEŞENLERİN ÖLÇÜLME DURUMU. 'tam' için cümle BOŞ: her şey
 * ölçüldüyse kullanıcıya söylenecek bir eksik de yok — orada bir uyarı
 * basmak gürültü olurdu. Çağıran boş dizeyi basmaz.
 */
export const OVERALL_GUVEN_SOZLUK: Record<OverallGuven, string> = {
  tam: '',
  kismi: 'One add-on component unavailable — score mostly reflects the composite.',
  zayif: 'Both add-on components unavailable — score comes from the composite only.',
  olculemedi: 'Composite score unavailable; overall score could not be built.',
};

// Etiketler — ±4/±8 dışında RAKAMSIZ; onlar motorun sınırının ADI.
export const OVERALL_BASLIK = '🧮 Overall Score';
export const OVERALL_OLCEK = '/ 100';
export const OVERALL_ALT_BASLIK =
  'Composite score stretched to a 1–100 scale + Graham margin + news/agenda/macro.';
export const OVERALL_TABAN_ETIKET = 'Composite base';
export const OVERALL_TABAN_NOTU =
  'The 0–10 composite mapped to 1–100 — the engine does the scaling.';
export const OVERALL_GRAHAM_ETIKET = 'Graham margin (±4)';
export const OVERALL_HABER_ETIKET = 'News / agenda / macro (±8)';
export const OVERALL_KIRPMA_NOTU =
  'Add-on terms hit the ±10-point cap — clipped so they cannot jump a band on their own.';
export const OVERALL_EKSIK_NOTU = 'This component is unavailable for this record.';
export const OVERALL_OLCULEMEDI = 'Overall score could not be built for this record.';
export const OVERALL_UYARI =
  'Graham weight was backtested (n=289; weak discriminating power, so kept small). News weights NOT MEASURED: no historical news archive to calibrate against. For information only, not investment advice.';

// ---------------------------------------------------------------------
//  ICERIDEN ISLEMLER (SEC Form 4 / KAP) — TEMEL SKORA DAHIL DEGIL
// ---------------------------------------------------------------------
//  Uc dort ayri kapali kod kumesi donduruyor (`api/_iceriden.js`);
//  Turkcesi BURADA. Ucta tek Turkce cumle YOK.
//
//  WEBDEN AYRILAN TON: web "guclu alim sinyali" diyor (app.js:5293
//  civari, VAAT dili). Burada yalniz OLCUMUN ADI geciyor: kimin ne
//  yaptigi yazili, ne yapilacagi DEGIL.

/** Turun hangi dürüst hâlle bittigi. `ok` disindakiler HATA DEGIL. */
export const ICERIDEN_DURUM_SOZLUK: Record<IceridenDurumKodu, string> = {
  ok: 'Insider filings found in the window',
  // `cik`/sembol eslesmesi kurulamadi: ust kaynakta BOYLE BIR KAYIT YOK.
  kayit_yok: 'No insider records found for this ticker',
  // Kayit var, pencerede bildirim yok. Tur KOSTU, sonuc BOS.
  bildirim_yok: 'No new filings in the window',
  // Bildirim var ama hepsi hibe/opsiyon gibi acik piyasa disi islem.
  acik_piyasa_yok: 'Filings contain no open-market buys or sells',
};

/** Pencerenin net yonu — ESIK MOTORDA (`yonKoduAl`), burada sayı YOK. */
export const ICERIDEN_YON_SOZLUK: Record<IceridenYonKodu, string> = {
  alim: 'Only buys in the window',
  satim: 'Only sells in the window',
  alim_agirlikli: 'Buy-weighted window',
  satim_agirlikli: 'Sell-weighted window',
  dengeli: 'Buys and sells roughly balanced',
};

/** Rozete sigan kisa bicim — ayni kapali kume. */
export const ICERIDEN_YON_ROZET: Record<IceridenYonKodu, string> = {
  alim: 'buys only',
  satim: 'sells only',
  alim_agirlikli: 'buy-weighted',
  satim_agirlikli: 'sell-weighted',
  dengeli: 'balanced',
};

/** Bildirimi verenin sirketle iliskisi (Form 4 kutulari). */
export const ICERIDEN_ILISKI_SOZLUK: Record<IceridenIliskiKodu, string> = {
  yk: 'director',
  yonetici: 'officer',
  ortak10: '10%+ owner',
};

/** BIST ayaginda satirlarin HANGI beslemeden geldigi. */
export const ICERIDEN_KAYNAK_SOZLUK: Record<IceridenKaynakKodu, string> = {
  kap: 'KAP filing feed',
  // KAP beslemesi sembolu dusurmus; satirlar haber yedeginden.
  haber: 'news fallback (ticker not in the filing feed)',
  kap_haber: 'filing feed + news fallback',
};

// ---------------------------------------------------------------------
//  "Neden hareket ediyor?" — /api/neden kod kümeleri
// ---------------------------------------------------------------------
//  Eşikler (3.0 / 1.2 / 0.12) MOTORDA; burada sayı YOK. Cümleler ÖLÇÜM
//  dili: ne olduğunu bildirir, ne yapılacağını DEĞİL.

/** Günlük hareketin büyüklüğü. */
export const NEDEN_HAREKET_SOZLUK: Record<NedenHareketKodu, string> = {
  // Fiyat ya da önceki kapanış gelmedi: ÖLÇEMEDİM. 'sakin' demek yalan olurdu.
  olcum_yok: 'Daily change unavailable',
  sakin: 'Daily move is calm',
  belirgin: 'Daily move is notable',
  sert: 'Daily move is sharp',
};

/** Hareketin yönü — rozete sığan kısa biçim. */
export const NEDEN_YON_SOZLUK: Record<NedenYonKodu, string> = {
  olcum_yok: 'direction unavailable',
  yatay: 'flat',
  yukselis: 'up',
  dusus: 'down',
};

/** Haber akışının yönü. */
export const NEDEN_HABER_YON_SOZLUK: Record<NedenHaberYonKodu, string> = {
  // Hiç eşleyen sözcük görülmedi — 'notr' ile AYRI olgu.
  sinyal_yok: 'No directional signal in headlines',
  notr: 'News flow balanced',
  pozitif: 'News flow leans positive',
  negatif: 'News flow leans negative',
};

/**
 * Kartın asıl cümlesi: hareket ile haber akışının uzlaşması.
 * Hiçbiri NEDEN belirtmiyor — "şu yüzden yükseldi" bir NEDENSELLİK
 * iddiası olurdu ve ölçülmedi; cümleler yalnız İKİ ÖLÇÜMÜN ilişkisini
 * bildiriyor.
 */
export const NEDEN_UZLASMA_SOZLUK: Record<NedenUzlasmaKodu, string> = {
  olcum_yok: 'Daily change unavailable; no comparison made',
  sakin: 'Move too small to relate to news flow',
  haber_uyumlu: 'Move direction matches news-flow direction',
  celiski: 'Move direction opposes news-flow direction',
  haber_yok: 'Move present, but no matching directional signal in headlines',
};

/** Tek manşetin kutbu. */
export const NEDEN_KUTUP_SOZLUK: Record<NedenKutupKodu, string> = {
  notr: 'neutral',
  pozitif: 'positive',
  negatif: 'negative',
};
/**
 * `katTemettuKod()` (motor, Ş8 (G)) → yaklaşan temettü cümlesi.
 *
 * ÜÇ KOD VAR, WEB'DE İKİSİ SUSUYORDU: web `fillCatalysts` yalnız eşik
 * içindeki maddeyi basıyor, `uzak` ve `gecti` hallerinde HİÇBİR ŞEY
 * yazmıyordu. O susma bir bilgi kaybıydı — "temettü var ama uzak" ile
 * "temettü yok" ekranda aynı görünüyordu. Üç kodun üçü de cümleli.
 *
 * 45 GÜN EŞİĞİ BU DOSYADA YOK: eşik motorda (`KAT_TEMETTU_GUN`).
 * Burada yalnız kodun ADI geçiyor, sayı GEÇMİYOR.
 *
 * GÜN SAYISI CÜMLEYE GÖMÜLMÜYOR: kaç gün kaldığı ayrı bir ÖLÇÜM
 * (`temettu.gun`) ve kart onu kendi satırında basıyor; cümleye
 * gömmek ölçümü metnin içine saklamak olurdu.
 */
export const KATALIZOR_TEMETTU_SOZLUK: Record<KatalizorTemettuKodu, string> = {
  yakin: 'Dividend date approaching — a price adjustment may show around it',
  uzak: 'Dividend date measured, still far off',
  gecti: 'Measured dividend date has passed',
};

/**
 * Ölçülen tarihin HANGİ tarih olduğu. ÖLÇÜLMÜŞ ASİMETRİ: BIST kaynağı
 * ÖDEME gününü, Yahoo künyesi ağırlıklı olarak KESİLME (ex) gününü
 * yayınlıyor. İkisi aynı alana yazıldığı için hangisinin ölçüldüğü
 * ekranda SÖYLENİYOR — "temettü tarihi" diye birleştirmek iki farklı
 * günü aynı gün gibi göstermek olurdu.
 */
export const KATALIZOR_TARIH_TURU_SOZLUK: Record<KatalizorTarihTuru, string> = {
  odeme: 'payment date',
  kesilme: 'ex-dividend date',
};

/**
 * KATALİZÖR SATIRININ SABİT UYARISI — web `fillCatalysts`in son
 * maddesi. Bir ÖLÇÜM değil, DEĞİŞMEZ bir cümle: bu yüzden uçtan
 * taşınmıyor (uç yalnız `uyari` alanını Türkçe döndürebilir) ve
 * burada sabit olarak duruyor.
 */
export const KATALIZOR_HABER_UYARISI =
  'Headlines are not measurements — count and direction are tallied, content is not verified.';

/**
 * VADE SIRASI — motorun `api/_ayar.js` VADELER dizisiyle AYNI sıra.
 * Burada SAYI yok: hangi vadede hangi pencere/ağırlık kullanıldığı
 * motorun işi. Dizi yalnız seçicinin düğme sırasını belirliyor.
 */
export const VADE_SIRASI: readonly Vade[] = ['gunici', 'kisa', 'orta', 'uzun'];

/**
 * `vade` kodu → düğme etiketi. `Record<Vade, …>`: motor yeni bir vade
 * eklerse `tsc` kırılır, etiket sessizce eksik kalmaz.
 */
export const VADE_SOZLUK: Record<Vade, string> = {
  gunici: 'Intraday',
  kisa: 'Short',
  orta: 'Medium',
  uzun: 'Long',
};

/**
 * Seçimin NE DEĞİŞTİRDİĞİ. Eşik/ağırlık SÖYLENMİYOR (motorda), yalnız
 * hangi pencerenin sorulduğu ve gün içi vadenin ÖLÇÜLMÜŞ istisnası:
 * motor o vadede teknik ayağı koşturmuyor, teknik skor `null` dönüyor
 * (`api/types.ts` → `Vade`). Bunu yazmamak boş kartı arıza gibi
 * gösterirdi.
 */
export const VADE_NOTU: Record<Vade, string> = {
  gunici: 'Intraday: the engine skips the technical leg — no technical score or plan.',
  kisa: 'Short term: the engine picks weights for this window.',
  orta: 'Medium term — the engine’s default window.',
  uzun: 'Long term: the engine picks weights for this window.',
};

/**
 * `SepetKalemi.cls` → varlık sınıfı adı. Kapalı küme `depo.ts`
 * `SINIFLAR` dizisiyle AYNI; `Record<VarlikSinifi, …>` olduğu için
 * yeni bir sınıf eklenirse `tsc` kırılır.
 *
 * NEDEN BURADA: bu eşleme `SepetKart.tsx` içinde YEREL bir sabitti.
 * Sepete yazma kartları (ekle · nakit · hamle günlüğü) aynı adları
 * kullanıyor; ikinci bir kopya çıkarmak aynı Türkçeyi iki yerde tutmak
 * olurdu (TÜRKÇE TEK YERDE).
 */
export const VARLIK_SINIFI_SOZLUK: Record<VarlikSinifi, string> = {
  bist: 'BIST stock',
  us: 'US stock',
  crypto: 'Crypto',
  metal: 'Metal',
  fx: 'FX',
  fund: 'Fund',
  cash: 'Cash',
};

/**
 * Sepete yazma kartlarında kullanıcının seçebildiği sınıflar.
 *
 * `cash` BU DİZİDE YOK: nakdin adedi BAKİYE, maliyeti her zaman 1 ve
 * web'de de ayrı kod yolundan geçiyor (`adjustCash`, app.js:3380-3404).
 * `depo.ts` `sepeteEkle` de `cls==='cash'` girdisini REDDEDİYOR —
 * burada göstermek kullanıcıyı kesin bir reddin üstüne sürmek olurdu.
 */
export const SEPET_SINIF_SIRASI: readonly VarlikSinifi[] = [
  'bist',
  'us',
  'crypto',
  'metal',
  'fx',
  'fund',
];

/**
 * Şeride İĞNELENEBİLEN sınıflar — `GostergeKart` düğme sırası.
 *
 * ÖLÇÜLDÜ, web'den DARALTILDI ve nedeni yazılı: web beş sınıf
 * iğneliyor (`tkSetClass`, app.js:2646-2663) ama üçü KATALOGDAN
 * seçiliyor — `BM_FX`, `BM_METALS`, `BM_CRYPTO` açılır listeleri.
 * Native'de döviz ve metal katalogu YOK (ölçüldü 2026-11-06: `BM_FX`
 * ve `BM_METALS` için `mobile/src` içinde eşleşme sıfır); kripto
 * evreni VAR ama YAHOO sembolü tutuyor
 * (`components/analiz/KriptoKart.tsx` → `KRIPTO_SEMBOLLER`, 'BTC-USD'),
 * şerit ise CoinGecko kimliği bekliyor — `cgId` olmadan kayıt
 * fiyatlanamıyor (`api/serit.ts` → `SEBEP_CGID`). Elle yazılan
 * sembolün ölçülebildiği tek yol BIST/ABD: `serit.ts` onları
 * `/api/degisim` ucuna götürüyor.
 * `fund` burada YOK — şeritte fonun fiyat ucu yok (`SEBEP_FON`);
 * `cash` da yok (şerit kaydı bakiye taşımıyor, fiyatı tanım gereği 1).
 * Ölçülemeyecek bir kaydı iğnelemeye bırakmak, kullanıcıyı baştan
 * belli bir '—' üstüne sürmek olurdu.
 */
export const GOSTERGE_SINIF_SIRASI: readonly VarlikSinifi[] = ['bist', 'us'];

/**
 * `Hamle.type` → Türkçe. Tür `string` (açık küme) çünkü günlük webde de
 * aynı alanı serbest tutuyor; sözlükte olmayan kod için cümle YOK —
 * çağıran ham kodu basıyor, uydurma cümle basılmıyor.
 *
 * ÖLÇÜLDÜ: web dört değer yazıyor — `add`/`remove` (sepet ve nakit,
 * app.js:3331/3357/3397) ve `buy`/`sell` (gizli portföy,
 * app.js:3166/3202/3221). Native YALNIZ `add`/`remove` yazıyor; öteki
 * ikisi sözlükte duruyor çünkü günlük aynı türü paylaşıyor.
 */
export const HAMLE_TURU_SOZLUK: Readonly<Record<string, string>> = {
  add: 'added',
  remove: 'removed',
  buy: 'buy entry',
  sell: 'sell entry',
};

// ---------------------------------------------------------------------
//  MALI TABLOLAR (/api/mali) — TEMEL SKORA DAHIL DEGIL
// ---------------------------------------------------------------------
//  Uc iki kapali kod kumesi donduruyor (`api/_mali.js`): kalem kodu ve
//  durum kodu. Turkcesi BURADA, ucta tek Turkce cumle YOK.
//
//  BU TABLOLARDA HESAP YOK: kalemin "iyi" mi "kotu" mu oldugu
//  YAZILMIYOR, yalnız ADI yaziliyor. Marj/oran/buyume gibi TURETME
//  motorda; bu kart yalniz olculen sayiyi gosteriyor.

/** Turun hangi dürüst hâlle bittigi. `ok` disindakiler HATA DEGIL:
 *  ariza hali AYRI (502 `mali_alinamadi`). */
export const MALI_DURUM_SOZLUK: Record<MaliDurumKodu, string> = {
  ok: 'Annual statement items found',
  // Sembol->CIK eslesmesi kurulamadi: ust kaynakta BOYLE BIR KAYIT YOK
  // (ETF ya da yabanci ozel sirket olabilir).
  kayit_yok: 'No financial statements found for this ticker',
  // Kaynak cevap verdi ama yillik donem cikmadi (yeni halka arz, farkli
  // finansal grup). Tur KOSTU, sonuc BOS.
  tablo_yok: 'No annual period found at the source',
  // Donem bulundu ama hicbir kalem okunamadi.
  kalem_yok: 'Period found, but no items could be measured',
};

/** Kalem kodu -> kalemin ADI. Isimler ust kaynaklarin kendi
 *  basliklariyla uyumlu tutuldu; yorum/hüküm TASIMIYORLAR. */
export const MALI_KALEM_SOZLUK: Record<MaliKalemKodu, string> = {
  gelir: 'Revenue',
  brutKar: 'Gross profit',
  faaliyetKari: 'Operating income',
  netKar: 'Net income',
  amortisman: 'Depreciation & amortization',
  faaliyetNakitAkisi: 'Operating cash flow',
  yatirimHarcamasi: 'Capital expenditures',
  serbestNakitAkisi: 'Free cash flow',
  donenVarliklar: 'Current assets',
  duranVarliklar: 'Non-current assets',
  toplamVarliklar: 'Total assets',
  nakitVeBenzeri: 'Cash & equivalents',
  kisaVadeliYatirimlar: 'Short-term investments',
  stoklar: 'Inventory',
  kisaVadeliYukumlulukler: 'Current liabilities',
  toplamYukumlulukler: 'Total liabilities',
  kisaVadeliFinansalBorc: 'Short-term debt',
  uzunVadeliFinansalBorc: 'Long-term debt',
  ozkaynak: "Shareholders' equity",
};

/** Kalemin HANGI tabloda durdugu — yalnız GRUPLAMA etiketi, hüküm
 *  degil. Kart kalemleri bu uc oberge altinda siralıyor. */
export const MALI_GRUP_SOZLUK: Record<MaliKalemKodu, string> = {
  gelir: 'Income statement',
  brutKar: 'Income statement',
  faaliyetKari: 'Income statement',
  netKar: 'Income statement',
  amortisman: 'Cash flow',
  faaliyetNakitAkisi: 'Cash flow',
  yatirimHarcamasi: 'Cash flow',
  serbestNakitAkisi: 'Cash flow',
  donenVarliklar: 'Balance sheet',
  duranVarliklar: 'Balance sheet',
  toplamVarliklar: 'Balance sheet',
  nakitVeBenzeri: 'Balance sheet',
  kisaVadeliYatirimlar: 'Balance sheet',
  stoklar: 'Balance sheet',
  kisaVadeliYukumlulukler: 'Balance sheet',
  toplamYukumlulukler: 'Balance sheet',
  kisaVadeliFinansalBorc: 'Balance sheet',
  uzunVadeliFinansalBorc: 'Balance sheet',
  ozkaynak: 'Balance sheet',
};

// =====================================================================
//  ANI HAREKET  (/api/hareket — api/_hareket.js)
// ---------------------------------------------------------------------
//  Uç yalnız KAPALI KÜMEDEN kod yolluyor; cümle burada seçiliyor.
//  Cümlelerde SAYI YOK: eşiği uç tutuyor, burada yeniden yazılsa iki
//  ayrı eşik kaynağı doğar ve biri değişince öteki sessizce yanlış
//  olur.
//  Cümleler ÖLÇÜM dili: ne olduğunu söylüyor, ne yapılacağını
//  söylemiyor.
// =====================================================================

/** `HareketSatir.kodlar` → tam cümle. */
export const ANI_HAREKET_SOZLUK: Record<HareketKodu, string> = {
  ani: 'Intraday price broke sharply away from its recent bars.',
  buyuk_gun: 'Daily change is outside this ticker’s usual intraday range.',
  kirilma: 'Price broke above the prior high in the window.',
};

/** Aynı kodun ROZET boyu karşılığı — satır başlığında yer dar. */
export const ANI_HAREKET_ROZET: Record<HareketKodu, string> = {
  ani: 'sudden move',
  buyuk_gun: 'big day',
  kirilma: 'breakout',
};

/**
 * Ucun MAKİNE hata kodu → cümle. İstemci kapıları (`fetchHareket`)
 * kendi cümlesini zaten taşıyor; bu sözlük, sunucudan DÖNEN kodu
 * ekranda adıyla anmak için var — `error.code` ham kalırken kullanıcı
 * bir cümle görsün diye.
 */
export const HAREKET_ARIZA_SOZLUK: Record<HareketErrorCode, string> = {
  semboller_yok: 'No tickers were sent.',
  bad_sembol: 'One of the tickers could not be resolved.',
  cok_sembol: 'Too many tickers for one request.',
  method_not_allowed: 'The server does not accept this request type.',
  motor_yok: 'The analysis engine failed to load.',
  hareket_alinamadi: 'Engine reached, but intraday bars could not be read.',
};

// =====================================================================
//  BİLDİRİM YÜZÜ  (/api/bildirim + cihaz izni — şerit B)
// ---------------------------------------------------------------------
//  Cümlelerde SAYI YOK: kaç cihazın kayıtlı olduğunu UÇ sayıyor
//  (`sayi`), ekran o sayıyı ayrı basıyor. Cümleye sayı yazmak ikinci
//  bir kaynak doğurur ve biri değişince öteki sessizce yanlış kalır.
//
//  Cümleler ÖLÇÜM dili: ne olduğunu söylüyor, ne yapılacağını
//  söylemiyor; vaat kurmuyor.
//
//  ÜÇ HÂL AYRI: izin HİÇ sorulmadı · verildi · reddedildi. "Sorulmadı"
//  ile "reddedildi" aynı cümleye konmuyor — ölçülmemişi olumsuz ölçüm
//  gibi anlatmak olurdu.
// =====================================================================

/** `PushDurum.izin` → tam cümle. */
export const PUSH_IZIN_SOZLUK: Record<PushIzin, string> = {
  bilinmiyor: 'Notification permission not asked yet.',
  verildi: 'Notifications are allowed on this device.',
  reddedildi: 'Notifications are off. Turn them on in Settings.',
};

/** Aynı hâlin ROZET boyu karşılığı — kart başlığında yer dar. */
export const PUSH_IZIN_ROZET: Record<PushIzin, string> = {
  bilinmiyor: 'not asked',
  verildi: 'allowed',
  reddedildi: 'off',
};

/**
 * `pushKur` başarısız dalının `sebep`i → cümle. Her durak AYRI cümle
 * taşıyor; "bir şeyler ters gitti" demek, hangi adımın ölçülemediğini
 * gizlemek olurdu.
 */
export const PUSH_KUR_SOZLUK: Record<PushKurSebep, string> = {
  kapali: 'Notifications are turned off in your settings.',
  reddedildi: 'Permission denied; this device was not registered.',
  sorulamadi: 'Could not read notification permission.',
  cihaz_degil: 'Alerts need a real phone; the simulator cannot register.',
  platform_disi: 'Alerts are not available on this platform.',
  proje_yok: 'Could not read the app ID; no alert address requested.',
  jeton_alinamadi: 'Could not get this device’s alert address.',
  uc_hatasi: 'Reached the server, but registration did not finish.',
  cihaz_yok: 'Could not create this device’s notification ID.',
};

/**
 * Ucun MAKİNE hata kodu → cümle. İstemci kapıları (`pushKayitGonder`)
 * kendi cümlesini zaten taşıyor; bu sözlük SUNUCUDAN DÖNEN kodu ekranda
 * bir cümleyle anmak için var.
 */
export const BILDIRIM_ARIZA_SOZLUK: Record<BildirimErrorCode, string> = {
  bad_cihaz: 'The server rejected this device’s ID.',
  jeton_yok: 'No alert address was sent.',
  bad_jeton: 'The server rejected the alert address.',
  mod_yok: 'The server did not recognise this request.',
  origin_not_allowed: 'The server refused this app’s request.',
  method_not_allowed: 'The server does not accept this request type.',
  rate_limited: 'Too many requests. Try again later.',
  kv_yok: 'Could not reach storage; not registered.',
};
