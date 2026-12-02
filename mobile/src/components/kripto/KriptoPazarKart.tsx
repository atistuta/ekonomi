// =====================================================================
//  📊 KRİPTO PAZAR VERİSİ — /api/kripto satırı                (APP=WEB)
// ---------------------------------------------------------------------
//  NE: TEK coin'in ÖLÇÜLEN pazar alanları. Webdeki karşılığı
//  `app.js` `openCryptoPage` içindeki "📊 Piyasa verisi" bölümü.
//
//  ── SALT PROPS ────────────────────────────────────────────────────
//  Bu kart İSTEK YAPMAZ. Satır ekranın tek `fetchKripto` çağrısından
//  geliyor (bkz. `src/app/kripto/[id].tsx`). Gerekçe: aynı gövdeden
//  hem başlık hem bu kart besleniyor; kart kendi isteğini yapsaydı
//  AYNI uç İKİ KEZ çağrılır ve iki ayrı "ölçüldü" ânı doğardı.
//  Kalıp `detay/TeknikKart` ile aynı (props-only).
//
//  ── BURADA HESAP YOK ──────────────────────────────────────────────
//  Oran, pay, çarpan, "arzın %x'i dolaşımda" TÜRETİLMİYOR. Basılan
//  her sayı uçtan geldiği gibi, yalnız `lib/format.ts` ile biçimli.
//  Türev oran native'de yasak (`api/yfin.ts` başlığı).
//
//  ── NULL'LARIN ANLAMI AYRIŞTIRILIYOR ──────────────────────────────
//  `maxSupplyAdet === null` "ÖLÇEMEDİM" DEĞİL: CoinGecko bu alanı
//  üst sınırı olmayan coinlerde (ETH, SOL) `null` veriyor — anlamı
//  "sınırsız". Bu yüzden o dalda `—` değil CÜMLE basılıyor.
//  Diğer alanlarda `null` gerçekten ölçülemedi demek ve `EMPTY` (—)
//  basılıyor; `0` ASLA yazılmıyor.
//
//  `baskinlik` ayrı bir alandan (`kuresel`) geliyor ve üç hâli var:
//  alan hiç yok (sorulmadı) · `null` (ölçülemedi) · sayı. Sorulmadıysa
//  SATIR HİÇ ÇİZİLMİYOR — "ölçemedim" demek, sormadığımız bir şey için
//  yanlış olurdu.
//
//  ── NE YOK, BİLİNÇLİ ──────────────────────────────────────────────
//  Webdeki "💠 Değer & Tokenomik" SKORU burada YOK. O skor
//  `/api/deger`in kripto kipine CoinGecko `/coins/{id}` BELGESİNİ
//  göndermeyi gerektiriyor (`DegerKriptoRequest.belge`); mobil o
//  belgeyi hiçbir yerde ÖLÇMÜYOR. Ölçmediğim belgeyle skor istemek,
//  skoru uydurmak olurdu.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from 'react-native';

import type { KriptoCoin } from '@/api';
import { Card, OlcumSatiri, Pill } from '@/components';
import {
  EMPTY,
  formatCompact,
  formatGunAyYilMs,
  formatPercent,
  formatPrice,
} from '@/lib/format';
import { space, type, useTheme } from '@/theme';

export type KriptoPazarKartProps = {
  /** Uçtan gelen satır — bu bileşen onu DEĞİŞTİRMEZ. */
  coin: KriptoCoin;
  /**
   * `kuresel[sembol]` yüzde puanı. `undefined` → SORULMADI (satır
   * çizilmez) · `null` → ölçülemedi · sayı → basılır.
   */
  baskinlikPct?: number | null;
};

export function KriptoPazarKart({ coin, baskinlikPct }: KriptoPazarKartProps) {
  const { colors } = useTheme();

  const deg = coin.priceChange24hPct;
  const yon = deg == null ? null : deg > 0 ? '▲' : deg < 0 ? '▼' : '→';
  const renk = deg == null ? undefined : deg > 0 ? colors.positive : deg < 0 ? colors.negative : undefined;

  return (
    <Card
      title="📊 Piyasa verisi"
      subtitle="CoinGecko'nun verdiği alanlar — türetilmiş oran yok"
      right={<Pill label="skora girmez" tone="info" glyph={null} size="sm" />}
    >
      <OlcumSatiri
        etiket="Fiyat"
        deger={coin.priceUsd == null ? EMPTY : formatPrice(coin.priceUsd, 'USD')}
        not="priceUsd"
      />
      <OlcumSatiri
        etiket="24 saat değişim"
        deger={deg == null ? EMPTY : formatPercent(deg)}
        isaret={yon}
        renk={renk}
        not="priceChange24hPct"
      />
      <OlcumSatiri
        etiket="Pazar değeri"
        deger={coin.marketCapUsd == null ? EMPTY : '$' + formatCompact(coin.marketCapUsd)}
        not={coin.marketCapRank == null ? 'marketCapUsd' : 'marketCapUsd · sıra #' + coin.marketCapRank}
      />
      <OlcumSatiri
        etiket="24 saat hacim"
        deger={coin.totalVolumeUsd == null ? EMPTY : '$' + formatCompact(coin.totalVolumeUsd)}
        not="totalVolumeUsd"
      />
      <OlcumSatiri
        etiket="Dolaşımdaki arz"
        deger={
          coin.circulatingSupplyAdet == null ? EMPTY : formatCompact(coin.circulatingSupplyAdet)
        }
        not="circulatingSupplyAdet — adet"
      />
      {/* `null` burada "sınırsız" — ölçüm eksiği DEĞİL. */}
      <OlcumSatiri
        etiket="Azami arz"
        deger={coin.maxSupplyAdet === null ? 'sınırsız' : formatCompact(coin.maxSupplyAdet)}
        not="maxSupplyAdet"
      />
      <OlcumSatiri
        etiket="Zirve (ATH)"
        deger={coin.athUsd == null ? EMPTY : formatPrice(coin.athUsd, 'USD')}
        not="athUsd"
      />
      <OlcumSatiri
        etiket="Zirve tarihi"
        deger={formatGunAyYilMs(coin.athTs)}
        not="athTs — ms epoch, birim dönüşümü lib/format.ts'te"
      />
      <OlcumSatiri
        etiket="Zirveden uzaklık"
        deger={coin.athChangePct == null ? EMPTY : formatPercent(coin.athChangePct)}
        isaret={coin.athChangePct == null ? null : coin.athChangePct < 0 ? '▼' : '▲'}
        not="athChangePct — ucun verdiği alan, hesaplanmadı"
      />
      {/* SORULMADIYSA satır yok: olmayan ölçüme "ölçemedim" denmez. */}
      {baskinlikPct === undefined ? null : (
        <OlcumSatiri
          etiket="Pazar baskınlığı"
          deger={baskinlikPct == null ? EMPTY : formatPercent(baskinlikPct)}
          not="kuresel.market_cap_percentage — yüzde puan"
        />
      )}

      <View style={styles.not}>
        <Text style={[type.micro, { color: colors.textFaint }]}>
          {'Alanlar uçtan geldiği gibi; bu kart hiçbir oran türetmiyor.'}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  // SALT SUNUM — hesap yok.
  not: { marginTop: space.sm },
});
