// =====================================================================
//  ARAMA — 5. sekme, MOTORA BAĞLI                     (FAZ 2 / native)
// ---------------------------------------------------------------------
//  NE: iki iş, tek alan: (1) sembol ölç → /api/recommend, sonucu
//  takip listesine ekle; (2) tema ara → /api/theme (🔭 tematik keşif).
//
//  (3) ÇOK PAZARLI ADAY LİSTESİ → /api/arama (🔎 Adaylar kartı):
//  yazılan terim için kripto + ABD + BIST adayları, her biri NE OLDUĞU
//  yazılı; seçimi KULLANICI yapıyor. NEDEN: çıplak bir terimin pazarı
//  ÖLÇÜLMEDEN BİLİNEMEZ — eskiden sunucu tahmin ediyordu ve çıplak
//  `ASELS` sessizce `US` sayılıp skor `null` dönüyordu. Kart kendi
//  ucuna gidiyor, kendi gecikmesini/iptalini taşıyor.
//
//  NEDEN TEK ALAN İKİ DÜĞME: web'de de "🔎 Arama" sekmesi hem sembol
//  hem tema girişi; 5 menü düzeni korunuyor, yeni sekme açılmıyor.
//  Hangi işin istendiğini TAHMİN ETMİYORUZ (metinde nokta var mı diye
//  bakmak sessiz bir sezgi olurdu) — kullanıcı düğmeyle söylüyor.
//
//  NEDEN TEMA SONUCU BOŞKEN "ölçemedim" YAZIYOR: ÖLÇÜLDÜ (2026-10-18)
//  → üretimde /api/theme 200 ile `{"candidates":[],"error":"no_key"}`
//  dönüyor (ANTHROPIC_API_KEY sunucuda yok). Boş listeyi "sonuç yok"
//  diye göstermek YALAN olurdu: aranmadı. `client.ts`in `temaKodMetni`
//  çevirisi bu ayrımı taşıyor.
//
//  NEDEN BİR DE 📰 TEMA HABERLERİ KARTI VAR: aynı tema için manşetler
//  (/api/news) ayrı bir uçta duruyor; aynı ekranda görünmezse kullanıcı
//  "ilişkili hisseler" ile "temanın haberleri" arasında iki ekran
//  gezinir. Kart AYNI `temaSorgu` ile besleniyor — iki uç, tek tema.
//
//  HİSSE↔HABER İLİŞKİSİ UÇTAN GELMİYOR: ÖLÇÜLDÜ 2026-10-25 —
//  /api/theme yalnız {symbol, market, name, reason}, /api/news yalnız
//  manşet maddeleri döndürüyor; "bu manşet şu hisseyi destekliyor"
//  bilgisi HİÇBİR uçta yok. Başlık metninde sembol/şirket adı aramak
//  İSTEMCİDE HESAP olurdu (native kuralı) — o yüzden kart eşleşme
//  İDDİA ETMİYOR ve bunu ekranda açıkça yazıyor.
//
//  KÖPRÜ: 📡 Bugün ekranındaki 🔭 tematik haber arama alanı ile bu ekran
//  `tema` yol parametresiyle bağlı — iki yönde de aynı tema taşınıyor.
//
//  ── 🕘 SON ARAMALAR: CİHAZ-YEREL, AĞ TURU YOK ──────────────────────
//  Depo katmanı ZATEN VARDI (`api/depo.ts`: `aramalarDepo` · `AZAMI_ARAMA`
//  = 12 · `aramaHatirla()`), ama HİÇBİR ekran okumuyordu (ölçüldü: bu
//  simgeler yalnız `depo.ts` ve `api/index.ts` içinde geçiyordu). Bu
//  ekran onları kullanıyor; YENİ BAĞIMLILIK EKLENMEDİ (sürücü depo
//  katmanının kendi sürücüsü), yeni uç ÇAĞRILMADI.
//
//  NEDEN YALNIZ "Sembol ölç" KAYDEDİLİYOR: depo kaydı `{symbol, market}`.
//  Tema metni sembol DEĞİL ve pazarı ÖLÇÜLMEMİŞTİR; 'yapay zeka'yı
//  sembol gibi yazmak uydurma kayıt olurdu. Ekranda bu AÇIKÇA yazıyor.
//
//  KAYIT SUNUCUYA GİTMİYOR: `aramalarDepo` cihaz deposu; temizleme de
//  cihazda (`aramalarDepo.temizle()`).
//
//  NEDEN SEMBOL SONUCU TEK SATIR: istek tek sembolle gidiyor; sözleşme
//  sınırı 8 ve o sınır listenin işi (bkz. api/liste.ts).
//
//  BURADA HESAP YOK: fiyat/skor/bant uçtan; ekleme sınırı bile motor
//  sözleşmesinden (AZAMI_SEMBOL) okunuyor.
//
//  ── SIRALAMA KURALI (TASARIM TURU 2) ───────────────────────────────
//  1) Girdi (sembol/tema kutusu) — ekranın işi aramak
//  2) Cihazdaki geçmiş: son aramalar
//  3) Ölçüm sonuçları: aday · sembol sonucu
//  4) Tematik keşif ve tema haberleri (girdi bekleyen yüzeyler) en sonda
//  ÖLÇÜLDÜ 2026-10-31: bu sekme kurala ZATEN UYUYOR; kart taşınmadı.
//
//  ── KONSEPT B (2026-12-04) ─────────────────────────────────────────
//  Önizleme (docs/tanitim/process-us.html) `search` ekranı: alt çizgili
//  `.srch` girişi; sorgu boşken "Recent", doluyken "N stocks" `.r`
//  satırları. "Popular in the US" önizlemede ÖRNEK veri — ölçülmüş
//  karşılığı yok, o yüzden BASILMIYOR. Yalnız ABD: BIST kayıtları
//  gizleniyor (silinmiyor).
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  AZAMI_HABER_SORGU,
  AZAMI_SEMBOL,
  aramaHatirla,
  aramalarDepo,
  ekle,
  fetchNews,
  fetchRecommend,
  fetchTheme,
  haberOlcumEksik,
  temaKodMetni,
  useAramalar,
  useIstek,
  useListe,
  useTurHazir,
  type AramaKaydi,
  type HaberMadde,
} from '@/api';
import {
  Card,
  Dugme,
  Durum,
  HaberOlcumEksikRozet,
  HisseSatir,
  OlcemedimKutu,
  OlcumEksikRozet,
  ScreenShell,
  TabIkon,
  VeriYok,
} from '@/components';
import { AdayKarti } from '@/components/arama';
import { DuyarlilikOzeti, HaberSatiri } from '@/components/kesfet';
import { formatPrice, formatScore } from '@/lib/format';
import { hisseAc } from '@/lib/gezinme';
import { metin as soz, useDil } from '@/lib/dil';
import { aile, space, type, useTheme } from '@/theme';

export default function AramaScreen() {
  const { colors } = useTheme();
  const dil = useDil();
  const liste = useListe();
  // Bugün ekranından gelen tema: alan ONUNLA doluyor (taze mount tuzağı
  // için içerik durumları doğrudan `gelenTema` ile tohumlanıyor).
  const params = useLocalSearchParams<{ tema?: string }>();
  const gelenTema = (params.tema ?? '').trim().slice(0, AZAMI_HABER_SORGU);

  const [metin, setMetin] = useState(gelenTema);
  const [sembolSorgu, setSembolSorgu] = useState('');
  const [temaSorgu, setTemaSorgu] = useState(gelenTema);
  const [bildirim, setBildirim] = useState<string | null>(null);

  const [sonGelen, setSonGelen] = useState(gelenTema);
  if (gelenTema && gelenTema !== sonGelen) {
    setSonGelen(gelenTema);
    setMetin(gelenTema);
    setTemaSorgu(gelenTema);
  }

  /** "Score symbol" tek kapı: isteği açar VE cihaz kaydını yazar. */
  const olc = useCallback((ham: string) => {
    const sembol = ham.trim().toUpperCase();
    if (!sembol) return;
    setSembolSorgu(sembol);
    void aramaHatirla(sembol).then((sonuc) => {
      if (!sonuc.ok) setBildirim(sonuc.mesaj);
    });
  }, []);

  const sembolCagri = useCallback(
    (signal: AbortSignal) => fetchRecommend([sembolSorgu], { vade: 'orta', signal }),
    [sembolSorgu],
  );
  const sembolIstek = useIstek(sembolCagri, sembolSorgu, { etkin: sembolSorgu.length > 0 });

  const temaCagri = useCallback(
    (signal: AbortSignal) => fetchTheme(temaSorgu, { signal }),
    [temaSorgu],
  );
  const temaIstek = useIstek(temaCagri, temaSorgu, { etkin: temaSorgu.length > 0 });

  const satir = sembolIstek.veri?.sonuclar?.[0] ?? null;
  const temaKod = temaKodMetni(temaIstek.veri?.error);
  const adaylar = temaIstek.veri?.candidates ?? [];
  const sorguVar = metin.trim().length > 0;

  return (
    <ScreenShell
      title={soz(dil, 'alt.search')}
      note={'Watchlists hold up to ' + AZAMI_SEMBOL + ' symbols per request (engine contract).'}>
      <View>
        {/* First light: cam kapsül alan (48 yük., radius 24, ince çerçeve). */}
        <View style={[styles.srch, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <TabIkon ad="arama" color={colors.textDim} size={18} />
          <TextInput
            value={metin}
            onChangeText={(t) => {
              setMetin(t);
              setBildirim(null);
            }}
            placeholder="Ticker or company"
            placeholderTextColor={colors.textFaint}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            onSubmitEditing={() => olc(metin)}
            accessibilityLabel="Ticker or company"
            style={[styles.girdi, { color: colors.text }]}
          />
        </View>
        {sorguVar ? (
          <View style={styles.dugmeler}>
            <Dugme label="Score symbol" size="sm" onPress={() => olc(metin)} />
            <Dugme
              label="Search theme"
              size="sm"
              variant="outline"
              tone="neutral"
              onPress={() => setTemaSorgu(metin.trim())}
            />
          </View>
        ) : null}
        {bildirim ? (
          <Text style={[type.micro, { color: colors.textDim, marginTop: space.sm }]}>
            {bildirim}
          </Text>
        ) : null}
      </View>

      {/* Sorgu boşken: cihazdaki son aramalar (ağ turu yok). */}
      {!sorguVar ? (
        <SonAramalarKarti
          onSec={(sembol) => {
            setMetin(sembol);
            setBildirim(null);
            olc(sembol);
          }}
        />
      ) : null}

      {/* Sorgu doluyken: "N stocks" adayları (gecikme/iptal kartın içinde). */}
      {sorguVar ? <AdayKarti terim={metin} /> : null}

      {sembolSorgu ? (
        <Card title="Score">
          <Durum
            durum={sembolIstek.durum}
            hata={sembolIstek.hata}
            yenile={sembolIstek.yenile}
            iskelet={1}
            sekil="satir"
            kartsiz
            bosMetin="Type a ticker and tap 'Score symbol'."
          />
          {sembolIstek.durum === 'veri' ? (
            satir && satir.market !== 'BIST' ? (
              <View>
                <OlcumEksikRozet kaynak={satir} />
                <HisseSatir
                  sym={satir.sym}
                  nm={satir.composite.band ?? null}
                  p={formatPrice(satir.plan?.seviye?.price ?? satir.fa.price, null)}
                  sc={formatScore(satir.composite.blendedShown)}
                  onPress={() => hisseAc(satir.sym, satir.market)}
                  accessibilityLabel={satir.sym + ' — open stock page'}
                />
                <Dugme
                  label={liste.includes(satir.sym) ? 'In list' : 'Add to list'}
                  size="sm"
                  variant="outline"
                  tone="neutral"
                  disabled={liste.includes(satir.sym)}
                  onPress={() => {
                    const s = ekle(satir.sym);
                    setBildirim(s.ok ? s.sembol + ' added to list.' : s.mesaj);
                  }}
                  style={{ marginTop: space.sm, alignSelf: 'flex-start' }}
                />
              </View>
            ) : (
              <VeriYok kartsiz metin={'No US result for ' + sembolSorgu + '.'} />
            )
          ) : null}
        </Card>
      ) : null}

      {temaSorgu ? (
        <Card title={'Theme · ' + temaSorgu}>
          <Durum
            durum={temaIstek.durum}
            hata={temaIstek.hata}
            yenile={temaIstek.yenile}
            iskelet={2}
            sekil="satir"
            kartsiz
            bosMetin="Type a theme, e.g. 'AI chips' or 'defense'."
          />
          {temaIstek.durum === 'veri' ? (
            temaKod ? (
              <OlcemedimKutu metin={temaKod} />
            ) : adaylar.length ? (
              <View>
                {adaylar.map((a) => (
                  <HisseSatir
                    key={a.symbol}
                    sym={a.symbol}
                    nm={a.reason ?? a.name ?? null}
                    sag={
                      <Pressable
                        onPress={() => {
                          const s = ekle(a.symbol);
                          setBildirim(s.ok ? s.sembol + ' added to list.' : s.mesaj);
                        }}
                        disabled={liste.includes(a.symbol)}
                        accessibilityRole="button"
                        accessibilityLabel={'Add ' + a.symbol + ' to list'}
                        hitSlop={10}>
                        <Text
                          style={[
                            styles.ekle,
                            { color: liste.includes(a.symbol) ? colors.textFaint : colors.text },
                          ]}>
                          {liste.includes(a.symbol) ? '✓' : '+'}
                        </Text>
                      </Pressable>
                    }
                  />
                ))}
              </View>
            ) : (
              <VeriYok kartsiz metin="The engine returned no stocks for this theme." />
            )
          ) : null}
        </Card>
      ) : null}

      {temaSorgu ? <TemaHaberleriKarti sorgu={temaSorgu} /> : null}
    </ScreenShell>
  );
}

/**
 * RECENT — cihaz deposu, UÇ YOK. Okuma bitmeden "yok" yazılmıyor.
 * Yalnız ABD: BIST kayıtları gizleniyor (depoda duruyor).
 */
function SonAramalarKarti({ onSec }: { onSec: (sembol: string) => void }) {
  const { colors } = useTheme();
  const aramalar = useAramalar();
  const hazir = useTurHazir(aramalarDepo);
  const abd = aramalar.filter((k: AramaKaydi) => k.market !== 'BIST');

  return (
    <Card
      title="Recent"
      right={
        hazir && abd.length ? (
          <Pressable
            onPress={() => {
              void aramalarDepo.temizle();
            }}
            accessibilityRole="button"
            accessibilityLabel="Clear recent searches"
            hitSlop={10}>
            <Text style={[styles.temizle, { color: colors.textDim }]}>Clear</Text>
          </Pressable>
        ) : null
      }>
      {!hazir ? (
        <Text style={[type.micro, { color: colors.textDim }]}>Reading this device…</Text>
      ) : abd.length === 0 ? (
        <Text style={[type.micro, { color: colors.textDim }]}>
          No searches yet. Scored tickers are kept on this device only.
        </Text>
      ) : (
        <View style={styles.cipler}>
          {abd.map((k: AramaKaydi) => (
            <Pressable
              key={k.market + ':' + k.symbol}
              onPress={() => onSec(k.symbol)}
              accessibilityRole="button"
              accessibilityLabel={'Score ' + k.symbol + ' again'}
              style={({ pressed }) => [
                styles.cip,
                { borderColor: colors.border, backgroundColor: pressed ? colors.bgPressed : colors.bgCard },
              ]}>
              <Text style={[styles.cipYazi, { color: colors.text }]}>{k.symbol}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </Card>
  );
}

/**
 * THEME NEWS — `/api/news`, aynı tema, ABD beslemesi. Hisse↔manşet
 * eşleşmesi uçtan gelmiyor; kart eşleşme İDDİA ETMİYOR.
 */
function TemaHaberleriKarti({ sorgu }: { sorgu: string }) {
  const { colors } = useTheme();

  const cagri = useCallback(
    (signal: AbortSignal) => fetchNews(sorgu, { market: 'US', signal }),
    [sorgu],
  );
  const { durum, veri, hata, yenile } = useIstek(cagri, 'tema-haber:US:' + sorgu, {
    etkin: sorgu.length > 0,
  });

  const maddeler: HaberMadde[] = veri?.maddeler ?? [];
  const eksik = haberOlcumEksik(veri ?? null);

  return (
    <Card title="Theme news">
      <Durum
        durum={durum}
        hata={hata}
        yenile={yenile}
        kartsiz
        iskelet={3}
        sekil="metin"
        bosMetin="Search a theme to see its headlines."
      />

      {durum === 'veri' && veri ? <HaberOlcumEksikRozet kaynak={veri} /> : null}

      {durum === 'veri' && veri && eksik ? (
        <OlcemedimKutu
          metin={
            'Headline scan did not finish — ' +
            (veri.uyari ?? 'no full scan reported') +
            '. The list below may be incomplete.'
          }
          yenile={yenile}
        />
      ) : null}

      {durum === 'veri' && !eksik ? <DuyarlilikOzeti duyarlilik={veri?.duyarlilik} /> : null}

      {durum === 'veri' && veri && veri.adet === 0 && !eksik ? (
        <VeriYok kartsiz metin={'No headlines found for “' + sorgu + '”.'} />
      ) : null}

      {durum === 'veri' && maddeler.length ? (
        <View>
          {maddeler.map((m, i) => (
            <HaberSatiri key={(m.link || '') + '#' + i} madde={m} />
          ))}
        </View>
      ) : null}

      <Text style={[type.micro, { color: colors.textFaint }]}>
        Headlines are for the theme; they are not matched to the stocks above.
      </Text>

      <Pressable
        onPress={() => router.navigate({ pathname: '/bugun', params: { tema: sorgu } })}
        accessibilityRole="link"
        hitSlop={8}>
        <Text style={[styles.link, { color: colors.text }]}>Open in Today ›</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  // First light (2026-12-06): cam kapsül arama alanı.
  srch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 24,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth * 2,
    paddingHorizontal: 16,
  },
  girdi: { flex: 1, minWidth: 0, fontSize: 17, paddingVertical: 0 },
  // Son aramalar: mono sembol çipleri.
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  cipYazi: { fontFamily: aile.mono, fontSize: 14, lineHeight: 18, fontWeight: '600' },
  dugmeler: { flexDirection: 'row', gap: space.sm, marginTop: space.md, flexWrap: 'wrap' },
  ekle: { fontSize: 18, lineHeight: 20, width: 24, textAlign: 'center' },
  temizle: { fontSize: 13, fontWeight: '600' },
  link: { fontSize: 12, textDecorationLine: 'underline' },
});
