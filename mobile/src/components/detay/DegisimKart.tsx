// =====================================================================
//  DÖNEM DEĞİŞİMLERİ KARTI — tek hissenin altı dönemi   (APP = WEB)
// ---------------------------------------------------------------------
//  NE: `/api/degisim` ucunun SAYFADAKİ TEK sembol için karşılığı. Webin
//  hisse sayfasındaki değişim paneli (`app.js` `fillSpChanges` →
//  `#spChanges`) buna denk; native detayda KARŞILIĞI YOKTU — şerit
//  yalnız liste bloğunda (`liste/ListeBlogu`) duruyordu.
//
//  ── NİYE AYRI KART ─────────────────────────────────────────────────
//  `bugun/DonemDegisimKarti` BU İŞİ YAPMIYOR: o kart yalnız dört sözlük
//  endeksini (`ENDEKS_SEMBOLLER`) ölçüyor, takip listesini ve sayfadaki
//  sembolü uca GÖNDERMİYOR. Şeridin gövdesi ortak (`DonemSeridi`),
//  istenen sembol farklı.
//
//  ── ALTISI BİRDEN ───────────────────────────────────────────────────
//  `ListeBlogu` sembol başına TEK dönem istiyor (satırda bir tanesi
//  görünüyor, altısını istemek sembol başına altı üst-kaynak adresi
//  ederdi). Burada sembol TEK, o yüzden `donemler` VERİLMİYOR = ucun
//  altı döneminin tamamı. Web de panelde altısını birden basıyor.
//
//  ── SKORA GİRMEZ ────────────────────────────────────────────────────
//  Bu uç fiyat değişimi ölçüyor; teknik/temel skora girdisi YOK. Rozet
//  bunu ekranda yazıyor.
//
//  BURADA HESAP YOK: eşik yok, ağırlık yok, formül yok. Yüzde de
//  referans fiyat da ucun döndürdüğü sayı. Ölçülmeyen sayı basılmıyor
//  (üçlü durum `DonemSeridi` içinde: sormadım / ölçemedim / sayı).
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback } from "react";

import { fetchDegisim, useIstek, type DegisimSatir, type Market } from "@/api";
import { Card, DonemSeridi, Durum, Pill, VeriYok } from "@/components";

export type DegisimKartProps = {
  /** Ekranın çözdüğü sembol — BIST'te `.IS` sonekiyle. */
  sembol: string;
  /** Pazar ÇAĞIRANDAN gelir; istemci pazar ÇIKARIMI yapmaz. */
  market: Market;
};

/**
 * BIST sembolünün UÇTA göründüğü hâli (sonek silinmiş). Uç `.IS`
 * sonekini kendisi siliyor; gövdedeki satırı bulmak için aynı yazımı
 * burada da üretmek gerekiyor.
 */
function ucSembolu(sembol: string): string {
  return sembol.endsWith(".IS") ? sembol.slice(0, -3) : sembol;
}

export function DegisimKart({ sembol, market }: DegisimKartProps) {
  const hedef = ucSembolu(sembol);
  const pazar = market === "BIST" ? "BIST" : "US";

  // Uca giden biçim `KOD:PAZAR` — `ListeBlogu` ile birebir aynı.
  const cagri = useCallback(
    (signal: AbortSignal) => fetchDegisim([hedef + ":" + pazar], { signal }),
    [hedef, pazar],
  );

  // Anahtar DİZGİ ve PAZARI taşıyor: aynı kod iki pazarda olabilir.
  const { durum, veri, hata, yenile } = useIstek(
    cagri,
    sembol + "|degisim|" + pazar,
    {
      etkin: Boolean(sembol),
    },
  );

  // SEMBOL TEK BAŞINA YETMİYOR: uç kodu sonek silerek döndürüyor ve aynı
  // kod iki pazarda olabilir — bu yüzden `market` de karşılaştırılıyor.
  const satir: DegisimSatir | null =
    (veri?.satirlar ?? []).find(
      (s) => s.symbol === hedef && s.market === pazar,
    ) ?? null;

  return (
    <Card
      title="📏 Period changes"
      subtitle="Intraday · 1D · 1W · 1M · 6M · 1Y — percent and reference price"
      right={<Pill label="skora girmez" tone="info" glyph={null} size="sm" />}
    >
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        iskelet={2}
        sekil="satir"
        bosMetin="Waiting for a ticker."
        kartsiz
      />

      {durum === "veri" && !satir ? (
        <VeriYok kartsiz metin="No change row returned for this ticker." />
      ) : null}

      {durum === "veri" && satir ? (
        satir.ok ? (
          <DonemSeridi satir={satir} />
        ) : (
          <VeriYok
            kartsiz
            metin="Upstream returned no price series for this ticker."
          />
        )
      ) : null}
    </Card>
  );
}
