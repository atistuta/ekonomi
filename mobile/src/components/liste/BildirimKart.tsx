// =====================================================================
//  🔔 NOTIFICATIONS — bildirim TERCİHLERİ kartı (Profil / native)
// ---------------------------------------------------------------------
//  NE: kullanıcının bildirim tercihlerini açıp kapattığı yüzey.
//   • Ana anahtar (hepsi açık / kapalı)
//   • Sıklık: Instant · Hourly · Every 4h · Daily
//   • Konular: News · Price moves · Macro · Calendar
//   • Kaynak: Universe (evrendeki listeler) · Selected lists (zilli listeler)
//   • Top stories (Gündem) · Pulse (Nabız)
//
//  KAYIT OTOMATİK: tercih ya da listeler değişince `bildirimOtomatikBaslat`
//  (kök `_layout`) 2 sn sonra cihazı sunucuyla eşitliyor. Senkron kodu
//  YOK — tek kapı iOS'un izin penceresi. "Sync now" yalnız elle tekrar.
//
//  ADRES EKRANA BASILMIYOR: cihazın bildirim adresi kişiye özel; ekran
//  yalnız kayıtlı / değil diyor.
//
//  BURADA HESAP YOK: eşik/ağırlık/formül yok; cümleleri `lib/sozluk.ts`
//  seçiyor, sayıları uç veriyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import {
  BILDIRIM_KONULAR,
  BILDIRIM_SIKLIKLAR,
  bildirimEsitle,
  bildirimTercihDepo,
  bildirimTercihYaz,
  pushSonucDinle,
  pushYukle,
  sonPushSonuc,
  useBildirimTercih,
  useBildirimTercihHazir,
  usePush,
  usePushHazir,
  type BildirimKonu,
  type BildirimSiklik,
} from '@/api';
import { listeBildirimAyarla, useListeler } from '@/api/liste';
import { Card, DISCLAIMER_TEXT, Dugme, Pill } from '@/components';
import { formatGunAySaat } from '@/lib/format';
import {
  BILDIRIM_ARIZA_SOZLUK,
  PUSH_IZIN_ROZET,
  PUSH_IZIN_SOZLUK,
  PUSH_KUR_SOZLUK,
} from '@/lib/sozluk';
import { space, type, useTheme } from '@/theme';

export type BildirimKartProps = Record<string, never>;

const SIKLIK_AD: Record<BildirimSiklik, string> = {
  anlik: 'Instant',
  '1s': 'Hourly',
  '4s': 'Every 4h',
  gunluk: 'Daily',
};

const KONU_AD: Record<BildirimKonu, { ad: string; alt: string }> = {
  haber: { ad: 'News', alt: 'Headlines about your stocks' },
  hareket: { ad: 'Price moves', alt: 'Large daily moves in your stocks' },
  makro: { ad: 'Macro', alt: 'Rates, inflation, jobs data' },
  takvim: { ad: 'Calendar', alt: 'Earnings and economic events' },
};

/** `updatedAt` MİLİSANİYE, `formatGunAySaat` SANİYE ister: birim çevrimi. */
function anMetni(ms: number): string {
  return formatGunAySaat(Math.floor(ms / 1000));
}

/** Ucun makine kodu → cümle. Sözlükte YOKSA `null`: cümle uydurulmaz. */
function arizaCumlesi(kod: string | null): string | null {
  if (!kod) return null;
  return kod in BILDIRIM_ARIZA_SOZLUK
    ? BILDIRIM_ARIZA_SOZLUK[kod as keyof typeof BILDIRIM_ARIZA_SOZLUK]
    : null;
}

export function BildirimKart() {
  const { colors } = useTheme();
  const tercih = useBildirimTercih();
  const tercihHazir = useBildirimTercihHazir();
  const push = usePush();
  const pushHazir = usePushHazir();
  const listeler = useListeler();

  const [sonuc, setSonuc] = useState(sonPushSonuc);
  const [mesgul, setMesgul] = useState(false);

  useEffect(() => {
    void bildirimTercihDepo.oku();
    void pushYukle();
    return pushSonucDinle(setSonuc);
  }, []);

  if (!tercihHazir || !pushHazir) {
    return (
      <Card title="Notifications">
        <Text style={[type.small, { color: colors.textDim }]}>Reading saved data…</Text>
      </Card>
    );
  }

  const kapali = !tercih.acik;
  const anahtarRenk = (v: boolean) => ({
    trackColor: { true: colors.vurguSoft, false: colors.neutralSoft },
    thumbColor: v ? colors.vurgu : colors.textFaint,
  });

  const esitle = () => {
    setMesgul(true);
    void bildirimEsitle().finally(() => setMesgul(false));
  };

  // Son eşitleme cümlesi — denenmediyse satır HİÇ çizilmez.
  let durumCumle: string | null = null;
  let durumHata = false;
  if (sonuc) {
    if (sonuc.ok) {
      durumCumle =
        'Synced ' +
        anMetni(sonuc.updatedAt) +
        ' · ' +
        sonuc.sembol +
        (sonuc.sembol === 1 ? ' stock' : ' stocks') +
        ' followed.' +
        (sonuc.budandi ? ' Only the first 60 are followed.' : '') +
        (sonuc.saklandi ? '' : ' Could not save on this device.');
    } else if (!(sonuc.sebep === 'kapali' && kapali)) {
      const ek = arizaCumlesi(sonuc.kod);
      durumCumle = ek ? PUSH_KUR_SOZLUK[sonuc.sebep] + ' ' + ek : PUSH_KUR_SOZLUK[sonuc.sebep];
      durumHata = true;
    }
  }

  return (
    <Card
      title="Notifications"
      subtitle="Choose what you hear about and how often."
      right={
        <Pill
          label={PUSH_IZIN_ROZET[push.izin]}
          tone={push.izin === 'verildi' ? 'positive' : 'neutral'}
          glyph={null}
          size="sm"
        />
      }>
      <View style={styles.govde}>
        {/* ① ANA ANAHTAR */}
        <View style={styles.satir}>
          <View style={styles.metin}>
            <Text style={[type.body, { color: colors.text }]}>Allow notifications</Text>
            <Text style={[type.micro, { color: colors.textDim }]}>
              {PUSH_IZIN_SOZLUK[push.izin]}
            </Text>
          </View>
          <Switch
            value={tercih.acik}
            onValueChange={(v) => void bildirimTercihYaz({ acik: v })}
            accessibilityLabel={'Notifications: ' + (tercih.acik ? 'on' : 'off')}
            {...anahtarRenk(tercih.acik)}
          />
        </View>

        <View style={[styles.bolum, kapali && styles.soluk]} pointerEvents={kapali ? 'none' : 'auto'}>
          {/* ② SIKLIK */}
          <Text style={[type.microBold, { color: colors.textDim }]}>FREQUENCY</Text>
          <View style={styles.segment}>
            {BILDIRIM_SIKLIKLAR.map((s) => (
              <Dugme
                key={s}
                label={SIKLIK_AD[s]}
                size="sm"
                variant={tercih.siklik === s ? 'solid' : 'outline'}
                tone={tercih.siklik === s ? 'vurgu' : 'neutral'}
                onPress={() => void bildirimTercihYaz({ siklik: s })}
              />
            ))}
          </View>
          <Text style={[type.micro, { color: colors.textFaint }]}>
            {tercih.siklik === 'anlik'
              ? 'Sent as soon as we spot it (checked every 15 minutes).'
              : 'Alerts are grouped and sent at most once per period.'}
          </Text>

          {/* ③ KAYNAK */}
          <Text style={[type.microBold, { color: colors.textDim }]}>STOCKS TO FOLLOW</Text>
          <View style={styles.segment}>
            <Dugme
              label="My universe"
              size="sm"
              variant={tercih.kaynak === 'evren' ? 'solid' : 'outline'}
              tone={tercih.kaynak === 'evren' ? 'vurgu' : 'neutral'}
              onPress={() => void bildirimTercihYaz({ kaynak: 'evren' })}
            />
            <Dugme
              label="Selected lists"
              size="sm"
              variant={tercih.kaynak === 'listeler' ? 'solid' : 'outline'}
              tone={tercih.kaynak === 'listeler' ? 'vurgu' : 'neutral'}
              onPress={() => void bildirimTercihYaz({ kaynak: 'listeler' })}
            />
          </View>
          {tercih.kaynak === 'evren' ? (
            <Text style={[type.micro, { color: colors.textFaint }]}>
              Every list included in your universe.
            </Text>
          ) : listeler.length === 0 ? (
            <Text style={[type.micro, { color: colors.textFaint }]}>No lists yet.</Text>
          ) : (
            listeler.map((l) => {
              const acik = l.notify !== false;
              return (
                <View key={l.id} style={styles.satir}>
                  <Text style={[type.body, styles.metin, { color: colors.text }]} numberOfLines={1}>
                    {l.name}
                  </Text>
                  <Switch
                    value={acik}
                    onValueChange={(v) => void listeBildirimAyarla(l.id, v)}
                    accessibilityLabel={l.name + ' alerts: ' + (acik ? 'on' : 'off')}
                    {...anahtarRenk(acik)}
                  />
                </View>
              );
            })
          )}

          {/* ④ KONULAR */}
          <Text style={[type.microBold, { color: colors.textDim }]}>ABOUT YOUR STOCKS</Text>
          {BILDIRIM_KONULAR.map((k) => {
            const acik = tercih.konular[k];
            return (
              <View key={k} style={styles.satir}>
                <View style={styles.metin}>
                  <Text style={[type.body, { color: colors.text }]}>{KONU_AD[k].ad}</Text>
                  <Text style={[type.micro, { color: colors.textFaint }]}>{KONU_AD[k].alt}</Text>
                </View>
                <Switch
                  value={acik}
                  onValueChange={(v) => void bildirimTercihYaz({ konular: { [k]: v } })}
                  accessibilityLabel={KONU_AD[k].ad + ': ' + (acik ? 'on' : 'off')}
                  {...anahtarRenk(acik)}
                />
              </View>
            );
          })}

          {/* ⑤ GENEL AKIŞLAR */}
          <Text style={[type.microBold, { color: colors.textDim }]}>MARKET-WIDE</Text>
          <View style={styles.satir}>
            <View style={styles.metin}>
              <Text style={[type.body, { color: colors.text }]}>Top stories</Text>
              <Text style={[type.micro, { color: colors.textFaint }]}>
                Major market headlines, not tied to a list
              </Text>
            </View>
            <Switch
              value={tercih.gundem}
              onValueChange={(v) => void bildirimTercihYaz({ gundem: v })}
              accessibilityLabel={'Top stories: ' + (tercih.gundem ? 'on' : 'off')}
              {...anahtarRenk(tercih.gundem)}
            />
          </View>
          <View style={styles.satir}>
            <View style={styles.metin}>
              <Text style={[type.body, { color: colors.text }]}>Pulse</Text>
              <Text style={[type.micro, { color: colors.textFaint }]}>
                Shifts in overall market mood
              </Text>
            </View>
            <Switch
              value={tercih.nabiz}
              onValueChange={(v) => void bildirimTercihYaz({ nabiz: v })}
              accessibilityLabel={'Pulse: ' + (tercih.nabiz ? 'on' : 'off')}
              {...anahtarRenk(tercih.nabiz)}
            />
          </View>
        </View>

        {/* ⑥ DURUM */}
        {durumCumle ? (
          <Text style={[type.micro, { color: durumHata ? colors.negative : colors.textDim }]}>
            {durumCumle}
          </Text>
        ) : null}
        {push.izin === 'reddedildi' ? (
          <Text style={[type.micro, { color: colors.vurgu }]}>
            To receive alerts, allow notifications for PROcess in iOS Settings.
          </Text>
        ) : null}

        <View style={styles.segment}>
          <Dugme
            label={mesgul ? 'Syncing…' : 'Sync now'}
            size="sm"
            variant="outline"
            disabled={mesgul}
            onPress={esitle}
          />
        </View>

        <Text style={[type.micro, { color: colors.textFaint }]}>
          Changes apply automatically. Alerts are informational only.
        </Text>
        <Text style={[type.micro, { color: colors.textFaint }]}>{DISCLAIMER_TEXT}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  // SALT SUNUM ölçüleri — hesap yok.
  govde: { gap: space.sm },
  bolum: { gap: space.sm },
  soluk: { opacity: 0.45 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  metin: { flex: 1, gap: 2 },
  segment: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
});
