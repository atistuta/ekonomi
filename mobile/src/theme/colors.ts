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
};

/**
 * Koyu tema — Konsept B "gece". Değerler PROcess US önizlemesindeki
 * TELEFON paletinden (`.phone[data-mode="dark"]`, --p-*) birebir.
 * (İlk sürüm yanlışlıkla sayfa paletini almıştı; 2026-12-04 düzeltildi.)
 */
export const darkColors: ColorTokens = {
  bg: '#0C1019', // --p-bg
  bgSoft: '#10151F',
  bgCard: '#131A27', // --p-card
  bgElevated: '#1A2232', // --p-chip
  bgPressed: '#1F2839',

  border: '#232C3D', // --p-line
  borderStrong: '#3A4660',

  text: '#EEF2F8', // --p-text
  textDim: '#8E98AD', // --p-dim
  textFaint: '#5E6880', // --p-faint
  textOnAccent: '#0C1019',

  vurgu: '#7B96FF', // --p-acc
  vurguSoft: 'rgba(123, 150, 255, 0.16)',

  dawn: '#F0B24A', // --p-dawn
  dawnSoft: 'rgba(240, 178, 74, 0.16)',

  positive: '#45C493', // --p-pos
  positiveSoft: 'rgba(69, 196, 147, 0.15)',
  negative: '#F07A68', // --p-neg
  negativeSoft: 'rgba(240, 122, 104, 0.15)',
  neutral: '#8E98AD',
  neutralSoft: 'rgba(142, 152, 173, 0.14)',
  info: '#7B96FF',
  infoSoft: 'rgba(123, 150, 255, 0.14)',

  skeleton: '#1A2232',
  skeletonHighlight: '#232C3D',

  sector: ['#F0B24A', '#7B96FF', '#45C493', '#B98BD9', '#E09A5F', '#6FA8B5'],
};

/**
 * Açık tema — Konsept B "sabah". Telefon paleti
 * (`.phone[data-mode="light"]`, --p-*) birebir. Kontrast oranları
 * henüz cihazda ÖLÇÜLMEDİ.
 */
export const lightColors: ColorTokens = {
  bg: '#F3F5F8', // --p-bg
  bgSoft: '#EDF0F4',
  bgCard: '#FFFFFF', // --p-card
  bgElevated: '#E7EBF1', // --p-chip
  bgPressed: '#DDE2EA',

  border: '#DDE2EA', // --p-line
  borderStrong: '#A9B1BE',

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
};
