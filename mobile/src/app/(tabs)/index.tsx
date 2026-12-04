// =====================================================================
//  EVREN — 1. sekme, MOTORA BAĞLI                     (FAZ 2 / native)
// ---------------------------------------------------------------------
//  AD (PROcess, 2026-11-15): sekme "Listeler" iken "Evren" oldu. Rota
//  adı (`index`) ve sekme sırası DEĞİŞMEDİ; değişen yalnız kullanıcının
//  gördüğü ad, çünkü ekranın işi adlandırılmış listelerden kurulan
//  HİSSE EVRENİ (PROcess.txt satır 1).
//
//  NE: takip listesindeki semboller için /api/recommend turu: fiyat,
//  bileşke skor, motorun bandı ve alım bandına yakınlık.
//
//  NEDEN /api/recommend, /api/score DEĞİL: ÖLÇÜLDÜ (2026-10-18) ki ABD
//  sembollerinde `fa.price` SEC kesintisinde `null` kalıyor; fiyatın
//  güvenilir kaynağı `plan.seviye.price`. Ayrıca sözleşme iç içe:
//  score ⊂ recommend, yani tek istekle skor + plan geliyor — iki ayrı
//  tur atmak hem yavaş hem de iki ayrı anlık görüntü demekti.
//
//  BURADA HESAP YOK: fiyat, skor, bant, yakınlık — hepsi uçtan gelen
//  alanlar. Bu dosyada tek bir eşik, ağırlık ya da formül YOK. Sayılar
//  yalnız `lib/format.ts` ile BİÇİMLENİYOR (tr-TR), türetilmiyor.
//
//  NEDEN FlatList VE FlashList DEĞİL (ÖLÇÜLDÜ, KARAR KAPANDI): bu
//  listenin AZAMİ UZUNLUĞU 8 SATIR — motor sözleşmesinin kendi sınırı
//  (`AZAMI_SEMBOL = 8`, api/types.ts; uç nokta fazlasını 400 ile
//  reddediyor, kırpmıyor). `@shopify/flash-list` geri dönüşüm kazancını
//  ekran dışında KALAN satırlarda veriyor; 8 satırın tamamı zaten ekranda
//  ya da bir kaydırma payında. Ölçülebilir kazanç yok, karşılığında yeni
//  bir native bağımlılık + Expo Go dışı derleme borcu var. KURULMADI.
//  Sınır artarsa (ör. ücretli katmanda 50 sembol) karar yeniden ölçülür.
//
//  KALICILIK (FAZ 3, KAPANDI): liste cihazda saklanıyor — `lib/kalici.ts`
//  (AsyncStorage, web'le aynı `sb:lists` anahtarı/şekli). Uygulama
//  kapanıp açılınca ya da web lab'da sayfa yenilenince liste YERİNDE
//  duruyor. Bulut senkronu (Supabase) hâlâ ayrı bir ayak ve anahtarı yok;
//  ekran bunu ayrı kartta dürüstçe söylüyor.
//
//  ── SIRALAMA KURALI (TASARIM TURU 2) ───────────────────────────────
//  1) Kullanıcının kendi listesinin ölçümü (tek `FlatList`, tek tur)
//  2) Liste yönetimi (Listeler kartı)
//  3) Künye/saklama açıklaması — "nerede saklanıyor" kartı en sonda
//  PROcess eklemeleri aynı kurala uyuyor: 🔭 tema araması ve 🌍 gündem
//  anahtarı (2) grubunda — ikisi de EVREN KURMA yüzeyi —, profil özeti
//  ise bir AYAR künyesi olduğu için (3) grubunda, saklama kartının
//  yanında.
//  ÖLÇÜLDÜ 2026-10-31: bu sekme kurala ZATEN UYUYOR; hiçbir kart
//  taşınmadı, yalnız kural yazıya geçti. Tek pull-to-refresh yüzeyi
//  burada (`RefreshControl`) — sıralama turunda kaydırıcıya
//  DOKUNULMADI.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import {
  fetchRecommend,
  kayitBudandiMi,
  useHazir,
  useIstek,
  useListe,
  type RecommendRow,
} from '@/api';
import { profilVade, profilYukle, useProfil } from '@/api/depo';
import { getSupabase } from '@/api/supabase';
import { Card, Durum, OlcumEksikRozet, ScreenShell, VeriYok } from '@/components';
import { altSayfa, metin, useDil } from '@/lib/dil';
import { ProfilKart } from '@/components/anket';
import { TemaKart } from '@/components/kesfet';
import { BildirimKart, GundemKart, ListelerKart } from '@/components/liste';
import { ANKET_TEMA_CIPLERI } from '@/lib/anket';
import { formatPrice, formatScore } from '@/lib/format';
import { hisseAc } from '@/lib/gezinme';
import { depoCalisiyorMu } from '@/lib/kalici';
import { aile, numeric, space, type, useTheme } from '@/theme';

/** Yakınlık durumunun İngilizce karşılığı. SABİT KÜME (motordan: api/_motor.js). */
const YAKINLIK_METIN: Record<string, string> = {
  in: 'in entry zone',
  below: 'below entry zone',
  near: 'near entry zone',
  far: 'far from entry zone',
};

// Alt sayfalar — önizleme SUBS.lists.
const ALT = ['lists', 'universe'] as const;
type Alt = (typeof ALT)[number];

export default function EvrenScreen() {
  const { colors } = useTheme();
  const dil = useDil();
  const [alt, setAlt] = useState<Alt>('lists');
  const { ad, acik } = altSayfa(dil, alt);
  const liste = useListe();
  const hazir = useHazir();
  // Anket kaydı YALNIZ EKRAN AYARI: hangi vade penceresi önce açılır,
  // tema aramasında hangi kısayollar önerilir. Skora, eşiğe, ağırlığa
  // GİRMEZ — motor bu kaydı hiç görmüyor (depo.ts §11).
  const profil = useProfil();
  useEffect(() => {
    void profilYukle();
  }, []);
  const senkron = getSupabase();
  // Depo GERÇEKTEN yazıp okuyabiliyor mu? İddia değil, ölçüm: özel
  // pencerede / kota dolu cihazda kalıcılık olmaz ve kullanıcı bunu
  // bilmeli. `null` = henüz ölçülmedi ("yok" ile aynı şey değil).
  const [depoOk, setDepoOk] = useState<boolean | null>(null);
  useEffect(() => {
    let canli = true;
    void depoCalisiyorMu().then((v) => {
      if (canli) setDepoOk(v);
    });
    return () => {
      canli = false;
    };
  }, []);

  // Vade motorun DÖRT penceresinden biri; anket yanıtı hangisinin önce
  // açıldığını söylüyor. Yanıt yoksa `profilVade` motorun varsayılanını
  // ('orta') veriyor — uydurma bir pencere seçilmiyor.
  const vade = profilVade(profil);
  const cagri = useCallback(
    (signal: AbortSignal) => fetchRecommend(liste, { vade, signal }),
    [liste, vade],
  );
  const { durum, veri, hata, yenile, taze } = useIstek(cagri, liste.join(',') + ':' + vade, {
    // `hazir`: depo okuması bitmeden motora gitmeyiz (bkz. api/liste.ts).
    etkin: hazir && liste.length > 0 && alt === 'universe',
  });

  // ABD pivotu (2026-12-02): BIST gizli, silinmedi — motor yine ölçüyor.
  const satirlar: RecommendRow[] = (veri?.sonuclar ?? []).filter((r) => r.market !== 'BIST');

  return (
    <ScreenShell
      title={ad}
      subtitle={acik}
      subs={ALT}
      sub={alt}
      subEtiket={(k) => metin(dil, `alt.${k}`)}
      onSub={setAlt}
      scroll={alt !== 'universe'}
      note={
        kayitBudandiMi()
          ? 'Liste cihazda saklanıyor. Önceki kayıttan okunamayan satırlar atlandı.'
          : 'Liste cihazda saklanıyor; bulut senkronu kurulu değil.'
      }>
      {alt === 'universe' ? (
        <FlatList
          data={satirlar}
          keyExtractor={(r) => r.sym}
          style={styles.liste}
          contentContainerStyle={styles.listeIc}
          refreshControl={
            <RefreshControl
              refreshing={taze && durum === 'veri'}
              onRefresh={yenile}
              tintColor={colors.vurgu}
            />
          }
          ListHeaderComponent={
            <View style={styles.basliklar}>
              <Durum
                durum={hazir ? durum : 'yukleniyor'}
                hata={hata}
                yenile={yenile}
                iskelet={Math.max(liste.length, 3)}
                sekil="satir"
                bosMetin="Takip listesi boş. Arama sekmesinden sembol ekle."
              />
              {durum === 'veri' && veri ? (
                <View style={styles.ozet}>
                  {/* NEDEN ROZET SATIRLARIN ÜSTÜNDE: eksik ölçüm künye
                      satırı olarak altta dururken kullanıcı sayıları
                      okuduktan SONRA eksikliği öğreniyordu. `atlanan`
                      da aynı yere taşındı: ölçülmeyen sembolü listenin
                      dibinde söylemek, olmayan satırı aramasına yol
                      açıyor. */}
                  <OlcumEksikRozet kaynak={veri} />
                  {veri.atlanan.length ? (
                    <Text style={[type.micro, { color: colors.vurgu }]}>
                      {'Time budget ran out, not measured: ' + veri.atlanan.join(', ')}
                    </Text>
                  ) : null}
                  <Text style={[type.micro, { color: colors.textFaint }]}>
                    {'Horizon: ' + veri.vade + ' · engine ' + veri.surum.motor}
                  </Text>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            durum === 'veri' ? (
              <VeriYok metin="The engine returned no result for these symbols." />
            ) : null
          }
          renderItem={({ item }) => <Satir satir={item} />}
        />
      ) : (
        <View style={styles.altlik}>
          {/* ŞERİT F7: web'in `renderLists`/`renderListBlock` yüzeyi —
              adlandırılmış listeler, evren anahtarı, ekle/çıkar/sil.
              Aynı `sb:lists` kaydını yazıyor, ikinci kayıt açmıyor. */}
          <ListelerKart />

          {/* PROcess: evreni KURMA yüzeyi — serbest metinle tema
              araması (`/api/theme`). Keşfet'teki kartın AYNISI, yeni
              uç yok, ikinci istek deseni yok; buraya kondu çünkü
              adayları listeye eklemek bu sekmenin işi. Kısayol
              çipleri anket yanıtından geliyor; yanıt yoksa anketin
              hazır çipleri basılıyor (kapalı küme değil, uç serbest
              metin alıyor). */}
          <TemaKart
            cipler={profil.temalar.length ? profil.temalar : ANKET_TEMA_CIPLERI}
            onSembol={(sym, pazar) => hisseAc(sym, pazar ?? null)}
          />

          {/* PROcess: 🌍 dünya gündemi anahtarı. Liste başına zil
              bayrağından AYRI (o PUSH evrenini kuruyor); bu satır
              hiçbir listeye bağlı değil. Ucun konu başına tercihi
              OLMADIĞINI kart kendi içinde yazıyor. */}
          <GundemKart />

          {/* ŞERİT B: telefon bildiriminin CİHAZ yüzeyi. `SenkronKart`
              LİSTELERİ buluta taşıyor (o kart `ListelerKart`ın en
              altında duruyor, ölçüldü: ListelerKart.tsx:109), bu kart
              ise CİHAZI bildirim kümesine kaydediyor — ikisi ayrı
              ölçüm, biri ötekinin yerine geçmiyor. Bu yüzden hemen
              `ListelerKart`ın ARDINA, yani senkron kartının yanına
              kondu. YENİ SEKME AÇILMADI. */}
          <BildirimKart />

          {/* PROcess: hangi ayarın NEREDEN geldiği + anketi geri alma
              yolu. Künye grubunda, saklama kartının yanında. */}
          <ProfilKart />

          <Card title="Liste nerede saklanıyor?">
            <Text style={[type.small, { color: colors.textDim }]}>
              {depoOk === null
                ? 'Yerel kayıt ölçülüyor…'
                : depoOk
                  ? 'Bu cihazda saklanıyor: uygulamayı kapatıp açsan liste yerinde durur.'
                  : 'Bu cihazda saklanamıyor (depoya yazılamadı): liste yalnız bu oturum boyunca durur.'}
            </Text>
            <Text style={[type.small, { color: colors.textDim }]}>
              {senkron.ok ? 'Bulut senkronu yapılandırıldı.' : senkron.message}
            </Text>
          </Card>
        </View>
      )}
    </ScreenShell>
  );
}

/**
 * Tek satır — önizleme `.r` (sembol · bant · fiyat · skor), ince üst çizgi.
 * Gösterdiği HER değer uçtan gelen bir alan; skor istemcide hesaplanmaz.
 * Çıkarma Lists alt sayfasındaki `ListelerKart`ta (önizlemede satırda düğme yok).
 */
function Satir({ satir }: { satir: RecommendRow }) {
  const { colors } = useTheme();
  const fiyat = satir.plan?.seviye?.price ?? satir.fa.price;
  const skor = satir.composite.blendedShown;
  const bant = satir.composite.band;
  const yakinlik = satir.plan?.yakinlik?.state;
  const alt = [bant, yakinlik ? (YAKINLIK_METIN[yakinlik] ?? yakinlik) : null]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      onPress={() => hisseAc(satir.sym, satir.market)}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.r,
        { borderTopColor: colors.border },
        pressed && { backgroundColor: colors.bgPressed },
      ]}>
      <Text style={[styles.rS, { color: colors.text }]} numberOfLines={1}>
        {satir.sym}
      </Text>
      <Text style={[styles.rNm, { color: colors.textDim }]} numberOfLines={1}>
        {alt || '—'}
      </Text>
      <Text style={[styles.rP, { color: colors.text }]} numberOfLines={1}>
        {formatPrice(fiyat, null)}
      </Text>
      <Text style={[styles.rSc, { color: colors.text }]} numberOfLines={1}>
        {formatScore(skor)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  liste: { flex: 1 },
  listeIc: { paddingBottom: space.md },
  basliklar: { gap: space.sm },
  altlik: { gap: space.sm, paddingTop: space.md },
  ozet: { gap: space.xs },
  // Önizleme `.r`: padding 9 0, üst ince çizgi, aralık 8.
  r: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, borderTopWidth: 1 },
  rS: { width: 48, fontFamily: aile.mono, fontSize: 13, fontWeight: '600' },
  rNm: { flex: 1, minWidth: 0, fontSize: 12 },
  rP: { fontFamily: aile.mono, fontSize: 12, textAlign: 'right', ...numeric },
  rSc: {
    width: 28,
    fontFamily: aile.mono,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    ...numeric,
  },
});
