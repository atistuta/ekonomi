// =====================================================================
//  📏 DonemSeridi — bir sembolün altı dönemlik değişim şeridi
// ---------------------------------------------------------------------
//  NE: TEK `DegisimSatir` için `/api/degisim`'in altı dönemini (gün içi
//  · 1 · 7 · 30 · 182 · 365 gün) yüzde + REFERANS fiyat olarak basar.
//  Veri ÇEKMEZ — satırı çağıran verir. Burada eşik, ağırlık, formül ya
//  da yorum YOK; sadece ucun döndürdüğü sayı.
//
//  ── NİYE ORTAK KOMPONENT ───────────────────────────────────────────
//  Aynı şerit İKİ yerde gerekiyordu: `bugun/DonemDegisimKarti` (dört
//  sözlük endeksi) ve `detay/DegisimKart` (sayfadaki TEK hisse). Üçlü
//  durum ayrımı (sormadım / ölçemedim / sayı) kopyalanırsa biri
//  düzeltilip öteki unutulur; o yüzden tek gövde.
//
//  ── ÜÇÜNCÜ DURUM ───────────────────────────────────────────────────
//  Dönem alanı gövdede HİÇ YOKSA → o ölçüm İSTENMEDİ, hiçbir şey
//  çizilmiyor. Alan var ama `null` ise → ölçüm İSTENDİ, YAPILAMADI,
//  "ölçülemedi" yazılıyor. Hiçbir durumda `0` basılmıyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from 'react-native';

import {
  DEGISIM_DONEM_ALANLARI,
  DEGISIM_DONEMLER,
  type DegisimDonem,
  type DegisimSatir,
} from '@/api';
import { formatPercent, formatPrice } from '@/lib/format';
import { numeric, space, type, useTheme } from '@/theme';

/** Dönemin ekranda görünen adı. Ad SÖZLÜK, eşik/ağırlık değil. */
export const DONEM_ADI: Readonly<Record<DegisimDonem, string>> = {
  saatlik: 'gün içi',
  gunluk: '1 gün',
  haftalik: '7 gün',
  aylik: '30 gün',
  alti: '182 gün',
  yillik: '365 gün',
};

/** `DegisimSatir` alanından SAYI çıkarır; sayı değilse `null`. */
export function degisimSayisi(x: unknown): number | null {
  return typeof x === 'number' && Number.isFinite(x) ? x : null;
}

export type DonemSeridiProps = {
  satir: DegisimSatir;
  /** Basılacak dönemler; verilmezse ucun altı döneminin tamamı. */
  donemler?: readonly DegisimDonem[];
};

/** Bir satırın bütün dönemleri — sarmalayıcı kart YOK. */
export function DonemSeridi({ satir, donemler = DEGISIM_DONEMLER }: DonemSeridiProps) {
  return (
    <View style={styles.cipler}>
      {donemler.map((d) => (
        <DonemCipi key={d} satir={satir} donem={d} />
      ))}
    </View>
  );
}

/**
 * Tek dönem. ÜÇ DURUM: alan gövdede yok → hiçbir şey çizilmiyor;
 * alan var `null` → "ölçülemedi"; sayı → yüzde + referans fiyat.
 */
export function DonemCipi({ satir, donem }: { satir: DegisimSatir; donem: DegisimDonem }) {
  const { colors } = useTheme();
  const { alan, refAlan } = DEGISIM_DONEM_ALANLARI[donem];

  // "Sormadım" ile "ölçemedim" ayrımı alanın VARLIĞINDAN okunuyor.
  if (!Object.prototype.hasOwnProperty.call(satir, alan)) return null;

  const pct = degisimSayisi(satir[alan]);
  const ref = degisimSayisi(satir[refAlan]);
  const ad = DONEM_ADI[donem];

  if (pct == null) {
    return <Text style={[type.micro, { color: colors.textFaint }]}>{ad + ': ölçülemedi'}</Text>;
  }

  return (
    <View style={styles.donem}>
      <Text style={[type.micro, { color: colors.textDim }]}>{ad}</Text>
      <Text
        style={[
          type.smallBold,
          styles.num,
          // Yön İŞARETLE de taşınıyor: renk tek taşıyıcı değil.
          { color: pct > 0 ? colors.positive : pct < 0 ? colors.negative : colors.text },
        ]}>
        {(pct > 0 ? '▲ ' : pct < 0 ? '▼ ' : '• ') + formatPercent(pct)}
      </Text>
      <Text style={[type.micro, styles.num, { color: colors.textFaint }]}>
        {ref == null ? 'referans ölçülemedi' : 'ref ' + formatPrice(ref, satir.currency)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingTop: space.xs },
  donem: { gap: 0, minWidth: 92 },
  num: {
    // Tanım TEK YERDE: theme/typography.ts → `numeric`.
    ...numeric,
  },
});
