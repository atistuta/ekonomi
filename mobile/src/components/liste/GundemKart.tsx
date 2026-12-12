// =====================================================================
//  🌍 GÜNDEMDEN HABERDAR ET — kutucuk + dürüst dipnot (PROcess / native)
// ---------------------------------------------------------------------
//  NE: tasarım dilindeki "gündemden haberdar et / faiz, enflasyon,
//  jeopolitik" satırı. Anahtar, anket kaydındaki `bildirimler` dizisine
//  dünya gündemi bildirimini açıp kapatıyor.
//
//  KAYNAK: bildirim tercihindeki `gundem` alanı (depo.ts §21.5) —
//  Profil > Notifications'taki "Top stories" ile AYNI anahtar. Sunucu
//  (`api/_bildirim.js`) bu alanı gönderimde süzüyor; tercih değişince
//  `bildirimOtomatikBaslat` cihazı yeniden eşitliyor.
//
//  BURADA HESAP YOK: eşik, ağırlık, skor yok; tek bir tercih yazılıyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useEffect } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import {
  bildirimTercihDepo,
  bildirimTercihYaz,
  useBildirimTercih,
  useBildirimTercihHazir,
} from '@/api/depo';
import { Card } from '@/components';
import { space, type, useTheme } from '@/theme';

export type GundemKartProps = Record<string, never>;

export function GundemKart() {
  const { colors } = useTheme();
  const tercih = useBildirimTercih();
  const hazir = useBildirimTercihHazir();

  useEffect(() => {
    void bildirimTercihDepo.oku();
  }, []);

  const acik = tercih.acik && tercih.gundem;

  function yaz(v: boolean) {
    // Açarken ana anahtar kapalıysa onu da açar; yoksa anahtar yalan söylerdi.
    void bildirimTercihYaz(v ? { gundem: true, acik: true } : { gundem: false });
  }

  return (
    <Card title="Market news">
      {hazir ? (
        <View style={styles.satir}>
          <View style={styles.metin}>
            <Text style={[type.body, { color: colors.text }]}>Rates, inflation, geopolitics</Text>
            <Text style={[type.micro, { color: colors.textFaint }]}>
              Global news, not tied to any list.
            </Text>
          </View>
          <Switch
            value={acik}
            onValueChange={yaz}
            accessibilityLabel={'News alerts: ' + (acik ? 'on' : 'off')}
            trackColor={{ true: colors.vurguSoft, false: colors.neutralSoft }}
            thumbColor={acik ? colors.vurgu : colors.textFaint}
          />
        </View>
      ) : (
        <Text style={[type.small, { color: colors.textDim }]}>Reading saved data…</Text>
      )}
      <Text style={[type.micro, { color: colors.textFaint }]}>
        More choices in Profile › Notifications.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  metin: { flex: 1, gap: 2 },
});

// Bilgi amaçlıdır, yatırım tavsiyesi değildir.
