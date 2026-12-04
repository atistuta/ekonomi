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
      style={[styles.kok, { borderBottomColor: colors.border }]}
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
                : { borderColor: colors.border },
            ]}>
            <Text style={[styles.yazi, { color: secili ? colors.bg : colors.textDim }]}>
              {etiket(k)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  kok: { flexGrow: 0, flexShrink: 0, borderBottomWidth: 1 },
  icerik: { gap: 6, paddingTop: 6, paddingBottom: 8, paddingHorizontal: gutter },
  hap: { paddingVertical: 5, paddingHorizontal: 11, borderRadius: radius.pill, borderWidth: 1 },
  yazi: { fontSize: 12, lineHeight: 16 },
});
