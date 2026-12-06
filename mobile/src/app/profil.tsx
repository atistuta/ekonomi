// =====================================================================
//  PROFİL EKRANI — hesap + tercihler (kısa ilk sürüm)  (2026-12-06)
// ---------------------------------------------------------------------
//  NE: Sağ üst köşedeki kişi düğmesinin açtığı ekran. Bu sürüm İSKELET:
//  her bölüm kısa; kullanıcı kararıyla sonra detaylanacak.
//
//  NEDEN `(tabs)` DIŞINDA: kökte `Slot` var (bkz. app/_layout.tsx);
//  hisse sayfası gibi sekmelerin ÜSTÜNE basılır, 5'li menü değişmez.
//
//  Var olan kartlar (yatırımcı profili, bildirimler) yeniden kullanıldı;
//  aynı ayar iki yerde iki ayrı kodla yaşamasın.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { Card, ScreenShell } from '@/components';
import { ProfilKart } from '@/components/anket';
import { BildirimKart } from '@/components/liste';
import { hitSlopMin, radius, setTemaModu, space, temaModu, type, useTheme, type TemaModu } from '@/theme';

const TEMALAR: { k: TemaModu; ad: string }[] = [
  { k: 'auto', ad: 'Auto' },
  { k: 'cihaz', ad: 'System' },
  { k: 'light', ad: 'Light' },
  { k: 'dark', ad: 'Dark' },
];

function kapat() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function ProfilEkrani() {
  const { colors } = useTheme();
  const [tema, setTema] = useState<TemaModu>(temaModu());

  const bitti = (
    <Pressable
      onPress={kapat}
      accessibilityRole="button"
      accessibilityLabel="Close profile"
      style={({ pressed }) => [styles.bitti, { opacity: pressed ? 0.5 : 1 }]}>
      <Text style={[type.bodyBold, { color: colors.vurgu }]}>Done</Text>
    </Pressable>
  );

  return (
    <ScreenShell title="Profile" subtitle="Your account and preferences." sagUst={bitti}>
      {/* Kimlik — oturum açma henüz yok; yer tutucu dürüst söylüyor. */}
      <View style={styles.kimlik}>
        {/* First light avatar: çivit→şafak altını degrade (dekoratif). */}
        <View style={styles.avatar} importantForAccessibility="no-hide-descendants">
          <Svg width={84} height={84} viewBox="0 0 84 84" style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="pf-avatar" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#5B78FF" />
                <Stop offset="1" stopColor="#F0B24A" />
              </LinearGradient>
            </Defs>
            <Circle cx={42} cy={42} r={42} fill="url(#pf-avatar)" />
          </Svg>
          <Text style={styles.avatarHarf}>G</Text>
        </View>
        <View style={styles.kimlikMetin}>
          <Text style={[styles.ad, { color: colors.text }]}>Guest</Text>
          <Text style={[type.small, { color: colors.textDim }]}>
            Sign-in is coming soon. Your lists stay on this device.
          </Text>
        </View>
      </View>

      <ProfilKart />

      <Card title="Appearance" subtitle="Auto: light while the US session is open, dark after.">
        <View style={[styles.segment, { borderColor: colors.border }]} accessibilityRole="radiogroup">
          {TEMALAR.map(({ k, ad }) => {
            const secili = k === tema;
            return (
              <Pressable
                key={k}
                onPress={() => {
                  setTemaModu(k);
                  setTema(k);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: secili }}
                style={[styles.segmentOge, secili && { backgroundColor: colors.text }]}>
                <Text
                  style={[type.smallBold, { color: secili ? colors.bg : colors.textDim }]}
                  numberOfLines={1}>
                  {ad}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <BildirimKart />

      <Card title="Data & sources">
        <Satir ad="Prices" deger="Yahoo Finance · delayed" ikon="$" renk="#45C493" />
        <Satir ad="Fundamentals" deger="SEC EDGAR" ikon="§" renk="#F0B24A" ayrac />
        <Satir ad="Volatility" deger="CBOE VIX · daily close" ikon="~" renk="#7B96FF" ayrac />
      </Card>

      <Card title="Privacy">
        <Text style={[type.small, { color: colors.textDim }]}>
          No account needed and no ad tracking. Watchlists and your investor profile are stored only on this
          device.
        </Text>
      </Card>

      <Card title="About">
        <Satir ad="Version" deger="1.0 (preview)" ikon="i" renk="#C9A6FF" />
        <Text style={[type.small, { color: colors.textDim }]}>
          A research tool, not an advisor. Scores describe data; they never tell you to buy or sell.
        </Text>
      </Card>
    </ScreenShell>
  );
}

/** Gruplu satır — 30×30 renkli ikon karosu · ad · değer (iOS ayar deseni). */
function Satir({
  ad,
  deger,
  ikon,
  renk,
  ayrac,
}: {
  ad: string;
  deger: string;
  ikon: string;
  renk: string;
  ayrac?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.satir, ayrac && { borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: colors.border }]}
      accessible
      accessibilityLabel={ad + ': ' + deger}>
      <View style={[styles.ikon, { backgroundColor: renk }]}>
        <Text style={styles.ikonYazi}>{ikon}</Text>
      </View>
      <Text style={[type.body, styles.satirAd, { color: colors.text }]} numberOfLines={1}>
        {ad}
      </Text>
      <Text style={[type.small, styles.satirDeger, { color: colors.textDim }]} numberOfLines={1}>
        {deger}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bitti: { minHeight: hitSlopMin, justifyContent: 'center', paddingLeft: space.sm },
  kimlik: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  avatar: { width: 84, height: 84, alignItems: 'center', justifyContent: 'center' },
  avatarHarf: { fontSize: 34, lineHeight: 40, fontWeight: '800', color: '#FFFFFF' },
  ad: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.3 },
  kimlikMetin: { flex: 1, gap: space.xxs },
  segment: {
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: radius.pill,
    padding: 3,
  },
  segmentOge: {
    flex: 1,
    minHeight: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xs,
  },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 8 },
  ikon: { width: 30, height: 30, borderRadius: 9, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  ikonYazi: { fontSize: 15, lineHeight: 18, fontWeight: '800', color: '#FFFFFF' },
  satirAd: { flexShrink: 0 },
  satirDeger: { flex: 1, textAlign: 'right' },
});
