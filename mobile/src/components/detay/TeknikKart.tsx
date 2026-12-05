// =====================================================================
//  TeknikKart — 📈 teknik skor + gösterge dökümü       (FAZ 3 / native)
// ---------------------------------------------------------------------
//  NE: `ta.score` (0-100) + rejim/ADX künyesi + `ta.breakdown` kalemleri
//  satır satır: gösterge adı · alt-skoru · ağırlığı.
//
//  NEDEN DÖKÜM GÖSTERİLİYOR: skorun TEK başına bir sayı olması onu
//  kara kutu yapar. Döküm "neden 63" sorusunun motordan gelen cevabı;
//  ürünün satış noktası da bu (bilgi aracı, tavsiye değil).
//
//  ── BURADA HESAP YOK, EN ÇOK BURADA ÖNEMLİ ────────────────────────
//  `breakdown[]` ağırlık VE alt-skor taşıyor; ikisini çarpıp toplamak
//  teknik skoru İSTEMCİDE yeniden üretmek olurdu. Motor zaten `score`u
//  gönderiyor; ikinci bir hesap, iki sayının bir gün ayrışması demek.
//  Ağırlıklar YALNIZ gösterilir (`formatOran`), çarpılmaz, yüzdeye
//  çevrilmez, normalize edilmez.
//
//  ── KATKI (`contrib`) SÜTUNU NEDEN YOK ─────────────────────────────
//  Motor kendi içinde `contrib = weight * (score - 50) * scale` ve
//  `wPct` üretiyor (api/_motor.js) ama uç noktanın SÖZLEŞMESİ bu iki
//  alanı TAŞIMIYOR: `api/_akis.js` dökümü `{key, score, weight}` olarak
//  kırpıyor (ÖLÇÜLDÜ, kaynak satırı: breakdown map). Katkıyı burada
//  `weight * (score - 50)` diye yeniden kurmak, motorun ölçek katsayısı
//  olmadan YANLIŞ bir sayı üretip onu motorun sayısıymış gibi göstermek
//  olurdu. Bu yüzden ekranda ne gelmişse o var: alt-skor ve ağırlık.
//
//  ── ETİKET ÇEVİRİSİ NEDEN İSTEMCİDE ───────────────────────────────
//  Motorda `TA_KEY_LABEL` var ama uç yalnız `key` gönderiyor (aynı
//  kırpma). Ham anahtarı ('ttmpl') kullanıcıya göstermek anlamsız;
//  aşağıdaki tablo SADECE ad çevirisi — eşik, sıra ya da ağırlık
//  TAŞIMIYOR, yani motorla çelişemez. Bilinmeyen anahtar gizlenmez,
//  olduğu gibi basılır (yeni gösterge sessizce kaybolmasın).
//
//  NEDEN `score === null` KIRMIZI DEĞİL: vade 'gunici' iken günlük
//  mumla TA üretilmiyor ve `ta.why` sebebi söylüyor — bu bir VERİ
//  cevabı, hata değil (types.ts üç durum notu ①).
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from "react-native";

import type { AnalyzeRow, TaHam } from "@/api";
import { Satir } from "./Satir";
import {
  Card,
  Katlanir,
  OlcumBaslik,
  Pill,
  ScoreGauge,
  VeriYok,
} from "@/components";
import {
  EMPTY,
  formatCompact,
  formatOran,
  formatPrice,
  formatScore,
} from "@/lib/format";
import { space, type, useTheme } from "@/theme";

/**
 * Gösterge anahtarı → Türkçe ad. Motordaki `TA_KEY_LABEL` aynası;
 * YALNIZ ad çevirisi (bkz. başlıktaki gerekçe).
 */
const TA_ETIKET: Record<string, string> = {
  trend: "Trend (MA)",
  ichimoku: "Ichimoku",
  macd: "MACD",
  rsi: "RSI",
  stoch: "Stokastik",
  boll: "Bollinger",
  obv: "OBV · Hacim",
  vp: "Hacim profili",
  oflow: "Order flow (estimated)",
  rs: "Relative strength (RS)",
  volconf: "Hacim teyidi",
  ttmpl: "Trend template",
};

/**
 * Mum örüntüsünün MAKİNE KODU → Türkçe ad (`TaHamMumKodu` notunun
 * beklettigi tablo). YALNIZ AD ÇEVİRİSİ: eşik, yön yorumu, önem
 * sırası TAŞIMIYOR, o yüzden motorla çelişemez. Kümede olmayan bir kod
 * gelirse kodun KENDİSİ basılır — yeni örüntü sessizce kaybolmaz.
 */
const MUM_ETIKET: Record<string, string> = {
  bullishEngulfing: "Bullish engulfing",
  bearishEngulfing: "Bearish engulfing",
  darkCloudCover: "Dark cloud cover",
  piercingLine: "Piercing line",
  bullishHarami: "Bullish harami",
  bearishHarami: "Bearish harami",
  hammer: "Hammer",
  shootingStar: "Shooting star",
};

/** Örüntü yönü kodu → Türkçe ad. Yine yalnız çeviri. */
const MUM_YON_ETIKET: Record<string, string> = {
  bull: "bullish pattern",
  bear: "bearish pattern",
  neutral: "neutral pattern",
};

/** Fib penceresi yönü kodu → Türkçe ad. */
const FIB_YON_ETIKET: Record<string, string> = {
  up: "window built low-to-high (up)",
  down: "window built high-to-low (down)",
};

/**
 * HAM SÖZLÜK BİÇİMLEYİCİLERİ — ALTI AYRI BİRİM, ALTI AYRI
 * BİÇİMLEYİCİ. Hepsini tek `formatOran`la basmak, hacmi (milyonlar)
 * fiyatla, 0-100 puanı kesirle aynı ölçekte göstermek olurdu.
 *
 * `formatPrice` PARA grubunda BİRİM KODU OLMADAN çağrılıyor: `AnalyzeRow`
 * (ve `ta.ham`) ENSTRÜMANIN para birimini GÖNDERMİYOR — "TRY" ya da
 * "USD" varsaymak uydurma olurdu, o yüzden simge yok, birim etikette
 * yazılı.
 */
type HamBirim = "para" | "puan" | "fark" | "hacim" | "kat" | "bar";

const BIRIM_NOTU: Record<HamBirim, string> = {
  para: "PRICE (instrument currency — endpoint sends no unit code)",
  puan: "0-100 puan",
  fark: "fiyat birimi fark",
  hacim: "VOLUME (shares)",
  kat: "birimsiz kat",
  bar: "bar count",
};

function hamBicim(birim: HamBirim, deger: number): string {
  if (birim === "para") return formatPrice(deger);
  if (birim === "hacim") return formatCompact(deger);
  if (birim === "puan") return formatOran(deger, 1);
  if (birim === "fark") return formatOran(deger, 3);
  if (birim === "bar") return formatOran(deger, 0);
  return formatOran(deger, 2);
}

/**
 * Ham sözlüğün EKRAN DÜZENİ: birime göre alt bölümler, her alanın
 * Türkçe adı ve HAM ANAHTARI. Anahtarlar `TaHam` türünden — uca yeni
 * alan girer de burada karşılığı olmazsa derleme ile yakalanmıyor ama
 * sıralama/yorum taşımadığı için motorla çelişemez.
 *
 * `fibYon`, `mumKodu`, `mumSinyali` BU TABLODA YOK: üçü de MAKİNE KODU,
 * sayı değil — aşağıda ayrı basılıyorlar.
 */
const HAM_BOLUMLER: {
  baslik: string;
  birim: HamBirim;
  /** Pencereye bağlı alanları taşıyan bölüm mü (etikette yazılıyor). */
  pencereye_bagli?: boolean;
  alanlar: [keyof TaHam, string][];
}[] = [
  {
    baslik: "Fiyat ve ortalamalar",
    birim: "para",
    alanlar: [
      ["fiyat", "Last close"],
      ["ema20", "EMA 20"],
      ["sma50", "SMA 50"],
      ["sma200", "SMA 200"],
      ["bollUst", "Bollinger upper"],
      ["bollOrta", "Bollinger orta"],
      ["bollAlt", "Bollinger alt"],
      ["atr", "ATR"],
      ["tenkan", "Tenkan"],
      ["kijun", "Kijun"],
      ["senkouA", "Senkou A"],
      ["senkouB", "Senkou B"],
    ],
  },
  {
    baslik: "Oscillators",
    birim: "puan",
    alanlar: [
      ["rsi", "RSI"],
      ["rsi3Once", "RSI (3 bars ago)"],
      ["stochK", "Stokastik %K"],
      ["stochD", "Stokastik %D"],
      ["adx", "ADX"],
      ["plusDI", "+DI"],
      ["minusDI", "−DI"],
    ],
  },
  {
    baslik: "MACD",
    birim: "fark",
    alanlar: [
      ["macdCizgi", "MACD line"],
      ["macdSinyal", "MACD signal line"],
      ["macdHist", "Histogram"],
      ["macdHistOnceki", "Histogram (previous bar)"],
    ],
  },
  {
    baslik: "Hacim",
    birim: "hacim",
    alanlar: [
      ["obv", "OBV"],
      ["obv20Once", "OBV (20 bars ago)"],
    ],
  },
  {
    baslik: "Fibonacci penceresi",
    birim: "para",
    pencereye_bagli: true,
    alanlar: [
      ["fibHi", "Pencere tepesi"],
      ["fibLo", "Pencere dibi"],
      ["fibFark", "High − low range (from endpoint)"],
    ],
  },
  {
    baslik: "Hacim profili",
    birim: "para",
    pencereye_bagli: true,
    alanlar: [
      ["vpPoc", "Point of control (POC)"],
      ["vpVah", "Value area high"],
      ["vpVal", "Value area low"],
    ],
  },
  {
    baslik: "Order flow (estimated) — ratio",
    birim: "puan",
    pencereye_bagli: true,
    alanlar: [["ofAlisYuzde", "Buy-side share"]],
  },
  {
    baslik: "Order flow (estimated) — volume",
    birim: "hacim",
    pencereye_bagli: true,
    alanlar: [
      ["ofCvdDegisim", "Cumulative delta slope"],
      ["ofBugunDelta", "Today’s delta"],
    ],
  },
  {
    baslik: "Order flow (estimated) — price slope",
    birim: "para",
    pencereye_bagli: true,
    alanlar: [["ofFiyatDegisim", "Price slope, same window"]],
  },
  {
    baslik: "Order flow (estimated) — multiple",
    birim: "kat",
    pencereye_bagli: true,
    alanlar: [["ofBugunZ", "Today’s delta as a multiple"]],
  },
  {
    baslik: "Window lengths",
    birim: "bar",
    alanlar: [
      ["bar", "Candles read"],
      ["ichiBase", "Ichimoku shift length"],
      ["ofPencere", "Order flow window"],
    ],
  },
];

/**
 * Kapalı hâldeki özet satırının sayıları. BURADA ÖLÇÜM HESABI YOK:
 * ikisi de yukarıdaki SABİT yerleşim tablosunun uzunluğu (kaç bölüm
 * basıyoruz, kaç alan basıyoruz), uçtan gelen bir sayının türevi değil.
 * Sabit olarak tutuluyor ki özet metni "11" / "42" diye elle yazılmasın
 * ve tabloya alan eklendiğinde kendiliğinden güncellensin.
 */
const HAM_BOLUM_SAYISI = HAM_BOLUMLER.length;
const HAM_ALAN_SAYISI = HAM_BOLUMLER.reduce((n, b) => n + b.alanlar.length, 0);

/**
 * ÜÇ DAL AYRI: anahtar gövdede HİÇ YOK (`undefined`) → "uç göndermedi"
 * (eski uç sürümü) · `null` → "ölçemedi" · sayı → basılır. `0`
 * GEÇERLİ bir OBV/MACD değeri, o yüzden `0` ile `null` ayrı ele alınıyor.
 */
function hamDurum(
  ham: TaHam,
  anahtar: keyof TaHam,
): { deger: number | null; gonderildi: boolean } {
  const gonderildi = anahtar in ham;
  const v = ham[anahtar];
  return {
    deger: typeof v === "number" && Number.isFinite(v) ? v : null,
    gonderildi,
  };
}

export type TeknikKartProps = {
  satir: AnalyzeRow;
};

export function TeknikKart({ satir }: TeknikKartProps) {
  const { colors } = useTheme();
  const ta = satir.ta;
  const dokum = ta.breakdown ?? [];
  // ÜÇ DAL: alan gövdede YOK (`undefined`, eski uç) · `null`
  // (ölçülemedi) · sözlük (ölçüldü). Boş sözlük UYDURULMUYOR.
  const hamSorulmus = "ham" in ta;
  const ham: TaHam | null = ta.ham ?? null;

  return (
    <Card
      title="📈 Technical analysis"
      subtitle="Indicators and weights come from the engine; nothing is summed in the app."
      right={
        ta.regime ? (
          <Pill label={ta.regime} tone="info" glyph={null} size="sm" />
        ) : null
      }
    >
      <ScoreGauge
        score={ta.score}
        caption="Technical"
        band={ta.label ?? undefined}
      />

      {/* Sebep YALNIZ uçtan: "ölçülemedi" cümlesini biz yazmıyoruz. */}
      {ta.score === null && ta.why ? (
        <Text style={[type.micro, { color: colors.textFaint }]}>
          {"Technical not produced: " + ta.why}
        </Text>
      ) : null}

      {/* Künye: kaç mumla ölçüldü, ADX kaç. Yorum YOK — çıplak sayı. */}
      <Text style={[type.micro, { color: colors.textFaint }]}>
        {"ADX " +
          (typeof ta.adx === "number" ? formatOran(ta.adx) : EMPTY) +
          " · " +
          (typeof ta.bars === "number" ? ta.bars : EMPTY) +
          " mum" +
          (typeof ta.benchBars === "number"
            ? " · endeks " + ta.benchBars + " mum"
            : "")}
      </Text>

      {dokum.length ? (
        // TASARIM TURU 1: döküm VARSAYILAN AÇIK. Gerekçe: "neden 63"
        // sorusunun cevabı bu liste — skorun birincil açıklaması, ham
        // sözlük gibi ikincil künye değil. Katlanır olması uzun listeyi
        // kapatma imkânını yine veriyor.
        <Katlanir
          baslik="Indicator breakdown"
          ozet={dokum.length + " indicators measured"}
          birim="sub-score 0-100"
          acikBaslangic
        >
          {/* Alt-skor 0-100: motorun gönderdiği sayı, ölçek değişmez.
              "/100" ARTIK SATIRDA DEĞİL başlıkta: 12 satırda 12 kez
              tekrar etmek yerine bölüm başına bir kez. */}
          {dokum.map((b) => (
            <Satir
              key={b.key}
              etiket={TA_ETIKET[b.key] ?? b.key}
              not={"weight " + formatOran(b.weight)}
              deger={formatScore(b.score)}
              erisimEtiketi={
                (TA_ETIKET[b.key] ?? b.key) +
                " sub-score " +
                formatScore(b.score) +
                ", weight " +
                formatOran(b.weight)
              }
            />
          ))}
        </Katlanir>
      ) : (
        // Döküm gelmemiş olması HATA DEĞİL: skor üretilmediyse döküm de
        // yoktur. "veri yok" kutusu bunu olduğu gibi söyler.
        <VeriYok metin="Indicator breakdown not returned this round." kartsiz />
      )}

      {/* ---------- HAM GÖSTERGE SÖZLÜĞÜ ---------- */}
      {/* TASARIM TURU 1: 11 bölüm / 42 alan VARSAYILAN KAPALI. Hiçbir
          alan silinmedi — kapalı hâlde özet satırı içeride ne olduğunu
          söylüyor, isteyen açıyor. Üç dal (göndermedi / ölçemedi /
          sözlük) kapağın İÇİNDE aynen duruyor. */}
      <View style={styles.ham}>
        <Katlanir
          baslik="Raw indicator values"
          ozet={
            HAM_BOLUM_SAYISI +
            " sections · " +
            HAM_ALAN_SAYISI +
            " numeric fields + pattern codes"
          }
        >
          {!hamSorulmus ? (
            <Text style={[type.micro, { color: colors.textFaint }]}>
              The endpoint did NOT SEND raw values this round (field absent).
            </Text>
          ) : ham === null ? (
            <Text style={[type.micro, { color: colors.textFaint }]}>
              Raw values UNAVAILABLE (endpoint returned null) — this does NOT
              mean the indicators are zero.
            </Text>
          ) : (
            <View style={styles.hamIc}>
              {/* PENCERE AYRIMI ETIKETTE: uç bu sözlüğü 5y/1d penceresinde
                  ölçüyor, web kartı ise görünen periyodu kullanıyor.
                  "Pencereye bağlı" işaretli bölümler BU YÜZDEN web kartıyla
                  AYNI SAYIYI VERMEZ — karşılaştırmadan önce okunan mum
                  sayısına bak. */}
              <Text style={[type.micro, { color: colors.textFaint }]}>
                {"Measured on a 5-year / daily candle window; candles read: " +
                  (typeof ham.bar === "number"
                    ? formatOran(ham.bar, 0)
                    : EMPTY) +
                  '. Sections marked "window-dependent" will NOT MATCH the web card, ' +
                  "which uses the visible period. Numbers are shown as sent; " +
                  "no ratio, difference or threshold is computed here."}
              </Text>

              {HAM_BOLUMLER.map((bolum) => (
                <View key={bolum.baslik} style={styles.hamBolum}>
                  {/* BİRİM BURADA, SATIRDA DEĞİL: bölümün 12 satırı aynı
                      birimi paylaşıyor; birim bölüm başına BİR kez yazılıyor.
                      Satırın notunda yalnız ham alan adı kalıyor (uçla
                      karşılaştırırken gereken tek künye). */}
                  <OlcumBaslik
                    baslik={bolum.baslik}
                    birim={BIRIM_NOTU[bolum.birim]}
                    not={bolum.pencereye_bagli ? "WINDOW-DEPENDENT" : null}
                  />
                  {bolum.alanlar.map(([anahtar, etiket]) => {
                    const durum = hamDurum(ham, anahtar);
                    const metin = !durum.gonderildi
                      ? "not sent"
                      : durum.deger === null
                        ? "unavailable"
                        : hamBicim(bolum.birim, durum.deger);
                    return (
                      <Satir
                        key={String(anahtar)}
                        etiket={etiket}
                        not={String(anahtar)}
                        deger={
                          durum.gonderildi && durum.deger !== null
                            ? metin
                            : EMPTY
                        }
                        erisimEtiketi={
                          etiket +
                          ": " +
                          metin +
                          " (" +
                          BIRIM_NOTU[bolum.birim] +
                          ")"
                        }
                      />
                    );
                  })}
                </View>
              ))}

              {/* MAKİNE KODLARI — sayı değil, o yüzden biçimleyici yok.
                  Bilinmeyen kod HAM basılıyor. */}
              <View style={styles.hamBolum}>
                <OlcumBaslik
                  baslik="Last candle pattern and direction codes"
                  birim="machine code, not a number"
                  not="fixed set"
                />
                <Satir
                  etiket="Candle pattern"
                  not="mumKodu"
                  deger={
                    ham.mumKodu === null || ham.mumKodu === undefined
                      ? EMPTY
                      : (MUM_ETIKET[ham.mumKodu] ?? ham.mumKodu)
                  }
                  erisimEtiketi={
                    "Candle pattern: " +
                    (ham.mumKodu == null
                      ? "no pattern or unavailable"
                      : (MUM_ETIKET[ham.mumKodu] ?? ham.mumKodu))
                  }
                />
                <Satir
                  etiket="Pattern direction"
                  not="mumSinyali"
                  deger={
                    ham.mumSinyali === null || ham.mumSinyali === undefined
                      ? EMPTY
                      : (MUM_YON_ETIKET[ham.mumSinyali] ?? ham.mumSinyali)
                  }
                />
                <Satir
                  etiket="Fibonacci window direction"
                  not="fibYon · WINDOW-DEPENDENT"
                  deger={
                    ham.fibYon === null || ham.fibYon === undefined
                      ? EMPTY
                      : (FIB_YON_ETIKET[ham.fibYon] ?? ham.fibYon)
                  }
                />
                <Text style={[type.micro, { color: colors.textFaint }]}>
                  Pattern fields may be empty: when the last bar has no pattern
                  the endpoint returns null — that is an answer, not an error.
                </Text>
              </View>
            </View>
          )}
        </Katlanir>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  ham: { paddingTop: space.md },
  // İç sözlük: bölümler arası boşluk. Bölüm başlığının kendi üst boşluğu
  // `OlcumBaslik` içinde (tek yerde) duruyor.
  hamIc: { gap: space.xs },
  hamBolum: { gap: space.xxs },
});
