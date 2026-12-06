// =====================================================================
//  TEMA VİTRİNİ — First light / Discover                (2026-12-06)
// ---------------------------------------------------------------------
//  NE: önizleme `discover()` ekranı: üstte büyük tema kartı (radius 28,
//  çivit→altın şafak degradesi), altında 2 sütun tema ızgarası.
//
//  VERİ: YALNIZ `/api/radar` sözlüğü (RadarKart'ın okuduğu aynı uç):
//  tema adı + dokunduğu sektörler + ▲/▼ yön etiketi. Önizlemedeki
//  "24 stocks · 31 stories", "updated 9:30 ET" ve tema kıvılcımları
//  ÖLÇÜLMÜYOR → basılmıyor. Kahraman kart "Theme of the day" DEMİYOR:
//  uç sıralama döndürmüyor, ilk tema sözlük sırasıdır ("Theme radar").
//
//  ÇEVİRİ YALNIZ GÖRÜNTÜ: uç etiketleri Türkçe döndürüyor; ABD/EN
//  pivotu için anahtar → İngilizce ad sözlüğü burada. Sözlükte olmayan
//  anahtar UÇTAN GELDİĞİ GİBİ basılır (uydurma yok). Sayı/hesap yok;
//  "4 sectors · ▲3 ▼1" yalnız sözlük kalemlerinin sayımıdır.
//
//  Bu bir al/sat işareti DEĞİL: yön, motor sözlüğündeki etiket.
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { fetchRadar, useIstek, type RadarTema } from '@/api';
import { aile, useTheme } from '@/theme';

/** Tema anahtarı → İngilizce görünen ad (yalnız görüntü). */
const TEMA_EN: Record<string, string> = {
  hormuz: 'Hormuz & oil supply',
  war: 'Wars & geopolitics',
  trump: 'Tariffs & trade',
  musk: 'Musk: Tesla & SpaceX',
  fed: 'Fed rate decisions',
  gold: 'Gold & safe havens',
  ai: 'AI & the chip race',
  oil: 'OPEC & oil prices',
};

/** Sektör anahtarı → İngilizce kısa ad (yalnız görüntü). */
const SEKTOR_EN: Record<string, string> = {
  energy: 'Energy',
  defense: 'Defense',
  tech: 'Tech',
  semis: 'Semis',
  clean: 'Clean energy',
  gold: 'Gold',
  banks: 'Banks',
  staples: 'Staples',
  auto: 'Autos',
  reit: 'REITs',
  utilities: 'Utilities',
  space: 'Space',
  biotech: 'Biotech',
  industrials: 'Industrials',
  intl: 'International',
  software: 'Software',
  crypto: 'Crypto',
  materials: 'Materials',
};

/** Izgara vurgu renkleri — önizlemedeki dört ton, sırayla döner. */
const VURGU = ['#F0B24A', '#7B96FF', '#45C493', '#C9A6FF'] as const;

/** RadarKart da aynı sözlüğü kullanır (tek kaynak). */
export const temaAdi = (t: RadarTema) => TEMA_EN[t.anahtar] ?? (t.etiket || t.anahtar);
export const sektorAdi = (k: string) => SEKTOR_EN[k] ?? k;
/** Sözlükte İngilizce adı var mı (yoksa uç etiketi kullanılır). */
export const sektorEnVar = (k: string) => k in SEKTOR_EN;
const ok = (yon: string) => (yon === 'up' ? '▲' : yon === 'down' ? '▼' : '');

function sayim(t: RadarTema) {
  const e = t.etkiler ?? [];
  return {
    n: e.length,
    yukari: e.filter(([, y]) => y === 'up').length,
    asagi: e.filter(([, y]) => y === 'down').length,
  };
}

export function TemaVitrini() {
  const { colors } = useTheme();
  const cagri = useCallback((signal: AbortSignal) => fetchRadar({ signal }), []);
  // Anahtar RadarKart'ın "seçimsiz" anahtarıyla aynı: aynı istek.
  const { durum, veri } = useIstek(cagri, 'radar:');
  const temalar = veri?.temalar ?? [];
  if (durum !== 'veri' || !temalar.length) return null;

  const [kahraman, ...diger] = temalar;
  const ks = sayim(kahraman);

  return (
    <View style={styles.kok}>
      {/* ── Kahraman tema kartı ─────────────────────────────────── */}
      <View
        accessible
        accessibilityLabel={`Theme radar: ${temaAdi(kahraman)}. ${ks.n} sectors. ${(kahraman.etkiler ?? [])
          .map(([k, y]) => `${sektorAdi(k)} ${y === 'up' ? 'up' : 'down'}`)
          .join(', ')}.`}
        style={styles.kahraman}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 358 220">
          <Defs>
            <LinearGradient id="tv-kahraman" x1="0" y1="0" x2="0.55" y2="1">
              <Stop offset="0" stopColor="#1B2540" />
              <Stop offset="0.45" stopColor="#2B3A78" />
              <Stop offset="1" stopColor="#B97C2A" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="358" height="220" fill="url(#tv-kahraman)" />
          {/* Dekoratif ufuk eğrileri — veri DEĞİL. */}
          <Path d="M0 160 C80 140 120 110 180 120 S280 70 358 50" fill="none" stroke="#F2C46B" strokeWidth={2} opacity={0.35} />
          <Path d="M0 195 C90 180 150 165 210 170 S300 135 358 115" fill="none" stroke="#FFFFFF" strokeWidth={1} opacity={0.18} />
        </Svg>
        <View style={styles.kahramanUst}>
          <Text style={styles.kahramanEtiket}>Theme radar</Text>
          <View style={styles.kahramanHap}>
            <Text style={styles.kahramanHapYazi}>
              {ks.n} {ks.n === 1 ? 'sector' : 'sectors'}
            </Text>
          </View>
        </View>
        <View style={styles.kahramanAlt}>
          <Text style={styles.kahramanBaslik} numberOfLines={2}>
            {temaAdi(kahraman)}
          </Text>
          <Text style={styles.kahramanAcik}>
            Sectors this theme touches in the engine lexicon — a direction label, not a signal.
          </Text>
          <View style={styles.cipler}>
            {(kahraman.etkiler ?? []).map(([k, y], i) => (
              <View key={k + i} style={styles.kahramanCip}>
                <Text style={styles.kahramanCipYazi}>
                  {ok(y)} {sektorAdi(k)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* ── Diğer temalar ───────────────────────────────────────── */}
      {diger.length ? (
        <>
          <Text style={[styles.bolumBaslik, { color: colors.text }]} accessibilityRole="header">
            More themes
          </Text>
          <View style={styles.izgara}>
            {diger.map((t, i) => {
              const s = sayim(t);
              const renk = VURGU[i % VURGU.length];
              const id = 'tv-' + t.anahtar;
              return (
                <View
                  key={t.anahtar}
                  accessible
                  accessibilityLabel={`${temaAdi(t)}. ${s.n} sectors, ${s.yukari} up, ${s.asagi} down.`}
                  style={[styles.karo, { borderColor: colors.border, backgroundColor: colors.bgCard }]}>
                  <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <Defs>
                      <LinearGradient id={id} x1="0" y1="0" x2="0.3" y2="1">
                        <Stop offset="0" stopColor={renk} stopOpacity={0.22} />
                        <Stop offset="0.75" stopColor={renk} stopOpacity={0} />
                      </LinearGradient>
                    </Defs>
                    <Rect x="0" y="0" width="100" height="100" fill={`url(#${id})`} />
                  </Svg>
                  <Text style={[styles.karoAd, { color: colors.text }]} numberOfLines={2}>
                    {temaAdi(t)}
                  </Text>
                  <View style={[styles.karoCizgi, { backgroundColor: renk }]} />
                  <Text style={[styles.karoAlt, { color: colors.textDim }]} numberOfLines={2}>
                    {s.n} {s.n === 1 ? 'sector' : 'sectors'} ·{' '}
                    <Text style={[styles.karoMono, { color: colors.text }]}>
                      {(t.etkiler ?? [])
                        .slice(0, 3)
                        .map(([k, y]) => `${ok(y)}${sektorAdi(k)}`)
                        .join(' ')}
                    </Text>
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      ) : null}
    </View>
  );
}

const BEYAZ = '#FFFFFF';

const styles = StyleSheet.create({
  kok: { gap: 12 },
  kahraman: {
    minHeight: 220,
    borderRadius: 28,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: 20,
    justifyContent: 'space-between',
    gap: 16,
    backgroundColor: '#1B2540',
  },
  kahramanUst: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kahramanEtiket: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#F2C46B',
  },
  kahramanHap: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.28)' },
  kahramanHapYazi: { fontSize: 12, lineHeight: 16, fontWeight: '600', color: BEYAZ },
  kahramanAlt: { gap: 6 },
  kahramanBaslik: { fontSize: 28, lineHeight: 32, fontWeight: '800', letterSpacing: -0.56, color: BEYAZ },
  kahramanAcik: { fontSize: 14, lineHeight: 20, color: 'rgba(255,255,255,0.85)' },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  kahramanCip: { paddingVertical: 5, paddingHorizontal: 9, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.16)' },
  kahramanCipYazi: { fontSize: 13, lineHeight: 17, fontWeight: '700', color: BEYAZ },
  bolumBaslik: { fontSize: 20, lineHeight: 25, fontWeight: '700', marginTop: 8 },
  izgara: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  karo: {
    flexBasis: '47%',
    flexGrow: 1,
    minWidth: 0,
    padding: 14,
    gap: 8,
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth * 2,
    overflow: 'hidden',
  },
  karoAd: { fontSize: 15, lineHeight: 19, fontWeight: '700' },
  karoCizgi: { height: 2, width: 40, borderRadius: 1 },
  karoAlt: { fontSize: 12, lineHeight: 17 },
  karoMono: { fontFamily: aile.mono, fontSize: 12 },
});
