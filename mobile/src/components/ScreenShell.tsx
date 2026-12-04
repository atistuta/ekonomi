// =====================================================================
//  EKRAN KABUĞU — başlık + kaydırma + zorunlu uyarı   (FAZ 1 / native)
// ---------------------------------------------------------------------
//  NE: Her sekme ekranının dış çerçevesi: güvenli alan boşlukları,
//  kaydırma, ekran başlığı ve EN ALTTA `Disclaimer`.
//
//  NEDEN VAR (7 komponentten fazlası): ürün kuralı "her ekranda
//  disclaimer". Bunu her ekranda elle yazmak, 20 ekranda birinin
//  unutulması demektir — ve unutulan tek ekran SPK açısından en pahalı
//  ekran olur. Burada uyarı KABUĞUN PARÇASI: ekran onu eklemiyor,
//  kaldırması için kabuğu terk etmesi gerekir. Yapısal garanti,
//  hatırlatma değil.
//
//  NEDEN `ScrollView`: içerik FAZ 2'de uzayacak ve küçük ekranda
//  taşacak. Listelerin kendisi FAZ 2'de sanallaştırılmış listeye
//  (FlashList) geçecek; o zaman liste ekranı bu kabuğun `scroll={false}`
//  kipini kullanır — iç içe kaydırma hatasına düşmemek için anahtar
//  şimdiden burada.
//
//  NEDEN ÜST BOŞLUK `insets.top`: sekme yerleşiminde başlık çubuğu
//  kapalı (bkz. (tabs)/_layout.tsx), yani çentik/durum çubuğunu bu
//  kabuk telafi etmek zorunda.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Disclaimer } from './Disclaimer';
import { SeansUfku } from './SeansUfku';
import { SubBar } from './SubBar';
import { aile, gutter, maxContentWidth, space, useTheme, weight } from '@/theme';

export type ScreenShellProps<K extends string = string> = {
  /** Ekran başlığı — önizlemede alt sayfanın adı (`.ttl`). */
  title: string;
  /** Tek satır: ekranın NE yaptığı. Boş bırakılabilir. */
  subtitle?: string;
  children?: ReactNode;
  /** Uyarının altına eklenecek ek açıklama (ör. veri kaynağı notu). */
  note?: string;
  /** Kendi kaydırmasını yönetecek ekranlar için (FAZ 2 listeleri). */
  scroll?: boolean;
  /** Alt sayfalar (önizleme `.subbar`). Verilmezse çubuk çizilmez. */
  subs?: readonly K[];
  sub?: K;
  subEtiket?: (k: K) => string;
  onSub?: (k: K) => void;
};

export function ScreenShell<K extends string = string>({
  title,
  subtitle,
  children,
  note,
  scroll = true,
  subs,
  sub,
  subEtiket,
  onSub,
}: ScreenShellProps<K>) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Önizleme düzeni: seans ufku ve alt sekme çubuğu SABİT, yalnız gövde
  // kayar (`.ufuk` + `.subbar` + `.body`).
  const ust = (
    <View style={{ paddingTop: insets.top + space.xs, paddingHorizontal: gutter }}>
      <View style={styles.icerik}>
        <SeansUfku />
      </View>
    </View>
  );

  const cubuk =
    subs && subs.length && sub !== undefined && subEtiket && onSub ? (
      <SubBar subs={subs} sub={sub} etiket={subEtiket} onSub={onSub} />
    ) : null;

  const govde = (
    // NEDEN `scroll=false` İKEN ESNEK: liste ekranı kendi sanallaştırılmış
    // listesini (FlatList) taşıyor; esneklik zinciri kesilirse liste 0
    // yükseklikte kalır (ÖLÇÜLDÜ: web lab'da boş sayfa).
    <View style={[styles.icerik, !scroll && styles.icerikEsnek]}>
      <Text style={[styles.baslik, { color: colors.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.altBaslik, { color: colors.textDim }]}>{subtitle}</Text>
      ) : (
        <View style={styles.altBosluk} />
      )}
      <View style={[styles.gorevler, !scroll && styles.gorevlerEsnek]}>{children}</View>
      <Disclaimer note={note} />
    </View>
  );

  const dolgu = { paddingTop: 14, paddingBottom: space.xl, paddingHorizontal: gutter };

  return (
    <View style={[styles.kok, { backgroundColor: colors.bg }]}>
      {ust}
      {cubuk}
      {scroll ? (
        <ScrollView
          style={styles.kok}
          contentContainerStyle={dolgu}
          keyboardShouldPersistTaps="handled">
          {govde}
        </ScrollView>
      ) : (
        <View style={[styles.kok, dolgu]}>{govde}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  kok: { flex: 1 },
  // Geniş ekranda (web lab / tablet) satırlar okunmaz uzunluğa çıkmasın.
  icerik: { width: '100%', maxWidth: maxContentWidth, alignSelf: 'center' },
  // Önizleme `.ttl`: serif 28, satır 1.05, normal ağırlık.
  baslik: {
    fontSize: 28,
    lineHeight: 30,
    fontFamily: aile.serif,
    fontWeight: weight.regular,
    letterSpacing: -0.3,
  },
  // Önizleme `.sub`: 12px, üst 6 alt 12.
  altBaslik: { fontSize: 12, lineHeight: 17, marginTop: 6, marginBottom: 12 },
  altBosluk: { height: 12 },
  gorevler: { gap: space.lg },
  icerikEsnek: { flex: 1 },
  // `minHeight: 0`: iç liste dış kabı taşırmasın (web/flexbox davranışı).
  gorevlerEsnek: { flex: 1, minHeight: 0 },
});
