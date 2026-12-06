// =====================================================================
//  RENK TOKEN'LARI — tasarım sistemi tabanı            (FAZ 1 / native)
// ---------------------------------------------------------------------
//  NE: uygulamanın kullandığı BÜTÜN renkler burada. Komponentlerin
//  içine tek bir sert kodlu hex serpilmez — `useTheme()` ile buradan
//  okunur.
//
//  NEDEN TEK YER: yol haritası "koyu/açık tema" (FAZ 3) diyor. Renk
//  komponente gömülürse açık tema geri dönülemez biçimde imkânsızlaşır:
//  40 dosyada hex avlamak gerekir. Token'la açık tema bir sözlük
//  eklemekten ibaret kalır.
//
//  NEDEN WEB'DEN FARKLI: web PWA'nın paleti (`styles.css:1-22`) menekşe
//  vurgulu (`--accent:#6366f1`) ve lacivert zeminli (`--bg:#0a0e1a`).
//  Native kasıtlı olarak farklı: yol haritasının belirttiği **koyu
//  mürekkep #0F1522 + altın #D4A24E** ekseni. Altın vurgu rengi, menekşe
//  değil — "elit/ciddi finans" hissi hedefi bu. Web→native eşleme
//  tablosu: mobile/MOBIL_NOTLAR.md.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

/** Tek bir temanın renk sözlüğü. Açık tema de bu şekli doldurmak zorunda. */
export type ColorTokens = {
  /** Ekran zemini — koyu mürekkep. */
  bg: string;
  /** Zeminden bir tık açık yüzey (bölüm ayırıcı, alt başlık şeridi). */
  bgSoft: string;
  /** Kart yüzeyi. */
  bgCard: string;
  /** Kart üstü yükseltilmiş yüzey (iç kart, seçili satır). */
  bgElevated: string;
  /** Basılı/seçili geri bildirim zemini. */
  bgPressed: string;

  /** Varsayılan kenar çizgisi. */
  border: string;
  /** Vurgulu kenar (seçili kart, odak). */
  borderStrong: string;

  /** Birincil metin. */
  text: string;
  /** İkincil metin — etiket, alt satır. */
  textDim: string;
  /** Üçüncül metin — ipucu, dipnot. */
  textFaint: string;
  /** Koyu zemin üstünde değil, VURGU/renkli dolgu üstünde duran metin. */
  textOnAccent: string;

  /**
   * Marka vurgusu — MAVİ (PROcess, 2026-11-15). Eskiden altındı; jeton adı
   * da `gold` -> `vurgu` oldu, çünkü motorun `kind: 'gold'` kodu ALTIN
   * MADENİNİ anlatıyor ve iki "gold" aynı dosyada karışıyordu.
   */
  vurgu: string;
  /** Vurgunun zemin tonu (pill arka planı). */
  vurguSoft: string;

  /**
   * ŞAFAK (Konsept B, 2026-12-03) — amber. YALNIZ ZAMAN için: seans ufku,
   * saat damgası, "şimdi" noktası. Fiyat/sinyal rengi DEĞİL; yükseliş ya
   * da uyarı anlamı taşımaz.
   */
  dawn: string;
  dawnSoft: string;

  /** Pozitif sinyal — yeşil. */
  positive: string;
  positiveSoft: string;
  /** Negatif sinyal — mercan. */
  negative: string;
  negativeSoft: string;
  /** Yönsüz / yatay sinyal. */
  neutral: string;
  neutralSoft: string;
  /** Bilgi / nötr-mavi (bağlam notu, "bilgi amaçlı" rozetleri). */
  info: string;
  infoSoft: string;

  /** Yükleniyor iskeleti — taban ve parıltı. */
  skeleton: string;
  skeletonHighlight: string;

  /**
   * Sektör çipi tonları. Sektör adı bir indekse eşlenir (SectorChip),
   * böylece aynı sektör her ekranda aynı tonu alır — renk anlam taşımaz,
   * yalnız ayırt eder.
   */
  sector: readonly string[];

  /**
   * KEYNOTE DİLİ (2026-12-06) — "ışık" jetonları. Yalnız iki yerde:
   * kahraman başlığın arkasındaki ortam parıltısı ve seçili öğenin halesi.
   * Veri rengi DEĞİL; hiçbir sayı bu renkle boyanmaz.
   */
  glow: string;
  /** Şafağın halesi — yalnız zaman öğeleri (seçili sekme çizgisi, ufuk noktası). */
  dawnGlow: string;
  /**
   * "Gökyüzü" geçişi (process-us `.sky`): gece mavisi → vurgu → şafak.
   * Kahraman başlığın altındaki ince ufuk çizgisi bununla çizilir.
   */
  sky: readonly [string, string, string, string];
  /** Buzlu cam yüzey (sekme çubuğu) — yarı saydam zemin. */
  frost: string;
  /**
   * FIRST LIGHT (2026-12-06 resmi tema) — Liquid Glass yüzeyi. YALNIZ
   * yüzen sekme çubuğu + arama alanı; başka yerde cam yok (ilke 4).
   */
  glass: string;
  /** Cam kenarı — ışığın camdan kırıldığı kıl çizgi. */
  glassBorder: string;
  /** Başlıktaki yuvarlak düğmenin (profil) yarı saydam zemini. */
  chip: string;
};

/**
 * Koyu tema — Konsept B "gece". Değerler PROcess US önizlemesindeki
 * TELEFON paletinden (`.phone[data-mode="dark"]`, --p-*) birebir.
 * (İlk sürüm yanlışlıkla sayfa paletini almıştı; 2026-12-04 düzeltildi.)
 */
export const darkColors: ColorTokens = {
  // KEYNOTE GECESİ: zemin GERÇEK SİYAH (OLED'de piksel kapalı) — sahne
  // karanlık, ışığı yalnız içerik taşır. Yüzeyler mavi-siyah basamaklar.
  bg: '#000000',
  bgSoft: '#06080D',
  bgCard: '#0D1018', // process-us --p-card'ın bir basamak koyusu
  bgElevated: '#161B26',
  bgPressed: '#1E2432',

  // Kenar = ışık çizgisi: beyazın %9'u; her zeminde aynı "kıl" etkisi.
  border: 'rgba(255, 255, 255, 0.09)',
  borderStrong: 'rgba(255, 255, 255, 0.18)',

  text: '#F5F7FA',
  textDim: '#9AA3B5',
  textFaint: '#5E6880', // --p-faint
  textOnAccent: '#000000',

  vurgu: '#7B96FF', // --p-acc
  vurguSoft: 'rgba(123, 150, 255, 0.16)',

  dawn: '#F0B24A', // --p-dawn
  dawnSoft: 'rgba(240, 178, 74, 0.16)',

  positive: '#45C493', // --p-pos
  positiveSoft: 'rgba(69, 196, 147, 0.15)',
  negative: '#F07A68', // --p-neg
  negativeSoft: 'rgba(240, 122, 104, 0.15)',
  neutral: '#9AA3B5',
  neutralSoft: 'rgba(154, 163, 181, 0.14)',
  info: '#7B96FF',
  infoSoft: 'rgba(123, 150, 255, 0.14)',

  skeleton: '#121722',
  skeletonHighlight: '#1C2230',

  sector: ['#F0B24A', '#7B96FF', '#45C493', '#B98BD9', '#E09A5F', '#6FA8B5'],

  glow: 'rgba(91, 120, 255, 0.55)',
  dawnGlow: 'rgba(240, 178, 74, 0.75)',
  sky: ['#1B2540', '#5B78FF', '#F0B24A', '#F2C46B'],
  frost: 'rgba(0, 0, 0, 0.72)',
  glass: 'rgba(30, 36, 50, 0.55)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  chip: 'rgba(255, 255, 255, 0.06)',
};

/**
 * Açık tema — Konsept B "sabah". Telefon paleti
 * (`.phone[data-mode="light"]`, --p-*) birebir. Kontrast oranları
 * henüz cihazda ÖLÇÜLMEDİ.
 */
export const lightColors: ColorTokens = {
  // KEYNOTE SABAHI: Apple'ın açık sahne grisi; kartlar saf beyaz "kâğıt".
  bg: '#F5F5F7',
  bgSoft: '#EEF0F4',
  bgCard: '#FFFFFF', // --p-card
  bgElevated: '#E7EBF1', // --p-chip
  bgPressed: '#DDE2EA',

  border: 'rgba(15, 23, 38, 0.09)',
  borderStrong: 'rgba(15, 23, 38, 0.2)',

  text: '#0F1726', // --p-text
  textDim: '#5A6478', // --p-dim
  textFaint: '#8A93A5', // --p-faint
  textOnAccent: '#FFFFFF',

  vurgu: '#2346D6', // --p-acc
  vurguSoft: 'rgba(35, 70, 214, 0.12)',

  dawn: '#C9821A', // --p-dawn
  dawnSoft: 'rgba(201, 130, 26, 0.12)',

  positive: '#0E8A5C', // --p-pos
  positiveSoft: 'rgba(14, 138, 92, 0.12)',
  negative: '#C23B2A', // --p-neg
  negativeSoft: 'rgba(194, 59, 42, 0.12)',
  neutral: '#5A6478',
  neutralSoft: 'rgba(90, 100, 120, 0.12)',
  info: '#2346D6',
  infoSoft: 'rgba(35, 70, 214, 0.12)',

  skeleton: '#E7EBF1',
  skeletonHighlight: '#F3F5F8',

  sector: ['#9C6F1E', '#2346D6', '#0E8A5C', '#7B4FA8', '#A65A1E', '#3E7A86'],

  glow: 'rgba(35, 70, 214, 0.22)',
  dawnGlow: 'rgba(201, 130, 26, 0.45)',
  sky: ['#1B2540', '#2346D6', '#D98B1E', '#F2C46B'],
  frost: 'rgba(245, 245, 247, 0.8)',
  glass: 'rgba(255, 255, 255, 0.72)',
  glassBorder: 'rgba(15, 23, 38, 0.10)',
  chip: 'rgba(255, 255, 255, 0.8)',
};
// NOT (First light, 2026-12-06): önizlemenin açık pos/neg/dawn değerleri
// (#1E9E6A / #D9503D / #C98A1E) beyaz kartta küçük metin için AA 4.5:1'in
// altında kalıyor; burada daha koyu (#0E8A5C / #C23B2A) tutuldu — ilke 6
// (erişilebilirlik) renk birebirliğinden önce gelir.
