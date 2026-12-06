// =====================================================================
//  KEYNOTE DİLİ — ışık öğeleri   (2026-12-06)
// ---------------------------------------------------------------------
//  PROcess tasarım dilinin üç kuralı (bkz. theme/colors.ts başlığı):
//   1. SAHNE KARANLIK — zemin gerçek siyah; ışığı yalnız içerik taşır.
//   2. TEK KAHRAMAN — ekran başına bir büyük cümle (type.hero) ve onun
//      altında gökyüzü çizgisi (process-us `.sky`).
//   3. IŞIK ANLAM TAŞIMAZ — parıltı ve geçiş yalnız SAHNE içindir;
//      hiçbir fiyat/sinyal bu renklerle boyanmaz (renk = pos/neg/dawn).
//
//  NEDEN SVG: yeni bağımlılık yok; react-native-svg zaten paketli
//  (TabIkon) ve LinearGradient/RadialGradient web + iOS'ta aynı çizer.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';

/**
 * Gökyüzü çizgisi: gece → vurgu → şafak → saydam. Kahraman başlığın
 * altındaki "ufuk". Kalınlık 2pt; uzunluk kabın genişliği.
 */
export function GokCizgisi({
  kalinlik = 2,
  ufuk = false,
  style,
}: {
  kalinlik?: number;
  /**
   * "First light" ufku (2026-12-06 resmi tema): iki ucu saydam,
   * indigo %25 → altın %70. Başlık altındaki TEK ufuk çizgisi.
   */
  ufuk?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const id = `gok${useId().replace(/:/g, '')}`;
  const [a, b, c, d] = colors.sky;
  return (
    <View style={[{ height: kalinlik }, style]} importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={kalinlik} preserveAspectRatio="none">
        <Defs>
          {ufuk ? (
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={colors.vurgu} stopOpacity={0} />
              <Stop offset="0.25" stopColor={colors.vurgu} />
              <Stop offset="0.7" stopColor={colors.dawn} />
              <Stop offset="1" stopColor={colors.dawn} stopOpacity={0} />
            </LinearGradient>
          ) : (
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={a} />
              <Stop offset="0.4" stopColor={b} />
              <Stop offset="0.66" stopColor={c} />
              <Stop offset="0.82" stopColor={d} />
              <Stop offset="1" stopColor={d} stopOpacity={0} />
            </LinearGradient>
          )}
        </Defs>
        <Rect x="0" y="0" width="100%" height={kalinlik} rx={kalinlik / 2} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/**
 * Sahne ışığı: kahraman başlığın arkasında, ekranın üstünden süzülen
 * yumuşak mavi hale + sağda şafak sızıntısı. Dokunma almaz, okuyucuya
 * görünmez. Yükseklik sabit; genişlik ekran.
 */
export function SahneIsigi({ yukseklik = 340 }: { yukseklik?: number }) {
  const { colors } = useTheme();
  const id = useId().replace(/:/g, '');
  return (
    <View
      pointerEvents="none"
      style={[styles.isik, { height: yukseklik }]}
      importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={`m${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.vurgu} stopOpacity={0.34} />
            <Stop offset="0.5" stopColor={colors.vurgu} stopOpacity={0.1} />
            <Stop offset="1" stopColor={colors.vurgu} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`s${id}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.dawn} stopOpacity={0.2} />
            <Stop offset="1" stopColor={colors.dawn} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx="30" cy="0" rx="75" ry="70" fill={`url(#m${id})`} />
        <Ellipse cx="96" cy="4" rx="40" ry="34" fill={`url(#s${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  isik: { position: 'absolute', top: 0, left: 0, right: 0 },
});
