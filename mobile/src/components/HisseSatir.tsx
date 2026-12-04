// =====================================================================
//  HİSSE SATIRI — önizlemedeki `.r` hisse satırı             (Konsept B / native)
// ---------------------------------------------------------------------
//  NE: sembol · ad/alt metin · (fiyat) · (değişim) · (skor) tek satır,
//  üstte ince çizgi. docs/tanitim/process-us.html `.r` CSS'i birebir:
//  padding 9 0, aralık 8; `.s` mono 600 13 / 48 · `.nm` 12 dim ·
//  `.p` mono 12 · `.c` mono 11 / 58 · `.sc` mono 600 12 / 28.
//
//  NEDEN ORTAK: aynı satır Lists, Search, Discover, Today ekranlarında
//  tekrar ediyor; her ekran kendi kopyasını yazarsa önizlemeden kayar.
//
//  BURADA HESAP YOK: metinler çağırandan BİÇİMLENMİŞ gelir. Verilmeyen
//  sütun çizilmez; `null` gelen sütun '—' basar (ölçülmedi, 0 değil).
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { hitSlopMin, numeric, useTheme } from '@/theme';

export type HisseSatirProps = {
  sym: string;
  nm?: string | null;
  /** Fiyat metni (biçimli). `undefined` → sütun yok, `null` → '—'. */
  p?: string | null;
  /** Değişim metni (biçimli) ve yönü. */
  c?: string | null;
  cYon?: 'pos' | 'neg' | null;
  /** Skor metni (biçimli). */
  sc?: string | null;
  /** Sağda serbest içerik (ör. pazar etiketi). */
  sag?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function HisseSatir({
  sym,
  nm,
  p,
  c,
  cYon,
  sc,
  sag,
  onPress,
  accessibilityLabel,
}: HisseSatirProps) {
  const { colors } = useTheme();
  const icerik = (
    <>
      <Text style={[styles.s, { color: colors.text }]} numberOfLines={1}>
        {sym}
      </Text>
      <Text style={[styles.nm, { color: colors.textDim }]} numberOfLines={1}>
        {nm || '—'}
      </Text>
      {p !== undefined ? (
        <Text style={[styles.p, { color: colors.text }]} numberOfLines={1}>
          {p ?? '—'}
        </Text>
      ) : null}
      {c !== undefined ? (
        <Text
          style={[
            styles.c,
            {
              color:
                cYon === 'pos'
                  ? colors.positive
                  : cYon === 'neg'
                    ? colors.negative
                    : colors.textDim,
            },
          ]}
          numberOfLines={1}>
          {c ?? '—'}
        </Text>
      ) : null}
      {sc !== undefined ? (
        <Text style={[styles.sc, { color: colors.text }]} numberOfLines={1}>
          {sc ?? '—'}
        </Text>
      ) : null}
      {sag ?? null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.r, { borderTopColor: colors.border }]}>{icerik}</View>;
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.r,
        { borderTopColor: colors.border },
        pressed && { opacity: 0.55 },
      ]}>
      {icerik}
    </Pressable>
  );
}

// APPLE TURU: SF Pro + tabular rakam (Borsa uygulaması gibi), saç teli
// ayırıcı, en az 44pt dokunma yüksekliği, basınca hafif soluklaşma.
const styles = StyleSheet.create({
  r: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: hitSlopMin,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  s: { minWidth: 52, fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  nm: { flex: 1, minWidth: 0, fontSize: 13 },
  p: { fontSize: 14, textAlign: 'right', ...numeric },
  c: { width: 62, fontSize: 13, textAlign: 'right', ...numeric },
  sc: { width: 30, fontSize: 14, fontWeight: '700', textAlign: 'right', ...numeric },
});
