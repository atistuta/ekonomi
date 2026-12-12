// Fiyat-hareketi isçisi — GitHub Actions'ta her 15 dk calisir (poll.mjs'den sonra).
//
// Kayitli cihazlarin izledigi sembolleri /api/bildirim?mod=semboller'den
// alir, Yahoo intraday (5 dk) verisiyle "sert hareket" arar, her olay icin
// EN+TR metinli `tur:'hareket'` ogesi uretip /api/bildirim?mod=dagit'e
// birakir. Hangi cihaza gidecegine uc karar verir (Price moves konusu acik
// + sembol o cihazin kaynaginda). ntfy YOK, senkron kodu YOK.
// Durum worker/.movers.json (gun + seviye bazli dedup → spam yok).

import fs from 'node:fs/promises';
import { semboller, dagit } from './bildirim.mjs';

const STATE_PATH = new URL('./.movers.json', import.meta.url);
const PRIME      = process.env.PRIME === '1';
const AZAMI_OGE  = 20;

if (!PRIME && !process.env.PUSH_SECRET) {
  console.error('PUSH_SECRET tanimsiz: bildirim gonderilemez.');
  process.exit(1);
}

// Esikler (yuzde): gun ici VEYA son-saat momentumu asarsa → hareket.
// STEP: her ek STEP kadar hareket → yeniden haber (kademeli takip).
const TH = {
  US:   { day: 3.0, hour: 1.8, step: 3.0 },
  BIST: { day: 4.0, hour: 2.5, step: 4.0 },
};

const sm = await semboller();
if (!sm) console.error('semboller: olculemedi → bu tur fiyat taramasi atlaniyor.');
const symbols = sm ? sm.semboller.filter((x) => TH[x.p]).map((x) => ({ symbol: x.s, market: x.p })) : [];

let state = {};
try { state = JSON.parse(await fs.readFile(STATE_PATH, 'utf8')); } catch {}
const today = new Date().toISOString().slice(0, 10);
if (state.date !== today) state = { date: today, levels: {} };
state.levels = state.levels || {};

const yahooSymbol = (sym, mkt) => (mkt === 'BIST' ? `${sym}.IS` : sym);

async function fetchIntraday(sym, mkt) {
  const ysym = yahooSymbol(sym, mkt);
  for (const host of ['query1.finance.yahoo.com', 'query2.finance.yahoo.com']) {
    try {
      const res = await fetch(`https://${host}/v8/finance/chart/${encodeURIComponent(ysym)}?range=1d&interval=5m`, {
        headers: { 'User-Agent': 'Mozilla/5.0 sabah-bulteni-worker' }, signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) continue;
      const json = await res.json();
      const r = json.chart?.result?.[0];
      if (!r) continue;
      const q = r.indicators?.quote?.[0] || {};
      const close = q.close || [], vol = q.volume || [];
      const bars = (r.timestamp || []).map((t, i) => ({ t, c: close[i], v: vol[i] })).filter((b) => b.c != null);
      if (bars.length < 3) continue;
      return { meta: r.meta || {}, bars };
    } catch { /* siradaki host */ }
  }
  return null;
}

function analyze({ meta, bars }) {
  const last = bars[bars.length - 1];
  const price = meta.regularMarketPrice ?? last.c;
  const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? bars[0].c;
  const dayChg = ((price - prevClose) / prevClose) * 100;
  const hi = bars.length - 1, ago = Math.max(0, hi - 12);
  const hourChg = ((bars[hi].c - bars[ago].c) / bars[ago].c) * 100;
  const vols = bars.map((b) => b.v || 0).filter((v) => v > 0);
  const avgVol = vols.length ? vols.reduce((a, b) => a + b, 0) / vols.length : 0;
  const rvol = avgVol ? vols[vols.length - 1] / avgVol : null;
  return { price, dayChg, hourChg, rvol };
}

const isaret = (x) => `${x >= 0 ? '+' : ''}${x.toFixed(1)}%`;
const ogeler = [];
let scanned = 0;

for (const { symbol, market } of symbols) {
  const data = await fetchIntraday(symbol, market);
  if (!data) { console.error('veri yok:', symbol, market); continue; }
  scanned++;
  const a = analyze(data);
  if (!Number.isFinite(a.dayChg) || !Number.isFinite(a.hourChg)) continue;
  const th = TH[market];
  const suddenHour = Math.abs(a.hourChg) >= th.hour;
  const bigDay     = Math.abs(a.dayChg) >= th.day;
  if (!suddenHour && !bigDay) continue;

  const level = Math.trunc(a.dayChg / th.step);
  const key = `${symbol}.${market}`;
  if (state.levels[key] === level) continue;
  state.levels[key] = level;
  if (PRIME) continue;

  const up = a.dayChg > 0, arrow = up ? '▲' : '▼';
  const cur = market === 'BIST' ? '₺' : '$';
  const fiyat = Number.isFinite(a.price) ? `${cur}${a.price.toFixed(2)}` : '';
  const hacim = a.rvol != null && a.rvol >= 1.5 ? a.rvol.toFixed(1) + '×' : null;
  const saatEn = suddenHour ? ` (last 1h ${isaret(a.hourChg)})` : '';
  const saatTr = suddenHour ? ` (son 1s ${isaret(a.hourChg)})` : '';
  ogeler.push({
    id: `hareket:${today}:${key}:${level}`,
    tur: 'hareket', sembol: symbol, pazar: market, url: null,
    oncelik: bigDay ? 'high' : 'normal',
    metin: {
      en: { baslik: `${arrow} ${symbol} sharp move`,
            mesaj: `Today ${isaret(a.dayChg)}${saatEn}${hacim ? ` · volume ${hacim}` : ''}${fiyat ? ` · ${fiyat}` : ''}` },
      tr: { baslik: `${arrow} ${symbol} sert hareket`,
            mesaj: `Gün içi ${isaret(a.dayChg)}${saatTr}${hacim ? ` · hacim ${hacim}` : ''}${fiyat ? ` · ${fiyat}` : ''}` },
    },
  });
}

// Oge olmasa da dagit: vadesi gelen ozetler gider.
if (!PRIME) {
  const s = await dagit(ogeler.slice(0, AZAMI_OGE));
  console.log(s.ok ? `dagit: ${ogeler.length} oge → ${s.gonderildi} bildirim.` : 'dagit: basarisiz.');
}

await fs.writeFile(STATE_PATH, JSON.stringify(state, null, 2));
console.log(`Movers bitti. Taranan ${scanned}/${symbols.length}, oge ${ogeler.length}.`);
