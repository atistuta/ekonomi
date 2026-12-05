// =====================================================================
//  PROFİL KARTI — anketin yanıtları + yeniden yapma     (PROcess / native)
// ---------------------------------------------------------------------
//  NE: ankette ne yanıtlandığını özetler ve anketi yeniden açar
//  (`profilSifirla` kaydı siler; kabuk anketi yeniden basar).
//
//  NEDEN GÖRÜNÜR OLMALI: anket EKRAN AYARI yazıyor. Kullanıcı hangi
//  ayarın nereden geldiğini görmeli, yoksa "uygulama benim adıma karar
//  verdi" hissi doğar. Kart aynı zamanda tek geri alma yolu.
//
//  BURADA HESAP YOK: yanıtlar olduğu gibi yazılıyor; puan, risk sınıfı
//  ya da "sana uygun" cümlesi ÜRETİLMİYOR (api/depo.ts §11).
//
//  ÜÇ DAL (ÖLÇÜLMEYEN SAYI BASILMAZ):
//    • depo okunmadı → "okunuyor"
//    • atlandı       → "yanıt yok", varsayılanların ne olduğu yazılı
//    • yanıt var     → satırlar
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { StyleSheet, Text, View } from 'react-native';

import { profilSifirla, useProfil, useProfilHazir } from '@/api/depo';
import { Card, Dugme } from '@/components';
import { ANKET_SORULAR, anketYanit } from '@/lib/anket';
import { space, type, useTheme } from '@/theme';

export type ProfilKartProps = Record<string, never>;

export function ProfilKart() {
  const { colors } = useTheme();
  const profil = useProfil();
  const hazir = useProfilHazir();

  if (!hazir) {
    return (
      <Card title="Investor profile">
        <Text style={[type.small, { color: colors.textDim }]}>Reading saved data…</Text>
      </Card>
    );
  }

  return (
    <Card
      title="Investor profile"
      subtitle="Your answers only tune the screens. They never change scores.">
      {profil.tamamlandi ? (
        <View style={styles.satirlar}>
          {ANKET_SORULAR.map((soru) => {
            const y = anketYanit(profil, soru);
            const metin =
              y == null ? null : Array.isArray(y) ? (y.length ? y.join(', ') : null) : y;
            return (
              <View key={soru.alan} style={styles.satir}>
                <Text style={[type.micro, { color: colors.textFaint }]}>{soru.baslik}</Text>
                {/* Yanıt yoksa cümle de yok — uydurma varsayılan basılmıyor. */}
                <Text style={[type.small, { color: metin ? colors.text : colors.textDim }]}>
                  {metin ?? 'Not answered'}
                </Text>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={[type.small, { color: colors.textDim }]}>
          {profil.atlandi
            ? 'Survey skipped. Screens open with the default medium-term view.'
            : 'No survey yet. Screens open with the default medium-term view.'}
        </Text>
      )}
      <Dugme
        label={profil.tamamlandi ? 'Retake survey' : 'Take survey'}
        size="sm"
        variant="outline"
        tone="neutral"
        onPress={() => void profilSifirla()}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  satirlar: { gap: space.sm },
  satir: { gap: 2 },
});

// Bilgi amaçlıdır, yatırım tavsiyesi değildir.
