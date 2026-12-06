// =====================================================================
//  5 SEKME — web menüsüyle BİREBİR aynı sıra         (FAZ 1 / native)
// ---------------------------------------------------------------------
//  NE: Alt sekme çubuğu. Sıra `index.html`'deki üst menüden AYNEN
//  alındı: Evren, Bugün, Keşfet, Analiz, Arama.
//
//  NEDEN BİREBİR: ürün kuralı "5 menü düzeni korunur". Kullanıcı aynı
//  işi web'de 3. sekmede yapıyorsa telefonda da 3. sekmede yapmalı;
//  sıra değişirse kas hafızası bozulur ve "yeni uygulama öğrenme"
//  hissi doğar. SIRA DEĞİŞMEDİ, sekme SAYISI değişmedi.
//
//  TEK AD DEĞİŞİKLİĞİ (PROcess, 2026-11-15): 1. sekme "Listeler" →
//  "Evren". Gerekçe ÜRÜN tanımı: kullanıcı adlandırılmış listelerden
//  KENDİ hisse evrenini kuruyor ve ekranın işi o evren (PROcess.txt
//  satır 1: "evren sekmesi olacak ve onun altında da farklı farklı
//  listeler olacak"). Rota adı (`index`) ve sekme sırası DOKUNULMADI —
//  derin bağlantılar ve kas hafızası korunuyor.
//
//  İNGİLİZCE ETİKET (Konsept B, 2026-12-04, kullanıcı onayı): ad metni
//  `lib/dil.ts` sözlüğünden gelir (Lists · Today · Discover · Analysis ·
//  Search). Sıra, sayı, rota adları DEĞİŞMEDİ.
//
//  NEDEN `expo-router/js-tabs`: kökten `import { Tabs } from
//  'expo-router'` bu sürümde KULLANIM DIŞI (ÖLÇÜLDÜ: exports.d.ts:41
//  "@deprecated Use `import { Tabs } from 'expo-router/js-tabs'`").
//  Alternatif `unstable-native-tabs` adının söylediği gibi kararsız ve
//  şablonda web/native diye iki ayrı dosya gerektiriyordu
//  (app-tabs.tsx + app-tabs.web.tsx). js-tabs tek dosyada ikisini de
//  veriyor — web lab'ı da aynı kodu çalıştırıyor.
//
//  NEDEN ARTIK VEKTÖR İKON (FAZ 3, KAPANDI): emoji ikonlar sistem
//  fontundan geliyordu — üç platformda üç ayrı resim ve `tabBarActive
//  TintColor` (altın) onlara İŞLEMİYORDU. Şimdi `TabIkon` (SVG) renk
//  dışarıdan alıyor; seçili sekme ikonda da görülüyor. Gerekçe:
//  components/TabIkon.tsx.
//
//  NEDEN BAŞLIK KAPALI (`headerShown: false`): ekran başlığını
//  `ScreenShell` çiziyor; iki başlık çubuğu üst üste binerdi.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Tabs } from 'expo-router/js-tabs';
import { Platform, StyleSheet, View, type ColorValue } from 'react-native';

import { TabIkon, type TabIkonAd } from '@/components';
import { metin, useDil } from '@/lib/dil';
import { useTheme, weight } from '@/theme';

/**
 * Sekme ikonu — renk sekme durumundan gelir.
 *
 * NEDEN `ColorValue` ve `string` DEGIL: react-navigation `tabBarIcon`
 * geri cagrisina `ColorValue` veriyor (OLCULDU: tsc TS2322 —
 * "OpaqueColorValue is not assignable to string"). Platform rengi
 * (PlatformColor) bir nesne olabilir; `string` demek derlemeyi kirar.
 * SVG `stroke` string istedigi icin burada tek yerde metne cevriliyor;
 * nesne gelirse tema altinina dusuyoruz (ikon KAYBOLMUYOR).
 */
/**
 * APPLE TURU: iOS'ta SF Symbols (sistem ikon dili; seçili sekmede dolu
 * varyant — Apple'ın kendi sekme çubuğu davranışı). Web/Android'de
 * aynı çizimin SVG karşılığı (`TabIkon`) yedek olarak kalır.
 */
const SF: Record<TabIkonAd, [SFSymbol, SFSymbol]> = {
  listeler: ['list.bullet.rectangle', 'list.bullet.rectangle.fill'],
  bugun: ['sun.horizon', 'sun.horizon.fill'],
  kesfet: ['safari', 'safari.fill'],
  analiz: ['chart.xyaxis.line', 'chart.xyaxis.line'],
  arama: ['magnifyingglass', 'magnifyingglass'],
};

function ikonCiz(ad: TabIkonAd, color: ColorValue, yedek: string, secili: boolean, dawn: string, hale: string) {
  // Önizleme `.tb .on::before`: seçili sekmenin üstünde 2px ŞAFAK çizgisi.
  return (
    <View style={styles.ikonKap}>
      {secili ? (
        // KEYNOTE: şafak çizgisi ışık yayar (hale) — seçili sekme "yanık".
        <View
          style={[styles.gosterge, { backgroundColor: dawn, boxShadow: `0 0 12px 2px ${hale}` }]}
        />
      ) : null}
      {Platform.OS === 'ios' ? (
        <SymbolView
          name={SF[ad][secili ? 1 : 0]}
          tintColor={color}
          size={25}
          weight={secili ? 'semibold' : 'regular'}
          fallback={<TabIkon ad={ad} color={typeof color === 'string' ? color : yedek} />}
        />
      ) : (
        <TabIkon ad={ad} color={typeof color === 'string' ? color : yedek} />
      )}
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();
  const dil = useDil();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textFaint,
        // KEYNOTE: buzlu cam şerit — yarı saydam zemin + (web) bulanıklık;
        // üst kenar ışık kılı.
        tabBarStyle: {
          backgroundColor: colors.frost,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          paddingTop: 8,
          ...(Platform.OS === 'web'
            ? ({ backdropFilter: 'saturate(180%) blur(20px)' } as object)
            : null),
        },
        // Önizleme `.tb`: 10px etiket, normal ağırlık.
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: weight.regular,
          letterSpacing: 0.2,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: metin(dil, 'sekme.listeler'),
          tabBarIcon: ({ color, focused }) =>
            ikonCiz('listeler', color, colors.vurgu, focused, colors.dawn, colors.dawnGlow),
        }}
      />
      <Tabs.Screen
        name="bugun"
        options={{
          title: metin(dil, 'sekme.bugun'),
          tabBarIcon: ({ color, focused }) =>
            ikonCiz('bugun', color, colors.vurgu, focused, colors.dawn, colors.dawnGlow),
        }}
      />
      <Tabs.Screen
        name="kesfet"
        options={{
          title: metin(dil, 'sekme.kesfet'),
          tabBarIcon: ({ color, focused }) =>
            ikonCiz('kesfet', color, colors.vurgu, focused, colors.dawn, colors.dawnGlow),
        }}
      />
      <Tabs.Screen
        name="analiz"
        options={{
          title: metin(dil, 'sekme.analiz'),
          tabBarIcon: ({ color, focused }) =>
            ikonCiz('analiz', color, colors.vurgu, focused, colors.dawn, colors.dawnGlow),
        }}
      />
      <Tabs.Screen
        name="arama"
        options={{
          title: metin(dil, 'sekme.arama'),
          tabBarIcon: ({ color, focused }) =>
            ikonCiz('arama', color, colors.vurgu, focused, colors.dawn, colors.dawnGlow),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  ikonKap: { alignItems: 'center', justifyContent: 'center' },
  gosterge: { position: 'absolute', top: -11, width: 26, height: 3, borderRadius: 1.5 },
});
