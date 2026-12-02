<!-- BU DOSYA DEVAM.md'DEN AYRILDI (2026-12-02). Oturum basinda OKUNMAZ;
     yalniz ilgili is basladiginda okunur. Kokteki DEVAM.md isaret eder. -->

# API uclari gunlugu

**Buraya ne yazilir:** `api/*.js` uclari, yeni uc acma/kapama, saglayici ve veri
kaynagi kararlari, `vercel.json` yeniden-yazim tablosu, `api/proxy.js` HANDLERLAR
kaydi, uc basina sure/zaman asimi olcumleri, parali katman uc tarafi.

**Buraya YAZILMAZ:** skor matematigi (`motor.md`), ortam degiskenleri
(`ortam.md`), native ekran isi (`native.md`).

## Degismez kural
**Vercel Hobby = deploy basina 12 fonksiyon; SU AN TAM 12.** 13. fonksiyon
SESSIZCE patlar, hata YALNIZ preview deploy'da gorunur. Yeni uc demek:
`vercel.json` icinde `/api/<ad>` -> `/api/proxy?__rota=<ad>` yeniden-yazimi
**artI** `api/proxy.js` icinde `HANDLERLAR[rota]` kaydi. Alt cizgi ile baslayan
dosyalar fonksiyon DEGIL, modul.

Sayim kapisi: api klasorundeki alt cizgisiz .js dosya sayisi = 12.

Ucta esik/agirlik/formul/Turkce cumle GIRMEZ (HAM SAYI KURALI,
`BAGIMLILIK_GRAFIGI.md` §5.1).

## Acik kalemler
- 16.5 Kesfet "Politikacilar": calisan UCRETSIZ kaynak YOK (S3 403, 2026FD.zip
  icinde sembol/tutar yok, PDF'ler taranmis goruntu). Saglayici karari bekliyor;
  secilince yalniz `politikaciCek()` dolar, cevap SEKLI degismez.
- `/api/compare` korelasyonu ertelendi (motor matematigi gerekiyor).
- `genislik` (breadth) sunucuda hesaplanamiyor: evren `localStorage`'a bagli,
  sembol basina bir TA cagrisi `maxDuration: 10`'u asiyor. Bosluk kilidi kasten kirmizi.
- ABD ETF / SEC kaydi olmayan sembol icin yedek panele `INSIDER_SLOT` (`app.js` ~5916).
- M1 `bigHeadlines`/`pmBig` 3. besleme: 7. istek `maxDuration 10` aritmetigini
  DEGISTIRIR, olculmedi -> olcum olmadan eklenmez.
- M3 Hobby -> Pro karari ertelendi; yeniden-yazim hilesi sayesinde simdilik gereksiz.
