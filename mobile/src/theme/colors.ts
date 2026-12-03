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

/** Koyu tema — BİRİNCİL. Ürün bu renklerle tasarlandı. */
export const darkColors: ColorTokens = {
  // Konsept B "gece" (docs/tanitim önizlemesi, 2026-12-03)
  bg: '#0B0F17',
  bgSoft: '#0F141E',
  bgCard: '#121825',
  bgElevated: '#172033',
  bgPressed: '#1C2638',

  border: '#263044',
  borderStrong: '#3A4660',

  text: '#E9EEF6',
  textDim: '#A3ADC0',
  textFaint: '#6F7A90',
  textOnAccent: '#0B0F17',

  vurgu: '#8EA4FF',
  vurguSoft: 'rgba(142, 164, 255, 0.16)',

  dawn: '#F0B24A',
  dawnSoft: 'rgba(240, 178, 74, 0.16)',

  positive: '#45C493',
  positiveSoft: 'rgba(69, 196, 147, 0.15)',
  negative: '#F07A68',
  negativeSoft: 'rgba(240, 122, 104, 0.15)',
  neutral: '#A3ADC0',
  neutralSoft: 'rgba(163, 173, 192, 0.14)',
  info: '#8EA4FF',
  infoSoft: 'rgba(142, 164, 255, 0.14)',

  skeleton: '#172033',
  skeletonHighlight: '#212C42',

  sector: ['#F0B24A', '#8EA4FF', '#45C493', '#B98BD9', '#E09A5F', '#6FA8B5'],
};

/**
 * Açık tema — Konsept B "sabah". Değerler önizlemeden birebir; kontrast
 * oranları henüz cihazda ÖLÇÜLMEDİ.
 */
export const lightColors: ColorTokens = {
  // Konsept B "sabah" (docs/tanitim önizlemesi, 2026-12-03)
  bg: '#E8EBEF',
  bgSoft: '#EEF1F4',
  bgCard: '#F4F6F8',
  bgElevated: '#FFFFFF',
  bgPressed: '#DDE2E9',

  border: '#C9CFD8',
  borderStrong: '#A9B1BE',

  text: '#10151F',
  textDim: '#4F596B',
  textFaint: '#7A8496',
  textOnAccent: '#FFFFFF',

  vurgu: '#2346D6',
  vurguSoft: 'rgba(35, 70, 214, 0.12)',

  dawn: '#B9740F',
  dawnSoft: 'rgba(185, 116, 15, 0.12)',

  positive: '#0E7F55',
  positiveSoft: 'rgba(14, 127, 85, 0.12)',
  negative: '#B83A2A',
  negativeSoft: 'rgba(184, 58, 42, 0.12)',
  neutral: '#4F596B',
  neutralSoft: 'rgba(79, 89, 107, 0.12)',
  info: '#2346D6',
  infoSoft: 'rgba(35, 70, 214, 0.12)',

  skeleton: '#DDE2E9',
  skeletonHighlight: '#EEF1F4',

  sector: ['#9C6F1E', '#2346D6', '#0E7F55', '#7B4FA8', '#A65A1E', '#3E7A86'],
};
