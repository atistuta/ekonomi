// =====================================================================
//  ANKET TANIMI — yedi soru, kapalı küme                   (PROcess / native)
// ---------------------------------------------------------------------
//  NE: açılıştaki yatırım profili anketinin soruları, seçenekleri ve
//  Türkçe metinleri. Ekran (`components/anket/AnketEkrani.tsx`) bu
//  diziyi GEZİYOR; kendi içinde soru metni tutmuyor.
//
//  NEDEN VERİ, KOD DEĞİL: soru eklemek/çıkarmak ekranı değiştirmesin.
//  Sıra bu dizideki sıradır; "soru 3 / 7" sayacı dizinin uzunluğundan
//  geliyor — elle yazılmış bir sayı YOK (yanlış sayaç en sık kaçan hata).
//
//  BURADA HESAP YOK, PUAN YOK, RİSK SINIFI YOK: hiçbir seçenek bir
//  sayıya, ağırlığa ya da "risk profili" etiketine çevrilmiyor. Anket
//  yalnız EKRAN AYARI üretiyor (api/depo.ts §11 gerekçesi). Bu yüzden
//  burada "agresif/dengeli/temkinli" gibi bir sınıflandırma da yok —
//  o, kişiselleştirilmiş yatırım tavsiyesinin ilk adımı olurdu.
//
//  TEMA ÇİPLERİ NEDEN SERBEST METİN: tema araması (`/api/theme`) serbest
//  metin alıyor; çipler bir KISAYOL, kapalı küme değil. Kullanıcının
//  kendi yazdığı tema da aynı alana giriyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import type {
  Profil,
  ProfilBildirim,
  ProfilDeneyim,
  ProfilDusus,
  ProfilPazar,
  ProfilTakip,
  ProfilVade,
} from '@/api/depo';

/** Tek seçenek: kayıttaki değer + ekranda görünen cümle. */
export type AnketSecenek<T extends string> = {
  deger: T;
  label: string;
  /** Seçeneğin ne DEĞİŞTİRDİĞİ — vaat değil, ayar. `null` = not yok. */
  not: string | null;
};

/**
 * Tek soru. `alan` kaydın hangi alanına yazılacağını söylüyor; `cok`
 * çoktan seçmeli mi (dizi alanları) belirtiyor.
 */
export type AnketSoru =
  | {
      alan: 'deneyim';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilDeneyim>[];
    }
  | {
      alan: 'vade';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilVade>[];
    }
  | {
      alan: 'dusus';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilDusus>[];
    }
  | {
      alan: 'takip';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilTakip>[];
    }
  | {
      alan: 'pazarlar';
      cok: true;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilPazar>[];
    }
  | {
      alan: 'temalar';
      cok: true;
      baslik: string;
      altBaslik: string;
      /** Serbest metin çipleri — kapalı küme DEĞİL (bkz. başlık). */
      cipler: readonly string[];
    }
  | {
      alan: 'bildirimler';
      cok: true;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilBildirim>[];
    };

/** Tema kısayolları — ekranın alt satırındaki çipler. */
export const ANKET_TEMA_CIPLERI: readonly string[] = [
  'AI',
  'Defense',
  'Healthcare',
  'Energy',
  'Banking',
  'Semiconductors',
];

export const ANKET_SORULAR: readonly AnketSoru[] = [
  {
    alan: 'deneyim',
    cok: false,
    baslik: 'How long have you followed the market?',
    altBaslik: 'No right answer. We use it to tailor the screens to you.',
    secenekler: [
      { deger: 'yeni', label: 'Just starting out', not: 'Measurement sections open collapsed.' },
      { deger: 'orta', label: 'I have followed it for a while', not: null },
      {
        deger: 'deneyimli',
        label: 'I am experienced',
        not: 'Indicator breakdowns open expanded.',
      },
    ],
  },
  {
    alan: 'vade',
    cok: false,
    baslik: 'Which horizon interests you?',
    altBaslik: 'The engine has four windows; which should open first?',
    secenekler: [
      {
        deger: 'gunici',
        label: 'Intraday',
        not: 'The technical leg is not measured at this horizon.',
      },
      { deger: 'kisa', label: 'Short', not: null },
      { deger: 'orta', label: 'Medium', not: null },
      { deger: 'uzun', label: 'Long', not: null },
    ],
  },
  {
    alan: 'dusus',
    cok: false,
    baslik: 'If your portfolio fell 20% in a month, what would you do?',
    altBaslik: 'No right answer. We use it to tailor the screens to you.',
    secenekler: [
      { deger: 'hepsi', label: 'Sell everything', not: null },
      { deger: 'birKismi', label: 'Sell some', not: null },
      { deger: 'beklerim', label: 'Wait', not: null },
      { deger: 'eklerim', label: 'Add more', not: null },
    ],
  },
  {
    alan: 'takip',
    cok: false,
    baslik: 'How often do you want to check in?',
    altBaslik: 'This sets the default alert frequency.',
    secenekler: [
      { deger: 'gunluk', label: 'Daily', not: null },
      { deger: 'haftalik', label: 'Weekly', not: null },
      { deger: 'aylik', label: 'Monthly', not: null },
    ],
  },
  // ABD pivotu: 'pazarlar' sorusu GİZLİ (yalnız ABD). Taslak varsayılanı
  // ['abd'] — AnketEkrani TASLAK_BOS. Alan şemada duruyor, silinmedi.
  {
    alan: 'temalar',
    cok: true,
    baslik: 'Your interests',
    altBaslik: 'We suggest these first in theme search. Pick as many as you like.',
    cipler: ANKET_TEMA_CIPLERI,
  },
  {
    alan: 'bildirimler',
    cok: true,
    baslik: 'What would you like to hear about?',
    altBaslik: 'Alert toggles start from this choice; we ask for permission later.',
    secenekler: [
      { deger: 'liste', label: 'News on stocks in my lists', not: null },
      { deger: 'gundem', label: 'Market news: rates, inflation, geopolitics', not: null },
    ],
  },
];

/** Soru sayısı — "soru n / N" sayacının TEK kaynağı. */
export const ANKET_SORU_SAYISI = ANKET_SORULAR.length;

/**
 * Bir sorunun kayıttaki yanıtı. Çoktan seçmelide dizi, teklide değer
 * ya da `null` (yanıtlanmadı — "boş" değil, YOK).
 */
export function anketYanit(profil: Profil, soru: AnketSoru): string | readonly string[] | null {
  switch (soru.alan) {
    case 'deneyim':
      return profil.deneyim;
    case 'vade':
      return profil.vade;
    case 'dusus':
      return profil.dusus;
    case 'takip':
      return profil.takip;
    case 'pazarlar':
      return profil.pazarlar;
    case 'temalar':
      return profil.temalar;
    case 'bildirimler':
      return profil.bildirimler;
  }
}

/** Soru yanıtlandı mı? "Devam" düğmesinin kapısı. */
export function anketYanitlandi(profil: Profil, soru: AnketSoru): boolean {
  const y = anketYanit(profil, soru);
  if (y == null) return false;
  return Array.isArray(y) ? y.length > 0 : true;
}

// Bilgi amaçlıdır, yatırım tavsiyesi değildir.
