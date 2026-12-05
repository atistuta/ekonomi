// =====================================================================
//  BacktestKart — 🕰️ geçmiş ölçümü                    (ŞERİT F5 / native)
// ---------------------------------------------------------------------
//  NE: `/api/backtest` cevabı (`fetchBacktest`): motorun kendi
//  göstergesinin GEÇMİŞ seride ileri getiriyle ilişkisi — örnek sayısı,
//  isabet oranları, skor kovaları, bilgi katsayısı, strateji/elde tutma
//  getirisi, en derin düşüş.
//
//  NEDEN AYRI KART VE AYRI İSTEK: detay ekranının öteki beş kartı TEK
//  `fetchAnalyze` turundan besleniyor; backtest o turun İÇİNDE YOK —
//  kendi ucu var, mum serisini kendisi çekiyor ve kendi (daha uzun)
//  zaman aşımını taşıyor (`BACKTEST_TIMEOUT_MS`, gerekçesi client.ts).
//  Analyze turuna bağlamak, ucun yavaş olduğu her durumda bütün ekranı
//  bekletmek olurdu; ayrı istek ayrı `Durum` gövdesi demek.
//
//  ── `sonuc === null` NEDEN HATA DEĞİL ─────────────────────────────
//  types.ts'in kendi uyarısı: motor seri `warmup + H + 40` barın
//  altındaysa ya da örnek sayısı 12'nin altındaysa `null` döndürüyor —
//  yani sunucuya ULAŞTIK ve sunucu dürüstçe "ölçemedim" dedi
//  (`r.ok === true` + `data.sonuc === null` AYNI ANDA gelir). Bu yüzden
//  burada `Durum`un kırmızı hata gövdesi DEĞİL, `OlcemedimKutu`
//  kullanılıyor; `ApiError.kind === 'unmeasured'` (ağ/5xx/zaman aşımı)
//  ile KARIŞTIRILMIYOR — onu `Durum` kendi dalında zaten yazıyor.
//  "Yeniden dene" düğmesi bilerek VERİLMİYOR: seri kısa olduğu için
//  ölçülemedi, tekrar denemek aynı cevabı verir.
//
//  ── ORANLAR NEDEN YÜZDEYE ÇEVRİLMİYOR ────────────────────────────
//  types.ts: bütün oranlar HAM KESİR (`baseUp`, `alHit`, `ic`,
//  `stratRet`, `mdd`, `winRate`, kova `avg`/`pos`). 100'le çarpmak ölçek
//  değiştirmek, yani istemcide hesap yapmaktır (`formatPercent` ise
//  YÜZDE PUANI bekliyor — lib/format.ts notu). Hepsi `formatOran` ile
//  OLDUĞU GİBİ basılıyor, etikette "fraction" yazıyor.
//
//  ── KOVA SINIRLARI VE 'AL/SAT' ADLARI NEDEN YOK ──────────────────
//  Uç `buckets[].label`ı BİLEREK düşürdü (api/_kesif.js:653 — '60–100 ·
//  güçlü AL' bir AL/SAT dili) ve yerine `i` SIRA numarasını koydu.
//  İstemci kova sınırlarını BİLMİYOR ve uydurmuyor; `alN`/`satN`/`dirN`
//  kalemleri de eşik SAYISI olmadan, yalnız "yüksek / düşük / yön
//  belirgin skorlu örnekler" diye adlandırılıyor. Eşiği buraya yazmak,
//  motor eşiği değiştirdiğinde ekranın YANLIŞ sayı anlatması olurdu.
//
//  ── `tam === false` NEDEN SUSTURULMUYOR ───────────────────────────
//  Seri eksik çekildiyse ölçüm o eksikle yapıldı (types.ts uyarısı).
//  `OlcumNotu` künyeyi (`tam` + `sayac`) olduğu gibi yazıyor.
//
//  BURADA HESAP YOK: hiçbir oran çarpılmıyor, bölünmüyor, toplanmıyor;
//  kova katkısı türetilmiyor, isabet oranları karşılaştırılmıyor.
//  Ekran yalnız motorun gönderdiği sayıları biçimliyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Satir } from "./Satir";
import {
  fetchBacktest,
  useIstek,
  type BacktestSonuc,
  type Market,
  type Vade,
} from "@/api";
import {
  Card,
  Durum,
  OlcemedimKutu,
  OlcumNotu,
  Pill,
  VeriYok,
} from "@/components";
import { EMPTY, formatOran } from "@/lib/format";
import { VADE_SOZLUK } from "@/lib/sozluk";
import { space, type, useTheme } from "@/theme";

export type BacktestKartProps = {
  /** Ucun isteyeceği sembol — çağıranın yazımı (BIST'te `.IS` sonekli). */
  sembol: string;
  /** Satırın pazarı. Verilmezse uca hiç yazılmaz, kararı sunucu verir. */
  market?: Market;
  /** Ölçüm vadesi. Detay ekranı 'orta' kullanıyor (ekran gerekçesi orada). */
  vade?: Vade;
};

export function BacktestKart({
  sembol,
  market,
  vade = "orta",
}: BacktestKartProps) {
  const { colors } = useTheme();

  const cagri = useCallback(
    (signal: AbortSignal) => fetchBacktest(sembol, { vade, market, signal }),
    [sembol, market, vade],
  );

  // Anahtar DİZGİ: `useIstek`in kendi notu (nesne koymak sonsuz tur).
  const { durum, veri, hata, yenile } = useIstek(
    cagri,
    sembol + "|" + vade + "|" + (market ?? ""),
    { etkin: Boolean(sembol) },
  );

  return (
    <Card
      title="🕰️ Historical test"
      subtitle="A backward-looking MEASUREMENT — not a promise about the future."
      right={
        veri?.sonuc ? (
          <Pill
            label={veri.sonuc.nSamples + " samples"}
            tone="neutral"
            glyph={null}
            size="sm"
          />
        ) : null
      }
    >
      {/* Yükleniyor · boş · dört hata türü: tek gövde, kart içinde. */}
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        iskelet={3}
        sekil="satir"
        bosMetin="Waiting for a ticker."
        kartsiz
      />

      {durum === "veri" && veri ? (
        veri.sonuc ? (
          <SonucGovde sonuc={veri.sonuc} adet={veri.adet} />
        ) : (
          // SUNUCU ÖLÇEMEDİ (seri kısa / örnek az) — hata değil.
          <OlcemedimKutu
            metin={
              "The engine could not run a historical test for this ticker and horizon: series too short. Candles fetched: " +
              (typeof veri.adet === "number" ? veri.adet : EMPTY) +
              "."
            }
            kartsiz
          />
        )
      ) : null}

      {/* Künye: kesinti varsa ölçüm o eksikle yapıldı. */}
      {durum === "veri" && veri ? <OlcumNotu kaynak={veri} /> : null}

      {durum === "veri" && veri ? (
        <Text style={[type.micro, { color: colors.textFaint }]}>
          {"Series: " +
            veri.range +
            " · step " +
            veri.interval +
            " · horizon " +
            (VADE_SOZLUK[veri.vade as Vade] ?? veri.vade)}
        </Text>
      ) : null}
    </Card>
  );
}

/**
 * Ölçüm gövdesi. AYRI İŞLEV: `sonuc` burada `null` DEĞİL, yani her
 * alanda ikinci bir `?.` zinciri yazmak gerekmiyor — ölçülmemiş alanları
 * (`alHit`, `winRate`, kova `avg`/`pos`) `formatOran` tire'ye çeviriyor,
 * 0'a ÇEVİRMİYOR.
 */
function SonucGovde({ sonuc, adet }: { sonuc: BacktestSonuc; adet: number }) {
  const { colors } = useTheme();
  const kovalar = sonuc.buckets ?? [];

  return (
    <View style={styles.govde}>
      {/* Künye — çıplak sayılar, yorum yok. */}
      <Text style={[type.micro, { color: colors.textFaint }]}>
        {"Ufuk " +
          sonuc.H +
          " bars · step " +
          sonuc.stride +
          " · warm-up " +
          sonuc.warmup +
          " · " +
          (sonuc.intraday ? "intraday series" : "daily series") +
          " · candles fetched " +
          (typeof adet === "number" ? adet : EMPTY)}
      </Text>

      <View style={styles.liste}>
        <Satir
          etiket="Samples measured"
          deger={String(sonuc.nSamples)}
          erisimEtiketi={"Samples measured " + sonuc.nSamples}
        />
        <Satir
          etiket="Base rate: share of samples ending positive"
          not="all samples — fraction"
          deger={formatOran(sonuc.baseUp)}
        />
        <Satir
          etiket="High-score samples that later rose"
          not={sonuc.alN + " samples — fraction"}
          deger={formatOran(sonuc.alHit)}
        />
        <Satir
          etiket="Low-score samples that later fell"
          not={sonuc.satN + " samples — fraction"}
          deger={formatOran(sonuc.satHit)}
        />
        <Satir
          etiket="Direction hit rate on directional samples"
          not={sonuc.dirN + " samples — fraction"}
          deger={formatOran(sonuc.dirHit)}
        />
        <Satir
          etiket="Information coefficient (Spearman)"
          not="rank correlation of score vs. forward return"
          deger={formatOran(sonuc.ic)}
        />
        <Satir
          etiket="Buckets monotonic?"
          not="engine’s own flag"
          deger={sonuc.monotonic ? "Yes" : "No"}
          erisimEtiketi={
            "Buckets monotonic: " + (sonuc.monotonic ? "yes" : "no")
          }
        />
        <Satir
          etiket="Return of the engine rule sequence"
          not="historical measurement — fraction"
          deger={formatOran(sonuc.stratRet)}
        />
        <Satir
          etiket="Buy-and-hold return"
          not="comparison baseline — fraction"
          deger={formatOran(sonuc.bhRet)}
        />
        <Satir
          etiket="Sharpe"
          not="as measured by the engine"
          deger={formatOran(sonuc.sharpe)}
        />
        <Satir
          etiket="Max drawdown"
          not="fraction"
          deger={formatOran(sonuc.mdd)}
        />
        <Satir etiket="State switches" deger={String(sonuc.switches)} />
        <Satir
          etiket="Share of periods ending positive"
          not={sonuc.longIv + " held periods — fraction"}
          deger={formatOran(sonuc.winRate)}
        />
      </View>

      {/* Kovalar: SINIR YOK, yalnız motorun sıra numarası (başlık notu). */}
      {kovalar.length ? (
        <View style={styles.liste}>
          <Text style={[type.smallBold, { color: colors.text }]}>
            {kovalar.length + " score buckets (bounds not sent by engine)"}
          </Text>
          {kovalar.map((k) => (
            <Satir
              key={k.i}
              etiket={"Bucket " + k.i}
              not={
                k.n + " samples · share ending positive " + formatOran(k.pos)
              }
              deger={formatOran(k.avg)}
              erisimEtiketi={
                "Bucket " +
                k.i +
                ", " +
                k.n +
                " samples, average forward return " +
                formatOran(k.avg) +
                ", share ending positive " +
                formatOran(k.pos)
              }
            />
          ))}
        </View>
      ) : (
        // Kova dizisi gelmemişse uydurma satır basılmaz.
        <VeriYok metin="No score buckets this round." kartsiz />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  govde: { gap: space.sm },
  liste: { gap: space.xxs },
});
