// =====================================================================
//  Card — içerik kabı                                 (FAZ 1 / native)
// ---------------------------------------------------------------------
//  NE: başlık + (istenirse) sağ yuva + gövde taşıyan yüzey.
//  NEDEN: web'de her bölüm `.card` ile ayrılıyor; native'de de bilgi
//  yoğunluğunu taşıyan birim bu. Tek komponentte durması, kenar/yarıçap/
//  gölge kararlarının 20 ekranda ayrışmasını engelliyor.
//  NEDEN GÖLGE DEĞİL KENAR ÖNCE: koyu mürekkep zeminde gölge görünmez;
//  ayrımı kenar çizgisi yapıyor, gölge yalnız derinlik katıyor
//  (bkz. theme/layout.ts `elevation`).
//
//  APPLE TURU (2026-12-04): iOS "inset grouped" bölüm — başlık kartın
//  DIŞINDA (13pt büyük harf, soluk), gövde yuvarlak (12, sürekli eğri)
//  kart zemininde. İç içe Card ikinci bir kutu çizmez (bağlam bekçisi).
// =====================================================================

import { createContext, useContext, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { gutter, radius, space, type, useTheme } from '@/theme';

export type CardProps = {
  /** Blok başlığı. Yoksa başlık satırı hiç çizilmez. */
  title?: string;
  /** Başlığın altındaki açıklama — "ne + neden"in kullanıcı hâli. */
  subtitle?: string;
  /** Başlık satırının sağ ucu (Pill, sayı, buton). */
  right?: ReactNode;
  children?: ReactNode;
  /** Zemin/köşe çizmeden düz blok (iç içe kullanım, tam genişlik grafik). */
  flush?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** İç içe kartta ikinci yüzey çizilmesin diye. */
const KartIcinde = createContext(false);

export function Card({ title, subtitle, right, children, flush, style }: CardProps) {
  const { colors } = useTheme();
  const icte = useContext(KartIcinde);
  const duz = flush || icte;
  const hasHeader = Boolean(title || subtitle || right);

  return (
    <View style={style}>
      {hasHeader ? (
        <View style={[styles.header, !duz && styles.headerInset]}>
          <View style={styles.headerRow}>
            {title ? (
              <Text
                style={[
                  icte ? styles.h4Ic : type.eyebrow,
                  styles.flex,
                  { color: icte ? colors.textDim : colors.textFaint },
                ]}
                numberOfLines={2}>
                {title}
              </Text>
            ) : (
              <View style={styles.flex} />
            )}
            {right ? <View style={styles.right}>{right}</View> : null}
          </View>
          {subtitle ? (
            <Text style={[type.micro, { color: colors.textFaint }]}>{subtitle}</Text>
          ) : null}
        </View>
      ) : null}
      {children ? (
        <KartIcinde.Provider value={true}>
          <View
            style={[
              styles.body,
              !duz && [
                styles.yuzey,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ],
            ]}>
            {children}
          </View>
        </KartIcinde.Provider>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.xxs, marginBottom: 10 },
  headerInset: { paddingHorizontal: gutter },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  h4Ic: { fontSize: 13, lineHeight: 18, fontWeight: '700', letterSpacing: -0.08 },
  flex: { flex: 1 },
  right: { flexShrink: 0 },
  body: { gap: space.md },
  // KEYNOTE YÜZEYİ: siyah sahnede ışık kıyılı cam levha — kıl kenar
  // (beyazın %9'u) yüzeyi gölgesiz ayırır; köşe 18 sürekli eğri.
  yuzey: {
    borderRadius: radius.lg + 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderCurve: 'continuous',
    paddingHorizontal: gutter,
    paddingVertical: space.lg,
    overflow: 'hidden',
  },
});
