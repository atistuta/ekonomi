// =====================================================================
//  ANALİZ KAHRAMANI — First light / Analysis             (2026-12-06)
// ---------------------------------------------------------------------
//  NE: önizleme `analysis()` ekranının üst bölümü:
//   • üst satır: borsa adı (grafik künyesi `exchangeName`)
//   • büyük fiyat 44/800 + değişim satırı (seçili aralık) + "Close · tarih · kur"
//   • iki halka (72px): Technical (`ta.score`) · Fundamental (`fa.score`)
//
//  VERİ: fiyat motor turundan (`plan.seviye.price` → `fa.price`), yoksa
//  grafik künyesinin `regularMarketPrice`'ı. Değişim, FiyatGrafigi'nin
//  bastığı aynı ölçü: seçili aralığın ilk/son kapanışı (gösterim, skor
//  değil). Halkalar YALNIZ motor skorunu çizer; skor `null` ise halka
//  boş, ortada "—". Şirket adı uçta yok → basılmıyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { AnalyzeRow, Aralik, ChartResponse } from '@/api';
import { formatGunAy, formatPercent, formatPrice, formatScore } from '@/lib/format';
import { numeric, useTheme } from '@/theme';

const VURGU = '#7B96FF';
const SAFAK = '#F0B24A';

const ARALIK_EN: Record<string, string> = {
  '1d': '1D',
  '1mo': '1M',
  '3mo': '3M',
  '6mo': '6M',
  '1y': '1Y',
  '5y': '5Y',
};
export const aralikEtiket = (a: string) => ARALIK_EN[a] ?? a;

/** Yahoo borsa kodu → okunur ad (yalnız görüntü; sözlükte yoksa kod basılır). */
const BORSA_EN: Record<string, string> = {
  NMS: 'Nasdaq',
  NGM: 'Nasdaq',
  NCM: 'Nasdaq',
  NasdaqGS: 'Nasdaq',
  NYQ: 'NYSE',
  NYSE: 'NYSE',
  PCX: 'NYSE Arca',
  ASE: 'NYSE American',
  BTS: 'Cboe',
  SNP: 'S&P index',
};

const say = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function Halka({ deger, etiket, renk }: { deger: number | null | undefined; etiket: string; renk: string }) {
  const { colors } = useTheme();
  const R = 30;
  const C = 2 * Math.PI * R;
  const olcu = say(deger);
  const oran = olcu ? Math.max(0, Math.min(100, deger)) / 100 : 0;
  return (
    <View
      style={styles.halka}
      accessible
      accessibilityLabel={olcu ? `${etiket} score ${formatScore(deger)} of 100` : `${etiket} score unavailable`}>
      <View style={styles.halkaKutu}>
        <Svg width={72} height={72} viewBox="0 0 72 72">
          <Circle cx={36} cy={36} r={R} stroke={colors.border} strokeWidth={7} fill="none" />
          {olcu ? (
            <Circle
              cx={36}
              cy={36}
              r={R}
              stroke={renk}
              strokeWidth={7}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${C * oran} ${C}`}
              transform="rotate(-90 36 36)"
            />
          ) : null}
        </Svg>
        <Text style={[styles.halkaSayi, { color: colors.text }]}>{formatScore(deger)}</Text>
      </View>
      <Text style={[styles.halkaEtiket, { color: colors.textDim }]}>{etiket}</Text>
    </View>
  );
}

export type AnalizKahramaniProps = {
  sembol: string;
  satir: AnalyzeRow | null;
  grafik: ChartResponse | null;
  aralik: Aralik;
};

export function AnalizKahramani({ sembol, satir, grafik, aralik }: AnalizKahramaniProps) {
  const { colors } = useTheme();
  const kunye = grafik?.kunye ?? null;
  const kur = kunye?.currency ?? (satir?.market === 'BIST' ? 'TRY' : null);
  const fiyat = satir?.plan?.seviye?.price ?? satir?.fa.price ?? kunye?.regularMarketPrice ?? null;

  const kapanis = (grafik?.mumlar ?? []).map((m) => m.close).filter(say);
  const ilk = kapanis.length > 1 ? kapanis[0] : null;
  const son = kapanis.length > 1 ? kapanis[kapanis.length - 1] : null;
  const degisim = say(ilk) && say(son) && ilk !== 0 ? ((son - ilk) / ilk) * 100 : null;
  const renk = !say(degisim) || degisim === 0 ? colors.textDim : degisim > 0 ? colors.positive : colors.negative;
  const ok = !say(degisim) || degisim === 0 ? '' : degisim > 0 ? '▲ ' : '▼ ';

  const borsa = (kunye?.exchangeName ? BORSA_EN[kunye.exchangeName] ?? kunye.exchangeName : null) ?? (satir?.market === 'BIST' ? 'Borsa İstanbul' : null);
  const tarih = say(kunye?.regularMarketTime) ? formatGunAy(kunye.regularMarketTime) : null;
  const altSatir = ['Close', tarih, kur].filter(Boolean).join(' · ');

  return (
    <View style={styles.kok}>
      <View accessible accessibilityLabel={`${sembol} ${formatPrice(fiyat, kur)}, ${formatPercent(degisim)} over ${aralikEtiket(aralik)}`}>
        {borsa ? (
          <Text style={[styles.ust, { color: colors.textDim }]} numberOfLines={1}>
            {borsa}
          </Text>
        ) : null}
        <Text style={[styles.fiyat, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
          {formatPrice(fiyat, kur)}
        </Text>
        <View style={styles.degisimSatir}>
          <Text style={[styles.degisim, { color: renk }]}>
            {ok + formatPercent(degisim) + ' · ' + aralikEtiket(aralik)}
          </Text>
          <Text style={[styles.kapanis, { color: colors.textDim }]}>{altSatir}</Text>
        </View>
      </View>

      {satir ? (
        <View style={[styles.halkalar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Halka deger={satir.ta.score} etiket="Technical" renk={VURGU} />
          <View style={[styles.ayrac, { backgroundColor: colors.border }]} />
          <Halka deger={satir.fa.score} etiket="Fundamental" renk={SAFAK} />
        </View>
      ) : null}
      {satir ? (
        <Text style={[styles.dip, { color: colors.textFaint }]}>
          Scores describe data, not a recommendation.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kok: { gap: 16 },
  ust: { fontSize: 13, lineHeight: 16, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase' },
  fiyat: { fontSize: 44, lineHeight: 48, fontWeight: '800', letterSpacing: -1.32, marginTop: 4, ...numeric },
  degisimSatir: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 10, marginTop: 4 },
  degisim: { fontSize: 16, lineHeight: 21, fontWeight: '700', ...numeric },
  kapanis: { fontSize: 13, lineHeight: 17 },
  halkalar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 18,
    borderRadius: 24,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  ayrac: { width: StyleSheet.hairlineWidth * 2, alignSelf: 'stretch' },
  halka: { alignItems: 'center', gap: 8 },
  halkaKutu: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  halkaSayi: { position: 'absolute', fontSize: 22, lineHeight: 26, fontWeight: '800', ...numeric },
  halkaEtiket: { fontSize: 13, lineHeight: 17, fontWeight: '600' },
  dip: { fontSize: 12, lineHeight: 16, textAlign: 'center' },
});
