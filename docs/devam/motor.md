<!-- BU DOSYA DEVAM.md'DEN AYRILDI (2026-12-02). Oturum basinda OKUNMAZ;
     yalniz ilgili is basladiginda okunur. Kokteki DEVAM.md isaret eder. -->

# Skor motoru gunlugu

**Buraya ne yazilir:** `app.js` skor dilimleri, `config.js` vade agirliklari ve
esikleri, `tests/engine.mjs` EXPORTS yuzeyi, uretilen `api/_motor.js`/`api/_ayar.js`,
parite/baseline yenilemeleri, skoru KAYDIRAN her degisiklik ve kaydirma gerekcesi.

**Buraya YAZILMAZ:** mimari tuzaklari ve kapi kumesi (DEVAM.md §2-§3'te KALIR —
oturum basinda yalniz o dosya okunur), olcum dokumu (`docs/devam-arsiv/<yil>-<ay>.md`).

## Degismez kural
Motorun urettigi skor degeri, degisiklik acikca "skor kaydiran duzeltme" diye
ilan edilmedikce KAYMAZ. Kaymasi gerekiyorsa: once gerekce, sonra kod, sonra
`tests/baseline.json` --zorla ile yenilenir ve hangi sembollerin kaydigi yazilir.

## Acik kalemler (hepsi taze "evet" bekler)
- 16.7 ATR/volatilite agirligi: `config.js:116-141` dort vadenin HICBIRINDE ATR
  yok. Eklemek skoru kaydirir -> parite + baseline kapilarina carpar. ELLENMEDI.
- 19.8 gercekten yeni iki kalem: (a) 5 yil ust uste kar artisi serisi,
  (b) capex/OCF yeniden yatirim orani. Yeni endpoint GEREKMIYOR.
- 22.14 B3 hisse bazli faiz duyarliligi: OLS olculdu, YAZILMADI. r2 esigi altinda
  katki `null`, asla 0. Kosum aninda OLS YOK.

## Kapanan (tarihce arsivde)
- 20.8 secTTM capraz-taban arizasi: KAPANDI 2026-11-30, `3caaacd`. Dokum:
  `docs/devam-arsiv/2026-11.md` ve DEVAM.md §17.
