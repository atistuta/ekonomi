// =====================================================================
//  📊 EndeksNabziKarti — büyük endekslerin GÜNLÜK hareketi
//                                                     (FAZ 3 / native)
// ---------------------------------------------------------------------
//  NE: web'deki `renderIndexPulse` (app.js:11297) kaleminin yerli
//  karşılığı. Web'in `INDEX_PULSE` listesini (app.js:11246-11251) OKUDU,
//  kendi listesini SEÇMEDİ: BIST 100 · S&P 500 · NASDAQ · Altın (ons).
//  Her endeks için günlük mum serisi (`/api/chart`, range '1d') istenir
//  ve seri KÜNYESİ basılır.
//
//  ── NEDEN WEB'İN "NEDEN"LERİ BURADA YOK ────────────────────────────
//  Web kartı hareketin SEBEBİNİ de yazıyor (`indexWhyFactors`,
//  app.js:11253) ve bunu makro boyutlardan (faiz/enflasyon/risk/büyüme)
//  + "sıcak gündem" temalarından ÇIKARIYOR; ayrıca kendi eşiklerini
//  taşıyor (`sharp`, `notable` — her endeks için elle yazılmış sayılar).
//  O eşikler ve o çıkarım MOTORUN işi. Bu dosya bir bileşen: tek bir
//  eşik, tek bir ağırlık, tek bir çıkarım cümlesi taşımıyor. "Sert
//  hareket" / "belirgin" rozetlerini basmak, uçtan GELMEYEN bir eşiği
//  istemcide uydurmak olurdu. Bu yüzden kart hareketin BÜYÜKLÜĞÜNÜ
//  yazar, hareketi YORUMLAMAZ.
//
//  ── ÖLÇÜLDÜ (2026-10-29, KAYNAK OKUMASI — canlı istek atılmadı) ─────
//  ÖNCEKİ ÖLÇÜM (2026-10-26) ESKİDİ. O not "`/api/chart` ortak sembol
//  kapısından geçiyor, `SEMBOL_BICIM` `^` ve `=` kabul etmiyor, bu
//  yüzden yalnız XU100 ölçülebilir" diyordu. SUNUCU O KAPIYI AÇTI —
//  deseni gevşeterek değil, AYRI ve KAPALI bir sözlük ekleyerek:
//    · api/_girdi.js:119-131 — `ENDEKS_SOZLUGU` (donmuş, kapalı küme) ve
//      dört kalemin DÖRDÜ de içinde: `^GSPC` (:121), `^IXIC` (:123),
//      `GC=F` (:125), `XU100` (:130 → üst kaynağa `XU100.IS`).
//    · api/_girdi.js:144-151 — `cozEndeks(ham)`: sözlükte varsa
//      `{sym, market}`, yoksa `null`. `SEMBOL_BICIM`e HİÇ dokunmuyor.
//    · api/chart.js:245 — `const hedef = cozEndeks(ham) ||
//      temizleSembol(ham, gPazar || 'US');` → grafik ucu ÖNCE sözlüğe
//      bakıyor, dört sembol de kapıdan GEÇİYOR. (Sözlük kalemi için
//      istekteki `market` YOK SAYILIR; pazarı sözlük söyler.)
//    · api/_girdi.js:161 — `ayristir()` hâlâ YALNIZ `temizleSembol`
//      kullanıyor, yani skor/öneri/analiz/kıyas zinciri `^GSPC`'yi
//      HÂLÂ reddediyor. Gevşeme sızmadı: açılan tek uç grafik ucu.
//    · istemci kapısı da açık: mobile/src/api/client.ts:167-173
//      (`ENDEKS_SEMBOLLER` + `endeksMi`) ve :816 — sözlükteki dördü ağa
//      ÇIKIYOR, yalnız sözlük DIŞINDAKİ `^`/`=` sembolü kesiliyor.
//  SONUÇ: dört kalemin `destekli` bayrağı da `true`, endeksler gerçekten
//  `/api/chart`'tan çekiliyor. Bayrak ve `red` alanı SİLİNMEDİ: kapı
//  yarın bir kalemi düşürürse karar yine TEK yerde yazılır ve aşağıdaki
//  "bu sembol ölçülemedi" satırı olduğu gibi çalışır. Desteklenmeyen
//  kalem GİZLENMEZ — satırı hiç basmamak kullanıcıya "altın hareket
//  etmedi" demek olurdu, ki bu bir yalan olur.
//  BU TURDA ÖLÇÜLMEYEN: üst kaynağın bu dört sembol için gerçekten mum
//  döndürüp döndürmediği (canlı istek atılmadı). Boş seri "ölçemedim"
//  DEĞİL, "bu aralıkta mum yok" diye yazılır.
//
//  ── ⚡ GÜN İÇİ KATMAN (eklendi 2026-11-03, Ş8 #1/#6) ────────────────
//  `/api/chart` artık `gunici` döndürüyor: motorun `analyzeIntraday` +
//  `pulseIsSudden` ölçümü (dayChg · hourChg · rvol · breakout · sudden ·
//  bigDay + okunan eşik kümesi). Kart ARTIK ÖNCE ONU OKUYOR:
//    · `gunici.dayChg` tabanı `chartPreviousClose` → GECE BOŞLUĞU DAHİL.
//      Kartın kendi aritmetiği ilk MUMUN açılışından sayıyordu, yani
//      açılış boşluğunu GÖRMÜYORDU. İki sayı farklı şeyler ölçüyor;
//      doğru olan uçtan geleni basmak.
//    · `gunici === null` ise KENDİ aritmetiği yedek olarak kalıyor
//      (`guniciKod` nedeni söyler: `mum_az` = ölçemedim, yazılır;
//      `adim_uygun_degil` = sormadım, HİÇ satır çizilmez).
//    · `sudden`/`bigDay`/`breakout` BOOLEAN geliyor; cümlesi
//      `lib/sozluk.ts`te seçiliyor. Eşik SAYISI buraya girmiyor.
//
//  ── BURADA HESAP VAR MI ────────────────────────────────────────────
//  Tek aritmetik, ve o da artık YEDEK: günlük değişim = (son kapanış −
//  ilk açılış) ÷ ilk açılış × 100. Bu bir KÜNYE aritmetiği (serinin iki
//  ucu), gösterge DEĞİL: eşik yok, ağırlık yok, pencere seçimi yok —
//  pencereyi `range` belirliyor ve `range` ekranın verdiği parametre.
//  Bunun ÖTESİNDE hiçbir sayı türetilmiyor: ortalama yok, skor yok.
//  `signalOf` yön okunu veriyor (theme/signal.ts) — eşiği orada,
//  TEK yerde yazılı (renk körü güvenli ▲/▼ kuralı).
//
//  NEDEN `fetch` YOK: `components/` içinde istek atılmaz. Kart,
//  ekranın SIRAYLA topladığı ölçümleri props olarak alır. Uç TEK sembol
//  alıyor (`cok_sembol`, azami 1) → endeks başına bir çağrı; dört
//  çağrıyı aynı anda atmak bir istek fırtınası olurdu. Sıra ve bütçe
//  ekranda; kart ölçülen tur süresini (`turMs`) olduğu gibi YAZAR,
//  gizlemez.
//
//  NEDEN `Disclaimer` BASILMIYOR: ekran kabuğu (`ScreenShell.tsx:68`)
//  zorunlu notu sayfanın en altında ZATEN basıyor. İkinci kez basmak
//  aynı cümleyi iki yerde göstermek olurdu.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from 'react-native';

import type { ApiError, ChartResponse, IstekDurum, Market } from '@/api';
import { Card, Durum, OlcumEksikRozet, Pill, VeriYok } from '@/components';
import { formatGunAy, formatOran, formatPercent, formatPrice } from '@/lib/format';
import {
  GUNICI_SESSIZLIK_SOZLUK,
  GUNICI_SOZLUK,
  guniciNabizKodu,
  sozluktenSec,
} from '@/lib/sozluk';
import { numeric, signalOf, space, type, useTheme } from '@/theme';

/**
 * Tek endeks tanımı. Liste web'den OKUNDU (app.js:11246-11251), burada
 * SEÇİLMEDİ. Web'in `sharp`/`notable` eşikleri BİLEREK taşınmadı
 * (dosya başlığı): eşik motorun işi.
 */
export type EndeksTanim = {
  key: string;
  /** Kullanıcıya görünen ad — web'deki `name` alanı. */
  ad: string;
  emoji: string;
  /** `/api/chart`e gidecek sembol. */
  sembol: string;
  pazar: Market;
  /**
   * `/api/chart` ortak sembol kapısı bu sembolü KABUL EDİYOR MU
   * (ölçüldü: dosya başlığı). `false` → ekran bu kalem için İSTEK
   * ATMAZ; kart satırı "ölçülemedi" diye basar.
   */
  destekli: boolean;
  /** `destekli:false` ise sebebi — kullanıcıya yazılır. */
  red?: string;
};

/**
 * Web'in `INDEX_PULSE` listesi, birebir aynı sıra ve aynı semboller.
 * Yalnız `sharp`/`notable` eşikleri yok (gerekçe dosya başlığında).
 */
export const ENDEKS_NABIZ_TUMU: readonly EndeksTanim[] = [
  { key: 'XU100', ad: 'BIST 100', emoji: '🇹🇷', sembol: 'XU100', pazar: 'BIST', destekli: true },
  { key: 'GSPC', ad: 'S&P 500', emoji: '🇺🇸', sembol: '^GSPC', pazar: 'US', destekli: true },
  { key: 'IXIC', ad: 'NASDAQ', emoji: '💻', sembol: '^IXIC', pazar: 'US', destekli: true },
  { key: 'GOLD', ad: 'Gold (oz)', emoji: '🥇', sembol: 'GC=F', pazar: 'US', destekli: true },
];

// ABD PİVOTU: BIST 100 ve ons altın SİLİNMEDİ (yukarıda duruyor); ekran ve
// bugun.tsx'teki sıralı çekim yalnız ABD endekslerini görüyor.
export const ENDEKS_NABIZ: readonly EndeksTanim[] = ENDEKS_NABIZ_TUMU.filter(
  (t) => t.key === 'GSPC' || t.key === 'IXIC',
);

/**
 * Ekranın bir endeks için topladığı sonuç. `veri` ve `hata` İKİSİ DE
 * `null` olabilir: o hâl "bu kalem hiç sorulmadı" demek (desteklenmeyen
 * sembol) ve "ölçüldü ama boş geldi"den AYRI yazılır.
 */
export type EndeksOlcum = {
  /** `ENDEKS_NABIZ` kaleminin `key`i. */
  key: string;
  veri: ChartResponse | null;
  hata: ApiError | null;
};

export type EndeksNabziKartiProps = {
  /** Ekranın SIRAYLA topladığı ölçümler — sıra önemsiz, `key` eşlenir. */
  olcumler: EndeksOlcum[];
  durum: IstekDurum;
  hata: ApiError | null;
  yenile: () => void;
  /**
   * Sıralı çağrı turunun ÖLÇÜLEN süresi (ms). Verilmezse yazılmaz —
   * uydurma bir süre basmaktan iyidir.
   */
  turMs?: number | null;
};

export function EndeksNabziKarti({
  olcumler,
  durum,
  hata,
  yenile,
  turMs = null,
}: EndeksNabziKartiProps) {
  const { colors } = useTheme();

  const bul = (key: string) => olcumler.find((o) => o.key === key) ?? null;
  const desteklenen = ENDEKS_NABIZ.filter((t) => t.destekli);

  return (
    <Card
      title="Index Pulse"
      subtitle="Intraday moves of major US indices · 5-minute bars"
      right={
        durum === 'veri' ? (
          <Pill
            label={desteklenen.length + ' / ' + ENDEKS_NABIZ.length + ' measurable'}
            tone="info"
            glyph={null}
            size="sm"
          />
        ) : null
      }>
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        iskelet={ENDEKS_NABIZ.length}
        sekil="satir"
        kartsiz
        bosMetin="Not loaded yet."
      />

      {durum === 'veri' ? (
        <>
          {ENDEKS_NABIZ.map((tanim) => (
            <EndeksSatiri key={tanim.key} tanim={tanim} olcum={bul(tanim.key)} />
          ))}

          {!desteklenen.length ? (
            <VeriYok
              kartsiz
              metin="None of these indices match the chart symbol format; nothing to measure."
            />
          ) : null}

          {/* SÜRE GİZLENMİYOR: uç TEK sembol alıyor, bu yüzden endeks
              sayısı kadar sıralı çağrı var. Kullanıcı neyi beklediğini
              bilsin. `turMs` verilmediyse SATIR HİÇ ÇİZİLMEZ. */}
          {turMs != null && Number.isFinite(turMs) ? (
            <Text style={[type.micro, styles.num, { color: colors.textFaint }]}>
              {desteklenen.length +
                ' series requested in sequence — measured round time ' +
                String(Math.round(turMs)) +
                ' ms.'}
            </Text>
          ) : null}
        </>
      ) : null}
    </Card>
  );
}

/**
 * Tek endeks satırı. DÖRT AYRI HÂL, dördü ayrı cümle:
 *   · sorulmadı  → sembol biçimi ucun kapısından geçmiyor (ölçülemedi)
 *   · hata       → istek düştü (ölçemedim)
 *   · boş seri   → 200 geldi, `adet: 0` (VERİ cevabı: mum yok)
 *   · dolu seri  → günlük değişim + son kapanış
 */
function EndeksSatiri({ tanim, olcum }: { tanim: EndeksTanim; olcum: EndeksOlcum | null }) {
  const { colors } = useTheme();

  const veri = olcum?.veri ?? null;
  const istekHatasi = olcum?.hata ?? null;

  // Mumlar TİPTE `number`, ama tip güvencesi çalışma zamanı güvencesi
  // değil (api/types.ts:383 notu) — süzgeçten geçiriliyor.
  const mumlar = (veri?.mumlar ?? []).filter(
    (m) => Number.isFinite(m.open) && Number.isFinite(m.close),
  );
  const ilk = mumlar.length ? mumlar[0] : null;
  const son = mumlar.length ? mumlar[mumlar.length - 1] : null;

  // TEK aritmetik (dosya başlığı): serinin iki ucu. İlk açılış 0 ise
  // bölme yapılmaz — `null` kalır, "ölçülemedi" yazar. Sıfıra bölümden
  // doğan `Infinity`yi yüzde diye basmak uydurma olurdu.
  // ÖNCE UÇ: motorun gün içi ölçümü varsa gün değişimi ONDAN okunur
  // (tabanı önceki kapanış → gece boşluğu dahil). Yedek aritmetik
  // yalnız `gunici === null` hâlinde devreye giriyor.
  const gunici = veri?.gunici ?? null;
  const guniciKod = veri?.guniciKod ?? null;
  const yedekYuzde =
    ilk && son && ilk.open !== 0 ? ((son.close - ilk.open) / ilk.open) * 100 : null;
  const yuzde = gunici && Number.isFinite(gunici.dayChg) ? gunici.dayChg : yedekYuzde;
  const nabizCumle = sozluktenSec(GUNICI_SOZLUK, guniciNabizKodu(gunici));
  const sessizlik = sozluktenSec(GUNICI_SESSIZLIK_SOZLUK, guniciKod);

  const isaret = signalOf(yuzde);
  const kur = veri?.kunye?.currency ?? (tanim.pazar === 'BIST' ? 'TRY' : null);

  const a11y =
    tanim.ad +
    (!tanim.destekli
      ? ', this symbol is unavailable'
      : istekHatasi
        ? ', request failed'
        : !veri
          ? ', no data'
          : !mumlar.length
            ? ', no bars in this range'
            : yuzde == null
              ? ', daily change unavailable'
              : ', today ' +
                isaret.a11yLabel +
                ' ' +
                formatPercent(yuzde) +
                (nabizCumle ? ', ' + nabizCumle : ''));

  return (
    <View
      style={[styles.satir, { borderColor: colors.border }]}
      accessible
      accessibilityLabel={a11y}>
      <View style={styles.sol}>
        <Text style={[type.smallBold, { color: colors.text }]} numberOfLines={1}>
          {tanim.emoji + ' ' + tanim.ad}
        </Text>
        <Text style={[type.micro, { color: colors.textFaint }]} numberOfLines={1}>
          {tanim.sembol + ' · ' + (tanim.pazar === 'BIST' ? 'Borsa Istanbul' : 'US market')}
        </Text>
        {/* Her hâlin KENDİ cümlesi var; "—" tek başına hangi hâl
            olduğunu anlatmaz. */}
        {!tanim.destekli ? (
          <Text style={[type.micro, { color: colors.textDim }]}>
            {'unavailable — ' + (tanim.red ?? 'the endpoint does not accept this symbol format')}
          </Text>
        ) : istekHatasi ? (
          <Text style={[type.micro, { color: colors.textDim }]}>
            {'request failed — ' + istekHatasi.message}
          </Text>
        ) : !veri ? (
          <Text style={[type.micro, { color: colors.textDim }]}>
            No data returned for this item.
          </Text>
        ) : !mumlar.length ? (
          <Text style={[type.micro, { color: colors.textDim }]}>
            {'no bars in this range (count ' + String(veri.adet) + ') — market may be closed.'}
          </Text>
        ) : (
          <>
            <Text style={[type.micro, { color: colors.textFaint }]}>
              {(gunici ? 'since previous close · ' : 'first open to last close · ') +
                String(mumlar.length) +
                ' bars · ' +
                veri.range +
                '/' +
                veri.interval +
                (son ? ' · last bar ' + formatGunAy(son.time) : '')}
            </Text>
            {/* Nabız cümlesi: motorun boolean'ı varsa yazılır, üçü de
                `false` ise SATIR YOK (uydurma "sakin" cümlesi basmıyoruz). */}
            {nabizCumle ? (
              <Text style={[type.micro, { color: colors.textDim }]}>{nabizCumle}</Text>
            ) : null}
            {/* Gün içi ölçüm hacim oranını da taşıyor; ham oran, 1 =
                ortalama. Eşiği YOK, yorumu YOK. */}
            {gunici && Number.isFinite(gunici.rvol) ? (
              <Text style={[type.micro, numeric, { color: colors.textFaint }]}>
                {'last bar volume / average · ' + formatOran(gunici.rvol, 2)}
              </Text>
            ) : null}
            {/* `mum_az` = ÖLÇEMEDİM, yazılır. `adim_uygun_degil` =
                SORMADIM, sözlükte yok → bu satır hiç çizilmez. */}
            {!gunici && sessizlik ? (
              <Text style={[type.micro, { color: colors.textDim }]}>{sessizlik}</Text>
            ) : null}
          </>
        )}
      </View>

      <View style={styles.sag}>
        {!tanim.destekli || istekHatasi || !veri || yuzde == null ? (
          <Pill label="unavailable" tone="vurgu" glyph={null} size="sm" />
        ) : (
          <>
            {/* Yön RENKLE DEĞİL okla da: `signalOf` ikisini birlikte
                veriyor (theme/signal.ts gerekçesi). */}
            <Pill label={formatPercent(yuzde)} tone={isaret.tone} glyph={isaret.arrow} size="sm" />
            <Text style={[type.micro, numeric, { color: colors.textFaint }]}>
              {'last ' +
                formatPrice(
                  gunici && Number.isFinite(gunici.price) ? gunici.price : son ? son.close : null,
                  kur,
                )}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  satir: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.md,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sol: { flex: 1, gap: space.xxs },
  sag: { alignItems: 'flex-end', gap: space.xxs },
  num: { ...numeric, marginTop: space.sm },
});

/**
 * Kartın dışında, ÇAĞIRANIN kullanması için: bir ölçüm gövdesinin
 * eksik olup olmadığını aynı rozetle yazdırır. `/api/chart` gövdesi
 * `tam` + `sayac` TAŞIYOR (api/types.ts:456-466), yani skor sayacının
 * şekli burada GERÇEKTEN var — bu yüzden `OlcumEksikRozet` bu uçta
 * KULLANILABİLİR (künye ucunda kullanılamıyordu).
 */
export function EndeksOlcumNotu({ veri }: { veri: ChartResponse | null }) {
  return <OlcumEksikRozet kaynak={veri} />;
}
