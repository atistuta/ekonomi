// =====================================================================
//  MADEN DETAY ALT-BARELİ                                   (APP=WEB)
// ---------------------------------------------------------------------
//  NEDEN AYRI KLASÖR: `analiz/MetalKart` LİSTE kartı (üç madenin
//  künyesi yan yana, sekme içinde). Buradaki kart ise TEK madenin
//  detay ekranına ait (`src/app/metal/[anahtar].tsx`). İki iş ayrı;
//  aynı klasörde durmaları "aynı kart" izlenimi verirdi.
//
//  `export *` YOK: her ad tek tek yazılıyor (ürünün bare kuralı).
// =====================================================================

export { MetalFiyatKart, type MetalFiyatKartProps } from './MetalFiyatKart';
