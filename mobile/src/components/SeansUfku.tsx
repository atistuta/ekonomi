// =====================================================================
//  SEANS UFKU — NYSE gününün ince zaman şeridi        (Konsept B / native)
// ---------------------------------------------------------------------
//  NE: 04:00 → 20:00 ET ekseni; normal seans (9:30-16:00) kalın iz,
//  "şimdi"ye kadar ŞAFAK (amber) dolgu ve nokta. Altında dört saat
//  etiketi ve tek satır evre metni ("Market open · 10:45 ET").
//
//  NEDEN ŞAFAK RENGİ YALNIZ BURADA: Konsept B kuralı — amber yalnız
//  ZAMANI anlatır. Fiyat yönü yeşil/kırmızı + ▲▼ ile kalır; ikisi
//  karışmaz.
//
//  NEDEN 30 sn ARALIK: ufuk dakikalık; 30 sn en geç yarım dakika gecikme
//  demek, pil maliyeti yok denecek kadar az. Animasyon YOK (azaltılmış
//  hareket ayarına bakmaya gerek kalmıyor).
//
//  Skor matematiği yok — yalnız saat (src/lib/seans.ts).
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { metin, useDil } from '@/lib/dil';
import {
  SEANS_ACILIS,
  UFUK_BAS,
  UFUK_BIT,
  etSaatMetni,
  seansDurumu,
  type SeansDurumu,
} from '@/lib/seans';
import { aile, numeric, space, useTheme } from '@/theme';

const oran = (dk: number) =>
  Math.max(0, Math.min(1, (dk - UFUK_BAS) / (UFUK_BIT - UFUK_BAS)));

const yuzde = (x: number) => `${(x * 100).toFixed(2)}%` as `${number}%`;

/** Dakika değişince yeniden çizilen seans durumu. */
export function useSeans(): SeansDurumu {
  const [durum, setDurum] = useState(() => seansDurumu());
  useEffect(() => {
    const id = setInterval(() => {
      const yeni = seansDurumu();
      setDurum((eski) => (eski.dakika === yeni.dakika && eski.gun === yeni.gun ? eski : yeni));
    }, 30_000);
    return () => clearInterval(id);
  }, []);
  return durum;
}

export function SeansUfku() {
  const { colors } = useTheme();
  const dil = useDil();
  const s = useSeans();

  // Hafta sonu / tatil: dolgu yok, nokta yok — gün "işlemiyor".
  const islemGunu = s.evre !== 'haftasonu' && s.evre !== 'tatil';
  const simdi = oran(s.dakika);
  const rgSol = oran(SEANS_ACILIS);
  const rgSag = oran(s.kapanis);

  const evreMetni = s.bilinmiyor && islemGunu ? null : metin(dil, `seans.${s.evre}`);
  const satir = [evreMetni, `${etSaatMetni(s.dakika)} ET`].filter(Boolean).join(' · ');

  return (
    <View
      style={styles.kok}
      accessible
      accessibilityRole="text"
      accessibilityLabel={satir}>
      <View style={styles.eksen} importantForAccessibility="no-hide-descendants">
        <View style={[styles.iz, { backgroundColor: colors.border }]} />
        <View
          style={[
            styles.seans,
            { backgroundColor: colors.border, left: yuzde(rgSol), width: yuzde(rgSag - rgSol) },
          ]}
        />
        {islemGunu ? (
          <>
            <View style={[styles.dolgu, { backgroundColor: colors.dawn, width: yuzde(simdi) }]} />
            <View
              style={[
                styles.nokta,
                { backgroundColor: colors.dawn, borderColor: colors.bg, left: yuzde(simdi) },
              ]}
            />
          </>
        ) : null}
      </View>
      <View style={styles.etiketler} importantForAccessibility="no-hide-descendants">
        {[UFUK_BAS, SEANS_ACILIS, s.kapanis, UFUK_BIT].map((dk) => (
          <Text key={dk} style={[styles.etiket, { color: colors.textFaint }]}>
            {etSaatMetni(dk)}
          </Text>
        ))}
      </View>
      <Text style={[styles.evre, { color: colors.textDim }]} numberOfLines={1}>
        {satir}
      </Text>
    </View>
  );
}

const NOKTA = 10;

const styles = StyleSheet.create({
  kok: { marginBottom: space.sm },
  eksen: { height: 12, justifyContent: 'center' },
  iz: { position: 'absolute', left: 0, right: 0, height: 2, borderRadius: 1 },
  seans: { position: 'absolute', height: 4, borderRadius: 2 },
  dolgu: { position: 'absolute', left: 0, height: 2, borderRadius: 1 },
  nokta: {
    position: 'absolute',
    width: NOKTA + 6,
    height: NOKTA + 6,
    marginLeft: -(NOKTA + 6) / 2,
    borderRadius: (NOKTA + 6) / 2,
    borderWidth: 3,
  },
  etiketler: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  etiket: { fontFamily: aile.mono, fontSize: 9, lineHeight: 12, ...numeric },
  evre: {
    fontFamily: aile.mono,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: space.xxs,
    ...numeric,
  },
});
