// =====================================================================
//  ₿ KriptoKart — kripto künye şeridi                  (FAZ 3 / native)
// ---------------------------------------------------------------------
//  NE: web'deki `renderCrypto` (app.js:6856) bloğunun YERLİ karşılığı:
//  sabit kripto evreni (web'in `BM_CRYPTO` listesi, app.js:2487-2499)
//  için ad, kotasyon para birimi, fiyat ve piyasa değeri.
//
//  NEDEN `/api/yfin`: ÖLÇÜLDÜ (2026-10-29, üretim):
//    GET /api/yfin?symbols=BTC-USD,…,DOT-USD → 200
//    10 sembolün 10'u `ok:true`; `name`, `currency`, `price`,
//    `marketCap`, `website` DOLU geldi.
//  Web bu bloğu CoinGecko'dan çekiyor. Mobilde o veri `/api/kripto`
//  ucundan geliyor (ÖLÇÜLDÜ 2026-11-30) ama BU KART onu çağırmıyor:
//  burası künye şeridi (sembol · ad · fiyat · piyasa değeri). Pazar
//  alanları — 24s değişim, sıra, hacim, arz, zirve, baskınlık — coin'in
//  DETAY ekranında basılıyor (`src/app/kripto/[id].tsx` →
//  `kripto/KriptoPazarKart`); bu kart oraya "Detay →" ile götürüyor.
//
//  BURADA OLMAYAN, BİLİNÇLİ: webdeki "💠 Değer & Tokenomik" SKORU.
//  `/api/deger`in kripto kipi CoinGecko `/coins/{id}` BELGESİNİ
//  gövdede istiyor (`DegerKriptoRequest.belge`); o belgeyi mobilde
//  ölçen uç YOK. Ölçmediğim belgeyle skor istemek skoru uydurmaktı.
//
//  TÜRETME YOK: 24s değişimi `/api/chart` mumlarından çıkarmak İSTEMCİ
//  HESABI olurdu (kapanış farkı + ölçek), piyasa değerinden sıra
//  üretmek de sıralama hesabı olurdu.
//
//  BURADA HESAP YOK: `price` ve `marketCap` olduğu gibi basılır;
//  TRY'ye çevrilmez (web `toTRY` ile çeviriyordu, kur ham geçişten
//  geliyordu — ölçülü kur ucu yok, çevirmek uydurma kur demekti).
//
//  ÖLÇÜLMEYEN SAYI BASILMAZ: sembol başına `ok:false` = ÖLÇEMEDİM,
//  ayrı blokta sembol adıyla yazar. `ok:true` + `price == null` =
//  künye geldi, fiyat alanı boş — o satır "fiyat ölçülmedi" yazar,
//  çıplak sıfır veya tire DEĞİL.
//
//  NEDEN `fetch` YOK: `components/` içinde istek atılmaz; veri ekranda
//  (`app/(tabs)/analiz.tsx`) `fetchYfin(KRIPTO_SEMBOLLER, {deep:false})`
//  ile çekilir, buraya props olarak gelir.
//
//  NEDEN RENK TEK İŞARET DEĞİL: bu kartta yön/yükseliş gösteren bir
//  alan YOK (24s değişim ölçülmüyor), bu yüzden renkle anlatılan hiçbir
//  şey de yok — ton yalnız başlık rozetinde.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from 'react-native';

import type { ApiError, IstekDurum, YfinKunye, YfinResponse } from '@/api';
import { Card, Dugme, Durum, Pill, VeriYok } from '@/components';
import { formatCompact, formatPrice } from '@/lib/format';
import { kriptoAc } from '@/lib/gezinme';
import { numeric, space, type, useTheme } from '@/theme';

/**
 * Kripto evreni — web'in `BM_CRYPTO` listesiyle AYNI on varlık
 * (app.js:2487-2499), Yahoo sembolüne çevrilmiş hâli.
 *
 * NEDEN SABİT LİSTE: kullanıcının takip listesi hisse sembolleri
 * tutuyor; kripto bloğu web'de de sabit bir evrendi. Liste 10 öge —
 * künye ucunun 12 sembol sınırının (YFIN_AZAMI_SEMBOL) altında, yani
 * hiçbir sembol SESSİZCE kırpılmıyor.
 *
 * NEDEN '-USD' EKİ: künye ucu Yahoo sembolü bekliyor ve ÖLÇÜLDÜ
 * (2026-10-29) ki 'BTC-USD' biçimi 10/10 `ok:true` döndürüyor.
 */
export const KRIPTO_SEMBOLLER: readonly string[] = [
  'BTC-USD',
  'ETH-USD',
  'BNB-USD',
  'SOL-USD',
  'XRP-USD',
  'ADA-USD',
  'DOGE-USD',
  'AVAX-USD',
  'TRX-USD',
  'DOT-USD',
];

/**
 * Yahoo sembolü → CoinGecko id — YAZILI SÖZLÜK, türetme DEĞİL.
 *
 * NEDEN GEREKLİ: bu kart künyeleri `/api/yfin`den Yahoo sembolüyle
 * alıyor (`BTC-USD`); detay ekranı (`/kripto/[id]`) ise `/api/kripto`
 * ucunun beklediği CoinGecko id'sini istiyor (`bitcoin`). İkisi AYNI
 * dizge değil ve biri diğerinden ÜRETİLEMEZ (`AVAX-USD` → `avalanche`
 * değil `avalanche-2`).
 *
 * NEDEN UYDURMA DEĞİL: eşleşmelerin tamamı web'in kendi `BM_CRYPTO`
 * tablosundan ALINDI (app.js:2487-2499) — o tablo `id`/`sym` çiftini
 * yan yana tutuyor ve buradaki on sembolün tamamını kapsıyor. Aynı
 * kalıp `METAL_TABLO`, `METAL_AD`, `MADEN_ADI` sözlüklerinde de var.
 *
 * Tabloda OLMAYAN sembol için düğme ÇİZİLMEZ — id uydurulmaz.
 */
const KRIPTO_ID: Readonly<Record<string, string>> = {
  'BTC-USD': 'bitcoin',
  'ETH-USD': 'ethereum',
  'BNB-USD': 'binancecoin',
  'SOL-USD': 'solana',
  'XRP-USD': 'ripple',
  'ADA-USD': 'cardano',
  'DOGE-USD': 'dogecoin',
  'AVAX-USD': 'avalanche-2',
  'TRX-USD': 'tron',
  'DOT-USD': 'polkadot',
};

export type KriptoKartProps = {
  /** `fetchYfin(KRIPTO_SEMBOLLER, { deep: false })` gövdesi. */
  veri: YfinResponse | null;
  durum: IstekDurum;
  hata: ApiError | null;
  yenile: () => void;
};

export function KriptoKart({ veri, durum, hata, yenile }: KriptoKartProps) {
  const { colors } = useTheme();

  const kunyeler = veri?.results ?? [];
  // `ok:false` = Yahoo turu bu sembolde düştü → ÖLÇEMEDİM.
  // Fiyatı gelen satırlarla aynı listeye koymak, kesintiyi veri
  // yokluğu gibi göstermek olurdu.
  const olculemeyen = kunyeler.filter((k) => !k.ok).map((k) => k.symbol);
  const gelenler = kunyeler.filter((k) => k.ok);

  return (
    <Card
      title="₿ Kripto"
      subtitle="Sabit kripto evreni — /api/yfin künye alanları (fiyat + piyasa değeri)"
      right={
        durum === 'veri' && gelenler.length ? (
          <Pill label={String(gelenler.length) + ' künye'} tone="info" glyph={null} size="sm" />
        ) : null
      }>
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        iskelet={4}
        sekil="satir"
        kartsiz
        bosMetin="Kripto künyesi henüz istenmedi."
      />

      {durum === 'veri' ? (
        kunyeler.length ? (
          <>
            {gelenler.map((k) => (
              <KriptoSatiri key={k.symbol} kunye={k} />
            ))}

            {!gelenler.length ? (
              <VeriYok kartsiz metin="Künye ucu bu evrende hiçbir sembolü ölçemedi." />
            ) : null}

            {/* ÖLÇÜLMEYEN ALANLAR YAZILI: kullanıcı web'de gördüğü
                24s değişimi burada bulamayınca "eksik" değil
                "ölçülmüyor" olduğunu bilsin. */}
            <View style={styles.dipnot}>
              <Pill label="ölçülmüyor" tone="neutral" glyph={null} size="sm" />
              <Text style={[type.micro, { color: colors.textDim, flex: 1 }]}>
                24 saatlik değişim, piyasa değeri sırası, hacim, hâkimiyet, arz ve zirve
                uzaklığı bu uçta YOK — ölçülmediği için yazılmıyor, hesaplanmıyor.
              </Text>
            </View>

            {olculemeyen.length ? (
              <View style={styles.dipnot}>
                <Pill label="ölçemedim" tone="vurgu" glyph={null} size="sm" />
                <Text style={[type.micro, { color: colors.textDim, flex: 1 }]}>
                  {olculemeyen.join(', ') + ' — künye turu düştü, bu sembol ölçülemedi.'}
                </Text>
              </View>
            ) : null}
          </>
        ) : (
          <VeriYok kartsiz metin="Künye ucu kripto evreni için sonuç döndürmedi." />
        )
      ) : null}
    </Card>
  );
}

/**
 * Tek varlığın künye satırı.
 *
 * NEDEN `currency` (finCurrency DEĞİL): basılan iki sayı da KOTASYON
 * tarafında — `price` Yahoo'nun kotasyon para birimi, `marketCap` aynı
 * birimde (ölçüldü: BTC-USD → currency USD, marketCap 1.61e12 USD).
 * `finCurrency` raporlama para birimi ve kriptoda tamamı `null`.
 */
function KriptoSatiri({ kunye }: { kunye: YfinKunye }) {
  const { colors } = useTheme();
  const kur = kunye.currency ?? null;
  const fiyatVar = typeof kunye.price === 'number' && Number.isFinite(kunye.price);
  const degerVar = typeof kunye.marketCap === 'number' && Number.isFinite(kunye.marketCap);
  // Tabloda yoksa `undefined` → düğme yok (uydurma id ile ekran açılmaz).
  const cgId = KRIPTO_ID[kunye.symbol];

  return (
    <View
      style={[styles.blok, { borderColor: colors.border }]}
      accessible
      accessibilityLabel={
        (kunye.name ?? kunye.symbol) +
        (fiyatVar ? ', fiyat ' + formatPrice(kunye.price, kur) : ', fiyat ölçülmedi') +
        (degerVar
          ? ', piyasa değeri ' + formatCompact(kunye.marketCap) + (kur ? ' ' + kur : '')
          : ', piyasa değeri ölçülmedi')
      }>
      <View style={styles.basliksatir}>
        <View style={styles.basliksol}>
          <Text style={[type.heading, { color: colors.text }]} numberOfLines={1}>
            {kunye.symbol}
          </Text>
          {kunye.name ? (
            <Text style={[type.micro, { color: colors.textFaint }]} numberOfLines={1}>
              {kunye.name}
            </Text>
          ) : null}
        </View>
        <View style={styles.basliksag}>
          {fiyatVar ? (
            <Text style={[type.bodyBold, numeric, { color: colors.text }]}>
              {formatPrice(kunye.price, kur)}
            </Text>
          ) : (
            <Pill label="fiyat ölçülmedi" tone="vurgu" glyph={null} size="sm" />
          )}
        </View>
      </View>

      <View style={styles.olcum}>
        <Text style={[type.small, { color: colors.textDim }]}>Piyasa değeri</Text>
        {degerVar ? (
          <Text style={[type.smallBold, numeric, styles.olcumSag, { color: colors.text }]}>
            {formatCompact(kunye.marketCap) + (kur ? ' ' + kur : '')}
          </Text>
        ) : (
          <Text style={[type.micro, { color: colors.textDim }]}>ölçülmedi</Text>
        )}
      </View>

      {cgId ? (
        <View style={styles.eylem}>
          <Dugme
            label="Detay →"
            onPress={() => kriptoAc(cgId)}
            tone="info"
            variant="outline"
            size="sm"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  blok: {
    gap: space.xs,
    paddingBottom: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  basliksatir: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  basliksol: { flex: 1 },
  basliksag: { alignItems: 'flex-end', gap: space.xxs },
  olcum: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.md,
    paddingVertical: space.xxs,
  },
  olcumSag: { textAlign: 'right' },
  eylem: { alignItems: 'flex-start', paddingTop: space.xxs },
  dipnot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingTop: space.sm,
  },
});
