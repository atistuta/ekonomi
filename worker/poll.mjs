// Haber isçisi — GitHub Actions'ta her 15 dk calisir (poll-kap.yml).
//
// Ne yapar: kaynaklari tarar, her yeni olay icin EN+TR metinli bir "oge"
// uretir ve hepsini TEK cagriyla /api/bildirim?mod=dagit ucuna birakir.
// KIME gidecegine uc karar verir (her cihazin tercihi: konu, kaynak
// evren/listeler, Gundem, Nabiz, siklik). Isci kullanici/jeton GORMEZ.
//
// Kaynaklar (tur):
//   haber   — cihazlarin izledigi US sembolleri icin Google News (yalniz
//             onemli basliklar) + BIST sembolleri varsa KAP RSS
//   makro   — faiz/enflasyon beslemesi
//   takvim  — calendar.json, olaydan ~4 saat once bir kez
//   gundem  — /api/news?gundem=1&market=US (en yeni basliklar)
//   nabiz   — /api/pulse "Fed rates" (yeni mansetler + durus degisimi)
// Sembol listesi /api/bildirim?mod=semboller'den gelir (ntfy YOK, senkron
// kodu YOK, watchlist.mjs KULLANILMAZ).
// Durum worker/.seen.json (son 1000 kimlik) + nabiz durusu.

import fs from 'node:fs/promises';
import { XMLParser } from 'fast-xml-parser';
import { semboller, dagit } from './bildirim.mjs';

const BASE      = process.env.PUSH_BASE || 'https://day-starter.vercel.app';
const KAP_RSS   = 'https://www.kap.org.tr/tr/api/disclosures/rss';
const SEEN_PATH = new URL('./.seen.json', import.meta.url);
const PRIME     = process.env.PRIME === '1'; // sessiz tohumlama: tara, 'goruldu' isaretle, GONDERME
const AZAMI_OGE = 40;                         // tek turda uca giden en fazla oge (patlama emniyeti)
const UA        = 'Mozilla/5.0 sabah-bulteni-worker';

if (!PRIME && !process.env.PUSH_SECRET) {
  console.error('PUSH_SECRET tanimsiz: bildirim gonderilemez.');
  process.exit(1);
}

// .seen.json eski bicim: dizi. Yeni bicim: { ids:[], nabizKod }.
let seen = [], nabizKod = null;
try {
  const ham = JSON.parse(await fs.readFile(SEEN_PATH, 'utf8'));
  if (Array.isArray(ham)) seen = ham;
  else { seen = Array.isArray(ham.ids) ? ham.ids : []; nabizKod = ham.nabizKod ?? null; }
} catch {}
const seenSet = new Set(seen);
const parser = new XMLParser({ ignoreAttributes: false });

const upper = (s) => (s || '').toString().toUpperCase();
const kirp = (s, n = 180) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const httpsMi = (u) => typeof u === 'string' && /^https:\/\//i.test(u);

// ---- Onemli haber filtresi (haber selini keser) ----
const MAJOR_KW = /\b(acquir\w*|merg\w*|buyout|takeover|to buy|deal|stake|\d+\s*billion|guidance|forecast|raises?|cuts?|slash\w*|downgrad\w*|upgrad\w*|price target|lawsuit|sues?|antitrust|probe|investigation|recall|bankrupt\w*|default|beats?|miss(es|ed)?|earnings|layoffs?|contract|awarded|wins?|partnership|approval|halts?|surge\w*|plunge\w*|soars?|tumbl\w*|crash\w*|record)\b/i;
const SEC_KW = /\bSEC\b|\bFDA\b|\bDOJ\b/;
const isMajor = (title) => MAJOR_KW.test(title) || SEC_KW.test(title);

const MACRO_QUERY = '("Federal Reserve" OR "interest rate" OR "rate hike" OR "rate cut" OR inflation OR CPI OR "Treasury yield" OR FOMC OR "jobs report" OR recession OR "debt ceiling" OR "credit rating")';
const MACRO_KW = /\b(fed|federal reserve|interest rate|rate hike|rate cut|inflation|cpi|ppi|treasury yield|yields?|fomc|powell|jobs report|payroll|unemployment|recession|debt ceiling|downgrad\w*|credit rating|bond)\b/i;

async function fetchXML(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${new URL(url).host} → ${res.status}`);
  return parser.parse(await res.text());
}
async function fetchJSON(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { 'User-Agent': UA, ...(init.headers || {}) }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${new URL(url).pathname} → ${res.status}`);
  return res.json();
}

// Oge kurucu — metin her zaman EN + TR.
const oge = ({ id, tur, en, tr, url, sembol = null, pazar = null, oncelik = 'normal' }) => ({
  id: String(id).slice(0, 200), tur, sembol, pazar,
  url: httpsMi(url) ? url : null, oncelik,
  metin: { en: { baslik: kirp(en.baslik, 80), mesaj: kirp(en.mesaj) }, tr: { baslik: kirp(tr.baslik, 80), mesaj: kirp(tr.mesaj) } },
});

const ogeler = [];
const ekle = (o) => { if (!seenSet.has(o.id)) ogeler.push(o); };

// ---- 0) Izlenen semboller (tum cihazlarin birlesimi) ----
const sm = await semboller();
const izlenen = sm ? sm.semboller : [];
if (!sm) console.error('semboller: olculemedi → sembol haberleri bu tur atlaniyor.');
else console.log(`semboller: ${sm.cihaz} cihaz, ${izlenen.length} sembol.`);
const usSem   = [...new Set(izlenen.filter((x) => x.p === 'US').map((x) => upper(x.s)))];
const bistSem = [...new Set(izlenen.filter((x) => x.p === 'BIST').map((x) => upper(x.s)))];

// ---- 1) KAP (yalniz BIST sembolu izleyen cihaz varsa) ----
if (bistSem.length) {
  try {
    const parsed = await fetchXML(KAP_RSS);
    const items = parsed?.rss?.channel?.item || [];
    for (const it of items) {
      const id = it.link || it.title;
      const blob = upper((it.title || '') + ' ' + (it.description || ''));
      const hit = bistSem.find((t) => new RegExp(`\\b${t}\\b`).test(blob));
      if (!hit) continue;
      ekle(oge({ id, tur: 'haber', sembol: hit, pazar: 'BIST', url: it.link,
        en: { baslik: `${hit} · KAP filing`, mesaj: it.title },
        tr: { baslik: `${hit} · KAP bildirimi`, mesaj: it.title } }));
    }
  } catch (e) { console.error('KAP:', e.message); }
}

// ---- 2) US sembol haberleri (Google News, yalniz onemli) ----
for (const s of usSem) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(`${s} stock when:1d`)}&hl=en&gl=US&ceid=US:en`;
  try {
    const parsed = await fetchXML(url);
    const items = parsed?.rss?.channel?.item || [];
    let n = 0;
    for (const it of items.slice(0, 15)) {
      if (n >= 3) break;
      const id = it.link || it.title;
      if (seenSet.has(id) || !isMajor(it.title || '')) continue;
      ekle(oge({ id, tur: 'haber', sembol: s, pazar: 'US', url: it.link,
        en: { baslik: `${s} · Key news`, mesaj: it.title },
        tr: { baslik: `${s} · Önemli haber`, mesaj: it.title } }));
      n++;
    }
  } catch (e) { console.error(s, e.message); }
}

// ---- 3) Makro ----
try {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(MACRO_QUERY + ' when:1d')}&hl=en&gl=US&ceid=US:en`;
  const parsed = await fetchXML(url);
  const items = parsed?.rss?.channel?.item || [];
  let n = 0;
  for (const it of items.slice(0, 25)) {
    if (n >= 4) break;
    const id = it.link || it.title;
    if (seenSet.has(id) || !MACRO_KW.test(it.title || '')) continue;
    ekle(oge({ id, tur: 'makro', url: it.link, oncelik: 'high',
      en: { baslik: 'Macro · Rates & inflation', mesaj: it.title },
      tr: { baslik: 'Makro · Faiz ve enflasyon', mesaj: it.title } }));
    n++;
  }
} catch (e) { console.error('makro:', e.message); }

// ---- 4) Ekonomik takvim (FOMC/CPI onceden bellidir) ----
try {
  const cal = JSON.parse(await fs.readFile(new URL('./calendar.json', import.meta.url), 'utf8'));
  const events = Array.isArray(cal) ? cal : (cal.events || []);
  const now = Date.now();
  const PENCERE = 4 * 60 * 60 * 1000;
  for (const ev of events) {
    const when = Date.parse(ev.whenUTC);
    if (!Number.isFinite(when)) continue;
    const ms = when - now;
    if (ms <= 0 || ms > PENCERE) continue;
    const dk = Math.round(ms / 60000), hh = Math.floor(dk / 60), mm = dk % 60;
    const etaEn = hh > 0 ? `${hh}h ${mm}m` : `${mm}m`;
    const etaTr = hh > 0 ? `${hh}s ${mm}dk` : `${mm}dk`;
    const not = ev.note ? ` · ${ev.note}` : '';
    ekle(oge({ id: `cal:${ev.id}`, tur: 'takvim', url: ev.link, oncelik: 'high',
      en: { baslik: `Upcoming · ${ev.title}`, mesaj: `In ~${etaEn}${not}. Calendar data — verify with the official source.` },
      tr: { baslik: `Yaklaşan · ${ev.title}`, mesaj: `~${etaTr} sonra${not}. Takvim verisi — resmi kaynaktan doğrulayın.` } }));
  }
} catch (e) { console.error('takvim:', e.message); }

// ---- 5) Gundem (uygulamadaki Gundem akisinin aynisi) ----
try {
  const j = await fetchJSON(`${BASE}/api/news?gundem=1&market=US&limit=8`);
  let n = 0;
  for (const m of (j.maddeler || [])) {
    if (n >= 3) break;
    const id = m.link || m.title;
    if (!id || seenSet.has(id)) continue;
    const kaynak = m.source ? ` — ${m.source}` : '';
    ekle(oge({ id, tur: 'gundem', url: m.link,
      en: { baslik: 'Top stories', mesaj: `${m.title}${kaynak}` },
      tr: { baslik: 'Gündem', mesaj: `${m.title}${kaynak}` } }));
    n++;
  }
} catch (e) { console.error('gundem:', e.message); }

// ---- 6) Nabiz (makro manset + durus degisimi) ----
let yeniNabizKod = nabizKod;
try {
  const j = await fetchJSON(`${BASE}/api/pulse`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: 'Fed rates', haberPazari: 'US' }),
  });
  const kod = j?.durus?.kod ?? null;
  if (kod && nabizKod && kod !== nabizKod) {
    ekle(oge({ id: `nabiz:durus:${kod}:${new Date().toISOString().slice(0, 13)}`, tur: 'nabiz', oncelik: 'high',
      en: { baslik: 'Pulse · Stance changed', mesaj: `Macro headline balance moved to "${kod}". Headline-count reading, not a forecast.` },
      tr: { baslik: 'Nabız · Duruş değişti', mesaj: `Makro manşet dengesi "${kod}" yönüne kaydı. Manşet sayımı okumasıdır, tahmin değildir.` } }));
  }
  if (kod) yeniNabizKod = kod;
  let n = 0;
  for (const m of (j?.mansetler || [])) {
    if (n >= 2) break;
    const id = m.link || m.title;
    if (!id || seenSet.has(id)) continue;
    ekle(oge({ id, tur: 'nabiz', url: m.link,
      en: { baslik: 'Pulse · Macro headline', mesaj: m.title },
      tr: { baslik: 'Nabız · Makro manşet', mesaj: m.title } }));
    n++;
  }
} catch (e) { console.error('nabiz:', e.message); }

// ---- 7) Dagit (oge olmasa da: vadesi gelen ozetler bu cagrida gider) ----
const giden = ogeler.slice(0, AZAMI_OGE);
let sonuc = { ok: false };
if (PRIME) {
  console.log(`PRIME: ${ogeler.length} oge 'goruldu' isaretlendi, 0 gonderildi.`);
} else {
  sonuc = await dagit(giden);
  console.log(sonuc.ok
    ? `dagit: ${giden.length} oge → ${sonuc.gonderildi} bildirim, ${sonuc.elendi} cihaz elendi.`
    : 'dagit: basarisiz (bir sonraki turda tekrar denenecek).');
}

// Goruldu isareti: PRIME'da hepsi; normalde yalniz uc kabul ettiyse
// (basarisiz turda ogeler bir sonraki turda yeniden denenir). Sinir asanlar
// da goruldu sayilir (birikip patlamasin).
if (PRIME || sonuc.ok) for (const o of ogeler) seenSet.add(o.id);

const ids = [...seenSet].slice(-1000);
await fs.writeFile(SEEN_PATH, JSON.stringify({ ids, nabizKod: yeniNabizKod }, null, 2));
console.log(`Bitti. ${ogeler.length} oge, seen ${ids.length}.`);
