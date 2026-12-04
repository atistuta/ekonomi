// =====================================================================
//  🔎 ADAYLAR — çok pazarlı arama, seçimi KULLANICI yapar  (native)
// ---------------------------------------------------------------------
//  NE: `/api/arama` (api/_kesif.js `aramaHandler`) adaylarını listeler.
//  Her aday NE OLDUĞU yazılı geliyor: Borsa İstanbul / ABD / kripto —
//  ya da "hangi pazar olduğunu ÖLÇEMEDİM". Seçimi kullanıcı yapıyor.
//
//  ── NEDEN BU KART VAR (ÖLÇÜLDÜ) ────────────────────────────────────
//  Eski Arama akışı yazılan metni doğrudan skora yolluyordu ve pazarı
//  SUNUCU TAHMİN ediyordu: çıplak `ASELS` sessizce `US` sayılıyor, skor
//  `null` dönüyordu. Çıplak bir terimin hangi pazara ait olduğu
//  ÖLÇÜLMEDEN BİLİNEMEZ. Doğru zincir: /api/arama → kullanıcı seçer →
//  `motorSembol` ile motor ekranı.
//
//  ── TÜRKÇE ETİKET İSTEMCİDE YAZILIYOR ──────────────────────────────
//  Uç `pazar` için KAPALI MAKİNE KODU kümesi döndürüyor
//  ('BIST' | 'US' | 'KRIPTO' | null); `borsa` ham borsa kodu ('IST',
//  'NMS', 'CME'...), `tur` ise Yahoo quoteType. Bunlar makine kodu:
//  Türkçe cümleyi İSTEMCİ kuruyor (aşağıdaki kapalı eşleme). Uçtan
//  Türkçe etiket BEKLENMİYOR, uç böyle bir alan döndürmüyor.
//
//  ── `pazar: null` SAKLANMIYOR ──────────────────────────────────────
//  `null` "bilinmeyen" değil: "borsa kodunu tanımadım, TAHMİN ETMİYORUM"
//  (örn. `CME`, `TOR`, `GER`). Ekranda bu AÇIKÇA "hangi pazar olduğunu
//  ölçemedim" diye görünüyor — gizlenmiyor, boş bırakılmıyor.
//
//  ── ENDEKS ÜYELİĞİ YAZMAK YASAK ────────────────────────────────────
//  Yahoo arama kaydında endeks üyeliği alanı YOK (ölçüldü). "NYSE Arca"
//  yazmak ölçülmüş bilgidir; "S&P 500 hissesi" yazmak uydurma olurdu.
//  Bu kart yalnız ucun döndürdüğü borsa/tür kodunu basıyor.
//
//  ── MOTORA GİDEMEYEN ADAY ──────────────────────────────────────────
//  `motorUc === 'analyze'` → hisse ekranı (`/hisse/[sembol]`).
//  `motorUc === 'chart'`   → motorun skoru YOK, yalnız grafik sözlüğünde
//                            duruyor; bu ekrandan motora yol açılmıyor.
//  `motorUc === null`      → bu varlık için analiz motoru YOK. Kriptoda
//                            sebep ölçülü: motorun pazar kümesi
//                            ['US','BIST'] (api/_ayar.js PAZARLAR).
//  Aday yine LİSTELENİYOR — gizlemek "aradım, bulamadım" yalanı olurdu.
//
//  ── BOŞ LİSTE ≠ ÖLÇEMEDİM ──────────────────────────────────────────
//  `adaylar: [] + tam: true` → "aradım, eşleşme yok" (ÖLÇÜLMÜŞ cevap).
//  `tam: false` → "ölçüm tamamlanmadı". İKİ AYRI DAL, iki ayrı cümle.
//
//  ── SESSİZ KIRPMA YOK ──────────────────────────────────────────────
//  ÖLÇÜLDÜ (api/_kesif.js `aramaHandler`): `adet = adaylar.length` ve uç
//  Yahoo'dan ZATEN yalnız `limit` kayıt istiyor (`quotesCount=limit`).
//  Yani "limit yüzünden dışarıda kalan aday sayısı" HİÇBİR ALANDA YOK.
//  O sayı uydurulmuyor, 0 da yazılmıyor: ekranda ÖLÇÜLMEDİĞİ yazıyor.
//
//  ── HER TUŞA İSTEK ATMIYOR ─────────────────────────────────────────
//  Depoda hazır bir gecikme yardımcısı YOK (ölçüldü: `setTimeout` yalnız
//  `api/client.ts`te). Gecikme burada `setTimeout` ile kuruluyor, iptali
//  `useIstek`in kendi `AbortSignal`i yapıyor — yeni bağımlılık EKLENMEDİ.
//
//  BURADA HESAP YOK: sembol, ad, borsa, tür, sektör, pazar ve motor
//  alanları uçtan geldiği gibi basılıyor. Skor/eşik/ağırlık YOK.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================
//
//  ── KONSEPT B (2026-12-04) ─────────────────────────────────────────
//  Önizleme: başlık "N stocks", satırlar `.r` (HisseSatir). Yalnız ABD
//  adayları çiziliyor; diğer pazarlardan gelenlerin SAYISI (uçtan gelen
//  listeden sayılarak, uydurmadan) tek satırda yazılıyor — gizlenen şey
//  saklanmıyor, yalnız satır olarak basılmıyor.
// =====================================================================

import { useCallback, useEffect, useState } from 'react';
import { Text } from 'react-native';

import { fetchArama, useIstek, type AramaAday } from '@/api';
import { Card, Durum, HisseSatir, OlcemedimKutu, VeriYok } from '@/components';
import { hisseAc } from '@/lib/gezinme';
import { type, useTheme } from '@/theme';

/** Yazma durduktan sonra isteğin atılması için beklenen süre. */
const GECIKME_MS = 400;

export type AdayKartiProps = {
  /** Kullanıcının YAZDIĞI ham metin. Gecikme bu kartın içinde. */
  terim: string;
};

export function AdayKarti({ terim }: AdayKartiProps) {
  const { colors } = useTheme();

  const ham = terim.trim();
  const [gecikmeli, setGecikmeli] = useState(ham);
  useEffect(() => {
    if (ham === gecikmeli) return;
    const t = setTimeout(() => setGecikmeli(ham), GECIKME_MS);
    return () => clearTimeout(t);
  }, [ham, gecikmeli]);

  const cagri = useCallback(
    (signal: AbortSignal) => fetchArama(gecikmeli, { signal }),
    [gecikmeli],
  );
  const { durum, veri, hata, yenile } = useIstek(cagri, 'arama:' + gecikmeli, {
    etkin: gecikmeli.length > 0,
  });

  const tumu: AramaAday[] = veri?.adaylar ?? [];
  const abd = tumu.filter((a) => a.pazar === 'US');
  const gizli = tumu.length - abd.length;

  return (
    <Card title={durum === 'veri' && veri ? abd.length + ' stocks' : 'Stocks'}>
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        kartsiz
        iskelet={3}
        sekil="satir"
        bosMetin="Type a ticker or company name."
      />

      {durum === 'veri' && veri ? (
        <>
          {!veri.tam ? (
            <OlcemedimKutu
              metin="The search did not finish — this list may be incomplete."
              yenile={yenile}
            />
          ) : null}

          {veri.tam && !abd.length ? (
            <VeriYok kartsiz metin={'No US stocks match “' + veri.q + '”.'} />
          ) : null}

          {abd.map((a, i) => (
            <AdaySatiri key={a.sembol + '#' + i} aday={a} />
          ))}

          {gizli > 0 ? (
            <Text style={[type.micro, { color: colors.textFaint }]}>
              {gizli + ' non-US ' + (gizli === 1 ? 'match' : 'matches') + ' hidden (US only).'}
            </Text>
          ) : null}
        </>
      ) : null}
    </Card>
  );
}

/** Tek aday — sembol ve ad uçtan; motora gidebiliyorsa dokunulur. */
function AdaySatiri({ aday }: { aday: AramaAday }) {
  const motora = aday.motorUc === 'analyze' && aday.motorSembol !== null;
  return (
    <HisseSatir
      sym={aday.sembol}
      nm={aday.ad ?? null}
      onPress={motora ? () => hisseAc(aday.motorSembol as string, aday.motorPazar) : undefined}
      accessibilityLabel={aday.sembol + (motora ? ' — open stock page' : ' — no score available')}
    />
  );
}
