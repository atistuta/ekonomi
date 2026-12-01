// =====================================================================
//  📏 ÇOK DÖNEMLİ DEĞİŞİM — /api/degisim                (FAZ 3 / native)
// ---------------------------------------------------------------------
//  NE: dört sözlük endeksinin (`ENDEKS_SEMBOLLER`) aynı anda altı
//  dönemdeki yüzde değişimi: gün içi · 1 gün · 7 gün · 30 gün · 182 gün
//  · 365 gün. Her dönem için uç İKİ alan döndürüyor — yüzde ve o yüzdeyi
//  kuran REFERANS fiyat — ve ikisi de olduğu gibi basılıyor.
//
//  ── NİYE BU UÇ BUGÜNE KADAR NATIVE'DE YOKTU ────────────────────────
//  `/api/degisim` web tarafında vardı, native'de HİÇ çağrılmıyordu.
//  Sözleşme tipleri ve çekicisi 2026-11-03'te bağlandı (DEVAM.md
//  §20.16); bu kart o bağlantının EKRANA ULAŞAN ilk yüzü.
//
//  ── NİYE `EndeksNabziKarti` İLE ÇAKIŞMIYOR ─────────────────────────
//  O kart GÜNÜN nabzını ölçüyor (tek dönem, derin yorum). Bu kart AYNI
//  dört sembolün ZAMAN EKSENİNİ veriyor (altı dönem, yorum YOK). İkisi
//  ayrı uçlara gidiyor ve ayrı düşebiliyor; tek karta katlamak, biri
//  düştüğünde ölçülen ötekini de kaybettirirdi.
//
//  ── EVREN SABİT VE DÜRÜSTÇE YAZILI ────────────────────────────────
//  Ölçülen küme `ENDEKS_SEMBOLLER`: S&P 500 · Nasdaq · ons altın ·
//  BIST 100. Bu "senin evrenin" DEĞİL ve kart altyazısında böyle
//  yazıyor. Takip listesi bu uca GÖNDERİLMİYOR.
//
//  ── ÜÇÜNCÜ DURUM BURADA DA GEÇERLİ ────────────────────────────────
//  Bir dönem alanı gövdede HİÇ YOKSA o ölçüm İSTENMEDİ → hiçbir şey
//  çizilmiyor. Alan var ama `null` ise ölçüm İSTENDİ ve YAPILAMADI →
//  "ölçülemedi" yazılıyor. Hiçbir durumda `0` basılmıyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ENDEKS_SEMBOLLER, fetchDegisim, useIstek, type DegisimSatir } from '@/api';
import { Card, degisimSayisi, DonemSeridi, Durum, Pill, VeriYok } from '@/components';
import { formatPrice } from '@/lib/format';
import { numeric, space, type, useTheme } from '@/theme';


export type DonemDegisimKartiProps = {
  /** Sembole dokunuşun karşılığı çağıranın kararı. */
  onSembol?: (sym: string) => void;
};

export function DonemDegisimKarti({ onSembol }: DonemDegisimKartiProps) {
  const { colors } = useTheme();

  // `donemler` VERİLMİYOR: uç boş değeri "hepsi" sayıyor. İstemcinin
  // kendi listesini dayatması, ucun varsayılanı yarın büyüdüğünde
  // sessizce eski kalmak olurdu.
  const cagri = useCallback((signal: AbortSignal) => fetchDegisim([...ENDEKS_SEMBOLLER], { signal }), []);
  // Anahtar SABİT: girdi yok (küme sabit), yeniden tetikleyecek değişken yok.
  const { durum, veri, hata, yenile } = useIstek(cagri, 'donem-degisim');

  const satirlar: DegisimSatir[] = veri?.satirlar ?? [];
  const sayac = veri?.sayac;
  // Sorulan ↔ dönen farkı SESSİZ GEÇMİYOR: uç bir sembolü çözemezse
  // satır hiç gelmiyor, `tam` da her zaman düşmüyor.
  const sorulan = veri?.semboller?.length ?? 0;

  return (
    <Card
      title="📏 Çok dönemli değişim"
      subtitle="S&P 500 · Nasdaq · ons altın · BIST 100 üzerinden ölçüldü — takip listen değil">
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        kartsiz
        iskelet={4}
        sekil="satir"
        bosMetin="Dönem değişimi henüz sorulmadı."
      />

      {durum === 'veri' && veri ? (
        <>
          {!satirlar.length ? (
            <VeriYok kartsiz metin="Uç hiçbir sembol için değişim döndürmedi." />
          ) : (
            satirlar.map((s) => <SembolBlogu key={s.symbol} satir={s} onSembol={onSembol} />)
          )}

          <Text style={[type.micro, styles.num, { color: colors.textFaint }]}>
            {sorulan +
              ' sembol soruldu · ' +
              satirlar.length +
              ' tanesi ölçüldü' +
              (sayac
                ? ' · üst kaynak isteği: ' +
                  sayac.istek +
                  ' (başarı ' +
                  sayac.basari +
                  ' · hata ' +
                  sayac.hata +
                  ' · zaman aşımı ' +
                  sayac.zamanAsimi +
                  ')'
                : '') +
              (veri.tam === false ? ' · ölçüm EKSİK' : '') +
              '.'}
          </Text>

          {veri.uyari ? (
            <Text style={[type.micro, { color: colors.textFaint }]}>{veri.uyari}</Text>
          ) : null}
        </>
      ) : null}
    </Card>
  );
}

/** Tek sembolün bloğu: fiyat künyesi + ölçülen dönemler. */
function SembolBlogu({
  satir,
  onSembol,
}: {
  satir: DegisimSatir;
  onSembol?: (sym: string) => void;
}) {
  const { colors } = useTheme();
  const fiyat = degisimSayisi(satir.price);
  const onceki = degisimSayisi(satir.prevClose);

  return (
    <View style={[styles.blok, { borderBottomColor: colors.border }]}>
      <View style={styles.ust}>
        <Text
          {...(onSembol
            ? {
                accessibilityRole: 'button' as const,
                accessibilityLabel: satir.symbol + ' — hisse sayfasına git',
                onPress: () => onSembol(satir.symbol),
              }
            : null)}
          style={[type.smallBold, { color: colors.text }]}>
          {satir.symbol}
        </Text>
        <View style={styles.bosluk} />
        {/* Gecikme RENKLE DEĞİL metinle: uç `gecikmeli` diyorsa yazıyoruz. */}
        {satir.gecikmeli ? (
          <Pill label="gecikmeli" tone="vurgu" variant="outline" glyph={null} size="sm" />
        ) : null}
        {satir.ok === false ? (
          <Pill label="ölçülemedi" tone="neutral" variant="outline" glyph={null} size="sm" />
        ) : null}
      </View>

      <Text style={[type.micro, styles.num, { color: colors.textDim }]}>
        {(fiyat == null
          ? 'fiyat ölçülemedi'
          : 'fiyat ' + formatPrice(fiyat, satir.currency)) +
          ' · ' +
          (onceki == null
            ? 'önceki kapanış ölçülemedi'
            : 'önceki kapanış ' + formatPrice(onceki, satir.currency))}
      </Text>

      <DonemSeridi satir={satir} />
    </View>
  );
}

const styles = StyleSheet.create({
  blok: {
    gap: space.xxs,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  ust: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  bosluk: { flex: 1 },

  num: {
    // Tanım TEK YERDE: theme/typography.ts → `numeric`.
    ...numeric,
  },
});
