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
import { ProfilDugmesi } from './ProfilDugmesi';
import { GokCizgisi, SahneIsigi } from './Keynote';
import { SeansUfku } from './SeansUfku';
import { SubBar } from './SubBar';
import { gutter, maxContentWidth, space, type, useTheme } from '@/theme';

export type ScreenShellProps<K extends string = string> = {
  /** Ekran başlığı — önizlemede alt sayfanın adı (`.ttl`). */
  title: string;
  /**
   * First light üst satırı (13pt büyük harf, soluk): bağlam — ör.
   * "Watchlist · 6 stocks". Ölçülmemiş sayı buraya YAZILMAZ.
   */
  eyebrow?: string;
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
  /**
   * Başlığın sağ üst köşesi. Verilmezse profil düğmesi (2026-12-06);
   * `null` → boş (ör. profil ekranının kendisi kendi "Done"unu verir).
   */
  sagUst?: ReactNode | null;
};

export function ScreenShell<K extends string = string>({
  title,
  eyebrow,
  subtitle,
  children,
  note,
  scroll = true,
  subs,
  sub,
  subEtiket,
  onSub,
  sagUst,
}: ScreenShellProps<K>) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Seans ufku SABİT, gövde kayar. First light (2026-12-06): alt sayfa
  // kapsülleri artık başlığın ufku ALTINDA, gövdeyle birlikte.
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
      <View style={styles.baslikSatir}>
        <View style={styles.baslikYigin}>
          {eyebrow ? (
            <Text style={[styles.ustSatir, { color: colors.textDim }]} numberOfLines={1}>
              {eyebrow}
            </Text>
          ) : null}
          <Text style={[styles.baslik, { color: colors.text }]} accessibilityRole="header">
            {title}
          </Text>
        </View>
        {sagUst === undefined ? <ProfilDugmesi /> : sagUst}
      </View>
      <GokCizgisi kalinlik={1} ufuk style={styles.gok} />
      {cubuk}
      {subtitle ? (
        <Text style={[styles.altBaslik, { color: colors.textDim }]}>{subtitle}</Text>
      ) : (
        <View style={styles.altBosluk} />
      )}
      <View style={[styles.gorevler, !scroll && styles.gorevlerEsnek]}>{children}</View>
      <Disclaimer note={note} />
    </View>
  );

  const dolgu = { paddingTop: 6, paddingBottom: space.xl, paddingHorizontal: gutter };

  return (
    <View style={[styles.kok, { backgroundColor: colors.bg }]}>
      <SahneIsigi />
      {ust}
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
  // KEYNOTE: tek kahraman cümle (40 kalın, sıkı izleme) + altında gökyüzü
  // çizgisi (process-us `.sky`) — başlık sahnenin ufku gibi durur.
  // FIRST LIGHT (2026-12-06): 34/40 ağır (800), sıkı izleme; üstünde 13pt
  // büyük harf bağlam satırı; altında TAM GENİŞLİK 1pt ufuk çizgisi.
  baslik: { ...type.largeTitle, fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.68 },
  baslikYigin: { flex: 1, gap: 2 },
  ustSatir: {
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  // Başlık + sağ üst eylem: iOS büyük-başlık deseni (alt hizalı).
  baslikSatir: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  gok: { width: '100%', marginTop: 12 },
  altBaslik: { fontSize: 17, lineHeight: 24, letterSpacing: -0.3, marginTop: 12, marginBottom: 26 },
  altBosluk: { height: 24 },
  // Bölümler arası keynote nefesi (~36pt) — boşluk lükstür.
  gorevler: { gap: 36 },
  icerikEsnek: { flex: 1 },
  // `minHeight: 0`: iç liste dış kabı taşırmasın (web/flexbox davranışı).
  gorevlerEsnek: { flex: 1, minHeight: 0 },
});
