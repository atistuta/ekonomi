// =====================================================================
//  📰 SERBEST SORGU HABERLERİ — /api/news (metin kipi)      (APP=WEB)
// ---------------------------------------------------------------------
//  NE: SEMBOLE bağlı OLMAYAN haber bacakları. Her bacak bir serbest
//  metin sorgusu + bir besleme yereli taşıyor; kart bacakları alt alta
//  basıyor.
//
//  ── NEDEN `detay/HaberKart` YENİDEN KULLANILMIYOR (ÖLÇÜLDÜ) ────────
//  O kartın sözleşmesi `{ sembol, market, limit }` ve gövdesi
//  `fetchHisseHaberleri([sembol], …)` çağırıyor — yani uca SEMBOL
//  listesi gidiyor. Kripto ve maden ekranlarının webdeki karşılığı
//  (`app.js` `openCryptoPage` / `openMetalPage`) uca SEMBOL değil
//  CÜMLE gönderiyor: "Bitcoin kripto para", "gold price market". Bu,
//  uç noktanın AYRI bir kipi (`fetchNews`, `q` serbest metin;
//  `client.ts` başlığı: sembol kapısından GEÇİRİLMİYOR). Sembol
//  kartını cümle taşımaya zorlamak iki kipi tek bileşene yüklemek
//  olurdu.
//
//  ── NEDEN BACAK BAŞINA AYRI BİLEŞEN ───────────────────────────────
//  Her bacak kendi isteğini, kendi `Durum`unu ve kendi önbellek
//  anahtarını taşıyor. Kancalar değişken uzunlukta bir döngüde
//  çağrılamaz (React kancaları sabit sırada olmalı), bu yüzden bacak
//  listesi `map` ile İÇ BİLEŞENE açılıyor; her örnek TEK `useIstek`
//  sahibi. Tek istekte birleştirmek de olmazdı: uç tek `q` alıyor.
//
//  ── BOŞ LİSTE HATA DEĞİL ──────────────────────────────────────────
//  ÖLÇÜLDÜ: uç 200 + `maddeler: []` + `adet: 0` döndürebilir ve bu
//  ÖLÇÜLMÜŞ bir cevap ("bu sorguda haber yok"). O dal `VeriYok` ile
//  anlatılıyor, hata tonuyla DEĞİL.
//
//  ── PAZAR KODU WEBDEN FARKLI, BİLİNÇLİ ────────────────────────────
//  Web Türkiye bacağında `m: 'BIST'` gönderiyor. Native sözleşmesinde
//  haber yereli kümesi `HABER_PAZARLAR = ['TR','US']`; `'BIST'` o
//  kümede YOK ve `fetchNews` yerel kapısı 400 `bad_market` üretirdi.
//  Bu yüzden Türkiye bacağı `'TR'` taşıyor — çağıran da kümenin kendi
//  tipini (`HaberPazar`) veriyor, dizgi uydurmuyor.
//
//  ── BURADA HESAP YOK ──────────────────────────────────────────────
//  Sayı üretilmiyor, duyarlılık puanlanmıyor, manşet SIRALANMIYOR:
//  uçtan gelen sıra olduğu gibi basılıyor. `adet` ucun saydığı sayı,
//  istemci yeniden saymıyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fetchNews, useIstek, type HaberMadde, type HaberPazar } from '@/api';
import {
  Card,
  Durum,
  HaberOlcumEksikRozet,
  OlcemedimKutu,
  Pill,
  VeriYok,
} from '@/components';
import { HaberSatiri } from '@/components/kesfet';
import { space, type, useTheme } from '@/theme';

/** Tek bir serbest sorgu bacağı — cümle + besleme yereli + etiket. */
export type HaberBacagi = {
  /** Kullanıcıya görünen bacak adı ("Türkiye", "Dünya"). */
  etiket: string;
  /** Uca giden `q` — SERBEST METİN, sembol değil. */
  sorgu: string;
  /** Besleme yereli; `HABER_PAZARLAR` kümesinden. */
  pazar: HaberPazar;
};

export type SerbestHaberKartProps = {
  /** Başlık altyazısı — ekranın kendi konusu. */
  altyazi: string;
  /** Bacaklar, VERİLEN SIRADA basılır. */
  bacaklar: readonly HaberBacagi[];
  /**
   * Madde sınırı (uçta 1..25). Verilmezse ucun kendi varsayılanı
   * geçerli — istemci kendi sayısını uydurmuyor.
   */
  limit?: number;
};

export function SerbestHaberKart({ altyazi, bacaklar, limit }: SerbestHaberKartProps) {
  return (
    <Card title="📰 Gelişmeler" subtitle={altyazi}>
      {bacaklar.length === 0 ? (
        <VeriYok kartsiz metin="Sorgu bekleniyor." />
      ) : (
        bacaklar.map((b) => <Bacak key={b.pazar + '|' + b.sorgu} bacak={b} limit={limit} />)
      )}
    </Card>
  );
}

/**
 * TEK bacak = TEK istek. Dışarı açılmıyor: bacak listesi sözleşmenin
 * kendisi, bu bileşen onun iç açılımı.
 */
function Bacak({ bacak, limit }: { bacak: HaberBacagi; limit?: number }) {
  const { colors } = useTheme();

  const cagri = useCallback(
    (signal: AbortSignal) => fetchNews(bacak.sorgu, { market: bacak.pazar, limit, signal }),
    [bacak.sorgu, bacak.pazar, limit],
  );
  // Anahtar SORGUYU ve YERELİ taşıyor: aynı cümle iki yerelde ayrı
  // ölçüm, aynı yerelde iki cümle de ayrı ölçüm.
  const { durum, veri, hata, yenile } = useIstek(
    cagri,
    'serbest-haber:' + bacak.pazar + '|' + bacak.sorgu + '|' + String(limit ?? ''),
    { etkin: Boolean(bacak.sorgu.trim()) },
  );

  const maddeler: HaberMadde[] = veri?.maddeler ?? [];

  return (
    <View style={styles.bacak}>
      <View style={styles.bacakBaslik}>
        <Pill label={bacak.etiket} tone="info" variant="outline" glyph={null} size="sm" />
        {/* Sorgu GÖSTERİLİYOR: ekran neyi sorduğunu saklamıyor. */}
        <Text style={[type.micro, { color: colors.textDim, flex: 1 }]} numberOfLines={1}>
          {'“' + bacak.sorgu + '”'}
        </Text>
      </View>

      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        kartsiz
        iskelet={2}
        sekil="metin"
        bosMetin="Sorgu bekleniyor."
      />

      {/* Haber sayacı sürümü — skor rozeti DEĞİL (Durum.tsx kuralı). */}
      <HaberOlcumEksikRozet kaynak={veri} />

      {/* `tam: false` → besleme okunamadı; "haber yok" DENMİYOR. */}
      {durum === 'veri' && veri && veri.tam === false ? (
        <OlcemedimKutu
          metin="Besleme okunamadı: aşağıdaki başlıklar EKSİK olabilir."
          yenile={yenile}
        />
      ) : null}

      {durum === 'veri' && veri && veri.tam && veri.adet === 0 ? (
        <VeriYok kartsiz metin="Ölçüldü, manşet çıkmadı — bu da ÖLÇÜLMÜŞ bir cevap." />
      ) : null}

      {durum === 'veri' && maddeler.length ? (
        <View style={styles.haberler}>
          {maddeler.map((m, i) => (
            <HaberSatiri key={(m.link || '') + '#' + i} madde={m} />
          ))}
        </View>
      ) : null}

      {durum === 'veri' && veri ? (
        <Text style={[type.micro, { color: colors.textFaint, marginTop: space.xs }]}>
          {'Uç ' +
            veri.adet +
            ' manşet döndü · ' +
            veri.sayac.istek +
            ' besleme isteği · ' +
            veri.ms +
            ' ms'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // SALT SUNUM ölçüleri — hesap yok.
  bacak: { paddingTop: space.sm },
  bacakBaslik: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  haberler: { paddingTop: space.xs },
});
