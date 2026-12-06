// =====================================================================
//  VIX KARTI — 180° "korku göstergesi"                 (2026-12-06 / native)
// ---------------------------------------------------------------------
//  NE: CBOE VIX'in son kapanışı, motorun verdiği BÖLGE kodu
//  (sakin/normal/yüksek/panik) ve son 1 yıl içindeki KONUMU.
//
//  GÖRSEL (kullanıcı kararı 2026-12-06): yarım daire, SOL = YEŞİL (düşük
//  VIX) → SAĞ = KIRMIZI (yüksek VIX). Bu kartta renk ANLAM TAŞIR — Keynote
//  kuralı 3'ün ("renk anlam taşımaz") bilinçli, kullanıcı onaylı istisnası.
//
//  OKUMA (kullanıcı kararı 2026-12-06): VIX yükseldikçe "karşıt (contrarian)
//  alım sinyali" güçlenir. Bu PİYASA GENELİ bir tarihsel örüntü okumasıdır,
//  kişiye özel tavsiye DEĞİL; metin bunu söyler.
//
//  NEDEN BURADA HESAP YOK: bölge eşikleri (`VIX_BANT`) ve yüzdelik motorda
//  (`app.js` → `vixOkuma`). Sinyal kademesi = bölge kodunun ETİKETİ.
//  İbre açısı bir gösterge değil, piksel yerleşimi.
//
//  Kartın `fetch`i YOK: ekran (`bugun.tsx`) ölçer, buraya prop geçer.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import type { ApiError, IstekDurum, VixBolge, VixOkuma } from '@/api';
import { Card, Durum } from '@/components';
import { radius, space, type, useTheme } from '@/theme';

export type VixKartiProps = {
  vix: VixOkuma | null;
  durum: IstekDurum;
  hata: ApiError | null;
  yenile: () => void;
};

const BOLGE_AD: Record<VixBolge, string> = {
  sakin: 'Calm',
  normal: 'Normal',
  yuksek: 'Elevated',
  panik: 'Fear',
};

// Karşıt alım sinyali kademesi — bölge kodunun etiketi (hesap değil).
const SINYAL: Record<VixBolge, { ad: string; kademe: number; acik: string }> = {
  sakin: {
    ad: 'Weak',
    kademe: 1,
    acik: 'Complacency. Little fear is priced in, so there is no "fear discount" on entries.',
  },
  normal: {
    ad: 'Neutral',
    kademe: 2,
    acik: 'Typical conditions. Volatility alone gives no timing edge either way.',
  },
  yuksek: {
    ad: 'Building',
    kademe: 3,
    acik: 'Fear is building. Historically, entries in this zone were rewarded more often than not.',
  },
  panik: {
    ad: 'Strong',
    kademe: 4,
    acik:
      'Peak-fear territory. Since 1990, closes above 30 have preceded above-average 12-month S&P 500 returns — usually after more downside first.',
  },
};

// Kadran ölçeği (yerleşim): 10 → 50. Daha yüksek değerler sağ uca yapışır.
const OLCEK_MIN = 10;
const OLCEK_MAX = 50;

// SVG geometrisi (viewBox birimleri).
const G = 220;
const CX = G / 2;
const CY = 112;
const R = 92;
const KALINLIK = 14;

function sayi(v: number | null | undefined, basamak = 1): string {
  return v == null || !Number.isFinite(v) ? '—' : v.toFixed(basamak);
}

/** Değeri yarım daire üstünde bir noktaya çevirir (piksel yerleşimi). */
function nokta(v: number, r = R) {
  const t = Math.min(1, Math.max(0, (v - OLCEK_MIN) / (OLCEK_MAX - OLCEK_MIN)));
  const aci = Math.PI * (1 - t);
  return { x: CX + r * Math.cos(aci), y: CY - r * Math.sin(aci) };
}

export function VixKarti({ vix, durum, hata, yenile }: VixKartiProps) {
  return (
    <Card title="Fear gauge · VIX" subtitle="Expected 30-day S&P 500 volatility">
      <Durum durum={durum} hata={hata} yenile={yenile} iskelet={2} kartsiz />
      {durum === 'veri' && !vix ? <BosMetin /> : null}
      {durum === 'veri' && vix ? <Govde vix={vix} /> : null}
    </Card>
  );
}

function BosMetin() {
  const { colors } = useTheme();
  return (
    <Text style={[type.small, { color: colors.textDim }]}>VIX reading unavailable right now.</Text>
  );
}

function Govde({ vix }: { vix: VixOkuma }) {
  const { colors } = useTheme();
  const sinyal = SINYAL[vix.bolge];
  const renk =
    vix.bolge === 'panik'
      ? colors.negative
      : vix.bolge === 'yuksek'
        ? colors.dawn
        : vix.bolge === 'normal'
          ? colors.textDim
          : colors.positive;

  const ibre = nokta(vix.son);
  const esikler = [vix.esikler.sakin, vix.esikler.normal, vix.esikler.yuksek];

  return (
    <View style={styles.govde}>
      {/* 180° kadran */}
      <View
        style={styles.kadran}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`VIX ${sayi(vix.son, 2)}, ${BOLGE_AD[vix.bolge]}. Contrarian buy signal ${sinyal.ad}.`}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${G} ${CY + 14}`}>
          <Defs>
            {/* Yatay gradyan: x-oranı = (1 − cos πt)/2 → eşikler 15/20/30
                sırasıyla ≈ %4 / %15 / %50'ye düşer; duraklar buna göre. */}
            <LinearGradient id="vixKadran" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={colors.positive} />
              <Stop offset="0.12" stopColor={colors.positive} />
              <Stop offset="0.32" stopColor={colors.dawn} />
              <Stop offset="0.58" stopColor={colors.negative} />
              <Stop offset="1" stopColor={colors.negative} />
            </LinearGradient>
          </Defs>
          <Path
            d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
            stroke="url(#vixKadran)"
            strokeWidth={KALINLIK}
            strokeLinecap="round"
            fill="none"
          />
          {/* Eşik çentikleri */}
          {esikler.map((e) => {
            const a = nokta(e, R + KALINLIK / 2 + 2);
            const b = nokta(e, R - KALINLIK / 2 - 2);
            return (
              <Line
                key={e}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={colors.bg}
                strokeWidth={2.5}
              />
            );
          })}
          {/* Değer düğmesi — ibre yok: merkezdeki sayıyı kesmesin. */}
          <Circle cx={ibre.x} cy={ibre.y} r={13} fill={renk} opacity={0.25} />
          <Circle cx={ibre.x} cy={ibre.y} r={8} fill={colors.text} stroke={renk} strokeWidth={3} />
        </Svg>

        {/* Merkez değer — kadranın içine oturur */}
        <View style={styles.merkez} pointerEvents="none">
          <Text style={[type.heroNumber, { color: colors.text }]}>{sayi(vix.son, 2)}</Text>
          <Text style={[type.eyebrow, { color: renk }]}>{BOLGE_AD[vix.bolge]}</Text>
        </View>

        {/* Uç etiketleri */}
        <Text style={[type.micro, styles.ucSol, { color: colors.textFaint }]}>Calm</Text>
        <Text style={[type.micro, styles.ucSag, { color: colors.textFaint }]}>Fear</Text>
      </View>

      {/* Karşıt alım sinyali */}
      <View style={[styles.sinyal, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.sinyalUst}>
          <Text style={[type.smallBold, { color: colors.text }]}>Contrarian buy signal</Text>
          <Text style={[type.smallBold, { color: renk }]}>{sinyal.ad}</Text>
        </View>
        <View style={styles.kademeler}>
          {[1, 2, 3, 4].map((k) => (
            <View
              key={k}
              style={[
                styles.kademe,
                { backgroundColor: k <= sinyal.kademe ? renk : colors.border },
              ]}
            />
          ))}
        </View>
        <Text style={[type.small, { color: colors.textDim }]}>{sinyal.acik}</Text>
      </View>

      {/* 1 yıllık konum — seri kısaysa sayı UYDURULMAZ. */}
      <View style={[styles.satirlar, { borderTopColor: colors.border }]}>
        <Satir ad="1-year low" deger={sayi(vix.min)} />
        <Satir ad="1-year median" deger={sayi(vix.medyan)} />
        <Satir ad="1-year high" deger={sayi(vix.max)} />
        <Satir
          ad="Higher than"
          deger={vix.yuzdelik == null ? '—' : `${vix.yuzdelik}% of past-year closes`}
        />
      </View>

      <Text style={[type.micro, { color: colors.textFaint }]}>
        A market-wide, contrarian reading of a historical pattern — not personal advice. Fear can
        keep rising before it fades (2008 spent weeks above 40).
      </Text>
    </View>
  );
}

function Satir({ ad, deger }: { ad: string; deger: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.satir}>
      <Text style={[type.small, { color: colors.textDim }]}>{ad}</Text>
      <Text style={[type.smallBold, { color: colors.text, fontVariant: ['tabular-nums'] }]}>
        {deger}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  govde: { gap: space.md },
  kadran: { width: '100%', maxWidth: 320, alignSelf: 'center', aspectRatio: G / (CY + 14) },
  merkez: { position: 'absolute', left: 0, right: 0, bottom: '8%', alignItems: 'center' },
  ucSol: { position: 'absolute', left: 0, bottom: -2 },
  ucSag: { position: 'absolute', right: 0, bottom: -2 },
  sinyal: {
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.sm,
  },
  sinyalUst: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kademeler: { flexDirection: 'row', gap: 4 },
  kademe: { flex: 1, height: 5, borderRadius: 3 },
  satirlar: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space.sm, gap: space.xs + 2 },
  satir: { flexDirection: 'row', justifyContent: 'space-between' },
});
