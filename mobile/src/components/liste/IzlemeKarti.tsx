// =====================================================================
//  İZLEME KARTI + ENDEKS KUTULARI — First light / Lists   (2026-12-06)
// ---------------------------------------------------------------------
//  NE: önizleme `lists()` ekranının üst yarısı:
//   • 2 endeks kutusu (S&P 500, Nasdaq) — ad · değer · 1G yüzde
//   • izleme kartı (radius 24): mono sembol · 64×28 kıvılcım · fiyat +
//     yüzde hapı
//
//  VERİ: fiyat ve 1G yüzde `/api/degisim` (fetchDegisim, tek tur, ≤12
//  sembol). Kıvılcım sembol başına `/api/chart` 1mo/1d kapanışları.
//  Russell önizlemede vardı; endeks sözlüğünde YOK → gösterilmiyor,
//  uydurulmuyor. Ölçülmeyen her alan "—"; asla 0.
//
//  BURADA HESAP YOK: yüzde uçtan gelir (`chg1dPct`); kıvılcım yalnız
//  kapanışları ölçekleyip çizer (gösterim, gösterge değil). Renk yalnız
//  yön için (pos/neg).
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fetchChart, fetchDegisim, useIstek, type DegisimSatir } from '@/api';
import { formatPercent, formatPrice } from '@/lib/format';
import { hisseAc } from '@/lib/gezinme';
import { aile, numeric, useTheme } from '@/theme';

/** Uç sınırı: /api/degisim tek turda en çok 12 sembol. */
const AZAMI = 12;

const ENDEKSLER = [
  { sym: '^GSPC', ad: 'S&P 500' },
  { sym: '^IXIC', ad: 'Nasdaq' },
] as const;

function satirBul(satirlar: DegisimSatir[], sym: string, i: number): DegisimSatir | undefined {
  return satirlar.find((s) => s.symbol === sym || s.ysym === sym) ?? satirlar[i];
}

function yon(v: number | null | undefined): 'pos' | 'neg' | null {
  if (typeof v !== 'number' || !Number.isFinite(v) || v === 0) return null;
  return v > 0 ? 'pos' : 'neg';
}

/** Endeks kutuları — 3 sütun ızgaranın ölçülen iki hücresi. */
export function EndeksKutulari() {
  const { colors } = useTheme();
  const cagri = useCallback(
    (signal: AbortSignal) =>
      fetchDegisim(
        ENDEKSLER.map((e) => e.sym),
        { donemler: ['gunluk'], signal },
      ),
    [],
  );
  const { veri } = useIstek(cagri, 'endeks-kutu');
  const satirlar = veri?.satirlar ?? [];

  return (
    <View style={styles.kutular}>
      {ENDEKSLER.map((e, i) => {
        const s = satirBul(satirlar, e.sym, i);
        const ok = s?.ok === true;
        const pct = ok ? s?.chg1dPct : null;
        const y = yon(pct);
        return (
          <View
            key={e.sym}
            accessible
            accessibilityLabel={`${e.ad} ${formatPrice(ok ? s?.price : null)} ${formatPercent(pct)}`}
            style={[styles.kutu, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <Text style={[styles.kutuAd, { color: colors.textDim }]} numberOfLines={1}>
              {e.ad}
            </Text>
            <Text style={[styles.kutuDeger, { color: colors.text }]} numberOfLines={1}>
              {formatPrice(ok ? s?.price : null)}
            </Text>
            <Text
              style={[
                styles.kutuYuzde,
                { color: y === 'pos' ? colors.positive : y === 'neg' ? colors.negative : colors.textDim },
              ]}>
              {formatPercent(pct)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

/** Yüzde hapı — min 68 genişlik, yön rengi %14 zemin. */
export function PctHap({ deger }: { deger: number | null | undefined }) {
  const { colors } = useTheme();
  const y = yon(deger);
  const renk = y === 'pos' ? colors.positive : y === 'neg' ? colors.negative : colors.textDim;
  const zemin = y === 'pos' ? colors.positiveSoft : y === 'neg' ? colors.negativeSoft : colors.neutralSoft;
  return (
    <View style={[styles.hap, { backgroundColor: zemin }]}>
      <Text style={[styles.hapYazi, { color: renk }]}>{formatPercent(deger)}</Text>
    </View>
  );
}

/** 64×28 kıvılcım — 1 aylık günlük kapanışlar. Veri yoksa boş alan. */
function Kivilcim({ sym }: { sym: string }) {
  const { colors } = useTheme();
  const cagri = useCallback(
    (signal: AbortSignal) =>
      fetchChart(sym, { range: '1mo', interval: '1d', signal }),
    [sym],
  );
  const { veri } = useIstek(cagri, 'kiv:' + sym);
  const kapanis = (veri?.mumlar ?? []).map((m) => m.close).filter((c) => Number.isFinite(c));
  if (kapanis.length < 2) return <View style={styles.kiv} />;
  const min = Math.min(...kapanis);
  const max = Math.max(...kapanis);
  const aralik = max - min || 1;
  const G = 64;
  const Y = 28;
  const d = kapanis
    .map((c, i) => {
      const x = (i / (kapanis.length - 1)) * G;
      const yy = 2 + (1 - (c - min) / aralik) * (Y - 4);
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${yy.toFixed(1)}`;
    })
    .join(' ');
  const renk = kapanis[kapanis.length - 1] >= kapanis[0] ? colors.positive : colors.negative;
  return (
    <View style={styles.kiv} importantForAccessibility="no-hide-descendants">
      <Svg width={G} height={Y}>
        <Path d={d} stroke={renk} strokeWidth={1.6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

export type IzlemeKartiProps = { liste: string[] };

/** İzleme kartı — kullanıcının takip listesi, fiyat + 1G yüzde. */
export function IzlemeKarti({ liste }: IzlemeKartiProps) {
  const { colors } = useTheme();
  // Anahtar DİZGE: dizi her render'da yeni; bağımlılık dizgede tutulur.
  const anahtar = liste.slice(0, AZAMI).join(',');
  const cagri = useCallback(
    (signal: AbortSignal) =>
      fetchDegisim(anahtar ? anahtar.split(',') : [], { donemler: ['gunluk'], signal }),
    [anahtar],
  );
  const semboller = anahtar ? anahtar.split(',') : [];
  const { durum, veri } = useIstek(cagri, 'izle:' + anahtar, { etkin: anahtar.length > 0 });
  const satirlar = veri?.satirlar ?? [];

  if (!semboller.length) return null;

  return (
    <View style={[styles.kart, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
      {semboller.map((sym, i) => {
        const s = satirBul(satirlar, sym, i);
        const ok = s?.ok === true;
        const fiyat = ok ? s?.price : null;
        const pct = ok ? s?.chg1dPct : null;
        return (
          <Pressable
            key={sym}
            onPress={() => hisseAc(sym, s?.market ?? null)}
            accessibilityRole="button"
            accessibilityLabel={`${sym}, ${formatPrice(fiyat, s?.currency ?? null)}, ${formatPercent(pct)}`}
            style={({ pressed }) => [
              styles.satir,
              i > 0 && { borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: colors.border },
              pressed && { backgroundColor: colors.bgPressed },
            ]}>
            <View style={styles.solSutun}>
              <Text style={[styles.sembol, { color: colors.text }]} numberOfLines={1}>
                {sym}
              </Text>
              {durum === 'veri' && !ok ? (
                <Text style={[styles.ad, { color: colors.textDim }]} numberOfLines={1}>
                  Not measured
                </Text>
              ) : null}
            </View>
            <Kivilcim sym={sym} />
            <View style={styles.sagSutun}>
              <Text style={[styles.fiyat, { color: colors.text }]} numberOfLines={1}>
                {formatPrice(fiyat, s?.currency ?? null)}
              </Text>
              <PctHap deger={pct} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  kutular: { flexDirection: 'row', gap: 8 },
  kutu: {
    flex: 1,
    maxWidth: '33.33%',
    padding: 12,
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth * 2,
    gap: 2,
  },
  kutuAd: { fontSize: 12, lineHeight: 16 },
  kutuDeger: { fontSize: 16, lineHeight: 21, fontWeight: '700', ...numeric },
  kutuYuzde: { fontSize: 12, lineHeight: 16, fontWeight: '600', ...numeric },
  kart: {
    borderRadius: 24,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth * 2,
    overflow: 'hidden',
  },
  satir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 56,
  },
  solSutun: { flex: 1, minWidth: 0, gap: 2 },
  sembol: { fontFamily: aile.mono, fontSize: 16, fontWeight: '700', letterSpacing: 0.32 },
  ad: { fontSize: 13, lineHeight: 17 },
  kiv: { width: 64, height: 28 },
  sagSutun: { minWidth: 76, alignItems: 'flex-end', gap: 4 },
  fiyat: { fontSize: 15, lineHeight: 20, fontWeight: '600', ...numeric },
  hap: { minWidth: 68, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, alignItems: 'center' },
  hapYazi: { fontSize: 14, lineHeight: 18, fontWeight: '700', ...numeric },
});
