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
};

/** Yürürlükteki dil. Şimdilik sabit 'en' (bkz. başlık). */
export function useDil(): Dil {
  return 'en';
}

export function metin(dil: Dil, anahtar: string): string {
  return SOZLUK[anahtar]?.[dil] ?? anahtar;
}
