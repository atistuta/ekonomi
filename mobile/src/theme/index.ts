// =====================================================================
//  TASARIM SİSTEMİ GİRİŞİ + useTheme()               (FAZ 1 / native)
// ---------------------------------------------------------------------
//  NE: tema token'larını tek yerden dışa açar ve komponentlerin
//  kullandığı `useTheme()` kancasını verir.
//
//  TEMA MODU (Konsept B, 2026-12-04 — kullanıcı: "uygulamayı açtığımda
//  önizlemedeki gibi görmek istiyorum"): varsayılan `auto` = önizlemenin
//  kendi kuralı — New York saatiyle 07:00-16:00 SABAH (açık), dışı GECE
//  (koyu). `cihaz` telefonun açık/koyu ayarını izler; `light`/`dark`
//  elle seçimdir. Seçim ekranı sonraki adım; şimdilik bellekte tutulur
//  (kalıcı depolama yeni bağımlılık isterdi).
//
//  NEDEN TEK SAYAÇ: her `useTheme()` çağıranı kendi setInterval'ini
//  kursaydı yüzlerce sayaç olurdu. Modül düzeyinde tek abonelik deposu
//  (useSyncExternalStore) dakikada bir ET saatine bakar; tema yalnız
//  sınır geçilince değişir, diğer dakikalarda kimse yeniden çizilmez.
//
//  NEDEN KOYU YEDEK: `cihaz` modunda `useColorScheme()` null dönerse
//  (web ilk çerçeve, test) koyuya düşer.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

import { seansDurumu } from '@/lib/seans';

import { darkColors, lightColors, type ColorTokens } from './colors';
import {
  elevation,
  gutter,
  hitSlopMin,
  maxContentWidth,
  olcumDegerSutunu,
  radius,
  space,
} from './layout';
import { aile, numeric, textRole, type, weight } from './typography';

export type { ColorTokens } from './colors';
export type { Signal, Tone } from './signal';
export { signalOf, toneColors } from './signal';
export { elevation, gutter, hitSlopMin, maxContentWidth, olcumDegerSutunu, radius, space };
export { aile, numeric, textRole, type, weight };
export { darkColors, lightColors };

export type ThemeName = 'dark' | 'light';

export type Theme = {
  name: ThemeName;
  colors: ColorTokens;
};

const THEMES: Record<ThemeName, ColorTokens> = { dark: darkColors, light: lightColors };

export type TemaModu = 'auto' | 'cihaz' | 'light' | 'dark';

/** Önizlemeyle aynı sınırlar: 07:00 ≤ ET < 16:00 → sabah (açık). */
const SABAH_BAS = 7 * 60;
const SABAH_BIT = 16 * 60;

const etSabahMi = () => {
  const d = seansDurumu().dakika;
  return d >= SABAH_BAS && d < SABAH_BIT;
};

let modu: TemaModu = 'auto';
let sabah = etSabahMi();
const dinleyiciler = new Set<() => void>();
let sayac: ReturnType<typeof setInterval> | null = null;

const yay = () => dinleyiciler.forEach((f) => f());

function abone(f: () => void) {
  dinleyiciler.add(f);
  if (!sayac) {
    sabah = etSabahMi();
    sayac = setInterval(() => {
      const yeni = etSabahMi();
      if (yeni !== sabah) {
        sabah = yeni;
        yay();
      }
    }, 60_000);
  }
  return () => {
    dinleyiciler.delete(f);
    if (dinleyiciler.size === 0 && sayac) {
      clearInterval(sayac);
      sayac = null;
    }
  };
}

const anlik = () => `${modu}|${sabah ? 1 : 0}`;

export function temaModu(): TemaModu {
  return modu;
}

/** Tema modunu değiştirir (ayar ekranı çağırır). */
export function setTemaModu(m: TemaModu) {
  if (m === modu) return;
  modu = m;
  sabah = etSabahMi();
  yay();
}

/**
 * Yürürlükteki tema. Komponentler rengi YALNIZ buradan okur; dosya
 * içinde hex yazılmaz (bkz. colors.ts başlığı).
 */
export function useTheme(): Theme {
  const scheme = useColorScheme();
  const durum = useSyncExternalStore(abone, anlik, anlik);
  const [m, sb] = durum.split('|');
  let name: ThemeName;
  if (m === 'auto') name = sb === '1' ? 'light' : 'dark';
  else if (m === 'cihaz') name = scheme === 'light' ? 'light' : 'dark';
  else name = m as ThemeName;
  return { name, colors: THEMES[name] };
}
