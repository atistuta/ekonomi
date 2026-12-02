// =====================================================================
//  🥇 MADEN FİYATLARI — /api/kur + /api/yfin                 (APP=WEB)
// ---------------------------------------------------------------------
//  NE: TEK madenin ÖLÇÜLEN fiyat alanları YAN YANA: TL tarafı
//  `/api/kur` satırından, ons (vadeli) tarafı `/api/yfin` künyesinden,
//  USD/TRY de yine `/api/kur`tan. Webdeki karşılığı `app.js`
//  `openMetalPage` içindeki fiyat bloğu.
//
//  ── SALT PROPS ────────────────────────────────────────────────────
//  Bu kart İSTEK YAPMAZ. İki gövde de ekranın kendi çağrılarından
//  geliyor (`src/app/metal/[anahtar].tsx`): `fetchKur([anahtar,'USD'])`
//  ve `fetchYfin([ysym], { deep: false })`. Kart kendi isteğini
//  yapsaydı AYNI iki uç İKİ KEZ çağrılır, iki ayrı "ölçüldü" ânı
//  doğardı. Kalıp `analiz/MetalKart` ve `detay/TeknikKart` ile aynı.
//
//  ── WEBDEKİ TÜRETME BİLİNÇLİ OLARAK YOK ───────────────────────────
//  Web `fillMetalBreak` içinde ons fiyatını dolarla ve troy ons gram
//  karşılığıyla çarpıp "ima edilen gram" üretiyor, sonra gerçek gram
//  ile arasındaki SAPMAYI cümleye çeviriyor. Burada İKİSİ DE YOK:
//    · `impliedGram = ons * usd / TROY_OZ_G` bir TÜREV ORAN; native'de
//      yasak (`api/yfin.ts`: "(price - lo) / (hi - lo) bir TUREV ORAN
//      — native'de yasak").
//    · Sapma cümlesi o türevin ÜSTÜNE kurulu bir yorum; türev yoksa
//      cümle de olamaz. Uydurmak yerine ÜÇ ÖLÇÜLEN SAYI yan yana
//      basılıyor, karşılaştırmayı okuyan yapıyor.
//  Webdeki "🌍 Makro Rejim" paneli de burada yok: o panel mobilin
//  hiçbir yerde ÖLÇMEDİĞİ bir rejim gövdesine dayanıyor.
//
//  ── BİRİM İDDİASI YOK ─────────────────────────────────────────────
//  `analiz/MetalKart` başlığındaki kural burada da geçerli: `/api/yfin`
//  yalnız `currency` veriyor; "ons" sözü vadeli sözleşmenin KENDİ adı
//  (GC=F/SI=F/PL=F) üzerinden yazılıyor, fiyatın birimi uçtan gelen
//  `currency` ile basılıyor. TL tarafında birim ALAN ADINDA: `...Try`.
//
//  ── NULL'LARIN ANLAMI ─────────────────────────────────────────────
//  `/api/kur`: üst kaynakta OLMAYAN kod gövdede HİÇ görünmüyor ve bu
//  `tam`ı DÜŞÜRMÜYOR (`types.ts` KurResponse). O yüzden satır `null`
//  geldiğinde "ölçülemedi" basılıyor, `0` ASLA yazılmıyor.
//  `/api/yfin`: `ok: false` → SEMBOL DIŞINDA HİÇBİR ALAN GELMEZ; o
//  dalda tek tek alan basmak yerine tek bir dürüst satır yazılıyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from 'react-native';

import type { KurSatir, YfinKunye } from '@/api';
import { Card, OlcumBaslik, OlcumSatiri, Pill } from '@/components';
import { EMPTY, formatPercent, formatPrice } from '@/lib/format';
import { space, type, useTheme } from '@/theme';

export type MetalFiyatKartProps = {
  /** Görünen maden adı ("Gram altın") — çağıran veriyor, çevrilmiyor. */
  madenAdi: string;
  /** Vadeli sözleşme sembolü ("GC=F") — birim iddiası yerine ad. */
  vadeliSembol: string;
  /**
   * `/api/kur` içinde madenin KENDİ kodunun satırı (`gram-altin` ·
   * `gumus` · `platin`). `null` → üst kaynak o kodu göndermedi.
   */
  gramSatir: KurSatir | null;
  /** `/api/kur` USD satırı. `null` → gönderilmedi. */
  usdSatir: KurSatir | null;
  /**
   * `/api/yfin` künyesi (`deep: false` ile istenmiş). `null` →
   * künye hiç gelmedi; `ok: false` → ölçülemedi.
   */
  kunye: YfinKunye | null;
  /** Üst kaynağın kendi güncelleme dizgesi, OLDUĞU GİBİ. */
  guncellemeMetni?: string | null;
};

export function MetalFiyatKart({
  madenAdi,
  vadeliSembol,
  gramSatir,
  usdSatir,
  kunye,
  guncellemeMetni,
}: MetalFiyatKartProps) {
  const { colors } = useTheme();

  const deg = gramSatir?.degisimPct ?? null;
  const yon = deg == null ? null : deg > 0 ? '▲' : deg < 0 ? '▼' : '→';
  const renk =
    deg == null ? undefined : deg > 0 ? colors.positive : deg < 0 ? colors.negative : undefined;

  // `fiyatTry` satış yoksa alışa düşüyor; HANGİSİ olduğu yazılı
  // (`types.ts` KurSatir). O etiketi gizlemek iki ölçümü karıştırmak
  // olurdu.
  const kaynakNotu =
    gramSatir?.fiyatKaynak === 'satis'
      ? 'fiyatTry — satış'
      : gramSatir?.fiyatKaynak === 'alis'
        ? 'fiyatTry — ALIŞ (satış gelmedi)'
        : 'fiyatTry';

  const kunyeOk = Boolean(kunye?.ok);
  const birim = kunye?.currency ?? null;

  return (
    <Card
      title="💰 Fiyatlar"
      subtitle={madenAdi + ' — ölçülen sayılar yan yana, türetme yok'}
      right={<Pill label="skora girmez" tone="info" glyph={null} size="sm" />}
    >
      <OlcumBaslik baslik="TL tarafı — /api/kur" />
      {gramSatir == null ? (
        <OlcumSatiri
          etiket={madenAdi}
          deger={EMPTY}
          not="üst kaynak bu kodu göndermedi — ölçülemedi"
        />
      ) : (
        <>
          <OlcumSatiri
            etiket={madenAdi}
            deger={gramSatir.fiyatTry == null ? EMPTY : formatPrice(gramSatir.fiyatTry, 'TRY')}
            not={kaynakNotu}
          />
          <OlcumSatiri
            etiket="Günlük değişim"
            deger={deg == null ? EMPTY : formatPercent(deg)}
            isaret={yon}
            renk={renk}
            not="degisimPct — ucun verdiği alan"
          />
          <OlcumSatiri
            etiket="Alış"
            deger={gramSatir.alisTry == null ? EMPTY : formatPrice(gramSatir.alisTry, 'TRY')}
            not="alisTry"
          />
          <OlcumSatiri
            etiket="Satış"
            deger={gramSatir.satisTry == null ? EMPTY : formatPrice(gramSatir.satisTry, 'TRY')}
            not="satisTry"
          />
        </>
      )}

      <OlcumBaslik baslik={'Vadeli sözleşme — /api/yfin · ' + vadeliSembol} />
      {!kunyeOk ? (
        <OlcumSatiri
          etiket={vadeliSembol}
          deger={EMPTY}
          not={kunye == null ? 'künye gelmedi — ölçülemedi' : 'ok:false — künye ölçülemedi'}
        />
      ) : (
        <>
          {/* Birim UÇTAN: "ons" demiyoruz, sözleşmenin adı ve `currency`. */}
          <OlcumSatiri
            etiket="Sözleşme fiyatı"
            deger={kunye?.price == null ? EMPTY : formatPrice(kunye.price, birim ?? undefined)}
            not={birim == null ? 'price — birim alanı gelmedi' : 'price · currency=' + birim}
          />
          <OlcumSatiri
            etiket="52 hafta tepe"
            deger={
              kunye?.fiftyTwoWeekHigh == null
                ? EMPTY
                : formatPrice(kunye.fiftyTwoWeekHigh, birim ?? undefined)
            }
            not="fiftyTwoWeekHigh"
          />
          <OlcumSatiri
            etiket="52 hafta dip"
            deger={
              kunye?.fiftyTwoWeekLow == null
                ? EMPTY
                : formatPrice(kunye.fiftyTwoWeekLow, birim ?? undefined)
            }
            not="fiftyTwoWeekLow — bant konumu HESAPLANMIYOR"
          />
        </>
      )}

      <OlcumBaslik baslik="Kur — /api/kur" />
      <OlcumSatiri
        etiket="USD/TRY"
        deger={
          usdSatir?.fiyatTry == null ? EMPTY : formatPrice(usdSatir.fiyatTry, 'TRY')
        }
        not={usdSatir == null ? 'USD satırı gelmedi — ölçülemedi' : 'USD · fiyatTry'}
      />

      <View style={styles.not}>
        <Text style={[type.micro, { color: colors.textFaint }]}>
          {'Üç sayı AYRI ölçüm: TL fiyatı serbest piyasadan, sözleşme fiyatı Yahoo’dan. ' +
            'Aralarındaki fark burada ORANA ÇEVRİLMİYOR.'}
        </Text>
        {guncellemeMetni ? (
          <Text style={[type.micro, { color: colors.textFaint, marginTop: space.xs }]}>
            {'Kur kaynağının kendi damgası: ' + guncellemeMetni}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  // SALT SUNUM — hesap yok.
  not: { marginTop: space.sm },
});
