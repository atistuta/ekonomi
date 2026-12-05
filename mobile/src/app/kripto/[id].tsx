// =====================================================================
//  KRİPTO DETAY EKRANI — /kripto/[id]                        (APP=WEB)
// ---------------------------------------------------------------------
//  NE: TEK coin'in detay rotası. Webdeki karşılığı `app.js`
//  `openCryptoPage(coin)` sayfası; bölüm sırası oradan alındı:
//  künye → 📊 Piyasa verisi → fiyat serisi → 📈 Teknik → 📰 Gelişmeler.
//
//  ── NEDEN TAM EKRAN ROTA (STACK DEĞİL) ────────────────────────────
//  Kök düzen `Slot` kullanıyor (`src/app/_layout.tsx`): expo-router 57
//  kökten `Stack` DIŞA AKTARMIYOR (ölçüldü: `exports.d.ts` yalnız
//  `Navigator`, `Slot`, `ExperimentalStack`). O yüzden ekran
//  `router.push` ile açılan tam ekran bir rota ve başa kendi
//  `‹ Geri` düğmesini koyuyor — `hisse/[sembol].tsx` ile birebir aynı
//  kalıp. 5'li sekme menüsü DEĞİŞMİYOR.
//
//  ── KİMLİK: SEMBOL DEĞİL, CoinGecko KİMLİĞİ ────────────────────────
//  Uç `idler` parametresinde CoinGecko kimliği bekliyor ("bitcoin"),
//  sembol ("BTC") DEĞİL (`client.ts` `bad_id` kapısı). Rota parametresi
//  bu yüzden kırpılıp KÜÇÜK harfe çevriliyor; biçim kapısı uçta ve
//  istemci kapısında zaten var, burada ikinci bir kural yazılmıyor.
//
//  ── TANINMAYAN KİMLİK SESSİZCE DÜŞÜYOR ────────────────────────────
//  ÖLÇÜLDÜ (`types.ts` KriptoResponse): tanınmayan kimlik gövdeden
//  DÜŞÜYOR ve bu `tam`ı DÜŞÜRMÜYOR. Yani "boş liste" burada hata
//  değil, "bu kimlik yok" demek. O dal `idler.length` ile
//  `coinler.length` KARŞILAŞTIRILARAK anlatılıyor; istemci kimliği
//  kendi kafasına göre düzeltmiyor.
//
//  ── UÇ BAYRAKLARI: HİÇBİRİ GÖNDERİLMİYOR (ÖLÇÜLDÜ) ────────────────
//  `fetchKripto` sorguyu şöyle kuruyor (`client.ts`):
//    sparkline: sparkline === true ? '1' : undefined
//    kuresel:   kuresel === false ? '0' : undefined
//  Yani `undefined` bırakılan bayrak sorguya HİÇ girmiyor ve ucun
//  kendi varsayılanı geçerli oluyor. Bu ekran bayrak GÖNDERMİYOR:
//  baskınlık (`kuresel`) ucun varsayılanıyla geliyor, `sparkline`
//  istenmiyor (seriyi `/api/chart` ölçüyor, iki ayrı seri taşımanın
//  anlamı yok).
//
//  ── SEMBOL YOKSA TÜRETME YOK ──────────────────────────────────────
//  `KriptoCoin.symbol` sözleşmede `string | null`. Yahoo sembolü webin
//  kuralıyla üretiliyor (`app.js`: `coin.sym + '-USD'`) — ama `symbol`
//  `null` geldiğinde SEMBOL UYDURULMUYOR: grafik, dönem değişimi ve
//  teknik skor bölümleri HİÇ SORULMUYOR ve ekran bunu yazıyor.
//  Aynısı `name` için: haber bacakları coin ADINDAN kuruluyor, ad
//  yoksa bacak üretilmiyor.
//
//  ── NE YOK, BİLİNÇLİ ──────────────────────────────────────────────
//  Webdeki "💠 Değer & Tokenomik" SKORU burada YOK: o skor
//  `/api/deger`in kripto kipine CoinGecko `/coins/{id}` BELGESİNİ
//  göndermeyi gerektiriyor (`DegerKriptoRequest.belge`) ve mobil o
//  belgeyi hiçbir yerde ÖLÇMÜYOR. Ölçülmeyen belgeyle skor istemek
//  skoru uydurmak olurdu.
//
//  ── BURADA HESAP YOK ──────────────────────────────────────────────
//  Ekran hiçbir skor, eşik, oran veya bant hesaplamıyor; hepsi uçtan
//  geldiği gibi basılıyor. Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  VARSAYILAN_ARALIK,
  fetchAnalyze,
  fetchChart,
  fetchKripto,
  useIstek,
  type AnalyzeRow,
  type Aralik,
  type KriptoCoin,
  type Vade,
} from '@/api';
import {
  Card,
  Dugme,
  Durum,
  FiyatGrafigi,
  OlcemedimKutu,
  ScreenShell,
  VadeSecici,
  VeriYok,
} from '@/components';
import { DegisimKart, TeknikKart } from '@/components/detay';
import { SerbestHaberKart, type HaberBacagi } from '@/components/haber';
import { KriptoPazarKart } from '@/components/kripto';
import { space } from '@/theme';

export default function KriptoDetayEkrani() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();

  // Rota parametresi dizi de gelebilir (expo-router); ilk değer alınıyor.
  const id = useMemo(() => {
    const ham = Array.isArray(params.id) ? params.id[0] : params.id;
    const temiz = String(ham ?? '').trim().toLowerCase();
    return temiz ? temiz : null;
  }, [params.id]);

  const cagri = useCallback(
    (signal: AbortSignal) => fetchKripto(id ? [id] : [], { signal }),
    [id],
  );
  const { durum, veri, hata, yenile } = useIstek(cagri, 'kripto-detay:' + (id ?? ''), {
    etkin: Boolean(id),
  });

  const coin: KriptoCoin | null = veri?.coinler?.[0] ?? null;
  // Sorulan kimlik gövdeye GİRMEDİ → uç onu tanımadı (sessiz düşüş).
  const tanimadi = Boolean(veri && veri.idler.length > 0 && veri.coinler.length === 0);

  // Webin kuralı: `coin.sym + '-USD'`. Sembol yoksa ÜRETİLMİYOR.
  const sembol = coin?.symbol ? coin.symbol.trim().toUpperCase() : null;
  const ysym = sembol ? sembol + '-USD' : null;

  // Üç hâl ayrı: alan hiç yok (sorulmadı) · null (ölçülemedi) · sayı.
  const baskinlikPct = useMemo<number | null | undefined>(() => {
    if (veri == null || veri.kuresel === undefined) return undefined;
    if (veri.kuresel === null) return null;
    if (!sembol) return undefined;
    const d = veri.kuresel[sembol.toLowerCase()];
    return typeof d === 'number' ? d : null;
  }, [veri, sembol]);

  const [aralik, setAralik] = useState<Aralik>(VARSAYILAN_ARALIK);
  const grafikCagri = useCallback(
    (signal: AbortSignal) =>
      fetchChart(ysym ?? '', { range: aralik, interval: '1d', signal }),
    [ysym, aralik],
  );
  const grafik = useIstek(grafikCagri, 'kripto-grafik:' + (ysym ?? '') + '|' + aralik, {
    etkin: Boolean(ysym),
  });

  const [vade, setVade] = useState<Vade>('orta');
  const analizCagri = useCallback(
    (signal: AbortSignal) => fetchAnalyze(ysym ? [ysym] : [], { vade, signal }),
    [ysym, vade],
  );
  const analiz = useIstek(analizCagri, 'kripto-analiz:' + (ysym ?? '') + '|' + vade, {
    etkin: Boolean(ysym),
  });
  const taSatir: AnalyzeRow | null = analiz.veri?.sonuclar?.[0] ?? null;

  // Webdeki iki bacak: `name + ' kripto para'` (TR) ve
  // `name + ' crypto price'` (dünya). Ad yoksa bacak YOK.
  const bacaklar = useMemo<HaberBacagi[]>(() => {
    const ad = coin?.name?.trim();
    if (!ad) return [];
    return [
      { etiket: 'Türkiye', sorgu: ad + ' kripto para', pazar: 'TR' },
      { etiket: 'Dünya', sorgu: ad + ' crypto price', pazar: 'US' },
    ];
  }, [coin?.name]);

  const geri = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [router]);

  return (
    <KriptoKabuk baslik={coin?.name ?? id ?? 'Kripto'} kimlik={id}>
      <View style={styles.ustCubuk}>
        <Dugme label="‹ Back" onPress={geri} size="md" variant="outline" tone="neutral" />
      </View>

      {id == null ? (
        <Card title="Kimlik gelmedi">
          <VeriYok
            kartsiz
            metin="Rota kimliksiz açıldı; sorgulanacak bir CoinGecko kimliği yok."
          />
        </Card>
      ) : null}

      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        iskelet={2}
        sekil="satir"
        bosMetin="Kimlik bekleniyor."
      />

      {tanimadi ? (
        <OlcemedimKutu
          metin={'“' + (id ?? '') + '” uçta tanınmadı: CoinGecko kimliği bekleniyor (sembol değil).'}
          yenile={yenile}
        />
      ) : null}

      {coin ? <KriptoPazarKart coin={coin} baskinlikPct={baskinlikPct} /> : null}

      {coin && !ysym ? (
        <Card title="📈 Seri ve teknik">
          <VeriYok
            kartsiz
            metin="Coin'in sembolü ölçülemedi; Yahoo sembolü (…-USD) UYDURULMUYOR. Fiyat serisi, dönem değişimi ve teknik skor bu yüzden hiç sorulmadı."
          />
        </Card>
      ) : null}

      {ysym ? (
        <>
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
                ? {
                    buyZone: taSatir.plan.seviye.buyZone,
                    sellZone: taSatir.plan.seviye.sellZone,
                  }
                : null
            }
          />

          <DegisimKart sembol={ysym} market="US" />

          {/* Vade seçici isteğin ÖNÜNDE: analiz uzun sürüyor, seçim
              beklemeden yapılabilsin (hisse ekranıyla aynı gerekçe). */}
          <Card title="Vade" subtitle="Teknik skor vadeye göre motorda yeniden ölçülür.">
            <VadeSecici deger={vade} onDegis={setVade} />
          </Card>

          <Durum
            durum={analiz.durum}
            hata={analiz.hata}
            yenile={analiz.yenile}
            iskelet={1}
            sekil="skor"
            bosMetin="Sembol bekleniyor."
          />

          {analiz.durum === 'veri' && !taSatir ? (
            <Card title="Teknik ölçülemedi">
              <VeriYok
                kartsiz
                metin={'Uç ' + ysym + ' için satır döndürmedi — teknik skor ÖLÇÜLEMEDİ.'}
              />
            </Card>
          ) : null}

          {taSatir ? <TeknikKart satir={taSatir} /> : null}
        </>
      ) : null}

      <SerbestHaberKart
        altyazi={(coin?.name ?? id ?? 'Kripto') + ' — iki besleme yereli ayrı ayrı'}
        bacaklar={bacaklar}
      />
    </KriptoKabuk>
  );
}

/**
 * Kabuk AYRI: zorunlu uyarı metni (`note`) TEK yerde dursun; başlık ve
 * altyazı ekranın kendi konusu.
 */
function KriptoKabuk({
  baslik,
  kimlik,
  children,
}: {
  baslik: string;
  kimlik: string | null;
  children: React.ReactNode;
}) {
  return (
    <ScreenShell
      title={baslik}
      subtitle={
        kimlik
          ? 'CoinGecko kimliği: ' + kimlik + ' — pazar verisi, seri, teknik ve manşetler'
          : 'Kimlik bekleniyor'
      }
      note="Sayılar uçtan geldiği gibi basılır; bu ekran hiçbir skor veya oran hesaplamaz. Bilgi amaçlıdır, yatırım tavsiyesi değildir."
    >
      {children}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  // SALT SUNUM — hesap yok.
  ustCubuk: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
