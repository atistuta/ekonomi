<!-- BU DOSYA DEVAM.md'DEN AYRILDI (2026-12-02). Oturum basinda OKUNMAZ;
     yalniz ilgili is basladiginda okunur. Kokteki DEVAM.md isaret eder. -->

# Tasarim dili — PROcess

**Buraya ne yazilir:** renk/tipografi kararlari, kart yapilari, ekran yerlesimi,
animasyon kararlari, ikonografi, erisilebilirlik, ekran goruntusu sunumlari.

**Buraya YAZILMAZ:** bilesen kodu ve rota isi (`native.md`), skor matematigi
(`motor.md`), magaza varliklari (`yayin.md`).

## Degismez kurallar
- **5 menu duzeni degismez: Listeler · Bugun · Kesfet · Analiz · Arama.**
- Renk korlugune uygun ▲/▼ isaretleri; sayilarda `tabular-nums`.
- Olculmeyen sayi basilmaz; bos alan satir cizmez. Sahte yer tutucu YOK.
- Her kullanici ekraninda "Bilgi amaclidir, yatirim tavsiyesi degildir."

## Olculen durum
PROcess tasarim dili adim 1-4 TAMAM (mavi vurgu, rejim grafigi, akilli etiket
seridi artI Wall Street hedef fiyati, tematik sonucta tek dokunus).

## Acik kalemler
- §15.1 #7 KriptoKart / MetalKart ekran yeri: **TASIMA YOK**, durduklari yerde
  kalsin. Tasarim turu 3'te menu duzenine DOKUNULMADAN cevaplanir.
- Uygulamanin gorunumu (ekran goruntuleri, menuler, animasyonlar) kullaniciya
  2026-12-02 SUNULDU (asagidaki kayit).

## 2026-12-02 — Önizleme/tanıtım sayfası paylaşıldı

- Dosya: `docs/tanitim/process-onizleme.html` (untracked klasör; commit'e girmez).
- Yayın: https://claude.ai/artifact/QEUGeYAg8RTeUpSnPksvh3 (özel; paylaşım kullanıcının Share menüsünden).
- İçerik: canlı telefon (5 sekme, gerçek TabIkon SVG'leri), 9 ekran galerisi (5 sekme + hisse/kripto/metal detay + risk anketi; kart sırası koddan), animasyon paneli, palet, APP=WEB tablosu. Rakamlar ÖRNEK.
- Bulgu: menü kuralı ilk sekmeye "Listeler" der, kodda `(tabs)/_layout.tsx` başlığı **"Evren"**. Karar bekliyor (dosya ACILMAZ kuralı yüzünden dokunulmadı).
- Animasyon envanteri: yalnız Skeleton nabzı (RN Animated loop). Katlanir animasyonsuz (bilinçli). Sekme geçişi yalnız renk.

## 2026-12-02 — Konsept B (alternatif sunum) paylasildi

- Dosya: `docs/tanitim/process-alternatif.html` (git'e EKLENMEZ) · URL: https://claude.ai/artifact/Rgbom28qygmniR2Akf89YZ
- Fikir: "Piyasanin gunune gore yasayan bir bulten". Uc ilke:
  1. Manşetli Bugun + hairline satirlar (kart kutusu yok).
  2. Seans ufku: yalniz saate bagli (09:40 / 10:00-18:00 / 18:10); amber "dawn" rengi YALNIZ zaman icin.
  3. Sabah/aksam otomatik gorunum (07:00-18:10 acik); Profil'den degisir, telefonun koyu modu kazanir.
- Vade seridi ScoreGauge yerine (K/O/U isaretleri API'den); renge ek ▲▼ glifi.
- Hareket: sekme fade 140ms, fiyat tint 600ms, reduce-motion hepsini kapatir. Yeni bagimlilik yok.

| Kalem | Teslim |
|---|---|
| ▲▼ glifleri | OTA |
| Palet + otomatik gorunum | OTA |
| Seans ufku bileseni | OTA |
| Vade seridi | OTA |
| Bugun manşeti | KARAR: uc secimi (12-fonksiyon butcesi) |
| Fontlar (Newsreader/Plex) | build onerilir (~0.5 MB) |
| "Listeler" sekme adi | KARAR: `(tabs)/_layout.tsx` kapali |

Her kalem koda AYRI "evet" ile girer.

## 2026-12-02 — ABD/Ingilizce onizleme (Konsept B onaylandi)
- Sunum: `docs/tanitim/process-us.html` (git'e eklenmez) · https://claude.ai/artifact/5vZnvcEZ1AfswJPhkGScQR
- KARAR: Konsept B tema; ana dil EN (+TR); yalniz ABD (S&P 500/Dow/Nasdaq); kripto yok.
- Menu: altta 5 sekme + ustte alt-sekme cipleri (17 sayfa). Lists: Lists·Universe · Today: Briefing·News(Stocks/Market)·Pulse ·
  Discover: Opps·Screener·Momentum·Sectors·Radar · Analysis: Compare·Thesis·Technical·Fundamental·Calendar(Div/Earn/Eco).
- Seans ufku NYSE ET (4:00 / 9:30 / 16:00 / 20:00); oto-tema 7:00–16:00 ET sabah (soru acik).
- ACIK: Gundem yorumu, metal cikisi, takvim duzeni (investing.com ornegi bekleniyor).
- Kod DEGISMEDI. Her kalem koda AYRI "evet" ile girer.

## 2026-12-03 — Takvim taslagi (ucretsiz saglayici, Faz 1)
- Onizleme guncellendi (ayni artifact). Duzen: tur cipleri Economic·Earnings·Dividends; aralik Dun/Bugun/Yarin/Bu hafta/Gelecek hafta;
  filtre (eco: onem ★/★★/★★★ · earn/div: Listelerim); gun gruplari + sutun basligi; saat ET.
- Eco kaynak: FRED/BLS/BEA/Census/DOL/Fed/EIA + ADP/ISM/MBA/NAR/NFIB/UMich manset. Earn: Yahoo tahmin + SEC 8-K gerceklesen. Div: Yahoo + SEC.
- Beklenti sutunu Faz 1'de "—" (olculmeyen sayi basilmaz). Yildizlar kendi kuralimiz. API (Amer. Petroleum Inst.) ucretli → yok.
- ACIK: Faz 2 ucretli beklenti saglayicisi (aday FMP, ticari lisans); ISM/UMich manset yeniden dagitim sartlari koddan once kontrol.
- Kod DEGISMEDI.
