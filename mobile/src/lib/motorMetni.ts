// =====================================================================
//  🔤 motorMetni — motorun Türkçe ETİKETLERİNİN İngilizce GÖSTERİMİ
// ---------------------------------------------------------------------
//  NE: motor (`api/_motor.js`) etiketleri Türkçe üretiyor ("GÜÇLÜ AL",
//  "güçlü / olumlu", "Değerleme / fiyat" …). Motora DOKUNULMUYOR; bu
//  dosya yalnız GÖSTERİM katmanında, yanıt çözülürken TAM EŞLEŞEN
//  dizgiyi İngilizcesiyle değiştiriyor (`api/client.ts` → JSON.parse).
//
//  HESAP YOK: eşik yok, skor yok, sınıf (`cls`/`band` kodu) değişmiyor.
//  Kodlar (bull/bear/strong/na …) zaten İngilizce ve haritada YOK.
//
//  KISMİ EŞLEŞME YOK: yalnız birebir dizgi çevriliyor; haritada olmayan
//  metin olduğu gibi kalıyor (uydurma çeviri yok).
//
//  ABD PİVOTU: BIST/kripto/kur temalı etiketler de haritada — o ekranlar
//  SİLİNMEDİ, yalnız gizli; açıldıklarında da İngilizce görünürler.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

const HARITA: Record<string, string> = {
  // ── Uyarı ──────────────────────────────────────────────────────────
  "Bilgi amaçlıdır, yatırım tavsiyesi değildir.":
    "For information only, not investment advice.",

  // ── Teknik hüküm (TA) ──────────────────────────────────────────────
  "GÜÇLÜ AL": "Strong bullish",
  "AL eğilimi": "Bullish lean",
  "Zayıf AL": "Weak bullish",
  Nötr: "Neutral",
  "Zayıf SAT": "Weak bearish",
  "SAT eğilimi": "Bearish lean",
  "GÜÇLÜ SAT": "Strong bearish",
  "0–40 · güçlü SAT": "0–40 · strong bearish",
  "40–48 · SAT": "40–48 · bearish",
  "48–52 · nötr": "48–52 · neutral",
  "52–60 · AL": "52–60 · bullish",
  "60–100 · güçlü AL": "60–100 · strong bullish",

  // ── Temel hüküm (FA) ───────────────────────────────────────────────
  "veri yetersiz": "insufficient data",
  "güçlü / olumlu": "strong / positive",
  olumlu: "positive",
  "orta / karışık": "mixed",
  zayıf: "weak",
  "riskli / temkinli": "risky / cautious",

  // ── Bütünlük (bileşke) ─────────────────────────────────────────────
  "Temel (FA)": "Fundamental (FA)",
  "Teknik (TA)": "Technical (TA)",
  "Değerleme / fiyat": "Valuation / price",
  "Koşullar çok elverişli": "Very favorable conditions",
  Destekleyici: "Supportive",
  "Ilımlı / seçici": "Moderate / selective",
  "Zayıf — temkinli": "Weak — cautious",
  Olumsuz: "Negative",

  // ── Rozetler ───────────────────────────────────────────────────────
  "⚪ Nötr": "⚪ Neutral",
  "⚪ Sakin": "⚪ Calm",
  "⚪ Veri yok": "⚪ No data",
  "⛔ Uzak dur": "⛔ Avoid zone",
  "🏅 Yüksek kalite": "🏅 High quality",
  "💎 Belirgin ucuz": "💎 Clearly cheap",
  "🔥 Güçlü Fırsat": "🔥 Strong setup",
  "🔴 Düşük kalite": "🔴 Low quality",
  "🔴 Pahalı": "🔴 Expensive",
  "🔴 Sıcak": "🔴 Hot",
  "🔴 Zayıf büyüme": "🔴 Weak growth",
  "🔺 şahin/sıkılaşma": "🔺 hawkish/tightening",
  "🔻 Zayıf": "🔻 Weak",
  "🚀 Güçlü büyüme": "🚀 Strong growth",
  "🟠 Orta": "🟠 Moderate",
  "🟡 İzle": "🟡 Watch",
  "🟢 Fırsat oluşuyor": "🟢 Setup forming",
  "🟢 Ilımlı büyüme": "🟢 Moderate growth",
  "🟢 Makul-ucuz": "🟢 Fair-to-cheap",
  "🟢 Orta kalite": "🟢 Mid quality",

  // ── Uyum (TA × FA) ─────────────────────────────────────────────────
  "Güçlü uyum": "Strong alignment",
  "Kaliteli ama fiyat zayıf": "Quality, but price weak",
  "Momentum var, temel orta": "Momentum, average fundamentals",
  "Temelde güçlü, teknik nötr": "Strong fundamentals, neutral technicals",
  "Temel orta, teknik zayıf": "Average fundamentals, weak technicals",
  "Temel zayıf": "Weak fundamentals",
  "Zayıf + zayıf": "Weak + weak",
  Kararsız: "Undecided",
  "Spekülatif momentum": "Speculative momentum",
  "Teknik olumlu ama temel vasat — momentum bir süre sürebilir; temeldeki zayıflık uzun vadeli potansiyeli sınırlar.":
    "Technicals positive but fundamentals mediocre — momentum may persist for a while; weak fundamentals limit long-term potential.",
  "Temel güçlü fakat teknik düşüşte — sabırlı biriktirme fırsatı <i>olabilir</i>; teknik dönüş izlenmeli. Ucuzluk bir değer tuzağı da olabilir.":
    "Strong fundamentals but technicals declining — <i>may</i> suit patient accumulation; watch for a technical turn. Cheapness can also be a value trap.",
  "Temel sağlam <b>ve</b> teknik olumlu — fiyat eğilimi temelle destekleniyor. En tutarlı bileşim; yine de risk yönetimiyle.":
    "Solid fundamentals <b>and</b> positive technicals — price trend is backed by fundamentals. The most consistent mix; still manage risk.",
  "Temel zayıf, teknik nötr — temel açıdan cazip değil.":
    "Weak fundamentals, neutral technicals — not attractive on fundamentals.",
  "Şirketin temeli sağlam, fiyat kararsız — biriktirme / tutma bölgesi; teknik teyit (50 üstü) beklenebilir.":
    "Solid fundamentals, undecided price — accumulation / hold zone; technical confirmation (above 50) may be awaited.",
  "Acele gerektirmez — temel vasat, fiyat zayıf. Uzak dur / izle.":
    "No rush — mediocre fundamentals, weak price. Stay aside / watch.",
  "Fiyat yükseliyor ama temel zayıf — yükseliş kalıcı olmayabilir. Riskli, kısa soluklu olabilir.":
    "Price rising but fundamentals weak — the rally may not last. Risky, possibly short-lived.",
  "Hem temel hem teknik kararsız — net bir sinyal yok. İzlemede tut, teyit bekle.":
    "Both fundamentals and technicals undecided — no clear signal. Keep watching, wait for confirmation.",
  "Hem temel hem teknik zayıf — en riskli bileşim. Temkinli / kaçın.":
    "Both fundamentals and technicals weak — the riskiest mix. Be cautious.",
  "Büyüme verisi sınırlı — büyüme-değerleme okuması yapılamadı.":
    "Limited growth data — no growth-adjusted valuation read.",
  "Kâr öncesi / tematik hisse — klasik F/K·PEG ölçütleri işlemiyor; değerleme kantitatif kapsam dışı. Öykü/momentum odaklı, spekülatif.":
    "Pre-profit / thematic stock — classic P/E·PEG measures do not apply; valuation is outside quantitative scope. Story/momentum driven, speculative.",

  // ── Haber akışı ────────────────────────────────────────────────────
  "Haber sinyali yok": "No news signal",
  "Hafif negatif": "Slightly negative",
  "Hafif pozitif": "Slightly positive",
  "Negatif haber akışı": "Negative news flow",
  "Nötr haber akışı": "Neutral news flow",
  "Pozitif haber akışı": "Positive news flow",

  // ── Göstergeler ────────────────────────────────────────────────────
  "Bollinger %B — ortalamaya dönüş / bant konumu.":
    "Bollinger %B — mean reversion / band position.",
  "Minervini yükseliş-trendi kalite kapısı (8 koşul).":
    "Minervini uptrend quality gate (8 conditions).",
  "Trend Şablonu": "Trend template",
  "Kendi trendi": "Own trend",
  "Değerleme konumu": "Valuation position",
  "Metaller-arası oran": "Inter-metal ratio",
  "Risk iştahı (VIX)": "Risk appetite (VIX)",
  "Dolar (DXY)": "Dollar (DXY)",
  "Faizler (10Y)": "Rates (10Y)",
  "Arz & seyrelme": "Supply & dilution",
  "Ağ & likidite": "Network & liquidity",
  "Geliştirici & benimseme": "Developers & adoption",
  "Olgunluk & istikrar": "Maturity & stability",

  // ── Temel kriterler / mali kalemler ────────────────────────────────
  "3 Yıllık Gelir BYBO": "3-yr revenue CAGR",
  "3Y Gelir BYBO": "3Y revenue CAGR",
  "Aktif Kârlılığı (ROA)": "Return on assets (ROA)",
  "Aktif Kârlılığı Trendi (ROA↑)": "ROA trend (ROA↑)",
  "Asit-Test (Likit) Oranı": "Quick (acid-test) ratio",
  "Asit-Test Oranı": "Quick ratio",
  "Borç / Özsermaye": "Debt / equity",
  "Brüt Marj Trendi": "Gross margin trend",
  "Cari Oran": "Current ratio",
  "Cari Oran Trendi": "Current ratio trend",
  "Değerleme (F/K)": "Valuation (P/E)",
  "FAVÖK (TTM)": "EBITDA (TTM)",
  "FAVÖK Marjı": "EBITDA margin",
  "Faaliyet Nakit Akışı (TTM)": "Operating cash flow (TTM)",
  "Faaliyet Nakit Akışı Marjı": "Operating cash flow margin",
  "Finansal Borç (top.)": "Financial debt (total)",
  "Finansal Borç / Özkaynak": "Financial debt / equity",
  Gelir: "Revenue",
  "Gelir (TTM)": "Revenue (TTM)",
  "Gelir Büyümesi (YoY)": "Revenue growth (YoY)",
  "Maddi Duran Varlık": "Property, plant & equipment",
  "Mali Dönem": "Fiscal period",
  "Nakit + KV Yatırım": "Cash + short-term investments",
  "Nakit / Uzun Vadeli Borç": "Cash / long-term debt",
  "Nakit Kalitesi (OCF > Net Kâr)": "Cash quality (OCF > net income)",
  "Net Borç": "Net debt",
  "Net Borç / FAVÖK": "Net debt / EBITDA",
  "Net Kâr": "Net income",
  "Net Kâr (TTM)": "Net income (TTM)",
  "Net Kâr Marjı": "Net profit margin",
  "Net Kâr Yönü": "Net income direction",
  "Net Marj": "Net margin",
  "Serbest Nakit Akışı": "Free cash flow",
  "Serbest Nakit Akışı (TTM)": "Free cash flow (TTM)",
  "Son Fiyat": "Last price",
  "Toplam Borç": "Total debt",
  "Toplam Varlık": "Total assets",
  "Toplam Yükümlülük": "Total liabilities",
  Özkaynak: "Equity",
  "Özkaynak Kârlılığı": "Return on equity",
  "Özkaynak Kârlılığı (ROE)": "Return on equity (ROE)",
  Özsermaye: "Equity",

  // ── Temalar / gündem ───────────────────────────────────────────────
  "Aktif Savaşlar / Jeopolitik Gerilim": "Active wars / geopolitical tension",
  "Altın / Güvenli Liman": "Gold / safe haven",
  "Bilanço / Kâr Sezonu": "Earnings season",
  "Büyük Teknoloji / Regülasyon": "Big Tech / regulation",
  "Değer Rotasyonu / Piyasa Tepesi": "Value rotation / market top",
  "Durgunluk / Risk-off": "Recession / risk-off",
  "Elon Musk / Tesla / SpaceX": "Elon Musk / Tesla / SpaceX",
  "Enflasyon / Fiyat Baskısı": "Inflation / price pressure",
  "Erken Döngü / Toparlanma": "Early cycle / recovery",
  "Faiz / Merkez Bankaları": "Rates / central banks",
  "Fed / Faiz Kararı": "Fed / rate decision",
  "Geç Döngü / Aşırı Isınma": "Late cycle / overheating",
  "Global/Gelişen Piyasa": "Global / emerging markets",
  "Hürmüz / Petrol Arz Riski": "Hormuz / oil supply risk",
  "Jeopolitik / Çatışma": "Geopolitics / conflict",
  "Konut / Gayrimenkul": "Housing / real estate",
  "Kripto / Bitcoin": "Crypto / Bitcoin",
  "Kur / Dolar / Lira": "FX / dollar / lira",
  "Metal / Madencilik / Nadir Toprak": "Metals / mining / rare earths",
  "OPEC / Petrol Fiyatı": "OPEC / oil price",
  "Orta Döngü / Genişleme": "Mid cycle / expansion",
  "Petrol / Enerji Arzı": "Oil / energy supply",
  "Resesyon / Büyüme Endişesi": "Recession / growth worries",
  "Savunma / NATO": "Defense / NATO",
  "Seçim / Siyaset / Bütçe": "Elections / politics / budget",
  "Temiz Enerji / EV": "Clean energy / EV",
  "Ticaret / Tarifeler": "Trade / tariffs",
  "Trump / Tarifeler / Ticaret": "Trump / tariffs / trade",
  "YZ Düzenleme / Güvenlik Riski": "AI regulation / safety risk",
  "Yapay Zeka / Çip Yarışı": "AI / chip race",
  "Yapay Zeka Yatırımı / Çip": "AI investment / chips",
  "Yazılım / Siber Güvenlik / Bulut": "Software / cybersecurity / cloud",
  "Çin Ekonomisi": "China economy",
  "İlaç / Biyoteknoloji / Sağlık": "Pharma / biotech / health",
  "İstihdam / İşgücü": "Jobs / labor",
};

/** Tam eşleşen motor etiketinin İngilizcesi; yoksa metin aynen döner. */
export function motorMetni(s: string): string {
  return Object.prototype.hasOwnProperty.call(HARITA, s) ? HARITA[s] : s;
}

/** `JSON.parse` reviver'ı — yalnız dizgi DEĞERLERİNE dokunur, anahtarlara değil. */
export function motorMetniReviver(_anahtar: string, deger: unknown): unknown {
  return typeof deger === "string" ? motorMetni(deger) : deger;
}
