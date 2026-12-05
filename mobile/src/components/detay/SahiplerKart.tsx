// =====================================================================
//  SAHİPLER KARTI — kurumsal sahiplik + içeridekiler   (APP = WEB / FAZ 2)
// ---------------------------------------------------------------------
//  NE: `/api/sahipler` ucunun (Yahoo `quoteSummary` sahiplik modülleri)
//  tek karttaki karşılığı. Webin "Sahipler" paneli (`app.js`
//  `fillSpOwners`) buna denk; native detayda KARŞILIĞI YOKTU.
//
//  TEMEL SKORA DAHİL DEĞİL: sahiplik tabloları ÇEYREKLİK bildirimlere
//  dayanıyor ve GECİKMELİ. Kart bunu hem rozetle hem dip notla EKRANDA
//  yazıyor; skora girdiği izlenimi bırakmıyor.
//
//  BURADA HESAP YOK: eşik yok, ağırlık yok, formül yok. Yapılan tek şey
//  SUNUM: binlik ayırıcı, kesir → yüzde çarpımı ve unix saniye → tarih.
//  Sıralama da uçtan geliyor (`islemler` tutara göre azalan) — burada
//  yeniden sıralanmıyor.
//
//  ⚠️ YÜZDELER KESİR GELİYOR (0.7312 = %73.12). ×100 YALNIZ GÖSTERİMDE,
//  `kesirYuzde`/`kesirYuzdeImzali` içinde; başka hiçbir yerde değil.
//
//  ⚠️ `tarih` ALANLARI SAYI (unix SANİYE) — `IceridenKart`taki metin
//  tarihlerle karıştırılmasın. `formatGunAyYil` saniye bekliyor.
//
//  ⚠️ SESSİZ KIRPMA YOK: uç tek listede en çok 25 satır taşıyor
//  (`SAHIPLER_AZAMI_SATIR`), kart ekrana daha azını basıyor. Kaç satırın
//  kaçta gösterildiği her bölümün özetinde yazılı.
//
//  ⚠️ BOŞ LİSTE OLAĞAN: Yahoo BIST için sahiplik modüllerini çoğu zaman
//  vermiyor → alanlar `null` döner. Bu ARIZA DEĞİL; BIST'te boş durum
//  cümlesi KAP panelini (İçeriden işlemler kartı) işaret ediyor.
//
//  ⚠️ POLİTİKACI SAYISI BASILMIYOR: uç `politikacilar`ı HER ZAMAN `null`,
//  `politikaciDurumKod`u `'kaynak-yok'` veriyor. Ölçülmeyen sayı
//  basılmaz — yalnız "kaynak yok" cümlesi var.
//
//  PARA BİRİMİ ÇEVRİLMİYOR: `deger` alanları üst kaynağın birimi.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  fetchSahipler,
  useIstek,
  type SahiplerIcerideki,
  type SahiplerIslem,
  type SahiplerPazar,
  type SahiplerResponse,
  type SahiplerSatir,
} from "@/api";
import { Card, Durum, Katlanir, Pill, VeriYok } from "@/components";
import { EMPTY, formatGunAyYil, formatPercent } from "@/lib/format";
import { space, type, useTheme } from "@/theme";

// `Satir` KOK BARREL'DA `OlcumSatiri` adiyla duruyor; bu klasorun kendi
// yeniden-adlandirmasi kullaniliyor. Klasor girisinden (`@/components/detay`)
// ALINMIYOR: o dosya BU karti da disa aciyor, dongu olurdu.
import { Satir } from "./Satir";

/** GÖSTERİM tavanları — uçtaki 25 satır sınırının ALTINDA kalan kırpma. */
const HISSEDAR_UST = 10;
const FON_UST = 10;
const ICERIDEKI_UST = 10;
const ISLEM_UST = 8;

export type SahiplerKartProps = {
  /** Uca gidecek sembol — çağıranın yazımı. */
  sembol: string;
  /** Pazar ÇAĞIRANDAN gelir; istemci pazar ÇIKARIMI yapmaz. */
  pazar: SahiplerPazar;
};

/**
 * Adet/tutar SUNUM biçimi. HESAP DEĞİL: binlik ayırıcı koyuyor, birim
 * dönüştürmüyor. Ölçülmeyen değer `EMPTY` — asla `0`.
 */
function sayiMetni(n: number | null | undefined): string {
  if (typeof n !== "number" || !Number.isFinite(n)) return EMPTY;
  return n.toLocaleString("tr-TR");
}

/**
 * KESİR → yüzde metni ("0.7312" → "%73,12"). ×100 BURADA, yalnız
 * gösterim için; uçtan gelen sayı değişmiyor.
 */
function kesirYuzde(k: number | null | undefined): string {
  if (typeof k !== "number" || !Number.isFinite(k)) return EMPTY;
  return "%" + (k * 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 });
}

/** KESİR → işaretli yüzde ("+1,20%"). Değişim alanları için. */
function kesirYuzdeImzali(k: number | null | undefined): string {
  if (typeof k !== "number" || !Number.isFinite(k)) return EMPTY;
  return formatPercent(k * 100, 2);
}

/** Unix SANİYE → tarih metni. Ölçülmemiş damga `EMPTY`. */
function tarihMetni(s: number | null | undefined): string {
  if (typeof s !== "number" || !Number.isFinite(s)) return EMPTY;
  return formatGunAyYil(s);
}

export function SahiplerKart({ sembol, pazar }: SahiplerKartProps) {
  const cagri = useCallback(
    (signal: AbortSignal) => fetchSahipler(sembol, pazar, { signal }),
    [sembol, pazar],
  );

  // Anahtar DİZGİ (`useIstek` nesne anahtarı kabul etmiyor) ve PAZARI
  // taşıyor: aynı sembolün iki pazarı aynı anahtara düşmesin.
  const { durum, veri, hata, yenile } = useIstek(
    cagri,
    sembol + "|sahipler|" + pazar,
    {
      etkin: Boolean(sembol),
    },
  );

  const govde: SahiplerResponse | null = veri ?? null;

  return (
    <Card
      title="🏛️ Sahipler"
      subtitle={
        pazar === "US"
          ? "Institutional ownership & insiders — quarterly filings"
          : "Institutional ownership — often unavailable for this market"
      }
      right={<Pill label="skora girmez" tone="info" glyph={null} size="sm" />}
    >
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        iskelet={3}
        sekil="satir"
        bosMetin="Waiting for a ticker."
        kartsiz
      />

      {durum === "veri" && govde ? <Govde g={govde} pazar={pazar} /> : null}
    </Card>
  );
}

function Govde({ g, pazar }: { g: SahiplerResponse; pazar: SahiplerPazar }) {
  const { colors } = useTheme();
  const o = g.ozet;

  // Hiçbir modül gelmediyse: boş tablo basmak yerine NEDEN boş olduğunu
  // söyle. BIST'te kullanıcıyı KAP panelini taşıyan karta yönlendir.
  const bosMu =
    !o &&
    !g.kurumsal?.length &&
    !g.fonlar?.length &&
    !g.iceridekiler?.length &&
    !g.islemler?.length;

  if (bosMu) {
    return (
      <View style={styles.govde}>
        <VeriYok
          kartsiz
          metin={
            // ABD PİVOTU: BIST dalı SİLİNMEDİ; yalnız ABD evreninde erişilmez.
            pazar === "BIST"
              ? "Ownership modules are not available for this ticker. Exchange filings " +
                'are in the "Insider trades" card.'
              : "The upstream source returned no ownership module for this ticker."
          }
        />
        <DipNot kunyeHata={g.kunye.hata} uyari={g.uyari} />
      </View>
    );
  }

  return (
    <View style={styles.govde}>
      {o ? (
        <>
          <Satir
            etiket="Insider ownership"
            deger={kesirYuzde(o.icerideYuzde)}
            not="Executives and founders — quarterly filing."
          />
          <Satir
            etiket="Institutional ownership"
            deger={kesirYuzde(o.kurumsalYuzde)}
            not="Share held by institutions relative to all shares."
          />
          <Satir
            etiket="Institutional share of float"
            deger={kesirYuzde(o.kurumsalDolasimYuzde)}
            not="Relative to free float — both figures from upstream, both shown."
          />
          <Satir
            etiket="Number of institutions"
            deger={sayiMetni(o.kurumsalAdet)}
          />
        </>
      ) : null}

      {/* POLİTİKACI: sayı YOK, yalnız durum cümlesi. */}
      <Text style={[type.micro, { color: colors.textFaint }]}>
        {"Politician trades: source not connected — no figure shown."}
      </Text>

      <Icerideki liste={g.iceridekiler} />
      <Islemler liste={g.islemler} />
      <NetAktivite n={g.netAktivite} />
      <Hissedarlar baslik="Top holders" liste={g.kurumsal} ust={HISSEDAR_UST} />
      <Hissedarlar baslik="Top funds" liste={g.fonlar} ust={FON_UST} />

      <DipNot kunyeHata={g.kunye.hata} uyari={g.uyari} />
    </View>
  );
}

/** Kurumsal / fon tablosu. İsim üst kaynağın yazdığı gibi basılıyor. */
function Hissedarlar({
  baslik,
  liste,
  ust,
}: {
  baslik: string;
  liste: SahiplerSatir[] | null;
  ust: number;
}) {
  if (!liste || !liste.length) return null;
  const gosterilen = liste.slice(0, ust);

  return (
    <Katlanir baslik={baslik} ozet={ozetMetni(gosterilen.length, liste.length)}>
      <View style={styles.govde}>
        {gosterilen.map((s, i) => (
          <Satir
            key={(s.ad ?? "") + "|" + String(s.tarih) + "|" + i}
            etiket={s.ad ?? "Name not reported"}
            deger={kesirYuzde(s.yuzde)}
            not={
              [
                sayiMetni(s.lot) + " shares",
                s.deger != null
                  ? sayiMetni(s.deger) + " (upstream unit)"
                  : null,
                s.yuzdeDegisim != null
                  ? "change " + kesirYuzdeImzali(s.yuzdeDegisim)
                  : null,
                s.tarih != null ? tarihMetni(s.tarih) : null,
              ]
                .filter(Boolean)
                .join(" · ") || undefined
            }
          />
        ))}
      </View>
    </Katlanir>
  );
}

/** İçeridekilerin elindeki pozisyonlar — işlem metni HAM (İngilizce). */
function Icerideki({ liste }: { liste: SahiplerIcerideki[] | null }) {
  if (!liste || !liste.length) return null;
  const gosterilen = liste.slice(0, ICERIDEKI_UST);

  return (
    <Katlanir
      baslik="Insiders"
      ozet={ozetMetni(gosterilen.length, liste.length)}
    >
      <View style={styles.govde}>
        {gosterilen.map((k, i) => (
          <Satir
            key={(k.ad ?? "") + "|" + String(k.tarih) + "|" + i}
            etiket={k.ad ?? "Name not reported"}
            deger={k.lot != null ? sayiMetni(k.lot) + " shares" : EMPTY}
            not={
              [
                k.iliski,
                k.islemMetni,
                k.tarih != null ? tarihMetni(k.tarih) : null,
              ]
                .filter(Boolean)
                .join(" · ") || undefined
            }
          />
        ))}
      </View>
    </Katlanir>
  );
}

/** Son dikkat çeken alım-satımlar. Sıra UÇTAN (tutara göre azalan). */
function Islemler({ liste }: { liste: SahiplerIslem[] | null }) {
  const { colors } = useTheme();
  if (!liste || !liste.length) return null;
  const gosterilen = liste.slice(0, ISLEM_UST);

  return (
    <Katlanir
      baslik="Notable recent transactions"
      ozet={ozetMetni(gosterilen.length, liste.length)}
    >
      <View style={styles.govde}>
        {gosterilen.map((t, i) => (
          <Satir
            key={(t.ad ?? "") + "|" + String(t.tarih) + "|" + i}
            etiket={t.ad ?? "Name not reported"}
            deger={t.deger != null ? sayiMetni(t.deger) : EMPTY}
            renk={
              t.yonKod === "alis"
                ? colors.positive
                : t.yonKod === "satis"
                  ? colors.negative
                  : undefined
            }
            isaret={
              t.yonKod === "alis" ? "▲" : t.yonKod === "satis" ? "▼" : null
            }
            not={
              [
                t.yonKod === "alis"
                  ? "buy"
                  : t.yonKod === "satis"
                    ? "sell"
                    : null,
                t.lot != null ? sayiMetni(t.lot) + " shares" : null,
                t.iliski,
                t.islemMetni,
                t.tarih != null ? tarihMetni(t.tarih) : null,
              ]
                .filter(Boolean)
                .join(" · ") || undefined
            }
          />
        ))}
        {/* Sıralama ölçüsü EKRANDA: "en son" değil "en büyük" olduğu
            görünsün diye. */}
        <Text style={[type.micro, { color: colors.textFaint }]}>
          Sorted by amount, descending (from the engine) — not by date. Currency
          not converted.
        </Text>
      </View>
    </Katlanir>
  );
}

/** Dönem içi net içeriden aktivite. Uçtan HAM geliyor. */
function NetAktivite({ n }: { n: SahiplerResponse["netAktivite"] }) {
  if (!n) return null;

  return (
    <Katlanir baslik="Net insider activity" ozet={n.donemKod ?? undefined}>
      <View style={styles.govde}>
        <Satir
          etiket="Buys"
          deger={sayiMetni(n.alisLot) + " shares"}
          not={sayiMetni(n.alisAdet) + " trades"}
        />
        <Satir
          etiket="Sells"
          deger={sayiMetni(n.satisLot) + " shares"}
          not={sayiMetni(n.satisAdet) + " trades"}
        />
        <Satir
          etiket="Net"
          deger={sayiMetni(n.netLot) + " shares"}
          not={
            sayiMetni(n.netAdet) +
            " trades — buys minus sells, upstream calculation."
          }
        />
        <Satir
          etiket="Total insider holdings"
          deger={sayiMetni(n.toplamIcerideLot) + " shares"}
        />
        <Satir
          etiket="Net institutional"
          deger={sayiMetni(n.netKurumsalLot) + " shares"}
          not={
            n.netKurumsalYuzde != null
              ? "change in share " + kesirYuzdeImzali(n.netKurumsalYuzde)
              : undefined
          }
        />
      </View>
    </Katlanir>
  );
}

/** Kaç satırın kaçta gösterildiği — kırpma SESSİZ olmasın. */
function ozetMetni(gosterilen: number, toplam: number): string {
  return gosterilen === toplam
    ? sayiMetni(toplam) + " rows"
    : sayiMetni(gosterilen) + " / " + sayiMetni(toplam) + " rows";
}

/** Künye + çerçeve. Uçtan gelen uyarı METİN DEĞİŞTİRİLMEDEN basılıyor. */
function DipNot({
  kunyeHata,
  uyari,
}: {
  kunyeHata: string | null;
  uyari: string;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.govde}>
      {uyari ? (
        <Text style={[type.micro, { color: colors.textDim }]}>{uyari}</Text>
      ) : null}
      {kunyeHata ? (
        <Text style={[type.micro, { color: colors.textDim }]}>
          {"Upstream note: " + kunyeHata}
        </Text>
      ) : null}
      <Text style={[type.micro, { color: colors.textFaint }]}>
        Source: Yahoo quoteSummary — ownership tables are based on quarterly
        filings and are DELAYED; not included in the fundamental score. For
        information only, not investment advice.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // SALT SUNUM ölçüleri — hesap yok.
  govde: { gap: space.xs },
});
