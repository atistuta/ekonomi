// =====================================================================
//  KRİPTO EKRANI ALT-BARELİ                                 (APP=WEB)
// ---------------------------------------------------------------------
//  NEDEN AYRI KLASÖR: bu kartlar YALNIZ `src/app/kripto/[id].tsx`
//  ekranına hizmet ediyor. Kök barele konsalar her ekran onları
//  görürdü; oysa `kesfet/KriptoKart` (liste) ile bu klasör (tek coin
//  detayı) AYRI işler ve karışmamaları gerekiyor.
//
//  `export *` YOK: her ad tek tek yazılıyor (ürünün bare kuralı).
// =====================================================================

// Tek coin’in ÖLÇÜLEN pazar alanları. `kesfet/KriptoKart`ın yerine
// GEÇMİYOR — o liste kartı, bu detay kartı; o kendi isteğini yapıyor,
// bu salt props.
export { KriptoPazarKart, type KriptoPazarKartProps } from './KriptoPazarKart';
