// =====================================================================
//  ScoreGauge — 0-100 skor göstergesi                 (FAZ 1 / native)
// ---------------------------------------------------------------------
//  NE: motorun 0-100 skorunu sayı + dolgu çubuğu olarak gösterir.
//
//  NEDEN SKORU HESAPLAMAZ: yol haritasının değişmez kuralı — "Motor /
//  skor / bileşke dokunulmaz". Bu komponent bir GÖSTERGE: aldığı sayıyı
//  basar, türetmez, yuvarlamaz (yuvarlama `formatScore`'da, tek yerde).
//
//  NEDEN BANT ETİKETİNİ KENDİSİ UYDURMAZ: 72 skorun "Güçlü" mü "Alım"
//  mı olduğu MOTORUN kararı (`taBand` ve bileşke matrisi). Burada bir
//  eşik tablosu tutmak, aynı skorun webde "Nötr" native'de "İyi"
//  görünmesine yol açardı — tam olarak `tests/parity.mjs`'in
//  engellemeye çalıştığı ayrışma. Bu yüzden `band` metni DIŞARIDAN
//  (API'den) gelir; gelmezse etiket HİÇ basılmaz, yalnız sayı durur.
//
//  NEDEN ÇUBUK RENGİ YİNE DE KADEMELİ: renk burada bir YARGI değil,
//  okunabilirlik yardımı — ve sayı her zaman yanında duruyor, yani
//  anlam renge bağlı değil (renk körü kuralı).
//
//  NEDEN ŞERİT (Konsept B, 2026-12-04): dolgu çubuğu yerine önizlemedeki
//  "vade şeridi" — kırmızı→nötr→yeşil sabit bir ölçek üstünde TEK işaret.
//  Ölçek her skorda aynı, değişen yalnız işaretin yeri; 0·50·100 mono
//  etiketleri ölçeği okutur. Renk YARGI değil konum yardımı.
//
//  NEDEN DİLİMLİ GEÇİŞ, GRADYAN DEĞİL: gradyan `expo-linear-gradient` ya
//  da SVG ister — yeni bağımlılık yasak. 24 düz dilim gözle gradyandan
//  ayırt edilmiyor. Dilim rengi ara-değer (renk karışımı) — skor DEĞİL.
// =====================================================================

import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { formatScore } from '@/lib/format';
import { aile, numeric, space, toneColors, type, type Tone, useTheme } from '@/theme';

export type ScoreGaugeProps = {
  /** 0-100. `null` → ölçülemedi; sıfır GÖSTERİLMEZ, tire gösterilir. */
  score: number | null | undefined;
  /** Neyin skoru — "Teknik", "Temel", "Bileşke". */
  caption?: string;
  /** Motorun bant metni. Verilmezse etiket basılmaz (başlıktaki gerekçe). */
  band?: string;
  /** Bant etiketinin tonunu dışarıdan sabitle; verilmezse nötr. */
  tone?: Tone;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
};

const DILIM = 24;

/** '#RRGGBB' → [r,g,b]; başka biçimde null (o dilim düz orta renk alır). */
function rgb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function karis(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  if (!x || !y) return t < 0.5 ? a : b;
  const k = (i: number) => Math.round(x[i] + (y[i] - x[i]) * t);
  return `rgb(${k(0)}, ${k(1)}, ${k(2)})`;
}

export function ScoreGauge({ score, caption, band, tone, size = 'md', style }: ScoreGaugeProps) {
  const { colors } = useTheme();
  const measured = typeof score === 'number' && Number.isFinite(score);
  // İşaret konumu için 0-100'e kıstır — motor dışı bir değer gelse bile
  // düzen bozulmasın. Basılan sayı kıstırılmaz (formatScore).
  const pct = measured ? Math.max(0, Math.min(100, score)) : 0;
  const bandRengi = tone ? toneColors(colors, tone).fg : colors.textDim;
  const numberStyle = size === 'sm' ? type.title : type.numberLarge;

  const dilimler = Array.from({ length: DILIM }, (_, i) => {
    const t = (i + 0.5) / DILIM;
    return t < 0.5
      ? karis(colors.negative, colors.borderStrong, t * 2)
      : karis(colors.borderStrong, colors.positive, (t - 0.5) * 2);
  });

  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.topRow}>
        <View style={styles.numberRow}>
          <Text
            style={[numberStyle, { color: measured ? colors.text : colors.textFaint }]}
            accessibilityLabel={
              measured ? `${caption ?? 'Score'} ${formatScore(score)} / 100` : 'Score unavailable'
            }>
            {formatScore(score)}
          </Text>
          <Text style={[type.small, styles.outOf, { color: colors.textFaint }]}>/100</Text>
        </View>
        {band ? (
          <Text style={[type.smallBold, { color: bandRengi }]} numberOfLines={1}>
            {band}
          </Text>
        ) : null}
      </View>

      <View style={styles.serit} importantForAccessibility="no-hide-descendants">
        <View style={[styles.olcek, { opacity: measured ? 1 : 0.35 }]}>
          {dilimler.map((renk, i) => (
            <View key={i} style={[styles.dilim, { backgroundColor: renk }]} />
          ))}
        </View>
        {measured ? (
          <View style={[styles.isaret, { left: `${pct}%`, backgroundColor: colors.text }]} />
        ) : null}
      </View>
      <View style={styles.etiketler} importantForAccessibility="no-hide-descendants">
        {['0', '50', '100'].map((e) => (
          <Text key={e} style={[styles.etiket, { color: colors.textFaint }]}>
            {e}
          </Text>
        ))}
      </View>

      {caption ? (
        <Text style={[type.micro, { color: colors.textDim }]}>
          {caption}
          {measured ? '' : ' — unavailable'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: space.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  numberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.xxs,
  },
  outOf: {
    // Sayıyı taşıyan satırda "/100" ikincil kalsın.
    marginBottom: 2,
  },
  serit: {
    height: 22,
    justifyContent: 'center',
  },
  olcek: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  dilim: { flex: 1 },
  isaret: {
    position: 'absolute',
    top: 0,
    width: 2,
    height: 22,
    marginLeft: -1,
    borderRadius: 1,
  },
  etiketler: { flexDirection: 'row', justifyContent: 'space-between' },
  etiket: { fontFamily: aile.mono, fontSize: 9, lineHeight: 12, ...numeric },
});
