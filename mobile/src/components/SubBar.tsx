// =====================================================================
//  ALT SEKME ÇUBUĞU — önizlemedeki `.subbar`          (Konsept B / native)
// ---------------------------------------------------------------------
//  NE: sekmenin alt sayfaları için yatay kaydırılan hap düğmeler.
//  Seçili hap ters renk (zemin = metin rengi), diğerleri ince çerçeve.
//
//  NEDEN SEKMENİN İÇİNDE DURUM, ROTA DEĞİL: 5'li alt menü sabit; alt
//  sayfalar ayrı rota olsaydı geri tuşu alt sayfalar arasında gezinirdi.
//  Önizlemede de alt sayfa geçişi geçmişe yazılmıyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { gutter, radius, useTheme } from '@/theme';

export type SubBarProps<K extends string> = {
  /** Sıralı alt sayfa anahtarları. */
  subs: readonly K[];
  /** Seçili anahtar. */
  sub: K;
  /** Anahtar → görünen ad. */
  etiket: (k: K) => string;
  onSub: (k: K) => void;
};

export function SubBar<K extends string>({ subs, sub, etiket, onSub }: SubBarProps<K>) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.kok}
      contentContainerStyle={styles.icerik}
      accessibilityRole="tablist">
      {subs.map((k) => {
        const secili = k === sub;
        return (
          <Pressable
            key={k}
            onPress={() => onSub(k)}
            accessibilityRole="tab"
            accessibilityState={{ selected: secili }}
            hitSlop={6}
            style={[
              styles.hap,
              secili
                ? { backgroundColor: colors.text, borderColor: colors.text }
                : { backgroundColor: 'transparent', borderColor: colors.border },
            ]}>
            <Text
              style={[
                styles.yazi,
                secili && styles.yaziSecili,
                { color: secili ? colors.bg : colors.text, opacity: secili ? 1 : 0.8 },
              ]}>
              {etiket(k)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// KEYNOTE: seçili kapsül = ışıklı dolgu (metin rengi); diğerleri yalnız
// ışık kılı kenar — siyah sahnede "sönük" durur, seçili olan "yanar".
const styles = StyleSheet.create({
  // FIRST LIGHT (2026-12-06): kapsüller başlığın ufku ALTINDA, gövdenin
  // içinde (kabuk zaten `gutter` verir → burada yatay dolgu yok, taşma
  // kenara kadar kayabilsin diye negatif kenar + iç dolgu).
  kok: { flexGrow: 0, flexShrink: 0, marginHorizontal: -gutter },
  icerik: { gap: 8, paddingTop: 12, paddingBottom: 4, paddingHorizontal: gutter },
  hap: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  yazi: { fontSize: 15, lineHeight: 20, letterSpacing: -0.2, fontWeight: '500' },
  yaziSecili: { fontWeight: '600' },
});
