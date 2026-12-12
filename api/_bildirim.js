// =====================================================================
//  /api/bildirim — CİHAZ BAŞINA TERCİHLİ NATIVE PUSH
//                                            (taşıyıcı · ELLE YAZILMIŞTIR)
// ---------------------------------------------------------------------
//  MODEL: her telefon BİR KAYIT. Senkron kodu YOK, ntfy YOK. Kullanıcı
//  iOS izin sorusuna "evet" dediği an uygulama rastgele bir cihaz
//  kimliği üretir ve tercihleriyle birlikte buraya yazar.
//
//  UÇLAR
//   (1) KAYIT  — `POST ?mod=kayit`  {cihaz, token, platform, dil,
//                tercih, semboller}  · telefon yazar (sırsız, hız sınırlı)
//   (2) SİL    — `POST ?mod=sil`    {cihaz}  · telefon kaydını kaldırır
//   (3) DURUM  — `GET  ?mod=durum&cihaz=` · {kayitli, updatedAt}
//   (4) SEMBOL — `GET  ?mod=semboller` · SIRLI · işçi hangi sembolleri
//                tarayacağını öğrenir (tüm cihazların birleşimi)
//   (5) DAĞIT  — `POST ?mod=dagit`  {ogeler:[...]} · SIRLI · işçi her
//                turda çağırır (öğe yoksa bile — vadesi gelen özetler
//                bu çağrıda gönderilir)
//
//  TERCİH (cihaz başına)
//   acik    — ana anahtar
//   siklik  — 'anlik' | '1s' | '4s' | 'gunluk'  (anlık değilse öğeler
//             kuyruğa girer, süre dolunca TEK özet bildirimi gider)
//   konular — {haber, hareket, makro, takvim}
//   gundem, nabiz — genel gündem / Nabız (makro duruş) haberleri
//   kaynak  — 'evren' | 'listeler'  (bilgi amaçlı saklanır; SEMBOL
//             LİSTESİNİ istemci çözer ve `semboller` alanında yollar)
//
//  NEDEN `api/*.js` DEĞİL: Vercel Hobby 12 fonksiyon sınırı DOLU. Bu
//  dosya `_` önekli; `/api/bildirim` rewrite ile proxy'ye, proxy buraya.
//
//  JETON GERİ DÖNDÜRÜLMEZ — hiçbir yolda. SIR LOGLANMAZ: `PUSH_SECRET`
//  ne tam, ne kısmi, ne uzunluğu olarak hiçbir yere yazılmıyor.
//
//  HESAP YOK: eşik/ağırlık/formül yok. Bildirim metni İŞÇİNİN yazdığı
//  metin; burada yalnız özet başlığı (sayaç cümlesi) kuruluyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { kv } from '@vercel/kv';

export const ROTA = 'bildirim';

/** Expo push servisinin toplu gönderim ucu. Sabit, istemciden GELMEZ. */
export const IZINLI_KONAK = Object.freeze(['exp.host']);
const EXPO_UC = 'https://exp.host/--/api/v2/push/send';

const EXPO_PARCA = 100;
const EXPO_ZAMAN_ASIMI_MS = 10000;

/** Bir cihazın bildirim alacağı en çok sembol (evren dahil). */
export const AZAMI_SEMBOL = 60;
/** Özet kuyruğunda tutulan en çok öğe. */
export const AZAMI_KUYRUK = 30;
/** Anlık modda bir turda cihaz başına en çok bildirim (fazlası özetlenir). */
export const AZAMI_ANLIK = 4;
/** Bir dağıtım çağrısında en çok öğe. */
const AZAMI_OGE = 200;
/** Bu kadar süre tazelenmeyen kayıt düşer (uygulama silinmiş sayılır). */
const BAYAT_MS = 90 * 24 * 3600 * 1000;

const SET_ANAHTAR = 'push:cihazlar';
export function cihazAnahtari(id) { return `push:cihaz:${id}`; }

export const SIKLIK_MS = Object.freeze({
  anlik: 0,
  '1s': 3600 * 1000,
  '4s': 4 * 3600 * 1000,
  gunluk: 24 * 3600 * 1000,
});
export const KONULAR = Object.freeze(['haber', 'hareket', 'makro', 'takvim']);
const TURLER = Object.freeze([...KONULAR, 'gundem', 'nabiz']);

// --- hız sınırı (bellek içi; örnek başına) ----------------------------
const HIZ_PENCERE_MS  = 60000;
const HIZ_TAVAN       = 20;
const HIZ_AZAMI_GIRDI = 500;
const _hizSayac = new Map();

function istemciKimligi(req, rota) {
  const h = (req && req.headers) || {};
  const xff = String(h['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = xff
    || String(h['x-real-ip'] || '').trim()
    || String((req && req.socket && req.socket.remoteAddress) || '').trim()
    || 'bilinmeyen';
  return rota + '|' + ip;
}

function hizAsildi(kimlik, simdi = Date.now()) {
  if (_hizSayac.size > HIZ_AZAMI_GIRDI) {
    for (const [k, v] of _hizSayac) if (v.bitis <= simdi) _hizSayac.delete(k);
  }
  const kayit = _hizSayac.get(kimlik);
  if (!kayit || kayit.bitis <= simdi) {
    _hizSayac.set(kimlik, { sayi: 1, bitis: simdi + HIZ_PENCERE_MS });
    return false;
  }
  kayit.sayi += 1;
  return kayit.sayi > HIZ_TAVAN;
}

// --- doğrulama (SAF) ---------------------------------------------------

/** Cihaz kimliği: istemcinin ürettiği rastgele dizge (tahmin edilemez). */
export function cihazGecerli(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_\-]{16,64}$/.test(id);
}

/** Expo jeton biçimi (iki biçim de geçerli). */
export function jetonGecerli(t) {
  return typeof t === 'string'
    && /^Expo(nent)?PushToken\[[A-Za-z0-9_\-]{10,120}\]$/.test(t);
}

export function sembolSuz(s) {
  if (typeof s !== 'string') return null;
  const t = s.trim().toUpperCase();
  return /^[A-Z0-9][A-Z0-9.\-]{0,11}$/.test(t) ? t : null;
}

const IZINLI_PAZAR = Object.freeze(['BIST', 'US']);
export function pazarSuz(p) {
  const s = String(p || '').trim().toUpperCase();
  return IZINLI_PAZAR.includes(s) ? s : null;
}

const IZINLI_PLATFORM = Object.freeze(['ios', 'android']);
export function platformSuz(p) {
  const s = String(p || '').toLowerCase();
  return IZINLI_PLATFORM.includes(s) ? s : null;
}

export function dilSuz(d) {
  return d === 'tr' ? 'tr' : 'en';
}

/** Tercihleri normalize eder. Eksik alan → güvenli varsayılan. */
export function tercihSuz(t) {
  const g = t && typeof t === 'object' ? t : {};
  const k = g.konular && typeof g.konular === 'object' ? g.konular : {};
  const konular = {};
  for (const ad of KONULAR) konular[ad] = k[ad] !== false;
  return {
    acik: g.acik !== false,
    siklik: Object.prototype.hasOwnProperty.call(SIKLIK_MS, g.siklik) ? g.siklik : 'anlik',
    konular,
    gundem: g.gundem !== false,
    nabiz: g.nabiz !== false,
    kaynak: g.kaynak === 'listeler' ? 'listeler' : 'evren',
  };
}

/** `[{s,p}]` → tekilleştirilmiş, doğrulanmış, tavanlı liste. */
export function sembollerSuz(liste) {
  if (!Array.isArray(liste)) return [];
  const gorulen = new Set();
  const cikti = [];
  for (const x of liste) {
    const s = sembolSuz(x && x.s);
    const p = pazarSuz(x && x.p);
    if (!s || !p) continue;
    const a = `${p}:${s}`;
    if (gorulen.has(a)) continue;
    gorulen.add(a);
    cikti.push({ s, p });
    if (cikti.length >= AZAMI_SEMBOL) break;
  }
  return cikti;
}

function metinSuz(m) {
  if (!m || typeof m !== 'object') return null;
  const baslik = String(m.baslik || '').trim().slice(0, 120);
  const mesaj = String(m.mesaj || '').trim().slice(0, 400);
  return baslik && mesaj ? { baslik, mesaj } : null;
}

/** İşçinin yolladığı öğeyi doğrular; geçersizse `null`. */
export function ogeSuz(o) {
  if (!o || typeof o !== 'object') return null;
  const id = String(o.id || '').slice(0, 200);
  if (!id || !TURLER.includes(o.tur)) return null;
  const metin = o.metin && typeof o.metin === 'object' ? o.metin : {};
  const en = metinSuz(metin.en);
  const tr = metinSuz(metin.tr);
  if (!en && !tr) return null;
  const url = typeof o.url === 'string' && /^https:\/\//.test(o.url) ? o.url.slice(0, 400) : null;
  return {
    id,
    tur: o.tur,
    sembol: sembolSuz(o.sembol),
    pazar: pazarSuz(o.pazar),
    metin: { en: en || tr, tr: tr || en },
    url,
    oncelik: o.oncelik === 'high' ? 'high' : 'normal',
  };
}

/** Bu öğe bu cihazın tercihine uyuyor mu? SAF. */
export function ogeEslesir(kayit, oge) {
  const t = tercihSuz(kayit && kayit.tercih);
  if (!t.acik) return false;
  if (oge.tur === 'gundem') return t.gundem;
  if (oge.tur === 'nabiz') return t.nabiz;
  if (!t.konular[oge.tur]) return false;
  if (oge.tur === 'haber' || oge.tur === 'hareket') {
    if (!oge.sembol) return false;
    const liste = Array.isArray(kayit.semboller) ? kayit.semboller : [];
    return liste.some((x) => x.s === oge.sembol && (!oge.pazar || x.p === oge.pazar));
  }
  return true; // makro, takvim
}

const OZET_METNI = Object.freeze({
  en: (n) => (n === 1 ? 'PROcess · 1 update' : `PROcess · ${n} updates`),
  tr: (n) => `PROcess · ${n} yeni gelişme`,
});
const FAZLASI_METNI = Object.freeze({
  en: (n) => `+${n} more`,
  tr: (n) => `+${n} daha`,
});

function ozetKur(dil, ogeler) {
  const basliklar = ogeler.slice(0, 3).map((o) => o.metin[dil].baslik);
  let mesaj = basliklar.join(' · ');
  if (ogeler.length > 3) mesaj += ` · ${FAZLASI_METNI[dil](ogeler.length - 3)}`;
  return { baslik: OZET_METNI[dil](ogeler.length), mesaj: mesaj.slice(0, 400), veri: null, oncelik: 'normal' };
}

function tekilKur(dil, o) {
  const veri = {};
  if (o.url) veri.url = o.url;
  if (o.sembol) veri.sembol = o.sembol;
  if (o.pazar) veri.pazar = o.pazar;
  return {
    baslik: o.metin[dil].baslik,
    mesaj: o.metin[dil].mesaj,
    veri: Object.keys(veri).length ? veri : null,
    oncelik: o.oncelik,
  };
}

/**
 * Bir cihaz için dağıtım planı. SAF: ağ/KV yok.
 * Döner: { mesajlar:[{baslik,mesaj,veri,oncelik}], kayit: yeniKayit, degisti }
 */
export function dagitimPlani(kayit, ogeler, simdi = Date.now()) {
  const t = tercihSuz(kayit.tercih);
  const dil = dilSuz(kayit.dil);
  const eslesen = t.acik ? ogeler.filter((o) => ogeEslesir(kayit, o)) : [];
  const mesajlar = [];
  let yeni = kayit;
  let degisti = false;

  if (t.siklik === 'anlik') {
    if (eslesen.length <= AZAMI_ANLIK) {
      for (const o of eslesen) mesajlar.push(tekilKur(dil, o));
    } else {
      for (const o of eslesen.slice(0, AZAMI_ANLIK - 1)) mesajlar.push(tekilKur(dil, o));
      mesajlar.push(ozetKur(dil, eslesen.slice(AZAMI_ANLIK - 1)));
    }
    if (mesajlar.length) { yeni = { ...yeni, sonGonderim: simdi }; degisti = true; }
    // Anlık moda dönmüş cihazda eski kuyruk kalmasın.
    if (Array.isArray(kayit.kuyruk) && kayit.kuyruk.length) {
      yeni = { ...yeni, kuyruk: [] }; degisti = true;
    }
    return { mesajlar, kayit: yeni, degisti };
  }

  // Özet modu: kuyruğa ekle (id ile tekil), süresi dolduysa tek özet.
  let kuyruk = Array.isArray(kayit.kuyruk) ? kayit.kuyruk.slice() : [];
  if (eslesen.length) {
    const varOlan = new Set(kuyruk.map((o) => o.id));
    for (const o of eslesen) if (!varOlan.has(o.id)) { kuyruk.push(o); varOlan.add(o.id); }
    kuyruk = kuyruk.slice(-AZAMI_KUYRUK);
    degisti = true;
  }
  const son = kayit.sonGonderim || kayit.olusturma || 0;
  if (kuyruk.length && simdi - son >= SIKLIK_MS[t.siklik]) {
    mesajlar.push(kuyruk.length === 1 ? tekilKur(dil, kuyruk[0]) : ozetKur(dil, kuyruk));
    return { mesajlar, kayit: { ...kayit, kuyruk: [], sonGonderim: simdi }, degisti: true };
  }
  if (degisti) yeni = { ...kayit, kuyruk };
  return { mesajlar, kayit: yeni, degisti };
}

// --- CORS ------------------------------------------------------------
const URETIM_KAYNAK = 'https://day-starter.vercel.app';
const URETIM_KAYNAK_2 = 'https://processapp.vercel.app'; // PROcess adı (2026-12-12), aynı proje

export function kaynakIzinli(origin) {
  if (origin === URETIM_KAYNAK || origin === URETIM_KAYNAK_2) return true;
  return /^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d{1,5})?$/.test(origin);
}

function setCORS(res, origin) {
  res.setHeader('Vary', 'Origin');
  if (origin && kaynakIzinli(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-push-secret');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function govdeOku(req) {
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return null; }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body;
}

/** Sır karşılaştırması. Sırrın kendisi HİÇBİR yere yazılmıyor. */
function sirDogru(req) {
  const beklenen = process.env.PUSH_SECRET;
  if (!beklenen) return false;
  const gelen = String((req.headers && req.headers['x-push-secret']) || '');
  return gelen.length === beklenen.length && gelen === beklenen;
}

/**
 * Expo'ya toplu gönderim. Girdi: `[{to, baslik, mesaj, veri, oncelik}]`.
 * Döner: { ok, basarili, olu: Set<token> } — `olu` = DeviceNotRegistered.
 */
async function expoGonder(paket) {
  const olu = new Set();
  let basarili = 0;
  let hata = false;
  for (let i = 0; i < paket.length; i += EXPO_PARCA) {
    const parca = paket.slice(i, i + EXPO_PARCA);
    const govde = parca.map((m) => ({
      to: m.to,
      title: m.baslik,
      body: m.mesaj,
      sound: 'default',
      priority: m.oncelik === 'high' ? 'high' : 'normal',
      ...(m.veri ? { data: m.veri } : {}),
    }));
    const kontrol = new AbortController();
    const timer = setTimeout(() => kontrol.abort(), EXPO_ZAMAN_ASIMI_MS);
    let yanit;
    try {
      const r = await fetch(EXPO_UC, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Accept-Encoding': 'gzip, deflate',
        },
        body: JSON.stringify(govde),
        signal: kontrol.signal,
      });
      clearTimeout(timer);
      if (!r.ok) { hata = true; continue; }
      yanit = await r.json();
    } catch {
      clearTimeout(timer);
      hata = true;
      continue;
    }
    const fisler = Array.isArray(yanit && yanit.data) ? yanit.data : [];
    fisler.forEach((fis, j) => {
      if (fis && fis.status === 'ok') { basarili += 1; return; }
      const sebep = fis && fis.details && fis.details.error;
      if (sebep === 'DeviceNotRegistered' && parca[j]) olu.add(parca[j].to);
    });
  }
  return { ok: !hata || basarili > 0, basarili, olu };
}

async function tumKayitlar() {
  const idler = (await kv.smembers(SET_ANAHTAR)) || [];
  const kayitlar = [];
  for (let i = 0; i < idler.length; i += 100) {
    const dilim = idler.slice(i, i + 100);
    const degerler = await kv.mget(...dilim.map(cihazAnahtari));
    dilim.forEach((id, j) => kayitlar.push({ id, kayit: (degerler && degerler[j]) || null }));
  }
  return kayitlar;
}

async function cihazSil(id) {
  try { await kv.del(cihazAnahtari(id)); } catch { /* sonraki turda */ }
  try { await kv.srem(SET_ANAHTAR, id); } catch { /* sonraki turda */ }
}

export async function bildirimHandler(req, res) {
  const origin = String((req.headers && req.headers.origin) || '');
  setCORS(res, origin);
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const mod = String((req.query && req.query.mod) || '').trim();

  // --- SIRLI UÇLAR (işçi) — sır kapısı ÖNCE basıyor -----------------
  if (mod === 'semboller' || mod === 'dagit') {
    if (!sirDogru(req)) { res.status(401).json({ error: 'yetki_yok' }); return; }
    if (mod === 'dagit' && req.method !== 'POST') {
      res.status(405).json({ error: 'method_not_allowed' });
      return;
    }

    let kayitlar;
    try { kayitlar = await tumKayitlar(); }
    catch { res.status(502).json({ error: 'kv_yok' }); return; }
    const simdi = Date.now();

    if (mod === 'semboller') {
      const birlesim = new Map();
      let cihaz = 0;
      for (const { kayit } of kayitlar) {
        if (!kayit) continue;
        const t = tercihSuz(kayit.tercih);
        if (!t.acik) continue;
        cihaz += 1;
        if (!t.konular.haber && !t.konular.hareket) continue;
        for (const x of sembollerSuz(kayit.semboller)) birlesim.set(`${x.p}:${x.s}`, x);
      }
      res.status(200).json({ cihaz, semboller: [...birlesim.values()] });
      return;
    }

    // mod === 'dagit'
    const govde = govdeOku(req) || {};
    const ogeler = (Array.isArray(govde.ogeler) ? govde.ogeler : [])
      .slice(0, AZAMI_OGE).map(ogeSuz).filter(Boolean);

    const paket = [];
    const yazilacak = [];
    const bayat = [];
    for (const { id, kayit } of kayitlar) {
      if (!kayit || !jetonGecerli(kayit.token)) { bayat.push(id); continue; }
      if (simdi - (kayit.updatedAt || 0) > BAYAT_MS) { bayat.push(id); continue; }
      const plan = dagitimPlani(kayit, ogeler, simdi);
      for (const m of plan.mesajlar) paket.push({ ...m, to: kayit.token, cihaz: id });
      if (plan.degisti) yazilacak.push({ id, kayit: plan.kayit });
    }

    const sonuc = paket.length
      ? await expoGonder(paket)
      : { ok: true, basarili: 0, olu: new Set() };
    const oluIdler = new Set(paket.filter((m) => sonuc.olu.has(m.to)).map((m) => m.cihaz));

    for (const { id, kayit } of yazilacak) {
      if (oluIdler.has(id)) continue;
      try { await kv.set(cihazAnahtari(id), kayit); } catch { /* sonraki turda */ }
    }
    for (const id of [...bayat, ...oluIdler]) await cihazSil(id);

    res.status(sonuc.ok ? 200 : 502).json({
      ok: sonuc.ok,
      cihaz: kayitlar.length,
      oge: ogeler.length,
      gonderildi: sonuc.basarili,
      elendi: bayat.length + oluIdler.size,
    });
    return;
  }

  // --- DURUM -----------------------------------------------------------
  if (req.method === 'GET') {
    if (mod !== 'durum') { res.status(400).json({ error: 'mod_yok' }); return; }
    const id = String((req.query && req.query.cihaz) || '');
    if (!cihazGecerli(id)) { res.status(400).json({ error: 'bad_cihaz' }); return; }
    let kayit;
    try { kayit = await kv.get(cihazAnahtari(id)); }
    catch { res.status(502).json({ error: 'kv_yok' }); return; }
    // JETON DÖNMÜYOR. Kayıt yoksa `updatedAt` `null` (0 BASILMAZ).
    res.status(200).json({ kayitli: !!kayit, updatedAt: (kayit && kayit.updatedAt) || null });
    return;
  }

  // --- KAYIT / SİL (telefon) -----------------------------------------
  if (mod !== 'kayit' && mod !== 'sil') { res.status(400).json({ error: 'mod_yok' }); return; }
  if (origin && !kaynakIzinli(origin)) {
    res.status(403).json({ error: 'origin_not_allowed' });
    return;
  }
  if (hizAsildi(istemciKimligi(req, 'push-kayit'))) {
    res.status(429).json({ error: 'rate_limited' });
    return;
  }

  const govde = govdeOku(req);
  const id = govde && typeof govde.cihaz === 'string' ? govde.cihaz : '';
  if (!cihazGecerli(id)) { res.status(400).json({ error: 'bad_cihaz' }); return; }

  if (mod === 'sil') {
    try {
      await kv.del(cihazAnahtari(id));
      await kv.srem(SET_ANAHTAR, id);
    } catch { res.status(502).json({ error: 'kv_yok' }); return; }
    res.status(200).json({ ok: true });
    return;
  }

  const jeton = typeof govde.token === 'string' ? govde.token.trim() : '';
  if (!jeton) { res.status(400).json({ error: 'jeton_yok' }); return; }
  if (!jetonGecerli(jeton)) {
    // Gövde JETONU YANSITMIYOR — biçim adı veriliyor, değer verilmiyor.
    res.status(400).json({ error: 'bad_jeton', bicim: 'ExponentPushToken[...]' });
    return;
  }

  let eski;
  try { eski = await kv.get(cihazAnahtari(id)); }
  catch { res.status(502).json({ error: 'kv_yok' }); return; }

  const simdi = Date.now();
  const kayit = {
    token: jeton,
    platform: platformSuz(govde.platform),
    dil: dilSuz(govde.dil),
    tercih: tercihSuz(govde.tercih),
    semboller: sembollerSuz(govde.semboller),
    kuyruk: Array.isArray(eski && eski.kuyruk) ? eski.kuyruk : [],
    sonGonderim: (eski && eski.sonGonderim) || null,
    olusturma: (eski && eski.olusturma) || simdi,
    updatedAt: simdi,
  };
  try {
    await kv.set(cihazAnahtari(id), kayit);
    await kv.sadd(SET_ANAHTAR, id);
  } catch { res.status(502).json({ error: 'kv_yok' }); return; }

  res.status(200).json({ ok: true, sembol: kayit.semboller.length, updatedAt: simdi });
}

export const HANDLERLAR = Object.freeze({ bildirim: bildirimHandler });

// Bilgi amaçlıdır, yatırım tavsiyesi değildir.
