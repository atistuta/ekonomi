// Native push istemcisi (isci tarafi) — yalniz /api/bildirim ucunu cagirir.
// Jetonlari ve cihaz tercihlerini UC tutar; isci jeton GORMEZ, Expo'ya
// dogrudan istek ATMAZ. Senkron kodu YOK, ntfy YOK.
//
// Sozlesme (ikisi de SIRLI — `x-push-secret` basligi):
//   GET  {BASE}/api/bildirim?mod=semboller
//        → { cihaz:<number>, semboller:[{s,p}] }   (tum cihazlarin birlesimi)
//   POST {BASE}/api/bildirim?mod=dagit   govde: { ogeler:[Oge] }
//        → { ok, cihaz, oge, gonderildi, elendi }
//   Oge = { id, tur:'haber'|'hareket'|'makro'|'takvim'|'gundem'|'nabiz',
//           sembol?, pazar?, url?, oncelik:'normal'|'high',
//           metin:{ en:{baslik,mesaj}, tr:{baslik,mesaj} } }
// Her cihazin tercihine (konu, kaynak, siklik) gore filtreleme ve ozet
// kuyrugu UCTA yapilir. Isci her turda `dagit` cagirir — oge yoksa bile:
// vadesi gelen ozetler o cagrida gider.
//
// GUVENLIK: PUSH_SECRET asla loglanmaz — ne tam, ne kismi, ne uzunlugu. Sir
// yalniz BASLIKTA gider, URL/query'ye GIRMEZ.

const PUSH_SECRET = process.env.PUSH_SECRET;
const BASE = process.env.PUSH_BASE || 'https://day-starter.vercel.app';

const ZAMAN_ASIMI_MS = 25000; // dagitim tum cihazlara gider; uc 30 sn sinirli
const BEKLE_MS       = 1500;

let sirUyarisiVerildi = false;
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

function gizle(metin) {
  let s = (metin == null ? '' : String(metin));
  if (PUSH_SECRET && PUSH_SECRET.length >= 4) s = s.split(PUSH_SECRET).join('[gizli]');
  s = s.replace(/x-push-secret.*/gi, 'x-push-secret: [gizli]');
  return s.slice(0, 200);
}

function sirVar() {
  if (PUSH_SECRET) return true;
  if (!sirUyarisiVerildi) {
    sirUyarisiVerildi = true;
    console.log('push: PUSH_SECRET tanimsiz → push atlaniyor (bir kez uyarilir).');
  }
  return false;
}

async function cagir(mod, govde) {
  const kes = AbortSignal.timeout ? AbortSignal.timeout(ZAMAN_ASIMI_MS) : undefined;
  const r = await fetch(`${BASE}/api/bildirim?mod=${mod}`, {
    method: govde ? 'POST' : 'GET',
    headers: {
      ...(govde ? { 'Content-Type': 'application/json' } : {}),
      'x-push-secret': PUSH_SECRET,
      'User-Agent': 'sabah-bulteni-worker',
    },
    body: govde ? JSON.stringify(govde) : undefined,
    signal: kes,
  });
  let j = null;
  const ham = await r.text().catch(() => '');
  try { j = ham ? JSON.parse(ham) : null; } catch { /* JSON degil */ }
  return { durum: r.status, ok: r.ok, j };
}

async function denemeli(mod, govde) {
  let sebep = 'ag';
  for (let deneme = 1; deneme <= 2; deneme++) {
    let c;
    try {
      c = await cagir(mod, govde);
    } catch (e) {
      sebep = 'ag';
      if (deneme === 1) { await bekle(BEKLE_MS); continue; }
      console.error(`push(${mod}): ag hatasi →`, gizle(e && e.message));
      return null;
    }
    if (c.ok && c.j) return c.j;
    sebep = (c.j && c.j.error) ? String(c.j.error) : `http_${c.durum}`;
    const gecici = c.durum === 429 || c.durum >= 500;
    if (!gecici || deneme === 2) {
      console.error(`push(${mod}): basarisiz (${c.durum}) →`, gizle(sebep));
      return null;
    }
    await bekle(BEKLE_MS);
  }
  return null;
}

/**
 * Kayitli cihazlarin izledigi semboller (birlesim).
 * @returns {Promise<{cihaz:number, semboller:Array<{s:string,p:string}>}|null>}
 *   `null` = olculemedi (sir yok / ag / uc hatasi) — bos liste ile KARISTIRILMAZ.
 */
export async function semboller() {
  if (!sirVar()) return null;
  const j = await denemeli('semboller', null);
  if (!j || !Array.isArray(j.semboller)) return null;
  return { cihaz: Number(j.cihaz) || 0, semboller: j.semboller };
}

/**
 * Ogeleri uca birakir; uc her cihazin tercihine gore dagitir.
 * @returns {Promise<{ok:true,gonderildi:number,elendi:number}|{ok:false}>}
 */
export async function dagit(ogeler) {
  if (!sirVar()) return { ok: false };
  const j = await denemeli('dagit', { ogeler: Array.isArray(ogeler) ? ogeler : [] });
  if (!j || !j.ok) return { ok: false };
  return { ok: true, gonderildi: Number(j.gonderildi) || 0, elendi: Number(j.elendi) || 0 };
}

/** Bilgi notu — her bildirimde degil, uygulama icinde gosterilir. */
export const UYARI = 'Bilgi amaçlıdır, yatırım tavsiyesi değildir.';
