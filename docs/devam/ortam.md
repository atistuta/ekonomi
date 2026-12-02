<!-- BU DOSYA DEVAM.md'DEN AYRILDI (2026-12-02). Oturum basinda OKUNMAZ;
     yalniz ilgili is basladiginda okunur. Kokteki DEVAM.md isaret eder. -->

# Ortam degiskenleri ve anahtarlar

## 10. ANTHROPIC_API_KEY — gerekli ortam
Okuyan tek yer: `api/theme.js:356`. Anahtar yoksa uc 200 ile
`{ candidates: [], error: 'no_key' }` doner (ariza degil, durum bildirimi).
Model: `process.env.THEME_MODEL || 'claude-haiku-4-5-20251001'`.
Vercel projesi baglanmis durumda: `day-starter`, org `team_GlSur06swQU4ceKpaegyyw9c`.
Vercel CLI 54.9.1 kurulu.

OLCULDU 2026-10-29: `vercel env ls production` -> `ANTHROPIC_API_KEY Encrypted
Production`. Anahtari KULLANICI kendisi ekledi; ben gormedim, loglamadim.
Canli kanit: `/api/theme?q=savunma sanayi` -> HTTP 200, 20.9 sn (bu sure ~13 sn
YEREL DNS gecikmesi iceriyor, gercek sunucu suresi ~8 sn -> §12),
`model: claude-haiku-4-5-20251001`, 5 aday (RTX, LMT, BA, GD, NOC) gerekce
metinleriyle. `no_key` dali KAPANDI.
Anahtar YALNIZ Production'da; Preview ve Development'ta YOK -> preview deploy'lari
ve yerel kosu hala `{candidates:[], error:'no_key'}` doner. Gerekirse kullanici
kendisi ekler (anahtar sohbete YAZILMAZ):

    vercel env add ANTHROPIC_API_KEY preview

**UYARI:** bu uc projenin TEK ucretli yuzeyi. Istemci basina hiz siniri ARTIK
VAR (60 sn / 12 faturalanan cagri, §6 7. adim) ve onbellek ayni sorguyu 86400 sn
tutuyor; ama sayac BELLEKTE oldugu icin tavan ORNEK BASINA. Maliyet: §15.2 M6.
