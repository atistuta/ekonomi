// =====================================================================
//  KEŞFET — 3. sekme, MOTORA BAĞLI                    (FAZ 2 / native)
// ---------------------------------------------------------------------
//  NE: Keşfet sekmesi üç kart basıyor: 🌍 Radar (motorun tema→sektör
//  sözlüğü) · 🔥 Fırsatlar (risk/ödül dizilimi) · 🔎 Tarama (motorun
//  önayar taraması) + Gündem manşetleri. Üçü `@/components/kesfet` altında.
//
//  ── HANGİ KART HANGİ UCA GİDİYOR (ÖLÇÜLDÜ 2026-10-27) ──────────────
//  🔥 Fırsatlar → bu ekranın `/api/recommend` turu (prop olarak alıyor).
//  🌍 Radar    → KENDİ çekiyor: `/api/radar`.
//  🔎 Tarama   → KENDİ çekiyor: `/api/yfin` → `/api/tarama`.
//
//  ── NEDEN ESKİ "TEK TUR, ÜÇ KART" DÜZENİ BOZULDU ───────────────────
//  ÖLÇÜLDÜ: bu dosyada tek bir `fetchRecommend(liste,{vade:'orta'})`
//  turu vardı ve aynı cevap üç karta dağıtılıyordu; `/api/radar` ve
//  `/api/tarama` HİÇ çağrılmıyordu. Yani üç kart aynı veriyi üç ad
//  altında gösteriyordu — kullanıcı üç ayrı ölçüm sanıyordu. Eski
//  başlıktaki "Radar (tarama) için hâlâ uç yok" ölçümü de ESKİDİ: iki uç
//  da yazılmış ve `api/proxy.js` ile taşınıyor. Tek tur gerekçesi
//  (istek tasarrufu) geçerliliğini yitirdi, çünkü tasarruf edilen şey
//  ölçümün kendisiydi.
//
//  NEDEN ÜÇ AYRI DURUM: üç ölçüm birbirinden bağımsız; biri düşerken
//  öteki durabilir. Kendi verisini çeken iki kart kendi `Durum`unu da
//  çiziyor, ekranın tepesindeki `Durum` yalnız recommend turunu anlatıyor.
//
//  NEDEN GRUPLAMA/SÜZME HESAP DEĞİL: Fırsatlar motorun zaten söylediği
//  alanları okuyup karşılaştırıyor; eşik/ağırlık/formül motorda. Eski
//  Tarama kartındaki yerel `ESIK = 70` SİLİNDİ (bkz. TaramaKart başlığı).
//
//  NEDEN "gündem" BURADA: eski başlık "radar/gündem için uç YOK" diyordu;
//  o ölçüm eskidi — `/api/news` yazıldı. Gündem kartı eksiği İLAN EDEN
//  ekrana kondu; Bugün'ün ilan ettiği eksikler makro ve manşet onların
//  yerine geçmez.
//
//  GÜNDEM KARTI SKOR DEĞİL: `/api/news` metin döndürüyor, skora girdi
//  vermiyor (api/news.js başlığı). Manşetten yön/duygu çıkarmak ⚡ Nabız'ın
//  işi ve o mantık MOTORDA — bu kart manşeti yazar, yorumlamaz.
//
//  ── SIRALAMA KURALI (TASARIM TURU 2) ───────────────────────────────
//  1) Bu ekranın KENDİ turunun kararı (Fırsatlar — YUKARI ÇIKTI)
//  2) Kendi ucuna gidip takip listesini ölçen kartlar (Tarama · Sektör)
//  3) Sembol bağımsız sözlük/keşif yüzeyleri (Radar — AŞAĞI İNDİ · Tema)
//  4) "Ölçemedim" tanıları ve künye/manşet (Neden · Gündem)
//  Bölümler arasına `BolumBasligi` kondu; gerekçe o dosyanın başlığında
//  (kaydırma konumu ÖLÇÜLEMEDİĞİ için "bölüme atla" yapılmadı).
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  HABER_TURLERI,
  fetchNews,
  fetchRecommend,
  haberOlcumEksik,
  useHazir,
  useIstek,
  useListe,
  type HaberMadde,
  type HaberPazar,
  type RecommendRow,
} from '@/api';
import {
  Card,
  DISCLAIMER_TEXT,
  Durum,
  OlcemedimKutu,
  ScreenShell,
  VeriYok,
} from '@/components';
import {
  DuyarlilikOzeti,
  FirsatlarKart,
  HaberSatiri,
  MomentumKart,
  NedenBesleyici,
  RadarKart,
  SektorKart,
  TaramaKart,
  TemaKart,
} from '@/components/kesfet';
import { altSayfa, metin, useDil } from '@/lib/dil';
import { hisseAc } from '@/lib/gezinme';
import { radius, space, type, useTheme } from '@/theme';

const ALT = ['opps', 'screener', 'momentum', 'sectors', 'radar'] as const;
type Alt = (typeof ALT)[number];

export default function KesfetScreen() {
  const liste = useListe();
  const hazir = useHazir();
  const dil = useDil();
  const [alt, setAlt] = useState<Alt>('opps');
  const { ad, acik } = altSayfa(dil, alt);

  // Recommend turunu yalnız onu okuyan iki alt sayfa (Fırsatlar,
  // Momentum) açıkken atarız; diğerleri kendi uçlarına gidiyor.
  const turGerekli = alt === 'opps' || alt === 'momentum';
  const cagri = useCallback(
    (signal: AbortSignal) => fetchRecommend(liste, { vade: 'orta', signal }),
    [liste],
  );
  const { durum, veri, hata, yenile } = useIstek(cagri, liste.join(','), {
    // `hazir`: depo okuması bitmeden motora gitmeyiz (bkz. api/liste.ts).
    etkin: hazir && liste.length > 0 && turGerekli,
  });

  const satirlar: RecommendRow[] = veri?.sonuclar ?? [];

  // Satır dokunuşu → hisse detay ekranı (pazar alanıyla; lib/gezinme.ts).
  const sembolAc = useCallback((sym: string, pazar?: string | null) => {
    hisseAc(sym, pazar);
  }, []);

  const turDurumu = turGerekli ? (
    <>
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        iskelet={2}
        sekil="sira"
        bosMetin="Your watchlist is empty. Add a ticker from Search."
      />
      {/* Motor HİÇ satır döndürmediyse bunu ayrıca söyleriz: kategori
          boşluğu ile sonuç boşluğu aynı şey değil. */}
      {durum === 'veri' && !satirlar.length ? (
        <VeriYok metin="The engine returned no results for these tickers." />
      ) : null}
    </>
  ) : null;

  return (
    <ScreenShell
      title={ad}
      subtitle={acik}
      subs={ALT}
      sub={alt}
      subEtiket={(k) => metin(dil, `alt.${k}`)}
      onSub={setAlt}>
      {turDurumu}

      {alt === 'opps' && durum === 'veri' && satirlar.length ? (
        <FirsatlarKart
          satirlar={satirlar}
          durum={durum}
          hata={hata}
          yenile={yenile}
          kaynak={veri}
          onSembol={sembolAc}
        />
      ) : null}

      {/* Momentum: AYNI turun AYNI satırları, başka süzgeç; ikinci istek yok. */}
      {alt === 'momentum' && durum === 'veri' && satirlar.length ? (
        <MomentumKart
          satirlar={satirlar}
          durum={durum}
          hata={hata}
          yenile={yenile}
          kaynak={veri}
          onSembol={sembolAc}
        />
      ) : null}

      {/* Tarama KENDİ iki turunu atıyor (`/api/yfin` → `/api/tarama`). */}
      {alt === 'screener' ? <TaramaKart liste={liste} onSembol={sembolAc} /> : null}

      {/* Sektör dağılımı — Tarama ile aynı hat, aynı 12 sembol sınırı. */}
      {alt === 'sectors' ? <SektorKart liste={liste} onSembol={sembolAc} /> : null}

      {/* Radar: temalar → sektörler → evrende uyan hisseler. Tema keşfi,
          nedensellik ve manşet de bu küresel okumanın parçası. Kripto ve
          maden haberi kartları ABD pivotu gereği GİZLİ (dosyaları duruyor). */}
      {alt === 'radar' ? (
        <>
          <RadarKart onSembol={sembolAc} />
          <TemaKart onSembol={sembolAc} />
          <NedenBesleyici />
          <GundemKarti />
        </>
      ) : null}
    </ScreenShell>
  );
}

/**
 * "Hepsi" çipinin değeri — UÇ DEĞERİ DEĞİL, ekranın kendi "süzme yok"
 * işareti. `HABER_TURLERI` kümesine karışmaması için küçük harf.
 */
const TUR_HEPSI = 'hepsi';

const styles = StyleSheet.create({
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingBottom: space.sm },
  cip: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
});

/**
 * GÜNDEM — `/api/news` manşetleri, takip listesindeki TEK sembol için.
 *
 * NEDEN TEK SEMBOL: uç bir çağrıda bir sorgu alıyor (api/news.js: `q`).
 * Listedeki her sembol için ayrı istek açmak, ekran açılışında N dış
 * besleme isteği demek olurdu. Hangi sembolün manşeti olduğu BAŞLIKTA
 * yazılı, çipten değiştirilebiliyor; sessiz bir seçim yok.
 *
 * NEDEN `.IS` KIRPILIYOR: `q` serbest metin ve haber beslemesi borsa
 * sonekini tanımıyor; "ASELS.IS" yerine "ASELS" aranıyor. Hangi besleme
 * yereline gidildiği (`TR`/`US`) başlıkta yazılı. Bu bir eşik/hesap
 * değil, sorgu metni hazırlığı.
 *
 * ── TÜR ÇİPLERİ (eklendi 2026-10-29, ŞERİT F) ──────────────────────
 * Webdeki birleşik haber akışının iki süzgecinden biri (app.js:3310
 * `newsFilterType`). Çipler SÜZGEÇ, eşik değil: gelen maddeyi `type`
 * alanının EŞİTLİĞİNE göre gösterip saklıyor; hiçbir sayı
 * hesaplanmıyor, hiçbir sıra değişmiyor. İzinli küme ucun kendi
 * ilanından (`HABER_TURLERI`, api/_haber.js:98) — istemci kendi
 * sözlüğünü uydurmuyor.
 *
 * NEDEN 'KAP' ÇİPİ DE VAR AMA BOŞ ÇIKACAK: ÖLÇÜLDÜ (api/_haber.js:99,
 * :241) — bu taşıyıcı YALNIZ 'NEWS' üretir, tek kaynağı Google News
 * RSS ve KAP duyurusu oradan gelmez. Çip "ölçtüm, yok" diyor; bunu
 * "bozuk" ya da "ölçemedim" ile karıştırmamak için süzgeç boş
 * döndüğünde AYRI bir cümle basılıyor. KAP maddesi native'de ayrı uçta
 * yaşıyor (Bugün sekmesi · `/api/takvim` · `TakvimKapMadde`); buraya o
 * turu da çağırıp iki akışı birleştirmek bu şeridin işi DEĞİL —
 * webdeki birleştirme ikinci bir `fetchKAP()` çağrısı (app.js:3312).
 *
 * MADDE TÜR TAŞIMIYORSA ÇİP HİÇ BASILMIYOR: `undefined` = "uç bu alanı
 * bildirmedi" dalı; kullanıcıya hiçbir şeyi süzmeyen bir çip sırası
 * göstermek çalışıyormuş gibi görünen bir yalan olurdu.
 */
function GundemKarti() {
  const { colors } = useTheme();
  const liste = useListe();
  const hazir = useHazir();
  const [secili, setSecili] = useState<string | null>(null);
  const [tur, setTur] = useState<string>(TUR_HEPSI);

  // Seçim listeden düşerse (sembol silindi) ilk sembole dönülür.
  const sembol = secili && liste.includes(secili) ? secili : (liste[0] ?? '');
  const bist = sembol.toUpperCase().endsWith('.IS');
  const pazar: HaberPazar = bist ? 'TR' : 'US';
  const sorgu = bist ? sembol.slice(0, -3) : sembol;

  const cagri = useCallback(
    (signal: AbortSignal) => fetchNews(sorgu, { market: pazar, signal }),
    [sorgu, pazar],
  );
  const { durum, veri, hata, yenile } = useIstek(cagri, 'haber:' + pazar + ':' + sorgu, {
    etkin: hazir && sorgu.length > 0,
  });

  const maddeler: HaberMadde[] = veri?.maddeler ?? [];
  // `tam: false` → 200 geldi ama besleme okunamadı. BU "HABER YOK" DEĞİL;
  // ayrı yardımcı, çünkü haber sayacı skor sayacının şekli değil.
  const eksik = haberOlcumEksik(veri);

  // Tür alanı HİÇ gelmediyse (eski dağıtım / alan düşmüş) çip sırası
  // basılmıyor; süzmediği bir şeyi süzüyormuş gibi gösteren düğme yok.
  const turBildirildi = maddeler.some((m) => typeof m.type === 'string' && m.type.trim() !== '');
  const suzulmus =
    tur === TUR_HEPSI ? maddeler : maddeler.filter((m) => (m.type ?? '').trim() === tur);

  return (
    <Card
      title="Gündem — manşetler"
      subtitle={sorgu ? sorgu + ' · ' + pazar + ' beslemesi · motor ucu' : 'Takip listesi boş'}>
      {liste.length > 1 ? (
        <View style={styles.cipler}>
          {liste.map((s) => (
            <Cip key={s} etiket={s} aktif={s === sembol} onSec={() => setSecili(s)} />
          ))}
        </View>
      ) : null}

      {/* TÜR SÜZGECİ — yalnız uç tür bildirdiğinde. */}
      {turBildirildi ? (
        <View style={styles.cipler}>
          <Cip
            etiket="Tümü"
            aktif={tur === TUR_HEPSI}
            onSec={() => setTur(TUR_HEPSI)}
          />
          {HABER_TURLERI.map((t) => (
            <Cip key={t} etiket={t} aktif={tur === t} onSec={() => setTur(t)} />
          ))}
        </View>
      ) : null}

      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        kartsiz
        iskelet={3}
        sekil="metin"
        bosMetin="Takip listesi boş. Arama sekmesinden sembol ekle."
      />

      {durum === 'veri' && eksik ? (
        <OlcemedimKutu
          metin={'“' + sorgu + '” için haber beslemesi okunamadı — manşet var mı yok mu ÖLÇEMEDİM.'}
          yenile={yenile}
        />
      ) : null}

      {/* DUYARLILIK ÖZETİ — ucun `duyarlilik` katmanı. Alan HİÇ
          gelmediyse bileşen kendi içinde hiçbir şey basmıyor (eski
          dağıtım), `null` ise "ölçemedim" der. Manşet listesi BU ÖLÇÜME
          BAĞLI DEĞİL: katman çökse de manşetler basılır. */}
      {durum === 'veri' && !eksik ? (
        <DuyarlilikOzeti duyarlilik={veri?.duyarlilik} suzuldu={tur !== TUR_HEPSI} />
      ) : null}

      {/* BOŞ LİSTE ARIZA DEĞİL (api/news.js): ölçüldü, sonuç yok. */}
      {durum === 'veri' && !eksik && !maddeler.length ? (
        <VeriYok kartsiz metin={'“' + sorgu + '” için haber bulunamadı.'} />
      ) : null}

      {/* ÜÇÜNCÜ DAL: tur madde getirdi ama SÜZGEÇ eleyip bitirdi. Bu
          "haber yok" DEĞİL, "bu türde haber yok" — iki cümle ayrı,
          çünkü ima ettikleri şey ayrı. */}
      {durum === 'veri' && !eksik && maddeler.length && !suzulmus.length ? (
        <VeriYok
          kartsiz
          metin={'Bu turda “' + tur + '” türünde madde gelmedi; süzgeci “Tümü”ye alın.'}
        />
      ) : null}

      {durum === 'veri' && !eksik && suzulmus.length
        ? suzulmus.map((m, i) => <HaberSatiri key={(m.link || 'madde') + ':' + i} madde={m} />)
        : null}

      <Text style={[type.micro, { color: colors.textFaint, marginTop: space.md }]}>
        {DISCLAIMER_TEXT}
      </Text>
    </Card>
  );
}

/**
 * Tek çip. NEDEN AYRI: aynı gövde artık iki sırada basılıyor (sembol
 * seçimi ve tür süzgeci); iki kopya yarın biri seçim işaretini
 * değiştirdiğinde iki farklı davranış demekti.
 *
 * Seçim RENKLE DEĞİL işaretle de taşınıyor: aktif çipin önünde "•" var
 * (renk körü okunabilirliği) — davranış eski sembol çipinden AYNEN
 * taşındı, değiştirilmedi.
 */
function Cip({
  etiket,
  aktif,
  onSec,
}: {
  etiket: string;
  aktif: boolean;
  onSec: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onSec}
      accessibilityRole="button"
      accessibilityState={{ selected: aktif }}
      style={[
        styles.cip,
        {
          backgroundColor: aktif ? colors.bgElevated : 'transparent',
          borderColor: aktif ? colors.borderStrong : colors.border,
        },
      ]}>
      <Text
        style={[
          aktif ? type.microBold : type.micro,
          { color: aktif ? colors.text : colors.textDim },
        ]}>
        {(aktif ? '• ' : '') + etiket}
      </Text>
    </Pressable>
  );
}
