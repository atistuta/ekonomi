// =====================================================================
//  🥇 MADEN DETAY EKRANI — tam ekran rota                    (APP=WEB)
// ---------------------------------------------------------------------
//  NE: webdeki `openMetalPage(key, name)` sayfasının native karşılığı.
//  Üç maden: `gram-altin` · `gumus` · `platin`.
//
//  ── NEDEN TAM EKRAN ROTA, YIĞIN DEĞİL ─────────────────────────────
//  expo-router 57 kökten `Stack` DIŞA AÇMIYOR (`exports.d.ts`: yalnız
//  `Navigator`, `Slot`, `ExperimentalStack`). `src/app/_layout.tsx`
//  `Slot` kullanıyor. Bu yüzden ekran `(tabs)` DIŞINDA tam ekran bir
//  rota ve tepesinde kendi `‹ Geri` düğmesi var — `hisse/[sembol]` ve
//  `kripto/[id]` ile AYNI kalıp. Beşli menü DEĞİŞMİYOR.
//
//  ── ANAHTAR: SEMBOL DEĞİL, KUR KODU ───────────────────────────────
//  Rota parametresi `/api/kur`un KENDİ kodu (`gram-altin`), Yahoo
//  sembolü (`GC=F`) DEĞİL. İkisi aşağıdaki tabloda eşleşiyor; tablo
//  webdeki `METAL_SPOT` (app.js) ile birebir aynı.
//
//  ── TANINMAYAN ANAHTAR UYDURULMUYOR ───────────────────────────────
//  Tablo dışı bir anahtar gelirse HİÇBİR İSTEK YAPILMIYOR ve dürüst
//  tek kart basılıyor. "Benzer olanı aç" tahmini olurdu.
//
//  ── `/api/metal` FİYAT İÇİN KULLANILMIYOR ─────────────────────────
//  O ucun kendi başlığı: "⚠️ BU UÇ FİYAT DÖNDÜRMEZ" — yalnız TR/dünya
//  RSS maddeleri veriyor. Fiyat iki ayrı uçtan: TL tarafı `/api/kur`,
//  vadeli sözleşme künyesi `/api/yfin` (`deep: false`).
//
//  ── `kurlar` BİR DİZİ, HARİTA DEĞİL ───────────────────────────────
//  `KurResponse.kurlar: KurSatir[]` (types.ts). Satır `kod` alanına
//  göre ARANIYOR (`find`), `kurlar[anahtar]` diye okunmuyor — öyle
//  okumak her zaman `undefined` verirdi.
//
//  ── EKSİK ÖLÇÜM NASIL GÖRÜLÜYOR ───────────────────────────────────
//  Üst kaynakta OLMAYAN kod gövdede HİÇ görünmüyor ve bu `tam`ı
//  DÜŞÜRMÜYOR (types.ts KurResponse). O yüzden eksik, `kodlar.length`
//  ile `kurlar.length` farkından okunuyor. Dürüstlük rozeti olarak
//  `OlcumEksikRozet` KULLANILMIYOR: o rozet `Sayac` şekli bekliyor,
//  `KurResponse.sayac` ise `FiyatSayac` — `Durum.tsx` başlığının
//  dediği gibi iki sayaç şekli KARIŞTIRILAMAZ. Bu yüzden eksik
//  `OlcemedimKutu` ile düz cümle olarak yazılıyor.
//
//  ── NE YOK, BİLİNÇLİ ──────────────────────────────────────────────
//  · Webin `impliedGram = ons * usd / TROY_OZ_G` TÜREVİ ve onun
//    üstüne kurulu "sapma" cümlesi: türev oran native'de yasak.
//  · Webdeki "🌍 Makro Rejim" paneli: mobilin hiçbir yerde ÖLÇMEDİĞİ
//    bir rejim gövdesine dayanıyor.
//  Üç ölçülen sayı yan yana basılıyor; karşılaştırmayı okuyan yapıyor.
//
//  ── BURADA HESAP YOK ──────────────────────────────────────────────
//  Bu dosya hiçbir skor, eşik, ağırlık ya da oran hesaplamıyor; her
//  sayı uçtan geldiği gibi. Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  VARSAYILAN_ARALIK,
  fetchAnalyze,
  fetchChart,
  fetchKur,
  fetchYfin,
  useIstek,
  type AnalyzeRow,
  type Aralik,
  type KurSatir,
  type Vade,
  type YfinKunye,
} from '@/api';
import {
  Card,
  Dugme,
  Durum,
  FiyatGrafigi,
  OlcemedimKutu,
  ScreenShell,
  VadeSecici,
} from '@/components';
import { DegerKart, DegisimKart, TeknikKart } from '@/components/detay';
import { SerbestHaberKart, type HaberBacagi } from '@/components/haber';
import { MetalFiyatKart } from '@/components/metal';
import { space } from '@/theme';

/**
 * Webdeki `METAL_SPOT` (app.js) tablosunun birebir karşılığı. Anahtar
 * `/api/kur` kodu, `ysym` Yahoo vadeli sözleşme sembolü, iki sorgu da
 * manşet bacakları. TÜRETİLMİYOR — yazılı tablo.
 */
const METAL_TABLO = {
  'gram-altin': {
    ad: 'Gram altın',
    ysym: 'GC=F',
    trq: 'altın fiyat piyasa',
    wq: 'gold price market',
  },
  gumus: {
    ad: 'Gümüş',
    ysym: 'SI=F',
    trq: 'gümüş fiyat piyasa',
    wq: 'silver price market',
  },
  platin: {
    ad: 'Platin',
    ysym: 'PL=F',
    trq: 'platin fiyat piyasa',
    wq: 'platinum price market',
  },
} as const;

type MetalAnahtar = keyof typeof METAL_TABLO;

function anahtarMi(s: string): s is MetalAnahtar {
  return Object.prototype.hasOwnProperty.call(METAL_TABLO, s);
}

export default function MetalDetayEkrani() {
  const router = useRouter();
  const params = useLocalSearchParams<{ anahtar?: string | string[] }>();

  // Dizi gelebiliyor (aynı adın iki kez verilmesi); ilkini alıyoruz.
  const anahtar = useMemo<MetalAnahtar | null>(() => {
    const ham = Array.isArray(params.anahtar) ? params.anahtar[0] : params.anahtar;
    const temiz = String(ham ?? '').trim().toLowerCase();
    return anahtarMi(temiz) ? temiz : null;
  }, [params.anahtar]);

  const kayit = anahtar ? METAL_TABLO[anahtar] : null;
  const ysym = kayit?.ysym ?? null;

  const geri = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [router]);

  // ── TL tarafı: /api/kur (maden kodu + USD aynı istekte) ────────────
  const kurCagri = useCallback(
    (signal: AbortSignal) => fetchKur(anahtar ? [anahtar, 'USD'] : [], { signal }),
    [anahtar],
  );
  const kur = useIstek(kurCagri, 'metal-kur:' + (anahtar ?? ''), { etkin: Boolean(anahtar) });

  const gramSatir = useMemo<KurSatir | null>(() => {
    if (!kur.veri || !anahtar) return null;
    return kur.veri.kurlar.find((k) => k.kod === anahtar) ?? null;
  }, [kur.veri, anahtar]);

  const usdSatir = useMemo<KurSatir | null>(() => {
    if (!kur.veri) return null;
    return kur.veri.kurlar.find((k) => k.kod === 'USD') ?? null;
  }, [kur.veri]);

  // Eksik: istenen kod sayısı ile gelen satır sayısı farkı (`tam`
  // DÜŞMÜYOR, gerekçe başlıkta).
  const kurEksikMetin = useMemo<string | null>(() => {
    const v = kur.veri;
    if (!v) return null;
    if (v.tam === false) return 'Kur üst kaynağı okunamadı: TL tarafı EKSİK ölçüldü.';
    const eksik = v.kodlar.length - v.kurlar.length;
    if (eksik > 0) {
      return 'Kur kaynağı istenen ' + v.kodlar.length + ' koddan ' + v.kurlar.length +
        ' tanesini gönderdi; eksik satır uydurulmuyor.';
    }
    return null;
  }, [kur.veri]);

  // ── Vadeli sözleşme künyesi: /api/yfin, `deep: false` ──────────────
  // `deep` varsayılanı `true` (yfin.ts:403) — sığ künye İÇİN AÇIKÇA
  // `false` geçmek ZORUNLU.
  const kunyeCagri = useCallback(
    (signal: AbortSignal) => fetchYfin(ysym ? [ysym] : [], { deep: false, signal }),
    [ysym],
  );
  const kunyeIstek = useIstek(kunyeCagri, 'metal-kunye:' + (ysym ?? ''), {
    etkin: Boolean(ysym),
  });
  // `YfinResponse` dizisi `results`; bu cevapta `tam`/`sayac`/`ms` YOK.
  const kunye: YfinKunye | null = kunyeIstek.veri?.results?.[0] ?? null;

  // ── Fiyat serisi: /api/chart ───────────────────────────────────────
  const [aralik, setAralik] = useState<Aralik>(VARSAYILAN_ARALIK);
  const grafikCagri = useCallback(
    (signal: AbortSignal) => fetchChart(ysym ?? '', { range: aralik, interval: '1d', signal }),
    [ysym, aralik],
  );
  const grafik = useIstek(grafikCagri, 'metal-grafik:' + (ysym ?? '') + '|' + aralik, {
    etkin: Boolean(ysym),
  });

  // ── Teknik: /api/analyze ───────────────────────────────────────────
  const [vade, setVade] = useState<Vade>('orta');
  const analizCagri = useCallback(
    (signal: AbortSignal) => fetchAnalyze(ysym ? [ysym] : [], { vade, signal }),
    [ysym, vade],
  );
  const analiz = useIstek(analizCagri, 'metal-analiz:' + (ysym ?? '') + '|' + vade, {
    etkin: Boolean(ysym),
  });
  const taSatir: AnalyzeRow | null = analiz.veri?.sonuclar?.[0] ?? null;

  // ── Manşetler: iki yerel AYRI ──────────────────────────────────────
  const bacaklar = useMemo<HaberBacagi[]>(() => {
    if (!kayit) return [];
    return [
      { etiket: 'Türkiye', sorgu: kayit.trq, pazar: 'TR' },
      { etiket: 'Dünya', sorgu: kayit.wq, pazar: 'US' },
    ];
  }, [kayit]);

  if (!kayit || !anahtar || !ysym) {
    return (
      <MetalKabuk baslik="Maden" altyazi="Anahtar tanınmadı">
        <View style={styles.ustCubuk}>
          <Dugme label="‹ Back" onPress={geri} size="md" variant="outline" tone="neutral" />
        </View>
        <Card title="Anahtar tanınmadı" subtitle="Tahmin yapılmıyor">
          <OlcemedimKutu
            kartsiz
            metin={
              'Bu ekran yalnız üç kur kodunu tanıyor: gram-altin · gumus · platin. ' +
              'Gelen anahtar bunlardan biri değil, bu yüzden hiçbir istek yapılmadı.'
            }
          />
        </Card>
      </MetalKabuk>
    );
  }

  return (
    <MetalKabuk
      baslik={kayit.ad}
      altyazi={kayit.ad + ' — TL fiyatı, vadeli sözleşme künyesi, seri, teknik ve manşetler'}
    >
      <View style={styles.ustCubuk}>
        <Dugme label="‹ Back" onPress={geri} size="md" variant="outline" tone="neutral" />
      </View>

      {/* Fiyat bloğu: iki uç TEK kartta yan yana, türetme yok. */}
      <Durum
        durum={kur.durum}
        hata={kur.hata}
        yenile={kur.yenile}
        iskelet={2}
        sekil="satir"
        bosMetin="Kur ölçümü gelmedi."
      />
      {kurEksikMetin ? <OlcemedimKutu metin={kurEksikMetin} yenile={kur.yenile} /> : null}
      {kur.durum === 'veri' ? (
        <MetalFiyatKart
          madenAdi={kayit.ad}
          vadeliSembol={ysym}
          gramSatir={gramSatir}
          usdSatir={usdSatir}
          kunye={kunye}
          guncellemeMetni={kur.veri?.guncellemeMetni ?? null}
        />
      ) : null}
      {/* Künye ayrı istek: kendi hatasını kendi gösteriyor. */}
      {kunyeIstek.durum === 'hata' ? (
        <OlcemedimKutu
          metin={'Vadeli sözleşme künyesi (' + ysym + ') ölçülemedi.'}
          yenile={kunyeIstek.yenile}
        />
      ) : null}

      {/* Seri. Bant yalnız uçtan gelen plan seviyesinden; hesaplanmıyor. */}
      <FiyatGrafigi
        sembol={ysym}
        market="US"
        durum={grafik.durum}
        veri={grafik.veri}
        hata={grafik.hata}
        yenile={grafik.yenile}
        aralik={aralik}
        onAralik={setAralik}
        bant={
          taSatir?.plan?.seviye
            ? { buyZone: taSatir.plan.seviye.buyZone, sellZone: taSatir.plan.seviye.sellZone }
            : null
        }
      />

      <DegisimKart sembol={ysym} market="US" />

      {/* `/api/deger` metal kipi: sembol→metal eşlemesi kartın içinde. */}
      <DegerKart sembol={ysym} />

      <Card title="Vade" subtitle="Teknik ölçüm vadeye göre AYRI isteniyor">
        <VadeSecici deger={vade} onDegis={setVade} />
      </Card>
      <Durum
        durum={analiz.durum}
        hata={analiz.hata}
        yenile={analiz.yenile}
        iskelet={1}
        sekil="skor"
        bosMetin="Teknik ölçüm gelmedi."
      />
      {analiz.durum === 'veri' && !taSatir ? (
        <Card title="Teknik ölçülemedi" subtitle={ysym}>
          <OlcemedimKutu
            kartsiz
            metin={
              'Uç bu sembol için satır döndürmedi. Skor UYDURULMUYOR; ' +
              'eksik ölçüm eksik kalıyor.'
            }
            yenile={analiz.yenile}
          />
        </Card>
      ) : null}
      {taSatir ? <TeknikKart satir={taSatir} /> : null}

      <SerbestHaberKart
        altyazi={kayit.ad + ' — iki besleme yereli ayrı ayrı'}
        bacaklar={bacaklar}
      />
    </MetalKabuk>
  );
}

function MetalKabuk({
  baslik,
  altyazi,
  children,
}: {
  baslik: string;
  altyazi: string;
  children: React.ReactNode;
}) {
  return (
    <ScreenShell
      title={baslik}
      subtitle={altyazi}
      note={
        'TL fiyatı, vadeli sözleşme fiyatı ve kur AYRI ölçümler; aralarındaki fark ' +
        'burada orana çevrilmiyor. Bilgi amaçlıdır, yatırım tavsiyesi değildir.'
      }
    >
      {children}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  // SALT SUNUM — hesap yok.
  ustCubuk: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
