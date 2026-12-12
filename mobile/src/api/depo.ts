// =====================================================================
//  TÜRLÜ DEPO — dokuz kullanıcı verisi türü, cihazda           (ŞERİT 1)
// ---------------------------------------------------------------------
//  NE: web PWA'nın `localStorage`da tuttuğu KULLANICI VERİSİ türlerini
//  native tarafta da saklar: adlandırılmış listeler, portföy, sepet,
//  sepet geçmişi, hamle günlüğü, tezler, kıyas seti, son aramalar ve
//  iğnelenmiş göstergeler. Nakit ayrı bir tür DEĞİL (aşağıda, ÖLÇÜLDÜ).
//
//  NEDEN BURADA: bu dokuz türün HİÇBİRİ bir uç noktadan gelemez —
//  kullanıcının kendi girdisi. Uç noktalar (`client.ts`, `yfin.ts`)
//  yalnız ölçüm döndürür. Dolayısıyla tek kalıcılık yeri cihaz.
//
//  NEDEN WEB'İN ANAHTARLARI BİREBİR: `lib/kalici.ts:43` listeler için
//  bunu bilerek yapıyor (`sb:lists`). Aynı ilke sürdürüldü: web lab ile
//  native AYNI veriye bakmalı, aradaki köprü bir ÇEVİRİCİ gerektirmesin.
//  Her anahtar aşağıda app.js satır numarasıyla ÖLÇÜLDÜ.
//
//  ÖLÇÜLDÜ (app.js, salt okuma):
//    ① adlandırılmış listeler   `sb:lists`             app.js:1923
//       şekil: {id,name,items:[{symbol,market,query}],inUniverse?,notify?}
//       (`loadLists` 1926, `createList` 1935 `inUniverse:true, notify:true`)
//    ② kullanıcı portföyü       `sb:userPortfolio`     app.js:1653
//       şekil: {symbol,market,query}  (ekleme app.js:1718)
//       + gizlenen tohumlar     `sb:hiddenPortfolio`   app.js:1654
//       şekil: {symbol,market}        (ekleme app.js:1732)
//       NOT: `getPortfolio()` (app.js:1675) artık BU anahtarı değil,
//       listelerin `inUniverse` kutucuğunu okuyor; iki anahtar geriye
//       dönük uyum için korunuyor, biz de şeklini koruyoruz.
//    ③ sepet                    `sb:basket`            app.js:2237
//       şekil: app.js:3125 `holding` — {id,cls,symbol,cgId,name,unit,
//       emoji,qty,cost,costCur,addDate,addPrice,manualPrice}
//       sınıflar app.js:2259 `BASKET_CLASSES`:
//       fx · us · bist · crypto · metal · fund · cash
//    ④ sepet geçmişi            `sb:basket:history`    app.js:2238
//       şekil: {date:'YYYY-AA-GG', total, byClass:{sınıf:sayı}}
//       sınır: 400 kayıt (app.js:2590)
//    ⑤ hamle günlüğü            `sb:basket:moves`      app.js:2239
//       şekil: app.js:2244 + çağrı yerleri (3132, 3200) — {id,ts,type,
//       cls,symbol,name,emoji,qty,price,cur,valTRY,pl,holdingId,before,
//       basketFlow};  sınır: 500 kayıt (app.js:2246)
//    ⑥ NAKİT BAKİYE — AYRI ANAHTAR YOK (ölçüm düzeltmesi)
//       app.js:3181 `findCashHolding` / 3182 `cashBalance`: nakit,
//       `sb:basket` içinde `cls:'cash'` olan bir KALEM; sembol para
//       birimi (TRY/USD), `qty` bakiye, `cost:1`. index.html:566/573
//       `cashCurChips`/`cashOpChips` yalnız MODAL arayüzü — kalıcı
//       veri değil. Bu yüzden burada okuma yardımcısı var (`nakitBakiye`),
//       ayrı tür YOK: ikinci bir yer uydurmak iki doğruluk kaynağı demekti.
//    ⑦ tezler                   `sb:theses`            app.js:9543
//       şekil: app.js:9770 — {id,created,symbol,market,name,position,
//       conviction,thesis,pillars:[{text,status}],risks:[],target,stop,
//       catalysts:[{date,text}],updated,log:[{date,imp,note}]}
//    ⑧ kıyas seti               `sb:compare`           app.js:12238
//       şekil: {symbol,market,query};  sınır: 8 (app.js:12722)
//    ⑨ son aramalar             `sb:recentSearch`      app.js:2167
//       şekil: {symbol,market};  sınır: 12 (app.js:2174)
//       + iğnelenmiş göstergeler `sb:tickers`           app.js:2366
//       şekil: {id,cls,symbol,cgId?,label} (app.js:2478-2489)
//       sınır: 4 (app.js:2368-2369 `TICKER_TOTAL_MAX 10 − TICKER_BUILTIN 6`)
//       + gizlenen yerleşikler  `sb:ticker:hidden`     app.js:2375
//       şekil: string[] (yerleşik anahtarları: gram/usd/eur/gbp/btc/eth)
//
//  NEDEN SÜRÜM ANAHTARI AYRI VE YENİ (`sb:depo:surum`): `lib/kalici.ts`
//  `sb:lists:surum`ü KENDİSİ yazıyor (SEMA_SURUM=1, kalici.ts:186). Aynı
//  anahtarı buradan da yazsaydık iki yazar birbirinin sürümünü ezerdi.
//  Bu katmanın sürümü komşu, native'e özel anahtarda duruyor; web'in
//  kayıtları ŞEKİL olarak hiç değişmiyor.
//
//  DÜRÜST BOZULMA: AsyncStorage özel pencerede / kota dolu cihazda
//  yazmayabilir. `kalici.ts:195 depoCalisiyorMu()` bunu sınıyor; burada
//  o işlev kullanılıyor, yenisi uydurulmadı. Okunamayan kayıt ATILIR ve
//  `budandiMi()` ile yüzeye çıkar (liste.ts:113 `kayitBudandiMi` kalıbı).
//  Sessizce varsayılana dönmek yok: "kayıt yok" ile "kayıt bozuk" AYRI.
//
//  SESSİZ SIFIR YASAK: `0` geçerli bir adet/bakiye, `null` ise ÖLÇÜM YOK.
//  Süzgeçler `0`ı `null`a, `null`ı `0`a ÇEVİRMEZ (`sayiVeyaNull`).
//
//  BURADA HESAP YOK: skor, eşik, ağırlık, yüzde, kuruş yuvarlaması —
//  hiçbiri. Biçimleme `lib/format.ts`in işi; depo HAM sayı tutar.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useSyncExternalStore } from "react";

import { depoCalisiyorMu } from "@/lib/kalici";

import { AZAMI_SEMBOL, WATCHLIST_CODE_BICIM } from "./types";

// ---------------------------------------------------------------------
//  1. ANAHTARLAR — web ile BİREBİR (yukarıdaki ölçüm bloğu)
// ---------------------------------------------------------------------

export const ANAHTARLAR = {
  listeler: "sb:lists",
  portfoy: "sb:userPortfolio",
  gizliPortfoy: "sb:hiddenPortfolio",
  sepet: "sb:basket",
  sepetGecmis: "sb:basket:history",
  hamleler: "sb:basket:moves",
  tezler: "sb:theses",
  kiyas: "sb:compare",
  aramalar: "sb:recentSearch",
  gostergeler: "sb:tickers",
  gizliGostergeler: "sb:ticker:hidden",
  /**
   * NATIVE'E ÖZEL — webde karşılığı YOK. Kümenin başlığı "web ile BİREBİR"
   * diyor; bu satır o kuralın BİLİNÇLİ istisnası ve şerit görevinde
   * açıkça istendi. Cihazın push jetonu/izni yalnız telefonda anlamlı,
   * web lab'ın okuyacağı bir karşılığı olamaz. `ANAHTARLAR` hiçbir yerde
   * döngüyle gezilmiyor (ölçüldü: `Object.values(ANAHTARLAR)` yok), bu
   * yüzden satırın eklenmesi web türlerinin yüklenmesini etkilemiyor.
   */
  push: "sb:push",
  /**
   * NATIVE'E ÖZEL — bildirim TERCİHLERİ (sıklık, konular, kaynak,
   * Gündem/Nabız). `push` ile aynı istisna; profildeki Notifications
   * kartı yazar, `api/bildirim.ts` kayıtla uca taşır.
   */
  bildirimTercih: "sb:bildirim:tercih",
  /**
   * NATIVE'E ÖZEL — webde karşılığı YOK (`push` ile aynı istisna).
   * Kullanıcının anket yanıtları. Bu kayıt EKRAN AYARIDIR: hangi vadenin
   * önce açılacağı, hangi tema çiplerinin önerileceği, hangi bildirim
   * kutusunun işaretli geleceği. Skora, eşiğe, ağırlığa ASLA girmez —
   * motor bu kaydı görmez (ölçüldü: uca hiçbir profil alanı gitmiyor).
   */
  profil: "sb:profil",
} as const;

/** Bu katmanın şema sürümü. Web'in kayıt ŞEKLİ değişmez (başlık notu). */
export const DEPO_SURUM_ANAHTAR = "sb:depo:surum";
/** Göç bir kez koşsun diye nişan. İdempotentlik buna dayanıyor. */
export const DEPO_GOC_ANAHTAR = "sb:depo:goc";
/** Göç öncesi HAM kayıt. Göç yarıda kalırsa eski veri burada durur. */
export const DEPO_YEDEK_ANAHTAR = "sb:lists:goc-yedek";
export const DEPO_SURUM = 2;

/** Göçün varsayılan tek listesi — `kalici.ts:50-51` ile AYNI kimlik/ad. */
export const VARSAYILAN_LISTE_ID = "mobil";
export const VARSAYILAN_LISTE_AD = "Takip";

/** Web'in sınırları (app.js ölçümleri). Depo bunları KENDİ İÇİNDE tutar. */
export const AZAMI_GECMIS = 400; // app.js:2590
export const AZAMI_HAMLE = 500; // app.js:2246
export const AZAMI_KIYAS = 8; // app.js:12722
export const AZAMI_ARAMA = 12; // app.js:2174
export const AZAMI_GOSTERGE = 4; // app.js:2368-2369

// ---------------------------------------------------------------------
//  2. TİPLER — web'deki alan adlarıyla BİREBİR (çevirici gerekmesin)
// ---------------------------------------------------------------------

export type Pazar = "US" | "BIST";

/** Sepet varlık sınıfları — app.js:2259 `BASKET_CLASSES`. */
export type VarlikSinifi =
  "fx" | "us" | "bist" | "crypto" | "metal" | "fund" | "cash";

export type ListeOge = { symbol: string; market: string; query: string };

export type ListeKaydi = {
  id: string;
  name: string;
  items: ListeOge[];
  /** `false` ⇒ evrene DAHİL DEĞİL. Yokluğu "dahil" demek (app.js:1678). */
  inUniverse?: boolean;
  notify?: boolean;
};

export type PortfoyOge = { symbol: string; market: string; query: string };
export type GizliPortfoyOge = { symbol: string; market: string };

export type SepetKalemi = {
  id: string;
  cls: VarlikSinifi;
  symbol: string;
  cgId: string | null;
  name: string;
  unit: string | null;
  emoji: string;
  /** Adet/miktar. HAM sayı; `0` geçerli, `null` "girilmemiş". */
  qty: number | null;
  /** Birim maliyet. Yuvarlama YOK (biçimleme `lib/format.ts`in işi). */
  cost: number | null;
  costCur: string;
  addDate: string;
  addPrice: number | null;
  manualPrice: number | null;
};

export type SepetGecmisKaydi = {
  /** 'YYYY-AA-GG' — app.js:2586 `toISOString().slice(0,10)`. */
  date: string;
  total: number | null;
  byClass: Record<string, number>;
};

export type Hamle = {
  id: string;
  ts: string;
  type: string;
  cls: VarlikSinifi;
  symbol: string;
  name: string;
  emoji: string;
  qty: number | null;
  price: number | null;
  cur: string;
  valTRY: number | null;
  /** Gerçekleşen kâr/zarar. `null` = ölçüm yok, `0` = sıfır. */
  pl: number | null;
  holdingId: string | null;
  before: number | null;
  basketFlow: number | null;
};

export type TezDayanak = { text: string; status: "ok" | "watch" | "bad" };
export type TezKatalizor = { date: string; text: string };
export type TezGunluk = { date: string; imp: string; note: string };

export type Tez = {
  id: string;
  created: string;
  updated: string;
  symbol: string;
  market: string;
  name: string;
  position: "long" | "short";
  conviction: "hi" | "mid" | "lo";
  thesis: string;
  pillars: TezDayanak[];
  risks: string[];
  target: number | null;
  stop: number | null;
  catalysts: TezKatalizor[];
  log: TezGunluk[];
};

export type KiyasOge = { symbol: string; market: string; query: string };
export type AramaKaydi = { symbol: string; market: string };

export type Gosterge = {
  id: string;
  cls: VarlikSinifi;
  symbol: string;
  cgId: string | null;
  label: string;
};

/** Reddin SEBEBİ taşınır — `liste.ts:61 EkleSonuc` kalıbı. */
export type YazSonuc =
  | { ok: true }
  | {
      ok: false;
      sebep: "bos" | "zaten_var" | "dolu" | "yok" | "yazilamadi";
      mesaj: string;
    };

// ---------------------------------------------------------------------
//  3. SÜRÜCÜ — AsyncStorage, ama ÇAKILI DEĞİL
// ---------------------------------------------------------------------
//  NEDEN ARA KATMAN: saf Node'da (testler) `@react-native-async-storage`
//  yüklenmez — yerel RN modülü bekler. `tests/cozucu-kanca.mjs` yalnız
//  `@/lib/kalici`yı yedekliyor; bu dosya için de bir giriş gerekiyordu.
//  Sürücü ATANABİLİR: test bellek-içi sürücü koyar, uygulama hiçbir şey
//  yapmaz ve varsayılan (AsyncStorage) devreye girer.
// ---------------------------------------------------------------------

export type DepoSurucu = {
  oku(anahtar: string): Promise<string | null>;
  yaz(anahtar: string, deger: string): Promise<void>;
  sil(anahtar: string): Promise<void>;
};

let surucu: DepoSurucu | null = null;
let surucuDenendi = false;

/** YALNIZ ölçüm/test için. Uygulama bunu çağırmaz. */
export function depoSurucuAta(yeni: DepoSurucu | null): void {
  surucu = yeni;
  surucuDenendi = yeni != null;
}

async function surucuAl(): Promise<DepoSurucu | null> {
  if (surucu) return surucu;
  if (surucuDenendi) return null;
  surucuDenendi = true;
  try {
    const mod = await import("@react-native-async-storage/async-storage");
    const as = (mod as { default?: unknown }).default as {
      getItem(k: string): Promise<string | null>;
      setItem(k: string, v: string): Promise<void>;
      removeItem(k: string): Promise<void>;
    };
    if (!as || typeof as.getItem !== "function") return null;
    surucu = {
      oku: (a) => as.getItem(a),
      yaz: (a, d) => as.setItem(a, d),
      sil: (a) => as.removeItem(a),
    };
    return surucu;
  } catch {
    // Depo hiç açılmadı: kalıcılık YOK, uygulama yine çalışır. Sessiz
    // kalınmıyor — `depoYazabilirMi()` bunu ekrana taşıyor.
    return null;
  }
}

async function hamOku(anahtar: string): Promise<string | null> {
  const s = await surucuAl();
  if (!s) return null;
  try {
    return await s.oku(anahtar);
  } catch {
    return null;
  }
}

async function hamYaz(anahtar: string, deger: string): Promise<boolean> {
  const s = await surucuAl();
  if (!s) return false;
  try {
    await s.yaz(anahtar, deger);
    return true;
  } catch {
    return false;
  }
}

async function hamSil(anahtar: string): Promise<boolean> {
  const s = await surucuAl();
  if (!s) return false;
  try {
    await s.sil(anahtar);
    return true;
  } catch {
    return false;
  }
}

/**
 * Depo gerçekten yazıp okuyabiliyor mu? `kalici.ts:195` sınaması
 * KULLANILIYOR (yenisi uydurulmadı); sürücü atanmışsa onunla aynı
 * sınama burada koşar, çünkü kalici doğrudan AsyncStorage'a bakıyor.
 */
export async function depoYazabilirMi(): Promise<boolean> {
  if (surucu) {
    const sinama = "sb:depo:sinama";
    const yazildi = await hamYaz(sinama, "1");
    if (!yazildi) return false;
    const geri = await hamOku(sinama);
    await hamSil(sinama);
    return geri === "1";
  }
  return depoCalisiyorMu();
}

// ---------------------------------------------------------------------
//  4. SÜZGEÇ YARDIMCILARI — hiçbiri FIRLATMAZ
// ---------------------------------------------------------------------

function metin(ham: unknown, varsayilan = ""): string {
  return typeof ham === "string" ? ham : varsayilan;
}

/**
 * Sayı ya da `null`. SESSİZ SIFIR YASAK: `0` olduğu gibi kalır,
 * `null`/`undefined`/`NaN` ise `null` olur — ikisi AYNI ŞEY DEĞİL.
 */
function sayiVeyaNull(ham: unknown): number | null {
  if (typeof ham === "number" && Number.isFinite(ham)) return ham;
  return null;
}

function nesneMi(ham: unknown): ham is Record<string, unknown> {
  return !!ham && typeof ham === "object" && !Array.isArray(ham);
}

function sembolNormal(ham: unknown): string {
  return metin(ham).trim().toUpperCase();
}

const SINIFLAR: readonly VarlikSinifi[] = [
  "fx",
  "us",
  "bist",
  "crypto",
  "metal",
  "fund",
  "cash",
];

function sinifSuz(ham: unknown): VarlikSinifi | null {
  const s = metin(ham);
  return (SINIFLAR as readonly string[]).includes(s)
    ? (s as VarlikSinifi)
    : null;
}

/** Ham diziyi öğe süzgecinden geçirir. Atılan her satır `budandi` yapar. */
function diziSuz<T>(
  ham: unknown,
  suz: (o: unknown) => T | null,
  azami?: number,
): { deger: T[]; budandi: boolean } {
  if (!Array.isArray(ham)) return { deger: [], budandi: ham != null };
  let budandi = false;
  const cikti: T[] = [];
  for (const o of ham) {
    const t = suz(o);
    if (t == null) {
      budandi = true;
      continue;
    }
    if (azami != null && cikti.length >= azami) {
      budandi = true;
      break;
    }
    cikti.push(t);
  }
  return { deger: cikti, budandi };
}

// ---------------------------------------------------------------------
//  5. TÜR SÜZGEÇLERİ — her tür için ayrı, alan alan
// ---------------------------------------------------------------------

function listeOgeSuz(ham: unknown): ListeOge | null {
  if (typeof ham === "string") {
    const s = sembolNormal(ham);
    return s ? { symbol: s, market: pazarOf(s), query: s } : null;
  }
  if (!nesneMi(ham)) return null;
  const s = sembolNormal(ham.symbol);
  if (!s) return null;
  return {
    symbol: s,
    market: metin(ham.market) || pazarOf(s),
    query: metin(ham.query) || s,
  };
}

/** `.IS` soneki = Borsa İstanbul. Biçim eşlemesi, HESAP DEĞİL (kalici.ts:69). */
function pazarOf(sembol: string): Pazar {
  return sembol.endsWith(".IS") ? "BIST" : "US";
}

function listeKaydiSuz(ham: unknown): ListeKaydi | null {
  if (!nesneMi(ham)) return null;
  const id = metin(ham.id);
  if (!id) return null;
  // Sınır LİSTE BAŞINA 8: bir liste = bir uç turu (`AZAMI_SEMBOL`,
  // api/_girdi.js aşımı kırpmıyor, 400 ile REDDEDİYOR). Birden çok
  // liste olabilir; tek çağrıya 8'den fazla sembol GİTMEZ.
  const { deger: items, budandi } = diziSuz(
    ham.items,
    listeOgeSuz,
    AZAMI_SEMBOL,
  );
  // İÇ budama DIŞARIYA taşınmalı: öğe atıldığı halde liste sağlam
  // göründüğünde ekran "kayıt tam" derdi — sessiz budama olurdu.
  if (budandi) icBudandi = true;
  const kayit: ListeKaydi = { id, name: metin(ham.name) || id, items };
  if (typeof ham.inUniverse === "boolean") kayit.inUniverse = ham.inUniverse;
  if (typeof ham.notify === "boolean") kayit.notify = ham.notify;
  return kayit;
}

/**
 * `listeKaydiSuz`un İÇ budamasını taşıyan bayrak. Süzgeç imzası tek
 * değer döndürdüğü için (diziSuz sözleşmesi) bayrak modül düzeyinde;
 * `listelerSuz` onu her çağrıda sıfırlıyor, yani senkron ve yerel.
 */
let icBudandi = false;

function listelerSuz(ham: unknown): { deger: ListeKaydi[]; budandi: boolean } {
  icBudandi = false;
  const { deger, budandi } = diziSuz(ham, listeKaydiSuz);
  return { deger, budandi: budandi || icBudandi };
}

function portfoySuz(ham: unknown): PortfoyOge | null {
  if (!nesneMi(ham)) return null;
  const s = sembolNormal(ham.symbol);
  if (!s) return null;
  return {
    symbol: s,
    market: metin(ham.market) || pazarOf(s),
    query: metin(ham.query) || s,
  };
}

function gizliPortfoySuz(ham: unknown): GizliPortfoyOge | null {
  if (!nesneMi(ham)) return null;
  const s = sembolNormal(ham.symbol);
  if (!s) return null;
  return { symbol: s, market: metin(ham.market) || pazarOf(s) };
}

function sepetSuz(ham: unknown): SepetKalemi | null {
  if (!nesneMi(ham)) return null;
  const id = metin(ham.id);
  const cls = sinifSuz(ham.cls);
  if (!id || !cls) return null;
  return {
    id,
    cls,
    symbol: metin(ham.symbol),
    cgId: typeof ham.cgId === "string" ? ham.cgId : null,
    name: metin(ham.name),
    unit: typeof ham.unit === "string" ? ham.unit : null,
    emoji: metin(ham.emoji),
    qty: sayiVeyaNull(ham.qty),
    cost: sayiVeyaNull(ham.cost),
    costCur: metin(ham.costCur) || "TRY",
    addDate: metin(ham.addDate),
    addPrice: sayiVeyaNull(ham.addPrice),
    manualPrice: sayiVeyaNull(ham.manualPrice),
  };
}

function sinifSayilariSuz(ham: unknown): Record<string, number> {
  const cikti: Record<string, number> = {};
  if (!nesneMi(ham)) return cikti;
  for (const k of Object.keys(ham)) {
    const v = sayiVeyaNull(ham[k]);
    if (v != null) cikti[k] = v;
  }
  return cikti;
}

function gecmisSuz(ham: unknown): SepetGecmisKaydi | null {
  if (!nesneMi(ham)) return null;
  const date = metin(ham.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return {
    date,
    total: sayiVeyaNull(ham.total),
    byClass: sinifSayilariSuz(ham.byClass),
  };
}

function hamleSuz(ham: unknown): Hamle | null {
  if (!nesneMi(ham)) return null;
  const id = metin(ham.id);
  const cls = sinifSuz(ham.cls);
  if (!id || !cls) return null;
  return {
    id,
    ts: metin(ham.ts),
    type: metin(ham.type),
    cls,
    symbol: metin(ham.symbol),
    name: metin(ham.name),
    emoji: metin(ham.emoji),
    qty: sayiVeyaNull(ham.qty),
    price: sayiVeyaNull(ham.price),
    cur: metin(ham.cur) || "TRY",
    valTRY: sayiVeyaNull(ham.valTRY),
    pl: sayiVeyaNull(ham.pl),
    holdingId: typeof ham.holdingId === "string" ? ham.holdingId : null,
    before: sayiVeyaNull(ham.before),
    basketFlow: sayiVeyaNull(ham.basketFlow),
  };
}

function dayanakSuz(ham: unknown): TezDayanak | null {
  if (typeof ham === "string")
    return ham.trim() ? { text: ham.trim(), status: "ok" } : null;
  if (!nesneMi(ham)) return null;
  const text = metin(ham.text).trim();
  if (!text) return null;
  const st = metin(ham.status);
  return { text, status: st === "watch" || st === "bad" ? st : "ok" };
}

function katalizorSuz(ham: unknown): TezKatalizor | null {
  if (!nesneMi(ham)) return null;
  const text = metin(ham.text).trim();
  if (!text) return null;
  return { date: metin(ham.date), text };
}

function gunlukSuz(ham: unknown): TezGunluk | null {
  if (!nesneMi(ham)) return null;
  const note = metin(ham.note).trim();
  if (!note) return null;
  return { date: metin(ham.date), imp: metin(ham.imp), note };
}

function metinSuz(ham: unknown): string | null {
  const s = metin(ham).trim();
  return s || null;
}

function tezSuz(ham: unknown): Tez | null {
  if (!nesneMi(ham)) return null;
  const id = metin(ham.id);
  const symbol = sembolNormal(ham.symbol);
  if (!id || !symbol) return null;
  const conv = metin(ham.conviction);
  return {
    id,
    created: metin(ham.created),
    updated: metin(ham.updated),
    symbol,
    market: metin(ham.market) || pazarOf(symbol),
    name: metin(ham.name),
    position: metin(ham.position) === "short" ? "short" : "long",
    conviction: conv === "hi" || conv === "lo" ? conv : "mid",
    thesis: metin(ham.thesis),
    pillars: diziSuz(ham.pillars, dayanakSuz).deger,
    risks: diziSuz(ham.risks, metinSuz).deger,
    target: sayiVeyaNull(ham.target),
    stop: sayiVeyaNull(ham.stop),
    catalysts: diziSuz(ham.catalysts, katalizorSuz).deger,
    log: diziSuz(ham.log, gunlukSuz).deger,
  };
}

function kiyasSuz(ham: unknown): KiyasOge | null {
  if (!nesneMi(ham)) return null;
  const s = sembolNormal(ham.symbol);
  if (!s) return null;
  return {
    symbol: s,
    market: metin(ham.market) || pazarOf(s),
    query: metin(ham.query) || s,
  };
}

function aramaSuz(ham: unknown): AramaKaydi | null {
  if (!nesneMi(ham)) return null;
  const s = sembolNormal(ham.symbol);
  if (!s) return null;
  return { symbol: s, market: metin(ham.market) || pazarOf(s) };
}

function gostergeSuz(ham: unknown): Gosterge | null {
  if (!nesneMi(ham)) return null;
  const cls = sinifSuz(ham.cls);
  if (!cls) return null;
  const symbol = metin(ham.symbol);
  const cgId = typeof ham.cgId === "string" ? ham.cgId : null;
  const id =
    metin(ham.id) ||
    (cls + "-" + (cgId || symbol)).replace(/[^a-z0-9]/gi, "").toLowerCase();
  if (!id || !symbol) return null;
  return { id, cls, symbol, cgId, label: metin(ham.label) || symbol };
}

// ---------------------------------------------------------------------
//  6. TÜR DEPOSU — abonelik + `hazir` bayrağı (liste.ts kalıbı)
// ---------------------------------------------------------------------
//  NEDEN `hazir`: depo okuması asenkron. Bayrak olmasaydı ekran önce
//  boş veriyle motora gider, kayıt gelince ikinci kez giderdi — iki tur,
//  iki anlık görüntü (liste.ts:20-23 aynı gerekçe).
// ---------------------------------------------------------------------

export type TurDepo<T> = {
  readonly anahtar: string;
  /** Bellekteki anlık değer. Kimliği YAZINCA değişir (hook için şart). */
  al(): T;
  /** Depodan okur ve belleğe alır. Hiçbir koşulda fırlatmaz. */
  oku(): Promise<T>;
  /** Depoya yazar. `false` = yazılamadı (kota/özel pencere). */
  yaz(deger: T): Promise<boolean>;
  /**
   * Belleği tazeler, depoya YAZMAZ. Başka bir yazar (ör. `lib/kalici.ts`
   * `listeYaz`) aynı anahtarı güncellediğinde iki kez yazmamak için var.
   */
  bellegeKoy(deger: T): void;
  /** Kaydı siler. Bellekteki değer boşa döner. */
  temizle(): Promise<boolean>;
  /** Depo okuması bitti mi? */
  hazirMi(): boolean;
  /** Kayıttan bozuk/aşan satır atıldı mı? (`liste.ts:113` kalıbı) */
  budandiMi(): boolean;
  abone(d: () => void): () => void;
};

function turYap<T>(
  anahtar: string,
  bos: () => T,
  suz: (ham: unknown) => { deger: T; budandi: boolean },
): TurDepo<T> {
  let deger: T = bos();
  let hazir = false;
  let budandi = false;
  let okuma: Promise<T> | null = null;
  const dinleyiciler = new Set<() => void>();

  function yayinla() {
    for (const d of dinleyiciler) d();
  }

  async function okuBirKez(): Promise<T> {
    const ham = await hamOku(anahtar);
    if (ham == null) {
      // Kayıt YOK — "boş" ile aynı şey değil ama ekranda aynı görünür;
      // ayrım `budandi` üzerinden yapılıyor (bozuk kayıt budar).
      hazir = true;
      yayinla();
      return deger;
    }
    let cozuk: unknown;
    try {
      cozuk = JSON.parse(ham);
    } catch {
      // Bozuk/yarım JSON: kayıt ATILIR, uygulama açılır, dürüstçe NOT edilir.
      budandi = true;
      hazir = true;
      yayinla();
      return deger;
    }
    const sonuc = suz(cozuk);
    deger = sonuc.deger;
    budandi = sonuc.budandi;
    hazir = true;
    yayinla();
    return deger;
  }

  return {
    anahtar,
    al: () => deger,
    oku() {
      if (!okuma) okuma = okuBirKez();
      return okuma;
    },
    async yaz(yeni: T) {
      deger = yeni;
      hazir = true;
      yayinla();
      return hamYaz(anahtar, JSON.stringify(yeni));
    },
    bellegeKoy(yeni: T) {
      deger = yeni;
      hazir = true;
      yayinla();
    },
    async temizle() {
      deger = bos();
      budandi = false;
      hazir = true;
      yayinla();
      return hamSil(anahtar);
    },
    hazirMi: () => hazir,
    budandiMi: () => budandi,
    abone(d: () => void) {
      dinleyiciler.add(d);
      return () => dinleyiciler.delete(d);
    },
  };
}

// ---------------------------------------------------------------------
//  7. TÜR ÖRNEKLERİ — dokuz tür (nakit ayrı tür DEĞİL, bkz. ⑥)
// ---------------------------------------------------------------------

export const listelerDepo = turYap<ListeKaydi[]>(
  ANAHTARLAR.listeler,
  () => [],
  listelerSuz,
);

export const portfoyDepo = turYap<PortfoyOge[]>(
  ANAHTARLAR.portfoy,
  () => [],
  (ham) => diziSuz(ham, portfoySuz),
);

export const gizliPortfoyDepo = turYap<GizliPortfoyOge[]>(
  ANAHTARLAR.gizliPortfoy,
  () => [],
  (ham) => diziSuz(ham, gizliPortfoySuz),
);

export const sepetDepo = turYap<SepetKalemi[]>(
  ANAHTARLAR.sepet,
  () => [],
  (ham) => diziSuz(ham, sepetSuz),
);

export const sepetGecmisDepo = turYap<SepetGecmisKaydi[]>(
  ANAHTARLAR.sepetGecmis,
  () => [],
  (ham) => diziSuz(ham, gecmisSuz, AZAMI_GECMIS),
);

export const hamlelerDepo = turYap<Hamle[]>(
  ANAHTARLAR.hamleler,
  () => [],
  (ham) => diziSuz(ham, hamleSuz, AZAMI_HAMLE),
);

export const tezlerDepo = turYap<Tez[]>(
  ANAHTARLAR.tezler,
  () => [],
  (ham) => diziSuz(ham, tezSuz),
);

export const kiyasDepo = turYap<KiyasOge[]>(
  ANAHTARLAR.kiyas,
  () => [],
  (ham) => diziSuz(ham, kiyasSuz, AZAMI_KIYAS),
);

export const aramalarDepo = turYap<AramaKaydi[]>(
  ANAHTARLAR.aramalar,
  () => [],
  (ham) => diziSuz(ham, aramaSuz, AZAMI_ARAMA),
);

export const gostergelerDepo = turYap<Gosterge[]>(
  ANAHTARLAR.gostergeler,
  () => [],
  (ham) => diziSuz(ham, gostergeSuz, AZAMI_GOSTERGE),
);

export const gizliGostergelerDepo = turYap<string[]>(
  ANAHTARLAR.gizliGostergeler,
  () => [],
  (ham) => diziSuz(ham, metinSuz),
);

/** Tüm türler — göç ve toplu okuma için. */
const TUMU = [
  listelerDepo,
  portfoyDepo,
  gizliPortfoyDepo,
  sepetDepo,
  sepetGecmisDepo,
  hamlelerDepo,
  tezlerDepo,
  kiyasDepo,
  aramalarDepo,
  gostergelerDepo,
  gizliGostergelerDepo,
] as const;

/** Herhangi bir türün kaydından satır atıldı mı? (`liste.ts:113` kalıbı) */
export function kayitBudandiMi(): boolean {
  return TUMU.some((t) => t.budandiMi());
}

// ---------------------------------------------------------------------
//  8. REACT KANCALARI — `liste.ts:174 useListe` / `:108 useHazir` kalıbı
// ---------------------------------------------------------------------

export function useTur<T>(depo: TurDepo<T>): T {
  return useSyncExternalStore(depo.abone, depo.al, depo.al);
}

/** Ekran motora gitmeden ÖNCE depo okumasını bekler. */
export function useTurHazir<T>(depo: TurDepo<T>): boolean {
  return useSyncExternalStore(depo.abone, depo.hazirMi, depo.hazirMi);
}

export function useListeler(): ListeKaydi[] {
  return useTur(listelerDepo);
}
export function usePortfoy(): PortfoyOge[] {
  return useTur(portfoyDepo);
}
export function useSepet(): SepetKalemi[] {
  return useTur(sepetDepo);
}
export function useSepetGecmis(): SepetGecmisKaydi[] {
  return useTur(sepetGecmisDepo);
}
export function useHamleler(): Hamle[] {
  return useTur(hamlelerDepo);
}
export function useTezler(): Tez[] {
  return useTur(tezlerDepo);
}
export function useKiyas(): KiyasOge[] {
  return useTur(kiyasDepo);
}
export function useAramalar(): AramaKaydi[] {
  return useTur(aramalarDepo);
}
export function useGostergeler(): Gosterge[] {
  return useTur(gostergelerDepo);
}

// ---------------------------------------------------------------------
//  9. GÖÇ — düz sembol dizisi → adlandırılmış liste şeması
// ---------------------------------------------------------------------
//  ÖLÇÜM DÜZELTMESİ: `lib/kalici.ts:168` native tarafta ZATEN web şeklini
//  yazıyor (`[{id:'mobil', name:'Takip', items:[…]}]`). DÜZ olan, uç
//  katmanının BELLEKTEKİ görünümü (`liste.ts:65 liste: string[]`).
//  Yine de düz dizi kaydı MÜMKÜN: eski bir sürüm ya da elle müdahale.
//  Göç bu durumu KAYIPSIZ karşılar.
//
//  ÜÇ KURAL:
//   ① BİR KEZ: nişan (`sb:depo:goc`) varsa dokunulmaz.
//   ② İDEMPOTENT: nişan silinse bile ikinci koşu aynı sonucu verir —
//      zaten adlandırılmış kayıt olduğu gibi bırakılır.
//   ③ KAYIP YOK: dönüştürmeden ÖNCE ham kayıt `sb:lists:goc-yedek`e
//      kopyalanır. Yazma başarısız olursa eski kayıt SİLİNMEZ ve nişan
//      KONULMAZ; bir sonraki açılış yeniden dener.
// ---------------------------------------------------------------------

export type GocSonuc = {
  /** Dönüştürme gerçekten koştu mu? */
  kostu: boolean;
  /** Göçe giren sembol sayısı (kayıpsızlık ölçümü). */
  sembol: number;
  /** Neden koşmadı / ne oldu — Türkçe tek satır. */
  not: string;
};

export async function goc(): Promise<GocSonuc> {
  const nisan = await hamOku(DEPO_GOC_ANAHTAR);
  if (nisan === String(DEPO_SURUM)) {
    return { kostu: false, sembol: 0, not: "Migration already completed." };
  }
  const ham = await hamOku(ANAHTARLAR.listeler);
  if (ham == null) {
    // Kayıt yok: göçecek veri yok, ama nişanı koy — ilk kurulum.
    await hamYaz(DEPO_GOC_ANAHTAR, String(DEPO_SURUM));
    await hamYaz(DEPO_SURUM_ANAHTAR, String(DEPO_SURUM));
    return { kostu: false, sembol: 0, not: "No record; nothing to migrate." };
  }
  let cozuk: unknown;
  try {
    cozuk = JSON.parse(ham);
  } catch {
    // Bozuk kayıt: DOKUNMA. Silmek, kurtarılabilir veriyi yok etmek olurdu.
    return {
      kostu: false,
      sembol: 0,
      not: "Record unreadable; old data left as is.",
    };
  }
  const duz = Array.isArray(cozuk) && cozuk.every((x) => typeof x === "string");
  if (!duz) {
    // Zaten adlandırılmış şema (ya da tanınmayan şekil): dönüştürme YOK.
    await hamYaz(DEPO_GOC_ANAHTAR, String(DEPO_SURUM));
    await hamYaz(DEPO_SURUM_ANAHTAR, String(DEPO_SURUM));
    return { kostu: false, sembol: 0, not: "Record already uses named lists." };
  }
  const { deger: items } = diziSuz(cozuk, listeOgeSuz, AZAMI_SEMBOL);
  const yeni: ListeKaydi[] = [
    {
      id: VARSAYILAN_LISTE_ID,
      name: VARSAYILAN_LISTE_AD,
      items,
      inUniverse: true,
      notify: true,
    },
  ];
  // ③ önce YEDEK, sonra dönüştürme. Yedek yazılamazsa göç başlatılmaz.
  const yedekOk = await hamYaz(DEPO_YEDEK_ANAHTAR, ham);
  if (!yedekOk) {
    return {
      kostu: false,
      sembol: 0,
      not: "Backup failed; migration not started, old data kept.",
    };
  }
  const yazildi = await hamYaz(ANAHTARLAR.listeler, JSON.stringify(yeni));
  if (!yazildi) {
    return {
      kostu: false,
      sembol: 0,
      not: "Write failed; old record and backup kept.",
    };
  }
  await hamYaz(DEPO_GOC_ANAHTAR, String(DEPO_SURUM));
  await hamYaz(DEPO_SURUM_ANAHTAR, String(DEPO_SURUM));
  return {
    kostu: true,
    sembol: items.length,
    not: items.length + ' tickers moved to "' + VARSAYILAN_LISTE_AD + '".',
  };
}

/** Açılış: göçü koşar, sonra tüm türleri okur. Fırlatmaz. */
export async function depoBaslat(): Promise<void> {
  await goc();
  await Promise.all(TUMU.map((t) => t.oku()));
}

/** Kayıt diskten değiştiyse (başka yazar) belleği tazeler. */
export async function listelerTazele(): Promise<void> {
  const ham = await hamOku(ANAHTARLAR.listeler);
  let cozuk: unknown = null;
  if (ham != null) {
    try {
      cozuk = JSON.parse(ham);
    } catch {
      return; // bozuk kayıt: bellekteki iyi değeri ezmeyiz
    }
  }
  const { deger } = listelerSuz(cozuk);
  // YAZMIYOR: kayıt az önce başka bir yazar tarafından yazıldı; ikinci
  // yazma aynı içeriği kotaya ikinci kez ödetirdi.
  listelerDepo.bellegeKoy(deger);
}

// ---------------------------------------------------------------------
//  10. ADLANDIRILMIŞ LİSTE İŞLEMLERİ — sınır SEBEBİYLE reddedilir
// ---------------------------------------------------------------------

function kimlikUret(onek: string): string {
  return (
    onek + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
  );
}

export function listeleriAl(): ListeKaydi[] {
  return listelerDepo.al();
}

export async function listeOlustur(ad: string): Promise<YazSonuc> {
  const nm = metin(ad).trim();
  if (!nm) return { ok: false, sebep: "bos", mesaj: "No list name entered." };
  const listeler = listelerDepo.al();
  if (
    listeler.some(
      (l) =>
        l.name.toLocaleUpperCase("tr-TR") === nm.toLocaleUpperCase("tr-TR"),
    )
  ) {
    return {
      ok: false,
      sebep: "zaten_var",
      mesaj: nm + " — a list with this name already exists.",
    };
  }
  const yeni: ListeKaydi = {
    id: kimlikUret("l"),
    name: nm,
    items: [],
    inUniverse: true,
    notify: true,
  };
  const yazildi = await listelerDepo.yaz([...listeler, yeni]);
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

const YAZILAMADI =
  "Could not save to device storage (full or private window). The change lasts this session and is lost when the app closes.";

export async function listeSil(id: string): Promise<YazSonuc> {
  const listeler = listelerDepo.al();
  if (!listeler.some((l) => l.id === id)) {
    return { ok: false, sebep: "yok", mesaj: "List not found." };
  }
  const yazildi = await listelerDepo.yaz(listeler.filter((l) => l.id !== id));
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

export async function listeYenidenAdlandir(
  id: string,
  ad: string,
): Promise<YazSonuc> {
  const nm = metin(ad).trim();
  if (!nm) return { ok: false, sebep: "bos", mesaj: "No list name entered." };
  const listeler = listelerDepo.al();
  if (!listeler.some((l) => l.id === id)) {
    return { ok: false, sebep: "yok", mesaj: "List not found." };
  }
  const yazildi = await listelerDepo.yaz(
    listeler.map((l) => (l.id === id ? { ...l, name: nm } : l)),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/** Liste evrene dahil mi (web'in "evrene dahil et" kutucuğu, app.js:1678). */
export async function listeEvreneAl(
  id: string,
  dahil: boolean,
): Promise<YazSonuc> {
  const listeler = listelerDepo.al();
  if (!listeler.some((l) => l.id === id)) {
    return { ok: false, sebep: "yok", mesaj: "List not found." };
  }
  const yazildi = await listelerDepo.yaz(
    listeler.map((l) => (l.id === id ? { ...l, inUniverse: dahil } : l)),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/**
 * Liste için bildirim istenip istenmediği (web'in 🔔 düğmesi,
 * `setListNotify` app.js:2122).
 *
 * NİYE AYRI BİR BAYRAK: `inUniverse` ANALİZ evrenini kuruyor
 * (`evrenSemboller`, depo.ts:1036 — Fırsatlar/Radar/Bugün hangi hisseleri
 * ölçsün), `notify` ise PUSH evrenini (web `collectWatchlistPayload`
 * app.js:2238 `if (l.notify === false) return`). Kullanıcı bir listeyi
 * ölçtürmek isteyip telefonunun titremesini İSTEMEYEBİLİR; tek bayrakla
 * bu iki istek ayrılamaz.
 *
 * GERİYE DÖNÜK VARSAYILAN `true`: alan YOKSA bildirim AÇIK sayılıyor —
 * web de öyle (`l.notify !== false`, app.js:8286). Varsayılanı `false`
 * yapmak, eski cihazlardaki listelerin bildirimlerini SESSİZCE kesmek
 * olurdu.
 *
 * BU YAZICI AĞA ÇIKMIYOR: bayrak cihazda duruyor. Bayrağın push evrenine
 * dönüştüğü yer `/api/watchlist` POST'u (`senkronYaz`) ve o çağrı BU
 * EKRANDAN YAPILMIYOR — bayrağı yazmak ile senkronu tetiklemek AYRI iki
 * karar, ikisini tek düğmeye bağlamak kullanıcının bilmediği bir ağ
 * isteği doğurur.
 */
export async function listeBildirimAyarla(
  id: string,
  acik: boolean,
): Promise<YazSonuc> {
  const listeler = listelerDepo.al();
  if (!listeler.some((l) => l.id === id)) {
    return { ok: false, sebep: "yok", mesaj: "List not found." };
  }
  const yazildi = await listelerDepo.yaz(
    listeler.map((l) => (l.id === id ? { ...l, notify: acik } : l)),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/**
 * `listeleriAktar` sonucu. Sayilar OLAN BITENI anlatiyor — kac liste
 * eklendi, kac liste uzerine yazildi, cihazda kac liste KORUNDU.
 * Hicbiri esik/agirlik/skor DEGIL.
 */
export type ListeAktarSonuc =
  | {
      ok: true;
      eklenen: number;
      guncellenen: number;
      korunan: number;
      budandi: boolean;
    }
  | { ok: false; sebep: "bicim" | "bos" | "yazilamadi"; mesaj: string };

/**
 * WEBDEKI LISTELERI BU CIHAZA ALIR (kullanici istegiyle).
 *
 * NEDEN ARTIK VAR: `senkron.ts` basligi uzun sure "uzak `ui`
 * BENIMSENMIYOR" diyordu, gerekcesi "webin ic durumunun sekli native
 * tarafinda HIC olculmedi" idi. O gerekce OLCUMLE dustu: web liste
 * kaydi `{id, name, items:[{symbol,market,query}], inUniverse, notify}`
 * (`app.js:2126` `createList`) ile buradaki `ListeKaydi` (depo.ts:146)
 * ALAN ALAN AYNI, ve iki taraf AYNI anahtari kullaniyor
 * (`sb:lists` — `app.js:2120` / `ANAHTARLAR.listeler`).
 *
 * HAM GIRDIYE GUVENILMIYOR: gelen deger `unknown`; cihazdaki her
 * okumanin gectigi `listelerSuz`/`listeKaydiSuz` suzgecinden geciyor.
 * Boylece sembol normali, pazar esleme ve LISTE BASINA 8 sembol siniri
 * (`AZAMI_SEMBOL`) uzaktan gelen kayda da aynen uyguluyor. Budama
 * SESSIZ DEGIL: `budandi` bayragi cagirana donuyor.
 *
 * EZMIYOR, BIRLESTIRIYOR: ayni `id`de gelen kayit cihazdakinin uzerine
 * yaziliyor (web o listenin dogruluk kaynagi), cihazda OLUP bulutta
 * OLMAYAN liste KORUNUYOR. Web `adoptRemoteState` (`app.js:2131`)
 * localStorage'i topluca eziyor; burada ayni sey yalnizca telefonda
 * acilmis listeleri sessizce silerdi.
 *
 * BOS GELEN YAZMAZ: `lists: []` "webde liste yok" demek olabilir de,
 * yanlis kod / bozuk kayit da olabilir. Ikisini ayirt edemedigimiz icin
 * bos gelen kayit cihazdaki listelere DOKUNMUYOR, sebep donuyor.
 */
export async function listeleriAktar(ham: unknown): Promise<ListeAktarSonuc> {
  if (!Array.isArray(ham)) {
    return {
      ok: false,
      sebep: "bicim",
      mesaj:
        "Gelen kayit liste dizisi degil — cihazdaki listelere dokunulmadi.",
    };
  }
  const { deger: gelen, budandi } = listelerSuz(ham);
  if (gelen.length === 0) {
    return {
      ok: false,
      sebep: "bos",
      mesaj:
        "Gelen kayitta gecerli liste yok — cihazdaki listelere dokunulmadi.",
    };
  }
  const mevcut = listelerDepo.al();
  const gelenKimlik = new Set(gelen.map((l) => l.id));
  const mevcutKimlik = new Set(mevcut.map((l) => l.id));
  const korunanlar = mevcut.filter((l) => !gelenKimlik.has(l.id));
  const eklenen = gelen.filter((l) => !mevcutKimlik.has(l.id)).length;
  const yazildi = await listelerDepo.yaz([...gelen, ...korunanlar]);
  if (!yazildi) return { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
  return {
    ok: true,
    eklenen,
    guncellenen: gelen.length - eklenen,
    korunan: korunanlar.length,
    budandi,
  };
}

/**
 * Listeye sembol ekler. SINIR LİSTE BAŞINA 8 (`AZAMI_SEMBOL`): bir liste
 * tek bir uç turuna karşılık geliyor ve uç nokta aşımı KIRPMIYOR, 400 ile
 * reddediyor (api/_girdi.js, liste.ts:30-33). Birden çok liste olabilir,
 * ama tek çağrıya 8'den fazla sembol gitmez. Aşım SESSİZ DEĞİL: sebep döner.
 */
export async function listeyeEkle(
  id: string,
  hamSembol: string,
): Promise<YazSonuc> {
  const sembol = sembolNormal(hamSembol);
  if (!sembol) return { ok: false, sebep: "bos", mesaj: "No ticker entered." };
  const listeler = listelerDepo.al();
  const liste = listeler.find((l) => l.id === id);
  if (!liste) return { ok: false, sebep: "yok", mesaj: "List not found." };
  if (liste.items.some((i) => i.symbol === sembol)) {
    return {
      ok: false,
      sebep: "zaten_var",
      mesaj: sembol + " bu listede zaten var.",
    };
  }
  if (liste.items.length >= AZAMI_SEMBOL) {
    return {
      ok: false,
      sebep: "dolu",
      mesaj:
        '"' +
        liste.name +
        '" is full: the engine measures at most ' +
        AZAMI_SEMBOL +
        " tickers per run. Remove one or create a new list.",
    };
  }
  const oge: ListeOge = {
    symbol: sembol,
    market: pazarOf(sembol),
    query: sembol,
  };
  const yazildi = await listelerDepo.yaz(
    listeler.map((l) => (l.id === id ? { ...l, items: [...l.items, oge] } : l)),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

export async function listedenCikar(
  id: string,
  hamSembol: string,
): Promise<YazSonuc> {
  const sembol = sembolNormal(hamSembol);
  const listeler = listelerDepo.al();
  const liste = listeler.find((l) => l.id === id);
  if (!liste) return { ok: false, sebep: "yok", mesaj: "List not found." };
  if (!liste.items.some((i) => i.symbol === sembol)) {
    return { ok: false, sebep: "yok", mesaj: sembol + " bu listede yok." };
  }
  const yazildi = await listelerDepo.yaz(
    listeler.map((l) =>
      l.id === id
        ? { ...l, items: l.items.filter((i) => i.symbol !== sembol) }
        : l,
    ),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/**
 * Motora gidecek sembol evreni: `inUniverse !== false` listelerin
 * tekilleştirilmiş sembolleri (web `getPortfolio()`, app.js:1675 aynı
 * kural). SINIR UÇ TURU BAŞINA 8 — fazlası `budandi` ile bildirilir,
 * sessizce kesilmez.
 */
export function evrenSemboller(): { semboller: string[]; budandi: boolean } {
  const cikti: string[] = [];
  let budandi = false;
  for (const l of listelerDepo.al()) {
    if (l.inUniverse === false) continue;
    for (const i of l.items) {
      if (cikti.includes(i.symbol)) continue;
      // ABD PİVOTU: BIST (`.IS`) öğesi kayıtta duruyor, SİLİNMEDİ; yalnız
      // evren sorgusuna girmiyor. Geri açmak için bu satırı kaldır.
      if (pazarOf(i.symbol) === "BIST") continue;
      if (cikti.length >= AZAMI_SEMBOL) {
        budandi = true;
        return { semboller: cikti, budandi };
      }
      cikti.push(i.symbol);
    }
  }
  return { semboller: cikti, budandi };
}

// ---------------------------------------------------------------------
//  10.b TEZ DEFTERİ İŞLEMLERİ — kullanıcının KENDİ notları
// ---------------------------------------------------------------------
//  NE: web'in `#tab-tez` sekmesinin (`index.html:163`) yazıcıları.
//  Kayıt şekli ZATEN yukarıda (⑦ `sb:theses`); eksik olan YAZMA
//  işlemleriydi — defteri okuyan bir native ekran açılamazdı.
//
//  ÖLÇÜLDÜ (app.js, salt okuma):
//   · `TEZ_LS_KEY = 'sb:theses'` app.js:9931 — anahtar BU dosyada da aynı.
//   · kimlik üretimi app.js:9770 `'t' + Date.now().toString(36) + …`
//   · bugünün tarihi app.js:9939 `tzToday()` — YEREL takvim günü,
//     `toISOString()` DEĞİL (o UTC'ye kayar, gece yarısı bir gün şaşırtır).
//   · dayanak durumu DÖNGÜ: `['ok','watch','bad']` app.js'de sırayla.
//   · düzenlemede dayanak durumu METİN eşleşiyorsa KORUNUYOR, yeni
//     dayanak `ok` başlıyor (app.js `prevPill` haritası).
//   · günlük ve katalizör sayısında web'de SINIR YOK — burada da yok;
//     uydurma bir sınır kullanıcının notunu sessizce yutardı.
//
//  BURADA HESAP YOK: hedef/çıkış fiyatı kullanıcının yazdığı HAM sayı
//  olarak duruyor. Web o sekmede `(price - stop) / (target - stop)` ve
//  `(target - price) / price * 100` hesaplıyor; o aritmetik BURAYA VE
//  NATIVE EKRANA GİRMEDİ (§5.1 ham sayı kuralı). Metin ayrıştırma
//  (`sayiOku`) hesap değil: kullanıcının yazdığı dizgeyi sayıya çeviriyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// ---------------------------------------------------------------------

/** Yerel takvim günü 'YYYY-AA-GG' — app.js:9939 `tzToday` BİREBİR. */
export function bugunYMD(): string {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

/** 'her satır bir madde' — app.js `parseLines` BİREBİR. */
export function metinSatirlari(ham: string): string[] {
  return String(ham || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

/** 'Tarih | açıklama' satırları — app.js `parseCats` BİREBİR. */
export function katalizorSatirlari(ham: string): TezKatalizor[] {
  return metinSatirlari(ham).map((l) => {
    const i = l.indexOf("|");
    return i >= 0
      ? { date: l.slice(0, i).trim(), text: l.slice(i + 1).trim() }
      : { date: "", text: l };
  });
}

/**
 * Kullanıcının yazdığı fiyat dizgesi → sayı (app.js `parseNum`
 * BİREBİR: virgül nokta olur, diğer karakterler düşer). Geçersizse
 * `null` — **asla `0`**, çünkü `0` geçerli bir fiyat olabilir ve
 * 'yazmadı' ile 'sıfır yazdı' ayrı şeyler.
 */
export function sayiOku(ham: string): number | null {
  const n = parseFloat(
    String(ham ?? "")
      .replace(",", ".")
      .replace(/[^0-9.\-]/g, ""),
  );
  return Number.isFinite(n) ? n : null;
}

/** Formdan gelen tez girdisi — kimlik/tarih/günlük yazıcının işi. */
export type TezGirdi = {
  symbol: string;
  market: string;
  name?: string;
  position: "long" | "short";
  conviction: "hi" | "mid" | "lo";
  thesis: string;
  /** Dayanak METİNLERİ; durum yazıcıda atanır/korunur. */
  pillars: string[];
  risks: string[];
  target: number | null;
  stop: number | null;
  catalysts: TezKatalizor[];
};

const TEZ_DURUM: readonly TezDayanak["status"][] = ["ok", "watch", "bad"];

export async function tezEkle(girdi: TezGirdi): Promise<YazSonuc> {
  const sembol = sembolNormal(girdi.symbol);
  if (!sembol) return { ok: false, sebep: "bos", mesaj: "No stock selected." };
  const cumle = metin(girdi.thesis).trim();
  if (!cumle)
    return { ok: false, sebep: "bos", mesaj: "No thesis sentence entered." };
  const tezler = tezlerDepo.al();
  if (tezler.some((t) => t.symbol === sembol)) {
    return {
      ok: false,
      sebep: "zaten_var",
      mesaj: sembol + " already has a thesis — edit it.",
    };
  }
  const gun = bugunYMD();
  const yeni: Tez = {
    id: kimlikUret("t"),
    created: gun,
    updated: gun,
    symbol: sembol,
    market: metin(girdi.market) || pazarOf(sembol),
    name: metin(girdi.name),
    position: girdi.position === "short" ? "short" : "long",
    conviction: girdi.conviction,
    thesis: cumle,
    pillars: girdi.pillars.map((tx) => ({ text: tx, status: "ok" as const })),
    risks: girdi.risks,
    target: girdi.target,
    stop: girdi.stop,
    catalysts: girdi.catalysts,
    log: [],
  };
  // Web `list.unshift(rec)` — en yeni tez başta.
  const yazildi = await tezlerDepo.yaz([yeni, ...tezler]);
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/** Tezi günceller. Hisse DEĞİŞMEZ (web: 'yeni tez aç'). */
export async function tezGuncelle(
  id: string,
  girdi: TezGirdi,
): Promise<YazSonuc> {
  const tezler = tezlerDepo.al();
  const eski = tezler.find((t) => t.id === id);
  if (!eski) return { ok: false, sebep: "yok", mesaj: "Thesis not found." };
  const cumle = metin(girdi.thesis).trim();
  if (!cumle)
    return { ok: false, sebep: "bos", mesaj: "No thesis sentence entered." };
  // Dayanak durumunu METİN üzerinden koru (app.js `prevPill`).
  const onceki = new Map(eski.pillars.map((p) => [p.text, p.status]));
  const yeni: Tez = {
    ...eski,
    position: girdi.position === "short" ? "short" : "long",
    conviction: girdi.conviction,
    thesis: cumle,
    pillars: girdi.pillars.map((tx) => ({
      text: tx,
      status: onceki.get(tx) ?? "ok",
    })),
    risks: girdi.risks,
    target: girdi.target,
    stop: girdi.stop,
    catalysts: girdi.catalysts,
    name:
      girdi.name != null && metin(girdi.name) ? metin(girdi.name) : eski.name,
    updated: bugunYMD(),
  };
  const yazildi = await tezlerDepo.yaz(
    tezler.map((t) => (t.id === id ? yeni : t)),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

export async function tezSil(id: string): Promise<YazSonuc> {
  const tezler = tezlerDepo.al();
  if (!tezler.some((t) => t.id === id)) {
    return { ok: false, sebep: "yok", mesaj: "Thesis not found." };
  }
  const yazildi = await tezlerDepo.yaz(tezler.filter((t) => t.id !== id));
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/** Dayanak durumu döngüsü: ok ▸ watch ▸ bad (app.js ile AYNI sıra). */
export async function tezDayanakDongu(
  id: string,
  sira: number,
): Promise<YazSonuc> {
  const tezler = tezlerDepo.al();
  const tez = tezler.find((t) => t.id === id);
  if (!tez) return { ok: false, sebep: "yok", mesaj: "Thesis not found." };
  if (sira < 0 || sira >= tez.pillars.length) {
    return { ok: false, sebep: "yok", mesaj: "Pillar not found." };
  }
  const pillars = tez.pillars.map((p, i) => {
    if (i !== sira) return p;
    const yer = TEZ_DURUM.indexOf(p.status);
    return { ...p, status: TEZ_DURUM[(yer + 1) % TEZ_DURUM.length] };
  });
  const yazildi = await tezlerDepo.yaz(
    tezler.map((t) =>
      t.id === id ? { ...t, pillars, updated: bugunYMD() } : t,
    ),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/**
 * Günlük satırı ekler (web `.tzu-save`): tarih boşsa BUGÜN, etki
 * `p|z|n`, not ZORUNLU. `konviksiyon` verilirse tezin konviksiyonu da
 * güncellenir — web o formda ikisini birlikte yazıyor.
 */
export async function tezGunlukEkle(
  id: string,
  kayit: { date?: string; imp: string; note: string },
  konviksiyon?: Tez["conviction"],
): Promise<YazSonuc> {
  const not = metin(kayit.note).trim();
  if (!not) return { ok: false, sebep: "bos", mesaj: "Add a short note." };
  const tezler = tezlerDepo.al();
  const tez = tezler.find((t) => t.id === id);
  if (!tez) return { ok: false, sebep: "yok", mesaj: "Thesis not found." };
  const satir: TezGunluk = {
    date: metin(kayit.date).trim() || bugunYMD(),
    imp: metin(kayit.imp) || "z",
    note: not,
  };
  const yazildi = await tezlerDepo.yaz(
    tezler.map((t) =>
      t.id === id
        ? {
            ...t,
            log: [satir, ...t.log],
            conviction: konviksiyon ?? t.conviction,
            updated: bugunYMD(),
          }
        : t,
    ),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

export async function tezGunlukSil(
  id: string,
  sira: number,
): Promise<YazSonuc> {
  const tezler = tezlerDepo.al();
  const tez = tezler.find((t) => t.id === id);
  if (!tez) return { ok: false, sebep: "yok", mesaj: "Thesis not found." };
  if (sira < 0 || sira >= tez.log.length) {
    return { ok: false, sebep: "yok", mesaj: "Journal entry not found." };
  }
  const yazildi = await tezlerDepo.yaz(
    tezler.map((t) =>
      t.id === id
        ? { ...t, log: t.log.filter((_, i) => i !== sira), updated: bugunYMD() }
        : t,
    ),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

// ---------------------------------------------------------------------
//  11. NAKİT — AYRI TÜR DEĞİL, sepetin `cls:'cash'` kalemleri
// ---------------------------------------------------------------------
//  ÖLÇÜLDÜ: app.js:3181 `findCashHolding(arr, cur)` /
//  app.js:3182 `cashBalance(cur)`. Bakiye `qty` alanında, para birimi
//  `symbol` alanında (TRY/USD). Burada yalnız OKUMA var; yazma sepet
//  türünden geçer, çünkü ikinci bir yer uydurmak iki doğruluk kaynağı
//  demekti. HESAP YOK: kur çevirimi, toplam, yüzde — hiçbiri burada değil.
// ---------------------------------------------------------------------

export function nakitBakiye(paraBirimi: string): number | null {
  const pb = metin(paraBirimi).toUpperCase() || "TRY";
  const kalem = sepetDepo
    .al()
    .find((h) => h.cls === "cash" && (h.symbol || "TRY").toUpperCase() === pb);
  // Kalem YOKSA `null` ("girilmemiş"), kalem varsa `qty` olduğu gibi —
  // `0` bakiye ile "bakiye girilmemiş" AYNI ŞEY DEĞİL.
  return kalem ? kalem.qty : null;
}

// ---------------------------------------------------------------------
//  12. SINIRLI EKLEME YARDIMCILARI — web'in sınırları, SEBEPLE
// ---------------------------------------------------------------------

export async function kiyasaEkle(
  hamSembol: string,
  pazar?: string,
): Promise<YazSonuc> {
  const sembol = sembolNormal(hamSembol);
  if (!sembol) return { ok: false, sebep: "bos", mesaj: "No ticker entered." };
  const mevcut = kiyasDepo.al();
  const mkt = metin(pazar) || pazarOf(sembol);
  if (mevcut.some((i) => i.symbol === sembol && i.market === mkt)) {
    return {
      ok: false,
      sebep: "zaten_var",
      mesaj: sembol + " is already in the compare set.",
    };
  }
  if (mevcut.length >= AZAMI_KIYAS) {
    return {
      ok: false,
      sebep: "dolu",
      mesaj:
        "All " +
        AZAMI_KIYAS +
        " Compare slots are full — remove one to add a new ticker.",
    };
  }
  const yazildi = await kiyasDepo.yaz([
    ...mevcut,
    { symbol: sembol, market: mkt, query: sembol },
  ]);
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/** Son aramalar: en yeni başa, sınır 12 (app.js:2174). Yineleme taşınır. */
export async function aramaHatirla(
  hamSembol: string,
  pazar?: string,
): Promise<YazSonuc> {
  const sembol = sembolNormal(hamSembol);
  if (!sembol) return { ok: false, sebep: "bos", mesaj: "No ticker entered." };
  const mkt = metin(pazar) || pazarOf(sembol);
  const kalan = aramalarDepo
    .al()
    .filter((x) => !(x.symbol === sembol && x.market === mkt));
  const yazildi = await aramalarDepo.yaz(
    [{ symbol: sembol, market: mkt }, ...kalan].slice(0, AZAMI_ARAMA),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

export async function gostergeEkle(gosterge: Gosterge): Promise<YazSonuc> {
  const suzuk = gostergeSuz(gosterge);
  if (!suzuk)
    return { ok: false, sebep: "bos", mesaj: "Indicator not recognized." };
  const mevcut = gostergelerDepo.al();
  if (mevcut.some((g) => g.id === suzuk.id)) {
    return {
      ok: false,
      sebep: "zaten_var",
      mesaj: suzuk.label + " is already in the strip.",
    };
  }
  if (mevcut.length >= AZAMI_GOSTERGE) {
    return {
      ok: false,
      sebep: "dolu",
      mesaj:
        "The strip can hold at most " +
        AZAMI_GOSTERGE +
        " custom indicators — remove one first.",
    };
  }
  const yazildi = await gostergelerDepo.yaz([...mevcut, suzuk]);
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/**
 * İğnelenmiş özel göstergeyi şeritten ÇIKARIR — `sepettenCikar`
 * (bu dosyanın 13. bölümü) kalıbının aynısı: reddin SEBEBİ taşınıyor,
 * Türkçe cümleyi YAZICI üretiyor, ekran kendi hata metnini uydurmuyor.
 *
 * NEDEN GEREKLİ: `gostergeEkle` vardı, çıkarma YOKTU. Web'de çıkarma
 * var (`tkRenderPinned` satırındaki `.tk-pin-x` düğmesi kaydı `id` ile
 * `loadTickers()` listesinden düşürüyor, app.js:2700-2710); sınır 4
 * (`AZAMI_GOSTERGE`, web `tickerCustomMax()`) olduğu için çıkarma
 * olmadan dolu şerit KALICI olarak kilitlenirdi.
 *
 * HAMLE GÜNLÜĞÜNE DÜŞMEZ — `sepettenCikar`DAN BİLEREK AYRILAN nokta:
 * web de gösterge iğnelemeyi/kaldırmayı günlüğe YAZMIYOR (`tkAdd` ve
 * `.tk-pin-x` yolunda `logMove` çağrısı yok; günlük sepet ve portföy
 * işlemleri için). Şerit bir pozisyon değil, salt görünüm kaydı.
 *
 * HESAP YOK: eşik, ağırlık, formül yok — kayıt kimliğine göre düşüyor.
 */
export async function gostergeCikar(id: string): Promise<YazSonuc> {
  const kimlik = metin(id);
  if (!kimlik)
    return { ok: false, sebep: "bos", mesaj: "Indicator ID required." };
  const mevcut = gostergelerDepo.al();
  const kayit = mevcut.find((g) => g.id === kimlik);
  if (!kayit)
    return {
      ok: false,
      sebep: "yok",
      mesaj: "Indicator not found in the strip.",
    };
  const yazildi = await gostergelerDepo.yaz(
    mevcut.filter((g) => g.id !== kimlik),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/** Hamle günlüğüne satır. Sınır 500 (app.js:2246): en ESKİ satır düşer. */
export async function hamleEkle(
  hamle: Omit<Hamle, "id" | "ts"> & Partial<Pick<Hamle, "id" | "ts">>,
): Promise<YazSonuc> {
  const kayit = hamleSuz({
    ...hamle,
    id: hamle.id || kimlikUret("m"),
    ts: hamle.ts || new Date().toISOString(),
  });
  if (!kayit)
    return { ok: false, sebep: "bos", mesaj: "Move record not recognized." };
  const mevcut = hamlelerDepo.al();
  const yazildi = await hamlelerDepo.yaz(
    [...mevcut, kayit].slice(-AZAMI_HAMLE),
  );
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/** Günlük sepet anlık görüntüsü. Aynı güne İKİNCİ kayıt yazılmaz (app.js:2589). */
export async function gecmisKaydet(kayit: SepetGecmisKaydi): Promise<YazSonuc> {
  const suzuk = gecmisSuz(kayit);
  if (!suzuk)
    return { ok: false, sebep: "bos", mesaj: "History record not recognized." };
  const mevcut = [...sepetGecmisDepo.al()];
  if (mevcut.length && mevcut[mevcut.length - 1].date === suzuk.date) {
    mevcut[mevcut.length - 1] = suzuk;
  } else {
    mevcut.push(suzuk);
  }
  const yazildi = await sepetGecmisDepo.yaz(mevcut.slice(-AZAMI_GECMIS));
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

// ---------------------------------------------------------------------
//  13. SEPETE YAZMA — ekle · çıkar · nakit ayarla
// ---------------------------------------------------------------------
//  NEDEN BURADA: 11. ve 12. bölümler sepeti yalnız OKUYORDU
//  (`nakitBakiye`, `sepetDepo.al()`). Native'de sepete kalem EKLEMENİN
//  ya da ÇIKARMANIN hiçbir yolu yoktu — kullanıcı webde kurduğu sepeti
//  telefonda görüyor, ama dokunamıyordu. Web karşılıkları:
//  `bmAddHolding` (app.js:3303-3340), `removeBasketHolding`
//  (app.js:3341-3360), `adjustCash` / `setCash` (app.js:3380-3404).
//
//  AĞ YOK — BİLİNÇLİ AYRILIK (web ile aynı DEĞİL, ve nedeni yazılı):
//  web `bmAddHolding` içinde CANLI fiyat çekiyor (`basketPrice`) ve
//  `addPrice`, `valTRY`, `pl`, `basketFlow` alanlarını o fiyatla
//  dolduruyor. Bu dosya ağa ÇIKMAZ (bütün türler salt yerel depo), bu
//  yüzden o dört alan `null` yazılıyor: ÖLÇÜLMEYEN SAYI BASILMAZ. Fiyat
//  kullanıcı "Fiyatları ölç" düğmesine bastığında `sepetFiyatlari()`
//  ucundan geliyor ve `SepetKart` orada gösteriyor. Uydurma bir fiyat
//  yazmak, hamle günlüğünü ölçülmemiş sayıyla kirletmek olurdu.
//
//  HESAP YOK: kur çevirimi yok, toplam yok, kâr/zarar yok. `pl` ve
//  `valTRY` web'de `toTRY(...)` ile hesaplanıyor; burada `null`.
//  TEK İSTİSNA nakit: `TRY` bakiyesinde `valTRY` değişim MİKTARININ
//  KENDİSİ (birim 1, çevirim yok) — başka para biriminde `null`.
//
//  HER YAZMA HAMLE GÜNLÜĞÜNE DÜŞER: web her üç işlemde de `logMove`
//  çağırıyor (app.js:2452). `hamleEkle` bu dosyada zaten vardı ama
//  ÇAĞIRANI YOKTU; artık üç yazma da oradan geçiyor.
// ---------------------------------------------------------------------

/**
 * Sepet kalem sınırı — NATIVE'E ÖZEL, webde KARŞILIĞI YOK.
 *
 * ÖLÇÜLDÜ: web `saveBasket` (app.js:2501) sınırsız, `sepetDepo` türü de
 * sınırsız. Sınırı TÜRE koymak sessiz kırpma olurdu (eski kalem düşer,
 * kullanıcı farkına varmaz); bu yüzden tür sınırsız KALDI ve sınır
 * YAZMA fonksiyonunda — dolu sepet GÖRÜNÜR bir ret veriyor
 * (`sebep:'dolu'`), tıpkı `listeyeEkle`nin `AZAMI_SEMBOL` davranışı gibi.
 * Sayı telefon belleği ve tek seferde ölçülecek fiyat turu düşünülerek
 * seçildi; ÖLÇÜLMÜŞ bir eşik değil.
 */
export const AZAMI_SEPET = 200;

/** `sepeteEkle` girdisi — kimlik, tarih ve fiyat alanları BURADA YOK. */
export type SepetGirdi = {
  cls: VarlikSinifi;
  symbol: string;
  name?: string;
  unit?: string | null;
  emoji?: string;
  cgId?: string | null;
  /** Adet. Pozitif olmak ZORUNDA — `0` kalem eklemek anlamsız. */
  qty: number;
  /** Birim maliyet. Kullanıcının girdiği sayı, ölçüm DEĞİL. */
  cost: number;
  /** Maliyetin para birimi. Boşsa `'TRY'`. */
  costCur?: string;
  /** Fonlarda elle girilen TL fiyat (web: `cls==='fund'?price:null`). */
  manualPrice?: number | null;
};

export async function sepeteEkle(girdi: SepetGirdi): Promise<YazSonuc> {
  const cls = sinifSuz(girdi.cls);
  if (!cls)
    return { ok: false, sebep: "bos", mesaj: "Asset class not recognized." };
  // NAKİT BU KAPIDAN GİRMEZ: web'de de ayrı kod yolu var (`adjustCash`),
  // çünkü nakdin adedi BAKİYE ve maliyeti her zaman 1.
  if (cls === "cash") {
    return {
      ok: false,
      sebep: "bos",
      mesaj: "Cash balance is entered on the cash card.",
    };
  }
  const symbol = sembolNormal(girdi.symbol);
  const name = metin(girdi.name) || symbol;
  if (!symbol && !name)
    return { ok: false, sebep: "bos", mesaj: "Sembol ya da ad gerekli." };

  const qty = sayiVeyaNull(girdi.qty);
  if (qty == null || qty <= 0) {
    return {
      ok: false,
      sebep: "bos",
      mesaj: "Quantity must be a number greater than zero.",
    };
  }
  const cost = sayiVeyaNull(girdi.cost);
  if (cost == null || cost < 0) {
    return { ok: false, sebep: "bos", mesaj: "Cost must be a number." };
  }

  const mevcut = sepetDepo.al();
  if (mevcut.length >= AZAMI_SEPET) {
    return {
      ok: false,
      sebep: "dolu",
      mesaj:
        "The basket can hold at most " +
        AZAMI_SEPET +
        " items — remove one first.",
    };
  }

  const kalem = sepetSuz({
    id: kimlikUret("b"),
    cls,
    symbol,
    cgId: girdi.cgId ?? null,
    name,
    unit: girdi.unit ?? null,
    emoji: metin(girdi.emoji),
    qty,
    cost,
    costCur: metin(girdi.costCur).toUpperCase() || "TRY",
    addDate: new Date().toISOString(),
    // AĞ YOK: web burada canlı fiyat yazıyor, biz ÖLÇMEDİK -> `null`.
    addPrice: null,
    manualPrice: sayiVeyaNull(girdi.manualPrice),
  });
  if (!kalem)
    return { ok: false, sebep: "bos", mesaj: "Basket item not recognized." };

  const yazildi = await sepetDepo.yaz([...mevcut, kalem]);
  if (!yazildi) return { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };

  // GÜNLÜK YAZILAMAZSA EKLEME GERİ ALINMAZ: kalem sepette DURUYOR ve
  // kullanıcı onu görüyor; sessizce geri almak gördüğü şeyi silmek olurdu.
  await hamleEkle({
    type: "add",
    cls,
    symbol,
    name,
    emoji: kalem.emoji,
    qty,
    price: null,
    cur: kalem.costCur,
    valTRY: null,
    pl: null,
    holdingId: kalem.id,
    before: null,
    basketFlow: null,
  });
  return { ok: true };
}

export async function sepettenCikar(id: string): Promise<YazSonuc> {
  const kimlik = metin(id);
  if (!kimlik) return { ok: false, sebep: "bos", mesaj: "Item ID required." };
  const mevcut = sepetDepo.al();
  const kalem = mevcut.find((h) => h.id === kimlik);
  if (!kalem)
    return { ok: false, sebep: "yok", mesaj: "Item not found in basket." };

  const yazildi = await sepetDepo.yaz(mevcut.filter((h) => h.id !== kimlik));
  if (!yazildi) return { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };

  await hamleEkle({
    type: "remove",
    cls: kalem.cls,
    symbol: kalem.symbol,
    name: kalem.name,
    emoji: kalem.emoji,
    qty: kalem.qty,
    // Elle girilen fon fiyatı ÖLÇÜM değil ama KULLANICININ kendi sayısı;
    // yoksa `null` — ağa çıkıp fiyat ölçmüyoruz.
    price: kalem.manualPrice,
    cur: kalem.costCur,
    valTRY: null,
    pl: null,
    holdingId: kalem.id,
    // `Hamle.before` bu türde `number | null` (webdeki JSON anlık
    // görüntüsü DEĞİL): çıkarılmadan önceki ADET.
    before: kalem.qty,
    basketFlow: null,
  });
  return { ok: true };
}

/**
 * Nakit bakiyesini HEDEF değere kurar (web: `setCash`, app.js:3404).
 * Fark `adjustCash` gibi hamle günlüğüne düşer; eksi bakiye yok.
 */
export async function nakitAyarla(
  paraBirimi: string,
  hedef: number,
): Promise<YazSonuc> {
  const pb = metin(paraBirimi).toUpperCase() || "TRY";
  const yeni = sayiVeyaNull(hedef);
  if (yeni == null || yeni < 0) {
    return {
      ok: false,
      sebep: "bos",
      mesaj: "Balance must be zero or greater.",
    };
  }

  const mevcut = sepetDepo.al();
  const dizin = mevcut.findIndex(
    (h) => h.cls === "cash" && (h.symbol || "TRY").toUpperCase() === pb,
  );
  // `null` = "hiç girilmemiş"; farkı HEDEFİN KENDİSİ yapar, `0`dan
  // farkını almak girilmemiş bakiyeyi `0` saymak olurdu.
  const onceki = dizin >= 0 ? mevcut[dizin].qty : null;
  const fark = yeni - (onceki ?? 0);
  if (onceki != null && fark === 0) return { ok: true };

  const sonraki = [...mevcut];
  if (dizin >= 0) {
    sonraki[dizin] = { ...mevcut[dizin], qty: yeni, cost: 1, costCur: pb };
  } else {
    if (mevcut.length >= AZAMI_SEPET) {
      return {
        ok: false,
        sebep: "dolu",
        mesaj:
          "The basket can hold at most " +
          AZAMI_SEPET +
          " items — remove one first.",
      };
    }
    const kalem = sepetSuz({
      id: kimlikUret("c"),
      cls: "cash",
      symbol: pb,
      cgId: null,
      // Web `CASH_NAME` ile yalnız TRY/USD adlandırıyor (app.js:3380);
      // burada para birimi kodu EKLENİYOR, uydurma ad yok.
      name: "Nakit " + pb,
      unit: null,
      emoji: "💵",
      qty: yeni,
      cost: 1,
      costCur: pb,
      addDate: new Date().toISOString(),
      // Nakdin birim fiyatı KENDİSİ: `1` bir ölçüm değil, tanım.
      addPrice: 1,
      manualPrice: null,
    });
    if (!kalem)
      return { ok: false, sebep: "bos", mesaj: "Cash item not recognized." };
    sonraki.push(kalem);
  }

  const yazildi = await sepetDepo.yaz(sonraki);
  if (!yazildi) return { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };

  await hamleEkle({
    type: fark >= 0 ? "add" : "remove",
    cls: "cash",
    symbol: pb,
    name: "Nakit " + pb,
    emoji: "💵",
    qty: Math.abs(fark),
    price: 1,
    cur: pb,
    // TL'de birim 1 olduğu için değişim miktarı TL cinsinden KENDİSİ;
    // başka para biriminde kur ÖLÇMEDİĞİMİZ için `null`.
    valTRY: pb === "TRY" ? Math.abs(fark) : null,
    pl: null,
    holdingId: dizin >= 0 ? mevcut[dizin].id : null,
    before: onceki,
    basketFlow: null,
  });
  return { ok: true };
}

// ---------------------------------------------------------------------
//  SENKRON AYARI — bildirim evrenini buluta taşıyan paylaşılan kod
// ---------------------------------------------------------------------
//  NE: `/api/watchlist` ucunun istediği `code` ve son BAŞARILI yazma anı.
//  Bu kodu paylaşan tüm cihazlar TEK listeyi görür; telefon bildirimini
//  atan işçi (`worker/poll.mjs`) de AYNI kodu okur — yani listeye sembol
//  eklemek/çıkarmak hangi bildirimlerin geldiğini değiştirir.
//
//  NEDEN `ANAHTARLAR`IN İÇİNDE DEĞİL: o kümenin başlığı "web ile BİREBİR"
//  diyor; webde böyle bir kayıt YOK. Web kodu KAYNAĞA GÖMÜLÜ tutuyor
//  (`app.js:2235 SYNC_CODE = 'atahan-bulten-9f3c'`), gerekçesi kendi
//  yorumunda yazılı: "kişisel uygulama". Native MAĞAZAYA çıkacak ve
//  `/api/watchlist` ucunda KİMLİK DOĞRULAMA YOK (§21.3) — gömülü kod her
//  kuruluma aynı kişinin listesini okutup ÜZERİNE YAZDIRIRDI. Bu yüzden
//  kod CİHAZDA, kullanıcının kendi yazdığı değer, varsayılanı BOŞ.
//
//  BOŞ KOD = SENKRON KAPALI: hiçbir istek atılmaz. "Kapalı" ile
//  "yazılamadı" ayrı hâller; burada ikisi karıştırılmıyor.
//
//  `sonYazma` = ucun döndürdüğü `updatedAt` (UNIX MİLİSANİYE). `null`
//  "hiç yazılmadı" demek, `0` DEĞİL (sessiz sıfır yasak).
// ---------------------------------------------------------------------

/** Native'e ÖZEL anahtar — webde karşılığı yok (bkz. yukarıdaki not). */
export const SENKRON_ANAHTAR = "sb:senkron";

export type SenkronAyar = {
  /** `/api/watchlist` paylaşılan sırrı. BOŞ dizgi = senkron kapalı. */
  kod: string;
  /** Son başarılı yazmanın ucun bildirdiği anı (ms). `null` = hiç yazılmadı. */
  sonYazma: number | null;
};

/**
 * Kayıt süzgeci. Biçimi BOZUK bir kodu sessizce taşımıyor: atıyor ve
 * `budandi` ile yüzeye çıkarıyor — yoksa kullanıcı "kod yazılı" sanıp
 * hiç ulaşmayan bir senkron beklerdi. Biçim ucun kendi regex'i
 * (`WATCHLIST_CODE_BICIM`, `types.ts` → `api/watchlist.js:31`), burada
 * yeniden yazılmadı.
 */
function senkronSuz(ham: unknown): { deger: SenkronAyar; budandi: boolean } {
  const bos: SenkronAyar = { kod: "", sonYazma: null };
  if (!ham || typeof ham !== "object" || Array.isArray(ham)) {
    return { deger: bos, budandi: ham != null };
  }
  const o = ham as Record<string, unknown>;
  const hamKod = typeof o.kod === "string" ? o.kod.trim() : "";
  const kod = hamKod && WATCHLIST_CODE_BICIM.test(hamKod) ? hamKod : "";
  const zaman = sayiVeyaNull(o.sonYazma);
  return { deger: { kod, sonYazma: zaman }, budandi: Boolean(hamKod) && !kod };
}

export const senkronDepo = turYap<SenkronAyar>(
  SENKRON_ANAHTAR,
  () => ({ kod: "", sonYazma: null }),
  senkronSuz,
);

/** Kaydı cihazdan okur. `depoBaslat` bunu ÇAĞIRMIYOR (web türü değil). */
export function senkronYukle(): Promise<SenkronAyar> {
  return senkronDepo.oku();
}

export function useSenkron(): SenkronAyar {
  return useTur(senkronDepo);
}

export function useSenkronHazir(): boolean {
  return useTurHazir(senkronDepo);
}

/**
 * Kodu yazar. BOŞ dizgi geçerli bir değer: "senkronu kapat" demek.
 * Kod DEĞİŞTİĞİNDE `sonYazma` sıfırlanıyor (`null`) — eski kodun yazma
 * anı yeni kodun bulut kaydını anlatmaz.
 */
export async function senkronKodYaz(ham: string): Promise<YazSonuc> {
  const kod = metin(ham).trim();
  if (kod !== "" && !WATCHLIST_CODE_BICIM.test(kod)) {
    return {
      ok: false,
      sebep: "bos",
      mesaj:
        "Invalid sync code: 4–40 characters, letters/digits/underscore/hyphen.",
    };
  }
  const onceki = senkronDepo.al();
  const sonYazma = kod === onceki.kod ? onceki.sonYazma : null;
  const yazildi = await senkronDepo.yaz({ kod, sonYazma });
  return yazildi
    ? { ok: true }
    : { ok: false, sebep: "yazilamadi", mesaj: YAZILAMADI };
}

/** Ucun döndürdüğü `updatedAt`i saklar. Kodu DEĞİŞTİRMEZ. */
export async function senkronZamanYaz(zaman: number): Promise<boolean> {
  if (!Number.isFinite(zaman)) return false;
  const mevcut = senkronDepo.al();
  return senkronDepo.yaz({ kod: mevcut.kod, sonYazma: zaman });
}

export type BildirimEvreni = {
  /** Uca gidecek kayıtlar. BOŞ dizi = ölçüldü, gönderilecek sembol yok. */
  kayitlar: { symbol: string; market: "BIST" | "US"; query: string }[];
  /** Bildirimi AÇIK liste sayısı. */
  liste: number;
  /** `notify === false` olduğu için atlanan liste sayısı. */
  kapali: number;
  /** Aynı sembol+pazar tekrar geçtiği için atlanan kayıt sayısı. */
  tekrar: number;
  /** Pazarı BIST/US DIŞINDA olduğu için atlanan kayıt sayısı. */
  pazarsiz: number;
};

/**
 * Bildirim evrenini kurar — webin `collectWatchlistPayload`
 * (`app.js:2238`) karşılığı: `notify === false` listeler ATLANIYOR,
 * aynı `market + ':' + symbol` BİR KEZ gidiyor.
 *
 * ATLANAN SAYILIYOR, SESSİZ KIRPMA YOK: uç BIST/US dışındaki pazarı
 * sessizce düşürüyor (`api/watchlist.js` `cleanList`), bu yüzden burada
 * da düşen kayıt SAYILIP ekrana veriliyor.
 *
 * HESAP YOK: sayma işi, eşik/ağırlık/formül değil.
 */
export function bildirimEvreni(): BildirimEvreni {
  const gorulen = new Set<string>();
  const kayitlar: BildirimEvreni["kayitlar"] = [];
  let liste = 0;
  let kapali = 0;
  let tekrar = 0;
  let pazarsiz = 0;
  for (const kayit of listelerDepo.al()) {
    if (kayit.notify === false) {
      kapali += 1;
      continue;
    }
    liste += 1;
    for (const oge of kayit.items) {
      if (oge.market !== "BIST" && oge.market !== "US") {
        pazarsiz += 1;
        continue;
      }
      const anahtar = oge.market + ":" + oge.symbol;
      if (gorulen.has(anahtar)) {
        tekrar += 1;
        continue;
      }
      gorulen.add(anahtar);
      kayitlar.push({
        symbol: oge.symbol,
        market: oge.market,
        query: oge.query || oge.symbol,
      });
    }
  }
  return { kayitlar, liste, kapali, tekrar, pazarsiz };
}

// ---------------------------------------------------------------------
//  21.4 CİHAZIN PUSH DURUMU (`sb:push`) — NATIVE'E ÖZEL
// ---------------------------------------------------------------------
//  NE SAKLANIYOR: bu CİHAZIN Expo push jetonu, platformu, bildirim izni
//  ve jetonun uca son yazıldığı an. Bulutta KAÇ cihaz kayıtlı olduğu
//  BURADA DEĞİL — o ucun `sayi` alanı, cihaz deposunun bilgisi değil.
//
//  JETON NEDEN CİHAZDA: `/api/bildirim` jetonu GERİ DÖNDÜRMÜYOR (sızıntı
//  kapısı bilerek kapalı). "Bu cihaz kayıtlı mı?" sorusunun tek yanıtı
//  cihazın kendi kaydı. Jeton bir SIR değil ama kişiye özel bir
//  adrestir: ekranda GÖSTERİLMİYOR, loglanmıyor.
//
//  `izin` ÜÇ HÂL: 'bilinmiyor' = HİÇ sorulmadı (ölçülmedi), 'verildi',
//  'reddedildi'. Varsayılan 'bilinmiyor' — "reddedildi" DEĞİL; ölçülmemiş
//  hâli olumsuz ölçüme çevirmek sessiz uydurma olurdu.
//
//  `ts` = jetonun uca son başarıyla yazıldığı an, ISO metin. `null` =
//  hiç yazılmadı (sıfır değil, yok).
// ---------------------------------------------------------------------

/** İznin ÖLÇÜLEN hâli. 'bilinmiyor' = henüz sorulmadı. */
export type PushIzin = "bilinmiyor" | "verildi" | "reddedildi";

export type PushDurum = {
  /**
   * Bu kurulumun rastgele cihaz kimliği (16-64 [A-Za-z0-9_-]). Sunucu
   * tercihleri bu anahtarla saklıyor; kişisel veri DEĞİL, cihaz/hesap
   * bilgisinden TÜRETİLMİYOR. `null` = henüz üretilmedi.
   */
  cihaz: string | null;
  /** Bu cihazın Expo push jetonu. `null` = alınamadı/alınmadı. */
  jeton: string | null;
  /** Jetonun alındığı platform ('ios' | 'android'). `null` = ölçülmedi. */
  platform: string | null;
  /** Bildirim izninin ölçülen hâli. */
  izin: PushIzin;
  /** Jetonun uca son yazıldığı an (ISO). `null` = hiç yazılmadı. */
  ts: string | null;
};

const PUSH_BOS: PushDurum = {
  cihaz: null,
  jeton: null,
  platform: null,
  izin: "bilinmiyor",
  ts: null,
};

/**
 * Kayıt süzgeci. Jetonun BİÇİMİ burada doğrulanmıyor (uç kendi
 * doğrulamasını yapıyor, `bad_jeton`); yalnız TÜR ve boşluk ayıklanıyor.
 * Tanınmayan `izin` değeri 'bilinmiyor'a düşüyor ve `budandi` ile
 * yüzeye çıkıyor — bozuk kaydı "reddedildi" sanmak yanlış olurdu.
 */
/** Uçtaki `cihazGecerli` (api/_bildirim.js) ile AYNI biçim. */
const CIHAZ_BICIM = /^[A-Za-z0-9_-]{16,64}$/;

function pushSuz(ham: unknown): { deger: PushDurum; budandi: boolean } {
  if (!nesneMi(ham)) {
    return { deger: PUSH_BOS, budandi: ham != null };
  }
  const o = ham as Record<string, unknown>;
  const hamJeton = typeof o.jeton === "string" ? o.jeton.trim() : "";
  const hamPlatform = typeof o.platform === "string" ? o.platform.trim() : "";
  const hamIzin = typeof o.izin === "string" ? o.izin : "";
  const izin: PushIzin =
    hamIzin === "verildi" ||
    hamIzin === "reddedildi" ||
    hamIzin === "bilinmiyor"
      ? hamIzin
      : "bilinmiyor";
  const hamTs = typeof o.ts === "string" ? o.ts.trim() : "";
  const hamCihaz = typeof o.cihaz === "string" ? o.cihaz.trim() : "";
  const cihaz = CIHAZ_BICIM.test(hamCihaz) ? hamCihaz : null;
  const budandi =
    (o.jeton != null && hamJeton === "") ||
    (o.izin != null && hamIzin !== izin) ||
    (o.ts != null && hamTs === "");
  return {
    deger: {
      cihaz,
      jeton: hamJeton === "" ? null : hamJeton,
      platform: hamPlatform === "" ? null : hamPlatform,
      izin,
      ts: hamTs === "" ? null : hamTs,
    },
    budandi,
  };
}

export const pushDepo = turYap<PushDurum>(
  ANAHTARLAR.push,
  () => ({ ...PUSH_BOS }),
  pushSuz,
);

/** Kaydı cihazdan okur. `depoBaslat` bunu ÇAĞIRMIYOR (web türü değil). */
export function pushYukle(): Promise<PushDurum> {
  return pushDepo.oku();
}

export function usePush(): PushDurum {
  return useTur(pushDepo);
}

export function usePushHazir(): boolean {
  return useTurHazir(pushDepo);
}

/**
 * İzin hâlini yazar. Jetona DOKUNMAZ: izin geri alınsa bile cihazın
 * daha önce aldığı jeton bir ölçümdür, onu silmek ölçümü silmek olur.
 */
export async function pushIzinYaz(izin: PushIzin): Promise<boolean> {
  const mevcut = pushDepo.al();
  if (mevcut.izin === izin) return true;
  return pushDepo.yaz({ ...mevcut, izin });
}

/**
 * Jetonu + platformu + uca yazma anını saklar. `ts` BURADA üretilmiyor;
 * çağıran veriyor, çünkü "uca yazıldı" bilgisi ucun yanıtına ait, cihaz
 * saatinin tahminine değil. `jeton` boşsa kayıt TEMİZLENİR (jeton
 * alınamadı hâli), `ts` de düşer — yoksa ekran "kayıtlı" derdi.
 */
export async function pushJetonYaz(
  jeton: string,
  platform: string,
  ts: string | null,
): Promise<boolean> {
  const mevcut = pushDepo.al();
  const temiz = metin(jeton).trim();
  if (temiz === "") {
    return pushDepo.yaz({ ...mevcut, jeton: null, platform: null, ts: null });
  }
  return pushDepo.yaz({
    ...mevcut,
    jeton: temiz,
    platform: metin(platform).trim() || null,
    ts: ts == null || ts.trim() === "" ? null : ts.trim(),
  });
}


/**
 * Bu kurulumun cihaz kimliğini döner; yoksa ÜRETİP saklar.
 *
 * NEDEN `Math.random`: yeni bağımlılık yok kuralı (`expo-crypto`
 * eklenmiyor). Kimlik bir SIR değil, yalnız çakışmaması gereken bir
 * anahtar: 32 karakter × 62 simge çakışma için fazlasıyla yeterli.
 * Kayıt yazılamazsa kimlik bu oturumluk kalır (`yaz` belleğe koyar).
 */
export async function cihazKimligi(): Promise<string> {
  const mevcut = await pushDepo.oku();
  if (mevcut.cihaz) return mevcut.cihaz;
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 32; i++) id += abc[Math.floor(Math.random() * abc.length)];
  await pushDepo.yaz({ ...pushDepo.al(), cihaz: id });
  return id;
}

// ---------------------------------------------------------------------
//  21.5 BİLDİRİM TERCİHLERİ (`sb:bildirim:tercih`) — NATIVE'E ÖZEL
// ---------------------------------------------------------------------
//  NE: kullanıcının profildeki Notifications kartında seçtikleri.
//  Şekil ucun `tercihSuz`u (api/_bildirim.js) ile BİREBİR; uç da aynı
//  varsayılanlara düşüyor, iki tarafta iki kural yok.
//
//  KAYNAK: 'evren' = analiz evrenindeki (`inUniverse !== false`) tüm
//  listeler; 'listeler' = yalnız bildirimi açık (`notify !== false`)
//  listeler. Sembol çözümü CİHAZDA yapılıyor (`bildirimSembolleri`),
//  uç yalnız sonucu saklıyor.
// ---------------------------------------------------------------------

export type BildirimSiklik = "anlik" | "1s" | "4s" | "gunluk";
export type BildirimKonu = "haber" | "hareket" | "makro" | "takvim";
export type BildirimKaynak = "evren" | "listeler";

export const BILDIRIM_SIKLIKLAR: readonly BildirimSiklik[] = ["anlik", "1s", "4s", "gunluk"];
export const BILDIRIM_KONULAR: readonly BildirimKonu[] = ["haber", "hareket", "makro", "takvim"];
/** Uçtaki `AZAMI_SEMBOL` ile AYNI tavan. */
export const AZAMI_BILDIRIM_SEMBOL = 60;

export type BildirimTercih = {
  /** Ana anahtar. `false` = bu cihaz sunucudan SİLİNİR. */
  acik: boolean;
  siklik: BildirimSiklik;
  konular: Record<BildirimKonu, boolean>;
  gundem: boolean;
  nabiz: boolean;
  kaynak: BildirimKaynak;
};

const TERCIH_BOS: BildirimTercih = {
  acik: true,
  siklik: "anlik",
  konular: { haber: true, hareket: true, makro: true, takvim: true },
  gundem: true,
  nabiz: true,
  kaynak: "evren",
};

function tercihSuzYerel(ham: unknown): { deger: BildirimTercih; budandi: boolean } {
  if (!nesneMi(ham)) {
    return { deger: { ...TERCIH_BOS, konular: { ...TERCIH_BOS.konular } }, budandi: ham != null };
  }
  const k = nesneMi(ham.konular) ? ham.konular : {};
  const konular = { ...TERCIH_BOS.konular };
  for (const ad of BILDIRIM_KONULAR) konular[ad] = k[ad] !== false;
  const siklik = BILDIRIM_SIKLIKLAR.includes(ham.siklik as BildirimSiklik)
    ? (ham.siklik as BildirimSiklik)
    : "anlik";
  return {
    deger: {
      acik: ham.acik !== false,
      siklik,
      konular,
      gundem: ham.gundem !== false,
      nabiz: ham.nabiz !== false,
      kaynak: ham.kaynak === "listeler" ? "listeler" : "evren",
    },
    budandi: ham.siklik != null && siklik !== ham.siklik,
  };
}

export const bildirimTercihDepo = turYap<BildirimTercih>(
  ANAHTARLAR.bildirimTercih,
  () => ({ ...TERCIH_BOS, konular: { ...TERCIH_BOS.konular } }),
  tercihSuzYerel,
);

export function useBildirimTercih(): BildirimTercih {
  return useTur(bildirimTercihDepo);
}

export function useBildirimTercihHazir(): boolean {
  return useTurHazir(bildirimTercihDepo);
}

/** Tercihin bir parçasını günceller (kalanı korunur). */
export async function bildirimTercihYaz(
  parca: Partial<Omit<BildirimTercih, "konular">> & { konular?: Partial<Record<BildirimKonu, boolean>> },
): Promise<boolean> {
  await bildirimTercihDepo.oku();
  const m = bildirimTercihDepo.al();
  return bildirimTercihDepo.yaz({
    ...m,
    ...parca,
    konular: { ...m.konular, ...(parca.konular ?? {}) },
  });
}

/**
 * Tercihteki KAYNAĞA göre bildirim sembollerini çözer.
 * ABD PİVOTU: BIST (`.IS`) öğeleri `evrenSemboller` ile AYNI gerekçeyle
 * gönderilmiyor. Tavan aşılırsa `budandi` — sessiz kırpma yok.
 */
export function bildirimSembolleri(kaynak: BildirimKaynak): {
  semboller: { s: string; p: Pazar }[];
  budandi: boolean;
} {
  const gorulen = new Set<string>();
  const semboller: { s: string; p: Pazar }[] = [];
  for (const l of listelerDepo.al()) {
    if (kaynak === "evren" ? l.inUniverse === false : l.notify === false) continue;
    for (const i of l.items) {
      const p = i.market === "BIST" || i.symbol.endsWith(".IS") ? "BIST" : "US";
      if (p === "BIST") continue;
      const a = p + ":" + i.symbol;
      if (gorulen.has(a)) continue;
      if (semboller.length >= AZAMI_BILDIRIM_SEMBOL) return { semboller, budandi: true };
      gorulen.add(a);
      semboller.push({ s: i.symbol, p });
    }
  }
  return { semboller, budandi: false };
}

// ---------------------------------------------------------------------
//  11. YATIRIM PROFİLİ (ANKET) — yalnız EKRAN AYARI
// ---------------------------------------------------------------------
//  NE: açılıştaki yedi soruluk anketin yanıtları. `pushDurum` ile aynı
//  kalıp: nesne türü, kendi süzgeci, kendi kancaları.
//
//  NEDEN MOTORA GİTMİYOR (DEĞİŞMEZ KURAL): kişiselleştirilmiş yatırım
//  tavsiyesi YASAK ve bu depo "native'de skor/gösterge matematiği yok"
//  kuralıyla çalışıyor. Profil yalnız GÖRÜNÜMÜ ayarlar:
//    • `vade`   → hangi vade penceresi önce açılır
//    • `temalar`→ tema aramasında hangi çipler önerilir
//    • `bildirimler` → hangi bildirim kutusu işaretli gelir
//  Skorun sayısı profille KAYMAZ; aynı sembol iki farklı profilde
//  AYNI bileşkeyi verir.
//
//  NEDEN `atlandi` AYRI BİR ALAN: "yanıtlamadı" ile "yanıtladı ama boş
//  bıraktı" aynı şey değil. Anket atlanırsa bir daha açılmaz ama
//  profil YOK sayılır — ölçülmeyen şey varsayılmaz.
// ---------------------------------------------------------------------

export type ProfilVade = "gunici" | "kisa" | "orta" | "uzun";
export type ProfilDeneyim = "yeni" | "orta" | "deneyimli";
export type ProfilDusus = "hepsi" | "birKismi" | "beklerim" | "eklerim";
export type ProfilTakip = "gunluk" | "haftalik" | "aylik";
export type ProfilPazar = "bist" | "abd" | "kripto" | "metal";
export type ProfilBildirim = "liste" | "gundem";

export type Profil = {
  /** Kayıt şeması sürümü. Soru kümesi değişirse artar. */
  surum: number;
  /** Anket sonuna kadar gidildi mi? */
  tamamlandi: boolean;
  /** "Atla" ile kapatıldı mı? (tamamlandı ile aynı anda true olmaz) */
  atlandi: boolean;
  /** Yanıt anı — ÇAĞIRAN verir (cihaz saati), depo üretmez. */
  ts: string | null;
  deneyim: ProfilDeneyim | null;
  vade: ProfilVade | null;
  dusus: ProfilDusus | null;
  takip: ProfilTakip | null;
  pazarlar: ProfilPazar[];
  /** Tema/sektör etiketleri — SÖZLÜK, eşik değil. */
  temalar: string[];
  bildirimler: ProfilBildirim[];
};

export const PROFIL_SURUM = 1;

const PROFIL_BOS: Profil = {
  surum: PROFIL_SURUM,
  tamamlandi: false,
  atlandi: false,
  ts: null,
  deneyim: null,
  vade: null,
  dusus: null,
  takip: null,
  pazarlar: [],
  temalar: [],
  bildirimler: [],
};

const PROFIL_VADELER: readonly ProfilVade[] = [
  "gunici",
  "kisa",
  "orta",
  "uzun",
];
const PROFIL_DENEYIMLER: readonly ProfilDeneyim[] = [
  "yeni",
  "orta",
  "deneyimli",
];
const PROFIL_DUSUSLER: readonly ProfilDusus[] = [
  "hepsi",
  "birKismi",
  "beklerim",
  "eklerim",
];
const PROFIL_TAKIPLER: readonly ProfilTakip[] = ["gunluk", "haftalik", "aylik"];
const PROFIL_PAZARLAR: readonly ProfilPazar[] = [
  "bist",
  "abd",
  "kripto",
  "metal",
];
const PROFIL_BILDIRIMLER: readonly ProfilBildirim[] = ["liste", "gundem"];

/** Kümeye ait mi? Değilse `null` — uydurulmuş varsayılan YOK. */
function kumeden<T extends string>(ham: unknown, kume: readonly T[]): T | null {
  if (typeof ham !== "string") return null;
  return (kume as readonly string[]).includes(ham) ? (ham as T) : null;
}

/** Kümeye ait metinlerin tekilleştirilmiş dizisi. */
function kumeDizi<T extends string>(ham: unknown, kume: readonly T[]): T[] {
  if (!Array.isArray(ham)) return [];
  const cikti: T[] = [];
  for (const x of ham) {
    const v = kumeden(x, kume);
    if (v != null && !cikti.includes(v)) cikti.push(v);
  }
  return cikti;
}

function profilSuz(ham: unknown): { deger: Profil; budandi: boolean } {
  if (!nesneMi(ham)) {
    return { deger: { ...PROFIL_BOS }, budandi: ham != null };
  }
  const o = ham as Record<string, unknown>;
  const deneyim = kumeden(o.deneyim, PROFIL_DENEYIMLER);
  const vade = kumeden(o.vade, PROFIL_VADELER);
  const dusus = kumeden(o.dusus, PROFIL_DUSUSLER);
  const takip = kumeden(o.takip, PROFIL_TAKIPLER);
  const pazarlar = kumeDizi(o.pazarlar, PROFIL_PAZARLAR);
  const bildirimler = kumeDizi(o.bildirimler, PROFIL_BILDIRIMLER);
  const temalar = Array.isArray(o.temalar)
    ? o.temalar
        .filter((x): x is string => typeof x === "string" && x.trim() !== "")
        .map((x) => x.trim())
        .filter((x, i, d) => d.indexOf(x) === i)
    : [];
  const hamTs = typeof o.ts === "string" ? o.ts.trim() : "";
  const budandi =
    (o.deneyim != null && deneyim == null) ||
    (o.vade != null && vade == null) ||
    (o.dusus != null && dusus == null) ||
    (o.takip != null && takip == null) ||
    (Array.isArray(o.pazarlar) && o.pazarlar.length !== pazarlar.length) ||
    (Array.isArray(o.temalar) && o.temalar.length !== temalar.length) ||
    (Array.isArray(o.bildirimler) &&
      o.bildirimler.length !== bildirimler.length);
  return {
    deger: {
      surum:
        typeof o.surum === "number" && Number.isFinite(o.surum)
          ? o.surum
          : PROFIL_SURUM,
      tamamlandi: o.tamamlandi === true,
      atlandi: o.atlandi === true,
      ts: hamTs === "" ? null : hamTs,
      deneyim,
      vade,
      dusus,
      takip,
      pazarlar,
      temalar,
      bildirimler,
    },
    budandi,
  };
}

export const profilDepo = turYap<Profil>(
  ANAHTARLAR.profil,
  () => ({ ...PROFIL_BOS }),
  profilSuz,
);

/** Kaydı cihazdan okur. `depoBaslat` ÇAĞIRMIYOR (web türü değil). */
export function profilYukle(): Promise<Profil> {
  return profilDepo.oku();
}

export function useProfil(): Profil {
  return useTur(profilDepo);
}

export function useProfilHazir(): boolean {
  return useTurHazir(profilDepo);
}

/**
 * Anket ekranı daha önce karara bağlandı mı? `false` = ne tamamlandı
 * ne atlandı → açılışta anket gösterilir.
 */
export function profilKararVerildiMi(p: Profil): boolean {
  return p.tamamlandi || p.atlandi;
}

/** Tüm yanıtları yazar. `ts` ÇAĞIRANDAN gelir (cihaz saati). */
export function profilYaz(
  yanitlar: Partial<Profil>,
  ts: string | null,
): Promise<boolean> {
  const mevcut = profilDepo.al();
  return profilDepo.yaz({
    ...mevcut,
    ...yanitlar,
    surum: PROFIL_SURUM,
    ts,
  });
}

/** "Atla" — kayıt açılır ama hiçbir yanıt varsayılmaz. */
export function profilAtla(ts: string | null): Promise<boolean> {
  return profilDepo.yaz({ ...PROFIL_BOS, atlandi: true, ts });
}

/** Anketi yeniden açmak için kaydı siler. */
export function profilSifirla(): Promise<boolean> {
  return profilDepo.temizle();
}

/**
 * Ekranın açılış vadesi. Profil yoksa motorun native varsayılanı
 * (`orta`) — uydurma değil, bugün zaten kullanılan değer.
 */
export function profilVade(p: Profil): ProfilVade {
  return p.vade ?? "orta";
}

// Bilgi amaçlıdır, yatırım tavsiyesi değildir.
