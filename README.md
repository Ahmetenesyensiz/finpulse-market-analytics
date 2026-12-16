# FinPulse: Gerçek Zamanlı Piyasa Analizi

Binance'ten canlı kripto fiyatlarını çeker, RSI, Bollinger Bands ve 20 periyotluk hareketli ortalama hesaplar, fiyat alarmlarını WebSocket ile tarayıcıya iletir. Apache Kafka etrafında dört Spring Boot mikroservisinden oluşur.

<!-- Ekran görüntüleri buraya (docs/): dashboard, analiz grafiği, alarmlar sayfası. -->

## Mimari

```
Binance WebSocket API (BTC, ETH, BNB, SOL, XRP ticker)
        │
        ▼
data-collector-service :8081 ──► Kafka topic "price-updates" (key = sembol)
                                        │
                     ┌──────────────────┴──────────────────┐
                     ▼                                     ▼
        analytics-service :8082                 alert-service :8083
        RSI, MA20, Bollinger, anomali           alarm kuralları Redis'te
        sonuçlar Redis'te (30 sn TTL)           STOMP /topic/alerts
                     │                                     │
                     └──────────► api-gateway :8080 ◄──────┘
                                        │
                                React dashboard :5173
```

Tasarım notları:

- **Kafka ile dağıtım.** Analiz ve alarm servisleri aynı fiyat akışını ayrı consumer group'larla okur. Böylece toplayıcı servise dokunmadan biri yeniden başlatılabilir ya da yeni bir tüketici eklenebilir.
- **Mesaj anahtarı sembol.** Bir paritenin güncellemeleri sırasını korur.
- **Kısa Redis TTL.** Akış durursa eski analiz sonuçları güncelmiş gibi gösterilmez, süresi dolunca kaybolur.

## Göstergeler

| Gösterge | Ayar |
|---|---|
| RSI | 14 periyot; 70 üstü aşırı alım, 30 altı aşırı satım |
| Hareketli ortalama | MA20 |
| Bollinger Bands | 20 periyot, 2 standart sapma |
| Anomali | fiyatın son ortalamadan %3'ten fazla sapması |

Hesaplamalar için her sembolün son 50 fiyatı bellekte tutulur.

## Teknolojiler

- **Backend:** Java 17, Spring Boot (4 servis), Spring Cloud Gateway, Spring Kafka, Spring Data Redis, Spring WebSocket (STOMP)
- **Altyapı:** Apache Kafka (Confluent 7.9.0), Redis 7, Kafka UI, Docker Compose
- **Frontend:** React 18, Vite, Recharts, SockJS + STOMP, Axios

## Kurulum ve çalıştırma

Gereksinimler: Java 17, Node.js 18+, Docker.

```bash
# 1. Kafka, Zookeeper, Redis ve Kafka UI
docker compose up -d

# 2. Servisler, her biri ayrı terminalde
cd data-collector-service && ./mvnw spring-boot:run
cd analytics-service      && ./mvnw spring-boot:run
cd alert-service          && ./mvnw spring-boot:run
cd api-gateway            && ./mvnw spring-boot:run

# 3. Frontend
cd frontend && npm install && npm run dev
```

- Dashboard: http://localhost:5173
- Kafka UI: http://localhost:8090

## API

| Metot | Uç nokta | Açıklama |
|---|---|---|
| GET | `/api/analytics/all` | Tüm semboller için son analiz |
| GET | `/api/analytics/{symbol}` | Tek sembolün analizi |
| GET | `/api/analytics/history/{symbol}` | Son fiyat geçmişi |
| GET | `/api/alerts` | Aktif alarm kuralları |
| POST | `/api/alerts` | Alarm kuralı oluştur (fiyatın ABOVE / BELOW) |
| DELETE | `/api/alerts/{id}` | Alarm kuralını sil |

WebSocket: `/ws`, topic `/topic/alerts`.

## Sonraki adımlar

- İndikatörler yeniden başlatmada kaybolmasın diye fiyat geçmişini kalıcı tut (örneğin Redis ya da TimescaleDB)
- Kafka ve Redis için Testcontainers ile entegrasyon testleri
- Tüm sistemi tek `docker compose up` ile ayağa kaldırma

Bu bir öğrenme ve portfolyo projesidir, yatırım tavsiyesi değildir.
