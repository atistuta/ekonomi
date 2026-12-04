// =====================================================================
//  DİL KATMANI — İngilizce ana dil, Türkçe ikinci    (Konsept B / native)
// ---------------------------------------------------------------------
//  NE: ekran metinleri için anahtar → {en, tr} sözlüğü ve `useDil()`.
//
//  NEDEN BAĞIMLILIKSIZ: `expo-localization` paketli değil ve yeni
//  bağımlılık kuralı var. Cihaz dilini okumak yerine şimdilik VARSAYILAN
//  'en'; Türkçe seçimi uygulama içi ayarla gelecek (karar listesi).
//  Seçim gelince değişen tek yer `useDil()` olur — çağıranlar aynı kalır.
//
//  NEDEN EKSİK ANAHTAR ANAHTARIN KENDİSİNİ DÖNER: boş metin yerine
//  görünür bir "seans.xyz" hatası ekranda hemen fark edilir.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

export type Dil = 'en' | 'tr';

const SOZLUK: Record<string, { en: string; tr: string }> = {
  'seans.kapali': { en: 'Market closed', tr: 'Piyasa kapalı' },
  'seans.oncesi': { en: 'Pre-market', tr: 'Seans öncesi' },
  'seans.acik': { en: 'Market open', tr: 'Seans açık' },
  'seans.sonrasi': { en: 'After hours', tr: 'Seans sonrası' },
  'seans.tatil': { en: 'Market holiday', tr: 'Borsa tatili' },
  'seans.haftasonu': { en: 'Weekend', tr: 'Hafta sonu' },
  'sekme.listeler': { en: 'Lists', tr: 'Listeler' },
  'sekme.bugun': { en: 'Today', tr: 'Bugün' },
  'sekme.kesfet': { en: 'Discover', tr: 'Keşfet' },
  'sekme.analiz': { en: 'Analysis', tr: 'Analiz' },
  'sekme.arama': { en: 'Search', tr: 'Arama' },
  // Alt sayfalar — önizleme (docs/tanitim/process-us.html) SUBS sözlüğü.
  'alt.lists': { en: 'Lists', tr: 'Listeler' },
  'alt.universe': { en: 'Universe', tr: 'Evren' },
  'alt.briefing': { en: 'Briefing', tr: 'Gündem' },
  'alt.news': { en: 'News', tr: 'Haberler' },
  'alt.pulse': { en: 'Pulse', tr: 'Nabız' },
  'alt.opps': { en: 'Opportunities', tr: 'Fırsatlar' },
  'alt.screener': { en: 'Screener', tr: 'Tarama' },
  'alt.momentum': { en: 'Momentum entry', tr: 'Momentum girişi' },
  'alt.sectors': { en: 'Sectors', tr: 'Sektör' },
  'alt.radar': { en: 'Radar', tr: 'Radar' },
  'alt.compare': { en: 'Compare', tr: 'Karşılaştır' },
  'alt.thesis': { en: 'Thesis', tr: 'Tez' },
  'alt.technical': { en: 'Technical', tr: 'Teknik Analiz' },
  'alt.fundamental': { en: 'Fundamental', tr: 'Temel Analiz' },
  'alt.calendar': { en: 'Calendar', tr: 'Takvim' },
  'alt.search': { en: 'Search', tr: 'Arama' },
  // Alt sayfa açıklamaları (önizleme `.sub`).
  'acik.universe': { en: 'Every stock in the three US indices, ranked by score.', tr: 'Üç ABD endeksindeki her hisse, skora göre sıralı.' },
  'acik.news': { en: 'Stock news from your lists and general market news.', tr: 'Listelerindeki hisselerin haberleri ve genel piyasa haberleri.' },
  'acik.pulse': { en: 'Sudden moves in your lists, checked every 5 minutes, with the likely reason.', tr: 'Listelerindeki ani hareketler, 5 dakikada bir, olası nedeniyle.' },
  'acik.opps': { en: 'Stocks from your universe where several signals line up.', tr: 'Evrenindeki, birden çok sinyalin aynı yönü gösterdiği hisseler.' },
  'acik.screener': { en: 'Ready-made screens over the US universe.', tr: 'ABD evreni üzerinde hazır taramalar.' },
  'acik.momentum': { en: 'Strong trend with an entry zone near the current price.', tr: 'Güçlü trend, giriş bölgesi güncel fiyata yakın.' },
  'acik.sectors': { en: 'Your universe by GICS sector. Not the whole market.', tr: 'Evrenin GICS sektörlerine göre. Tüm piyasa değil.' },
  'acik.radar': { en: 'Global themes, the sectors they move, and the stocks in your universe that fit.', tr: 'Küresel temalar, etkiledikleri sektörler ve evreninde uyan hisseler.' },
  'acik.compare': { en: 'Side by side. Best value in each row is marked.', tr: 'Yan yana. Her satırın en iyi değeri işaretli.' },
  'acik.thesis': { en: 'Your own notes. You set the targets; the app adds live price and earnings dates.', tr: 'Kendi notların. Hedefi sen koyarsın; uygulama canlı fiyat ve bilanço tarihini ekler.' },
  'acik.technical': { en: 'Trend, momentum and levels for one stock.', tr: 'Tek hisse için trend, momentum ve seviyeler.' },
  'acik.fundamental': { en: 'Valuation, growth, profitability and balance sheet.', tr: 'Değerleme, büyüme, kârlılık ve bilanço.' },
  'acik.calendar': { en: 'Dividends, earnings and economic events, day by day.', tr: 'Temettü, bilanço ve ekonomik olaylar, gün gün.' },
};

/** Yürürlükteki dil. Şimdilik sabit 'en' (bkz. başlık). */
export function useDil(): Dil {
  return 'en';
}

/** Alt sayfa adı ve açıklaması (açıklama yoksa boş). */
export function altSayfa(dil: Dil, k: string): { ad: string; acik: string } {
  const a = SOZLUK[`acik.${k}`];
  return { ad: metin(dil, `alt.${k}`), acik: a ? a[dil] : '' };
}

export function metin(dil: Dil, anahtar: string): string {
  return SOZLUK[anahtar]?.[dil] ?? anahtar;
}
