# OtelKarşı 🏨

Türkiye'nin modern otel karşılaştırma platformu. Next.js + RapidAPI (Booking.com) + Framer Motion.

## Kurulum

```bash
npm install
```

## Çalıştırma

```bash
# Geliştirme
npm run dev

# Production build
npm run build && npm start
```

## Environment Variables

`.env.local` dosyası oluşturun:

```
RAPIDAPI_KEY=your_key_here
```

RapidAPI key için: https://rapidapi.com/DataCrawler/api/booking-com15

> API key olmadan uygulama **demo verisiyle** çalışmaya devam eder.

## Vercel Deploy

1. GitHub'a push edin
2. vercel.com/new → GitHub repoyu bağlayın
3. Environment Variables'a `RAPIDAPI_KEY` ekleyin
4. Deploy!

## Özellikler

- 🔍 Gerçek zamanlı otel arama (Booking.com API)
- 🔄 2 oteli yan yana karşılaştır
- 📊 Kategori puanları + tesis bilgileri
- ⚡ Fiyat / yıldız / puan filtreleme
- 🎨 Framer Motion animasyonları
- 📱 Tam responsive
