// =====================================================================
//  SERBEST SORGU HABER ALT-BARELİ                           (APP=WEB)
// ---------------------------------------------------------------------
//  NEDEN AYRI KLASÖR: bu kart `@/components/kesfet`ten `HaberSatiri`
//  okuyor. Kök barele konsa `kök → kesfet → kök` döngüsü kurulurdu
//  (kesfet kartları `@/components`ten okuyor). Ayrı klasör o döngüyü
//  yapısal olarak imkânsız kılıyor: `kesfet` buradan HİÇBİR ŞEY
//  okumuyor.
//
//  `export *` YOK: her ad tek tek yazılıyor (ürünün bare kuralı).
// =====================================================================

// Sembole bağlı OLMAYAN manşet bacakları. `detay/HaberKart`ın yerine
// GEÇMİYOR — o sembol kipi, bu serbest metin kipi.
export {
  SerbestHaberKart,
  type HaberBacagi,
  type SerbestHaberKartProps,
} from './SerbestHaberKart';
