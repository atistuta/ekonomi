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
// =====================================================================

import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { aile, space, type, useTheme } from '@/theme';

export type CardProps = {
  /** Blok başlığı. Yoksa başlık satırı hiç çizilmez. */
  title?: string;
  /** Başlığın altındaki açıklama — "ne + neden"in kullanıcı hâli. */
  subtitle?: string;
  /** Başlık satırının sağ ucu (Pill, sayı, buton). */
  right?: ReactNode;
  children?: ReactNode;
  /** Geriye uyum: blokta zaten iç boşluk yok. */
  flush?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Konsept B blok (önizleme `.blk`): zemin, çerçeve ve köşe YOK. Başlık
 * mono 10 büyük harf, soluk; içerik ekranın kendi hizasında akar.
 * Satır ayrımı içerikteki ince çizgilerle yapılır, kutu ile değil.
 */
export function Card({ title, subtitle, right, children, style }: CardProps) {
  const { colors } = useTheme();
  const hasHeader = Boolean(title || subtitle || right);

  return (
    <View style={[styles.blk, style]}>
      {hasHeader ? (
        <View style={styles.header}>
          <View style={styles.headerRow}>
            {title ? (
              <Text style={[styles.h4, { color: colors.textDim }]} numberOfLines={2}>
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
      {children ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  blk: {},
  header: { gap: space.xxs, marginBottom: 6 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  h4: {
    flex: 1,
    fontFamily: aile.mono,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  flex: { flex: 1 },
  right: { flexShrink: 0 },
  body: { gap: space.md },
});
