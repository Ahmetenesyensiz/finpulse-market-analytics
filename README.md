# FinPulse — Real-Time Market Analytics Platform

Gerçek zamanlı kripto para piyasası analiz platformu. Apache Kafka tabanlı event-driven mikroservis mimarisi ile Binance WebSocket API'den anlık veri çekerek RSI, Bollinger Bands ve Hareketli Ortalama hesaplar.

## Mimari

```
Binance WebSocket API
 ↓
data-collector-service (8081) → Kafka: price-updates
 ↓
analytics-service (8082) → Redis cache
 ↓
alert-service (8083) → WebSocket → React Frontend
 ↑
api-gateway (8080) — Routing
```

## Teknolojiler

**Backend**
- Spring Boot 4.0.3 x4 mikroservis
- Apache Kafka (Confluent 7.9.0) — event-driven mesajlaşma
- Redis 7 — analiz sonuçları cache
- Spring Cloud Gateway — API Gateway
- Spring WebSocket (STOMP) — anlık bildirimler
- Docker Compose — Kafka + Redis + Kafka UI

**Frontend**
- React 18 + Vite
- Recharts — fiyat grafikleri
- Lucide React — ikonlar
- Axios — HTTP istekleri
- SockJS + STOMP — WebSocket bağlantısı

**Algoritmalar**
- RSI (Relative Strength Index) — 14 periyot
- Bollinger Bands — 20 periyot, 2 standart sapma
- Hareketli Ortalama (MA20)
- Anomali tespiti — %3 sapma eşiği

## Servisler

| Servis | Port | Açıklama |
|--------|------|----------|
| api-gateway | 8080 | Merkezi giriş noktası, routing |
| data-collector-service | 8081 | Binance WS bağlantısı, Kafka producer |
| analytics-service | 8082 | Kafka consumer, algoritma hesaplama, Redis cache |
| alert-service | 8083 | Fiyat alarmları, WebSocket broker |
| React Frontend | 5173 | Dashboard, analiz grafikleri, alarm yönetimi |
| Kafka | 9092 | Message broker |
| Redis | 6379 | Cache layer |
| Kafka UI | 8090 | Kafka monitoring |

## Takip Edilen Semboller

BTCUSDT · ETHUSDT · BNBUSDT · SOLUSDT · XRPUSDT

## Kurulum

### Gereksinimler

- Java 17
- Node.js 18+
- Docker Desktop

### 1. Altyapıyı Başlat

```bash
docker-compose up -d
```

### 2. Servisleri Başlat (ayrı terminallerde)

```bash
cd data-collector-service && ./mvnw spring-boot:run
cd analytics-service && ./mvnw spring-boot:run
cd alert-service && ./mvnw spring-boot:run
cd api-gateway && ./mvnw spring-boot:run
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Aç

- Frontend: http://localhost:5173
- Analytics API: http://localhost:8082/api/analytics/all
- Kafka UI: http://localhost:8090

## API Endpoints

### Analytics Service (8082)

```
GET /api/analytics/all — Tüm coinlerin analiz sonuçları
GET /api/analytics/{symbol} — Tek coin analizi
GET /api/analytics/history/{symbol} — Fiyat geçmişi
GET /api/analytics/health — Servis durumu
```

### Alert Service (8083)

```
GET /api/alerts — Aktif alarmlar
POST /api/alerts — Yeni alarm kur
DELETE /api/alerts/{id} — Alarm sil
GET /api/alerts/health — Servis durumu
```

### WebSocket

```
Endpoint: ws://localhost:8083/ws
Topic: /topic/alerts
```

## Ekran Görüntüleri

### Dashboard
Gerçek zamanlı fiyat kartları, RSI sinyalleri, Bollinger Bands değerleri

### Teknik Analiz
Coin başına fiyat geçmişi grafiği, MA20 ve Bollinger Bands referans çizgileri

### Alarmlar
Fiyat alarmı kurma, WebSocket üzerinden anlık bildirim

## Geliştirici

**Ahmet Enes Yensiz**  
Bursa Teknik Üniversitesi

Ayrıca bakınız:
- [URL Shortener API](https://github.com/Ahmetenesyensiz/url-shortener-api)
- [Kafka Order System](https://github.com/Ahmetenesyensiz/kafka-order-system)
- [Agrox Omni Platform](https://github.com/Ahmetenesyensiz/agrox-omni-platform)
