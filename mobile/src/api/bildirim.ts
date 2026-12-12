// =====================================================================
//  BİLDİRİM — bu cihazın push jetonunu `/api/bildirim` ucuna taşıyan
//              katman                                      (şerit B)
// ---------------------------------------------------------------------
//  NE: bildirim iznini ister, cihazın Expo push jetonunu alır ve
//  jeton + kullanıcının BİLDİRİM TERCİHLERİ + sembolleri cihazın
//  rastgele kimliğiyle `/api/bildirim?mod=kayit` ucuna yazar.
//  Paylaşılan senkron kodu GEREKMİYOR: iOS izni tek kapı.
//
//  NEDEN AYRI DOSYA: izin/jeton gibi CİHAZ yetenekleri `client.ts`e
//  (yalnız ağ katmanı) girmez.
//
//  KAPALIYSA İSTEK ATILMAZ: tercihte ana anahtar kapalıysa izin
//  penceresi açılmıyor, kayıt yerine `mod=sil` gidiyor.
//
//  CÜMLE BURADA ÜRETİLMİYOR: her yol yalnız bir `sebep` kodu döner,
//  cümleyi `lib/sozluk.ts` seçer.
//
//  JETON NE EKRANA NE LOGA: jeton kişiye özel bir adres. Dönen birleşim
//  jetonu YALNIZ `pushJetonAl`dan verir (çağıran onu depoya yazar);
//  `pushKur` sonucu jetonu TAŞIMAZ.
//
//  PROJE KİMLİĞİ GÖMÜLÜ DEĞİL: `getExpoPushTokenAsync` için gereken
//  `projectId`, `app.json`daki `extra.eas.projectId`den `expo-constants`
//  ile OKUNUYOR. Kaynağa ikinci bir kopya yazmak, biri değişince
//  ötekinin sessizce yanlış kalması demekti.
//
//  HESAP YOK: eşik/ağırlık/formül yok; uçtan gelen sayı olduğu gibi
//  taşınıyor.
//
//  ÖLÇÜLDÜ (kurulu tip tanımları, 2026-11-07):
//    · `expo-notifications` requestPermissionsAsync/getPermissionsAsync
//      → `NotificationPermissionsStatus` (`granted`, `status`,
//      `canAskAgain`) · `getExpoPushTokenAsync(options?)` →
//      `{ type: 'expo'; data: string }`, `options.projectId`
//      varsayılanı `Constants.expoConfig.extra.eas.projectId`.
//    · `expo-device` → `isDevice: boolean`.
//
//  ÖLÇÜLDÜ (kurulu tip tanımları, 2026-11-29 · expo-notifications 57):
//    · `NotificationsHandler.d.ts`: "The default behavior when the
//      handler is not set or does not respond in time is not to show
//      the notification." → İŞLEYİCİ KURULMAZSA uygulama ÖN YÜZDEYKEN
//      gelen bildirim SESSİZCE YUTULUR. Ayrıca işleyici 3 saniye içinde
//      yanıt vermek zorunda, yoksa bildirim düşürülür.
//    · `Notifications.types.d.ts`: `shouldShowAlert` ARTIK KULLANILMAZ
//      (deprecated) → `shouldShowBanner` + `shouldShowList`;
//      `shouldPlaySound` ve `shouldSetBadge` de ZORUNLU alanlar.
//    · `addNotificationResponseReceivedListener(fn)` →
//      `EventSubscription` (`.remove()`); soğuk açılışta olay
//      KAÇAR, onu `getLastNotificationResponseAsync()` veriyor.
//    · Bildirim içeriği `data: Record<string, string>` — değerler DİZGİ.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { fetchPushDurum, pushKayitGonder, pushKayitSil } from './client';
import {
  bildirimSembolleri,
  bildirimTercihDepo,
  cihazKimligi,
  listelerDepo,
  pushDepo,
  pushIzinYaz,
  pushJetonYaz,
  type PushIzin,
} from './depo';
import type { BildirimDurumResponse } from './types';

/** Ucun kabul ettiği platform kümesi — `client.ts` kapısıyla aynı. */
type PushPlatform = 'ios' | 'android';

// ---------------------------------------------------------------------
//  1. İZİN
// ---------------------------------------------------------------------

export type BildirimIzinSonuc =
  | { ok: true; sebep: 'verildi'; izin: 'verildi' }
  | { ok: false; sebep: 'reddedildi' | 'sorulamadi'; izin: PushIzin };

/**
 * Bildirim iznini ister ve ÖLÇÜLEN hâli cihaza yazar.
 *
 * ÖNCE OKUNUYOR: izin zaten verilmişse sistem penceresi açılmıyor
 * (`getPermissionsAsync`); verilmemişse soruluyor.
 *
 * `sorulamadi` AYRI BİR HÂL: çağrı patlarsa "reddedildi" yazmıyoruz —
 * ölçülememiş hâli olumsuz ölçüme çevirmek sessiz uydurma olurdu. O
 * dalda depodaki `izin` DEĞİŞMEZ.
 */
export async function bildirimIzniIste(): Promise<BildirimIzinSonuc> {
  try {
    const mevcut = await Notifications.getPermissionsAsync();
    const durum = mevcut.granted ? mevcut : await Notifications.requestPermissionsAsync();
    const izin: PushIzin = durum.granted ? 'verildi' : 'reddedildi';
    await pushIzinYaz(izin);
    if (izin === 'verildi') return { ok: true, sebep: 'verildi', izin };
    return { ok: false, sebep: 'reddedildi', izin };
  } catch {
    // Depoya YAZMIYORUZ: ölçüm yapılamadı, önceki hâl geçerli kalsın.
    return { ok: false, sebep: 'sorulamadi', izin: pushDepo.al().izin };
  }
}

// ---------------------------------------------------------------------
//  2. JETON
// ---------------------------------------------------------------------

export type PushJetonSonuc =
  | { ok: true; sebep: 'alindi'; jeton: string; platform: PushPlatform }
  | {
      ok: false;
      sebep: 'cihaz_degil' | 'platform_disi' | 'proje_yok' | 'jeton_alinamadi';
    };

/**
 * `app.json` → `extra.eas.projectId`. `expo-constants` `extra`yı
 * tiplenmemiş sözlük olarak veriyor; burada DARALTILIYOR, `any`
 * sızdırılmıyor. Değer yoksa `null` — uydurma kimlik üretilmiyor.
 */
function projeKimligi(): string | null {
  const extra: unknown = Constants.expoConfig?.extra;
  if (!extra || typeof extra !== 'object') return null;
  const eas: unknown = (extra as Record<string, unknown>).eas;
  if (!eas || typeof eas !== 'object') return null;
  const kimlik: unknown = (eas as Record<string, unknown>).projectId;
  return typeof kimlik === 'string' && kimlik.trim() !== '' ? kimlik.trim() : null;
}

/**
 * Bu cihazın Expo push jetonunu alır.
 *
 * `cihaz_degil` BİR ARIZA DEĞİL: benzeticide/emülatörde push jetonu
 * ALINAMAZ (`Device.isDevice === false`). Bunu "hata" saymak,
 * geliştirme sırasında ekranda sürekli yanlış bir bilgi basmak olurdu —
 * bu yüzden ayrı bir hâl olarak dönüyor.
 *
 * `platform_disi`: uç yalnız 'ios'/'android' kabul ediyor; webde bu yol
 * hiç çalıştırılmamalı.
 *
 * İZNİ BURADA İSTEMİYOR: izin ayrı bir adım (`bildirimIzniIste`), çünkü
 * kullanıcıya sistem penceresini AÇAN eylem açıkça görünür kalmalı.
 */
export async function pushJetonAl(): Promise<PushJetonSonuc> {
  if (!Device.isDevice) return { ok: false, sebep: 'cihaz_degil' };

  const platform = Platform.OS;
  if (platform !== 'ios' && platform !== 'android') {
    return { ok: false, sebep: 'platform_disi' };
  }

  const projectId = projeKimligi();
  if (!projectId) return { ok: false, sebep: 'proje_yok' };

  try {
    const jeton = await Notifications.getExpoPushTokenAsync({ projectId });
    const deger = String(jeton?.data ?? '').trim();
    if (deger === '') return { ok: false, sebep: 'jeton_alinamadi' };
    return { ok: true, sebep: 'alindi', jeton: deger, platform };
  } catch {
    // Yakalanan hata METNİ yüzeye çıkmıyor: jetonu/kimliği taşıyabilir.
    return { ok: false, sebep: 'jeton_alinamadi' };
  }
}

// ---------------------------------------------------------------------
//  3. KAYIT (tercih → izin → jeton → cihaz kimliği → uca yaz)
// ---------------------------------------------------------------------

export type PushKurSebep =
  | 'kapali'
  | 'reddedildi'
  | 'sorulamadi'
  | 'cihaz_degil'
  | 'platform_disi'
  | 'proje_yok'
  | 'jeton_alinamadi'
  | 'cihaz_yok'
  | 'uc_hatasi';

export type PushKurSonuc =
  | {
      ok: true;
      sebep: 'kuruldu';
      /** Uçta saklanan sembol sayısı — UÇTA sayıldı. */
      sembol: number;
      /** Cihaz tarafında 60 tavanı aşıldıysa `true`. */
      budandi: boolean;
      /** UNIX MİLİSANİYE — ucun bildirdiği an. */
      updatedAt: number;
      /** Cihaz deposuna yazılamadıysa `false`: kayıt bu oturumluk. */
      saklandi: boolean;
    }
  | {
      ok: false;
      sebep: PushKurSebep;
      /** Ucun MAKİNE hata kodu — cümleyi sözlük seçer. `null` = yok. */
      kod: string | null;
    };

/**
 * Tüm zinciri yürütür. SIRA BİLİNÇLİ:
 *   ① tercih — ana anahtar KAPALIYSA izin penceresi AÇILMAZ, ağa çıkılmaz.
 *   ② izin · ③ jeton · ④ cihaz kimliği · ⑤ uca yazma · ⑥ cihaza saklama.
 */
export async function pushKur(signal?: AbortSignal): Promise<PushKurSonuc> {
  const tercih = await bildirimTercihDepo.oku();
  if (!tercih.acik) return { ok: false, sebep: 'kapali', kod: null };

  const izin = await bildirimIzniIste();
  if (!izin.ok) return { ok: false, sebep: izin.sebep, kod: null };

  const jeton = await pushJetonAl();
  if (!jeton.ok) return { ok: false, sebep: jeton.sebep, kod: null };

  let cihaz: string;
  try {
    cihaz = await cihazKimligi();
  } catch {
    return { ok: false, sebep: 'cihaz_yok', kod: null };
  }

  await listelerDepo.oku();
  const { semboller, budandi } = bildirimSembolleri(tercih.kaynak);

  const yanit = await pushKayitGonder(
    {
      cihaz,
      token: jeton.jeton,
      platform: jeton.platform,
      dil: 'en',
      tercih,
      semboller,
    },
    { signal },
  );
  if (!yanit.ok) {
    return { ok: false, sebep: 'uc_hatasi', kod: yanit.error.code ?? null };
  }

  const ts = new Date(yanit.data.updatedAt).toISOString();
  const saklandi = await pushJetonYaz(jeton.jeton, jeton.platform, ts);
  return {
    ok: true,
    sebep: 'kuruldu',
    sembol: yanit.data.sembol,
    budandi,
    updatedAt: yanit.data.updatedAt,
    saklandi,
  };
}

/**
 * Bu cihazı sunucudan siler (ana anahtar kapatılınca). Kimlik hiç
 * üretilmemişse sunucuda kayıt da yoktur — ağa çıkılmaz.
 */
export async function pushKapat(signal?: AbortSignal): Promise<{ ok: boolean; kod: string | null }> {
  const mevcut = await pushDepo.oku();
  if (!mevcut.cihaz) return { ok: true, kod: null };
  const yanit = await pushKayitSil(mevcut.cihaz, { signal });
  return yanit.ok ? { ok: true, kod: null } : { ok: false, kod: yanit.error.code ?? null };
}

// ---------------------------------------------------------------------
//  4. SUNUCU DURUMU (salt gösterim)
// ---------------------------------------------------------------------

export type BildirimDurumSonuc =
  | { ok: true; veri: BildirimDurumResponse }
  | { ok: false; sebep: 'kapali' | 'uc_hatasi'; kod: string | null };

/** BU cihaz sunucuda kayıtlı mı? Kimlik yoksa `kapali` (ağa çıkılmaz). */
export async function bildirimDurumOku(signal?: AbortSignal): Promise<BildirimDurumSonuc> {
  const mevcut = await pushDepo.oku();
  if (!mevcut.cihaz) return { ok: false, sebep: 'kapali', kod: null };
  const sonuc = await fetchPushDurum(mevcut.cihaz, { signal });
  if (!sonuc.ok) return { ok: false, sebep: 'uc_hatasi', kod: sonuc.error.code ?? null };
  return { ok: true, veri: sonuc.data };
}

// ---------------------------------------------------------------------
//  4b. OTOMATİK EŞİTLEME
// ---------------------------------------------------------------------
//  Uygulama açılışında (anket çözüldükten sonra) bir kez çağrılır:
//   · tercih açıksa izin ister ve kaydeder (izin zaten verildiyse
//     pencere açılmaz),
//   · tercih ya da listeler değişince ~2 sn sonra yeniden yazar,
//     ana anahtar kapanınca sunucudan siler.
//  Ardışık değişiklikler tek isteğe toplanır. Benzeticide/webde
//  (`cihaz_degil`/`platform_disi`) sessizce hiçbir şey yapmaz.
// ---------------------------------------------------------------------

let otomatikKuruldu = false;
let sonKurSonuc: PushKurSonuc | null = null;
const sonucDinleyiciler = new Set<(s: PushKurSonuc) => void>();

/** Son eşitlemenin sonucu (kart rozeti için). `null` = henüz denenmedi. */
export function sonPushSonuc(): PushKurSonuc | null {
  return sonKurSonuc;
}

export function pushSonucDinle(fn: (s: PushKurSonuc) => void): () => void {
  sonucDinleyiciler.add(fn);
  return () => {
    sonucDinleyiciler.delete(fn);
  };
}

let calisiyor = false;
let bekleyen = false;

/** Tercihe göre kaydeder ya da siler; aynı anda tek tur. */
export async function bildirimEsitle(): Promise<PushKurSonuc> {
  if (calisiyor) {
    bekleyen = true;
    return sonKurSonuc ?? { ok: false, sebep: 'kapali', kod: null };
  }
  calisiyor = true;
  try {
    let sonuc: PushKurSonuc;
    const tercih = await bildirimTercihDepo.oku();
    if (!tercih.acik) {
      const k = await pushKapat();
      sonuc = { ok: false, sebep: 'kapali', kod: k.kod };
    } else {
      sonuc = await pushKur();
    }
    sonKurSonuc = sonuc;
    for (const fn of sonucDinleyiciler) fn(sonuc);
    return sonuc;
  } finally {
    calisiyor = false;
    if (bekleyen) {
      bekleyen = false;
      void bildirimEsitle();
    }
  }
}

export function bildirimOtomatikBaslat(): () => void {
  if (otomatikKuruldu || Platform.OS === 'web') return () => {};
  otomatikKuruldu = true;
  let zamanlayici: ReturnType<typeof setTimeout> | null = null;
  const planla = () => {
    if (zamanlayici) clearTimeout(zamanlayici);
    zamanlayici = setTimeout(() => {
      zamanlayici = null;
      void bildirimEsitle();
    }, 2000);
  };
  void bildirimEsitle();
  const b1 = bildirimTercihDepo.abone(planla);
  const b2 = listelerDepo.abone(planla);
  return () => {
    if (zamanlayici) clearTimeout(zamanlayici);
    b1();
    b2();
    otomatikKuruldu = false;
  };
}

// ---------------------------------------------------------------------
//  5. ÖN YÜZ İŞLEYİCİSİ (uygulama AÇIKKEN gelen bildirim)
// ---------------------------------------------------------------------

/**
 * Uygulama ÖN YÜZDEYKEN gelen bildirimin GÖSTERİLMESİNİ sağlar.
 *
 * NEDEN ZORUNLU: kurulu tip tanımı (dosya başlığındaki ölçüm) "işleyici
 * kurulmazsa VARSAYILAN DAVRANIŞ bildirimi GÖSTERMEMEKTİR" diyor. Yani
 * bu çağrı olmadan kullanıcı uygulamanın içindeyken bildirim SESSİZCE
 * YUTULUYOR — jeton kayıtlı, uç gönderiyor, ekranda hiçbir şey yok.
 *
 * `shouldSetBadge: false` — SAYAÇ TUTULMUYOR: okunmuş/okunmamış defteri
 * hiçbir yerde yok, rozete sayı basmak ÖLÇÜLMEMİŞ sayı basmak olurdu.
 * `shouldPlaySound: true` — Android'de sesi kapatmak açılır uyarıyı da
 * bastırıyor (ölçüm), bildirimin görünür olması bu alana bağlı.
 *
 * TEK KEZ: işleyici küresel; iki kez kurmak aynı nesneyi üst üste
 * yazmak olur, bayrakla kapatıldı. 3 saniye kuralı için işleyici
 * HESAP YAPMIYOR, sabit bir nesne dönüyor.
 */
let onYuzKuruldu = false;

export function bildirimOnYuzKur(): void {
  if (onYuzKuruldu) return;
  onYuzKuruldu = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// ---------------------------------------------------------------------
//  6. DOKUNUŞ (bildirime basınca o hisseyi aç)
// ---------------------------------------------------------------------

/** Dokunuşun hedefi — gönderenin HAZIR verdiği iki alan. */
export type DokunusHedefi = { sembol: string; pazar: string | null };

/**
 * Bildirim içeriğinden hedefi okur. ÇÖZÜMLEME YOK: `sembol` ve `pazar`
 * gönderen tarafta (`api/_bildirim.js` sembolSuz/pazarSuz) SÜZÜLMÜŞ
 * hâlde AYRI alanlar olarak geliyor; burada yalnız tip denetimi var.
 *
 * NEDEN URL'DEN TÜRETİLMİYOR: işçinin `url` alanı ya web anasayfasını ya
 * DIŞ bir haber bağlantısını taşıyor (ölçüldü: `worker/movers.mjs` →
 * anasayfa, `worker/poll.mjs` → `it.link`). O dizgiden sembol çıkarmak
 * `.IS` ekini ve pazarı UYDURMAK olurdu; `lib/gezinme.ts` başlığındaki
 * ölçüm pazarın ÜRÜN DAVRANIŞI olduğunu söylüyor.
 *
 * `sembol` yoksa `null` → dokunuş yalnız uygulamayı açar, yönlendirme
 * YOK. Haber/takvim bildirimleri bu yüzden sessiz kalıyor: dışarıya
 * istenmeyen tarayıcı açılışı YAPILMIYOR.
 */
function hedefCoz(yanit: Notifications.NotificationResponse | null): DokunusHedefi | null {
  const veri = yanit?.notification?.request?.content?.data as Record<string, unknown> | undefined;
  if (!veri) return null;
  const sembol = veri.sembol;
  if (typeof sembol !== 'string' || !sembol) return null;
  const pazar = veri.pazar;
  return { sembol, pazar: typeof pazar === 'string' && pazar ? pazar : null };
}

/**
 * Bildirime dokunuşu dinler ve hedefi `gider`e verir.
 *
 * GEZİNME BURADA DEĞİL: bu katman `expo-router` görmüyor; ekranı açacak
 * çağrı DIŞARIDAN enjekte ediliyor (`_layout.tsx` → `hisseAc`). Böylece
 * api katmanı gezinmeden bağımsız kalıyor.
 *
 * İKİ KAYNAK, TEK HEDEF:
 *   · dinleyici — uygulama açıkken/arka plandayken gelen dokunuş,
 *   · `getLastNotificationResponseAsync` — SOĞUK AÇILIŞ: uygulama
 *     bildirime basılarak açıldığında olay dinleyici kurulmadan ÖNCE
 *     geçiyor, onu yalnız bu çağrı veriyor (ölçüldü).
 * İkisi aynı dokunuşu verebildiği için `identifier` ile TEK KEZ
 * işleniyor — aynı hisse iki kez açılmıyor.
 *
 * @returns aboneliği bırakan işlev (useEffect temizliği).
 */
export function bildirimDokunusDinle(gider: (hedef: DokunusHedefi) => void): () => void {
  let canli = true;
  const islenen = new Set<string>();

  const isle = (yanit: Notifications.NotificationResponse | null) => {
    if (!canli) return;
    const hedef = hedefCoz(yanit);
    if (!hedef) return;
    const kimlik = yanit?.notification?.request?.identifier;
    if (typeof kimlik === 'string' && kimlik) {
      if (islenen.has(kimlik)) return;
      islenen.add(kimlik);
    }
    gider(hedef);
  };

  const abonelik = Notifications.addNotificationResponseReceivedListener(isle);

  // Soğuk açılış. Hata YUTULUYOR: dokunuş geçmişi okunamazsa uygulama
  // normal açılmalı — bu yol asla açılışı düşürmemeli.
  void Notifications.getLastNotificationResponseAsync()
    .then(isle)
    .catch(() => {});

  return () => {
    canli = false;
    abonelik.remove();
  };
}

// Bilgi amaçlıdır, yatırım tavsiyesi değildir.
