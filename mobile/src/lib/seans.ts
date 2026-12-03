// =====================================================================
//  NYSE SEANS SAATİ (ET) — saf zaman hesabı           (Konsept B / native)
// ---------------------------------------------------------------------
//  NE: "şu an New York'ta saat kaç ve seans hangi evrede?" sorusunu
//  cihaz saatinden yanıtlar. Seans ufku (SeansUfku) bunu çizer.
//
//  NEDEN Intl YOK: Hermes'te `timeZone: 'America/New_York'` güvenilir
//  değil (bkz. format.ts başlığı). ABD yaz saati kuralı sabit ve kısa:
//  Mart'ın 2. pazarı 02:00 yerel → Kasım'ın 1. pazarı 02:00 yerel.
//  UTC'de karşılığı: başlangıç 07:00Z, bitiş 06:00Z.
//
//  NEDEN TATİL LİSTESİ SERT KODLU: NYSE tam-gün tatilleri ve erken
//  kapanışları kural-türevli; ücretsiz ve istemciden çağrılabilir resmi
//  bir uç yok. Liste 2026-2027'yi kapsar; dışındaki yıllarda `tatil`
//  bilgisi `bilinmiyor` döner ve ekran evre sözcüğünü BASMAZ (yanlış
//  "Market open" yazmaktansa susmak).
//  DOĞRULANDI (2026-12-03): NYSE Group 2026-2028 tatil/erken kapanış
//  duyurusu (2025-12-23) ile 2026-2027 satırları birebir aynı.
//
//  Skor/gösterge matematiği DEĞİL — yalnız saat.
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

/** Ufuk ekseni: 04:00 (seans öncesi açılış) → 20:00 (seans sonrası kapanış). */
export const UFUK_BAS = 4 * 60;
export const UFUK_BIT = 20 * 60;
export const SEANS_ACILIS = 9 * 60 + 30;
export const SEANS_KAPANIS = 16 * 60;
/** Erken kapanış günlerinde normal seans 13:00'te biter. */
const ERKEN_KAPANIS = 13 * 60;

export type SeansEvresi = 'kapali' | 'oncesi' | 'acik' | 'sonrasi' | 'tatil' | 'haftasonu';

export type SeansDurumu = {
  /** ET duvar saati, gece yarısından dakika (0-1439). */
  dakika: number;
  /** ET takvim günü, YYYY-MM-DD. */
  gun: string;
  /** 0 = pazar … 6 = cumartesi (ET). */
  haftaGunu: number;
  /** Bugünün normal seans kapanışı (dakika) — erken kapanışta 13:00. */
  kapanis: number;
  evre: SeansEvresi;
  /** Tatil listesi bu yılı kapsamıyorsa true; evre sözcüğü basılmaz. */
  bilinmiyor: boolean;
};

// NYSE 2026-2027 — tam gün kapalı.
const TATIL = new Set<string>([
  '2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25',
  '2026-06-19', '2026-07-03', '2026-09-07', '2026-11-26', '2026-12-25',
  '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31',
  '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24',
]);
// Erken kapanış (13:00 ET).
const ERKEN = new Set<string>(['2026-11-27', '2026-12-24', '2027-11-26']);
const KAPSANAN_YILLAR = new Set<number>([2026, 2027]);

/** Ayın n. pazarının UTC gün numarası (1-31). */
function nPazar(yil: number, ay0: number, n: number): number {
  const ilkGunHafta = new Date(Date.UTC(yil, ay0, 1)).getUTCDay();
  const ilkPazar = 1 + ((7 - ilkGunHafta) % 7);
  return ilkPazar + (n - 1) * 7;
}

/** Verilen UTC anında ABD Doğu saati yaz saatinde mi? */
export function etYazSaati(ms: number): boolean {
  const yil = new Date(ms).getUTCFullYear();
  const bas = Date.UTC(yil, 2, nPazar(yil, 2, 2), 7);
  const bit = Date.UTC(yil, 10, nPazar(yil, 10, 1), 6);
  return ms >= bas && ms < bit;
}

const iki = (n: number) => (n < 10 ? '0' : '') + n;

/** Cihaz saatinden (UTC ms) NYSE seans durumunu çıkarır. */
export function seansDurumu(ms: number = Date.now()): SeansDurumu {
  const ofsetSaat = etYazSaati(ms) ? -4 : -5;
  const et = new Date(ms + ofsetSaat * 3600_000);
  const yil = et.getUTCFullYear();
  const gun = `${yil}-${iki(et.getUTCMonth() + 1)}-${iki(et.getUTCDate())}`;
  const dakika = et.getUTCHours() * 60 + et.getUTCMinutes();
  const haftaGunu = et.getUTCDay();
  const bilinmiyor = !KAPSANAN_YILLAR.has(yil);
  const kapanis = ERKEN.has(gun) ? ERKEN_KAPANIS : SEANS_KAPANIS;

  let evre: SeansEvresi;
  if (haftaGunu === 0 || haftaGunu === 6) evre = 'haftasonu';
  else if (TATIL.has(gun)) evre = 'tatil';
  else if (dakika < UFUK_BAS || dakika >= UFUK_BIT) evre = 'kapali';
  else if (dakika < SEANS_ACILIS) evre = 'oncesi';
  else if (dakika < kapanis) evre = 'acik';
  else evre = 'sonrasi';

  return { dakika, gun, haftaGunu, kapanis, evre, bilinmiyor };
}

/** "9:30" biçimi — ET duvar saati, 24 saat, baştaki sıfır yok (önizlemeyle aynı). */
export function etSaatMetni(dakika: number): string {
  return `${Math.floor(dakika / 60)}:${iki(dakika % 60)}`;
}
