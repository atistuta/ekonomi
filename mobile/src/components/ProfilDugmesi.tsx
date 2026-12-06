// =====================================================================
//  PROFİL DÜĞMESİ — sağ üst köşe                     (2026-12-06 / native)
// ---------------------------------------------------------------------
//  NE: Büyük başlığın sağındaki yuvarlak "kişi" düğmesi; `/profil`
//  ekranını açar. iOS deseni (App Store / Fitness / Music): hesap ve
//  ayarlar sekme DEĞİL, başlığın yanında avatar.
//
//  NEDEN SEKME DEĞİL: 5'li menü kilitli (Listeler · Bugün · Keşfet ·
//  Analiz · Arama). Profil altıncı sekme olursa kural bozulur.
//
//  Dokunma hedefi 44pt (`hitSlopMin`); görünen daire 34pt.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { hitSlopMin, useTheme } from '@/theme';

// First light (2026-12-06): görünen daire = dokunma hedefi = 44pt.
const CAP = 44;

export function ProfilDugmesi() {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => router.push('/profil')}
      accessibilityRole="button"
      accessibilityLabel="Profile and settings"
      hitSlop={Math.max(0, (hitSlopMin - CAP) / 2)}
      style={({ pressed }) => [
        styles.daire,
        { borderColor: colors.glassBorder, backgroundColor: colors.chip,opacity: pressed ? 0.6 : 1 },
      ]}>
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Circle cx={12} cy={8.5} r={3.6} stroke={colors.text} strokeWidth={1.8} fill="none" />
        <Path
          d="M4.8 20c1.2-3.6 4-5.4 7.2-5.4s6 1.8 7.2 5.4"
          stroke={colors.text}
          strokeWidth={1.8}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  daire: {
    width: CAP,
    height: CAP,
    borderRadius: CAP / 2,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
