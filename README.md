# iPad TRMNL Clone

Eski bir iPad'i [TRMNL](https://trmnl.com) tarzı, e-ink görünümlü bir ev paneline çeviren Next.js uygulaması.

TRMNL, belirli aralıklarla sunucudan ekran çeken bir e-ink dashboard cihazı. Bu proje aynı fikri ek donanım, lisans ya da firmware olmadan uyguluyor: iPad tam ekran bir web sayfası açıyor, sunucu verileri topluyor ve sayfa birkaç dakikada bir kendini yeniliyor. Görünüm de e-ink'i taklit ediyor: kâğıt rengi zemin, siyah mürekkep ve ara tonlar için noktalı (dithered) doku.

## Panelde neler var

Her şey tek sayfada ve kaydırmadan tek ekrana sığıyor.

| Bölüm | İçerik | Kaynak |
|---|---|---|
| Saat ve tarih | Canlı saat, gün, haftanın numarası, yılın kaçıncı günü | Cihaz saati |
| Bu hafta | Pazartesi–Pazar, bugün vurgulu, geçen günler soluk | Cihaz saati |
| Hava durumu | Anlık durum ve 7 günlük tahmin, ikonlar ve sıcaklık aralığı çubukları | MGM, ulaşılamazsa Open-Meteo |
| Galatasaray | Sıradaki iki maç: rakip, gün, tarih, saat, stat, kaç gün kaldığı | ESPN fikstürü + `data/fixtures.json` |
| GitHub | Son 1 yılın katkı haritası, toplam katkı, mevcut ve en uzun seri, son aktiviteler | GitHub profil grafiği / GraphQL |

Bir kaynağa ulaşılamazsa sadece o bölüm "alınamadı" mesajı gösterir, panelin geri kalanı çalışmaya devam eder.

## Kurulum

```bash
npm install
cp .env.example .env.local   # gerekirse değerleri düzenle
npm run dev                  # http://localhost:3000
```

iPad'de aynı ağdan `http://<mac-ip>:3000` adresini aç ya da projeyi Vercel'e deploy et.

### Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `GITHUB_USERNAME` | `MertcanAlgan` | Katkı haritası ve aktiviteler için |
| `GITHUB_TOKEN` | — | İsteğe bağlı. Varsa katkılar GraphQL'den alınır |
| `WEATHER_CITY` / `WEATHER_DISTRICT` | `Ankara` / `Çankaya` | MGM istasyonu |
| `WEATHER_LAT` / `WEATHER_LON` | `39.93` / `32.86` | Open-Meteo yedeği için konum |
| `TEAM_ID` / `TEAM_NAME` | `432` / `Galatasaray` | ESPN takım kimliği |
| `REFRESH_SECONDS` | `300` | iPad'in verileri yenileme aralığı |

## Notlar

- **GitHub:** Private repolardaki katkıların sayılması için GitHub profilinde *Contribution settings → Private contributions* açık olmalı. Repo isimleri görünmez, sadece sayılar gelir.
- **Fikstür:** ESPN Süper Lig ve Avrupa maçlarını veriyor. Süper Kupa gibi listede olmayan maçları `data/fixtures.json` dosyasına elle ekle.
- **Hava durumu:** MGM'nin resmi olmayan uç noktaları kullanılıyor. Kartın sağ üstünde hangi kaynağın kullanıldığı yazar.
- **Önbellek:** Hava durumu 30 dk, fikstür 1 sa, GitHub 15 dk önbellekte tutulur. Hemen yenilemek için `rm -rf .next/cache`.

## iPad kurulumu

1. Safari'de aç → Paylaş → **Ana Ekrana Ekle**. Uygulama tam ekran açılır.
2. Ayarlar → Ekran ve Parlaklık → Otomatik Kilit → **Asla**.
3. Erişilebilirlik → **Guided Access** ile uygulamaya kilitle.
4. Panel sürekli açık kalacağı için iPad'i şarjda tut. Mümkünse akıllı prizle günde birkaç saat şarjı kes.

## Teknoloji

Next.js 16 (App Router, server components) · React 19 · TypeScript. Veritabanı ve harici paket yok; veriler sunucuda çekilip `fetch` önbelleğiyle tutuluyor.

```
src/
  app/          sayfa, layout, manifest, stiller
  components/   Clock, Week, WeatherCard, MatchesCard, GitHubCard, AutoRefresh
  lib/          weather (MGM + Open-Meteo), football (ESPN), github, tarih yardımcıları
data/
  fixtures.json elle eklenen maçlar
```
