package com.finpulse.analytics_service.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.finpulse.analytics_service.model.AnalysisResult;
import com.finpulse.analytics_service.model.PriceData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnalyticsService {
    
    private final PriceHistoryService priceHistoryService;
    private final IndicatorService indicatorService;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());

    @KafkaListener(topics = "price-updates", groupId = "analytics-group")
    public void processPriceUpdate(PriceData priceData) {
        try {
            String symbol = priceData.getSymbol();
            double price = priceData.getPrice();
            
            priceHistoryService.addPrice(symbol, price);
            List<Double> history = priceHistoryService.getHistory(symbol);
            
            double rsi = indicatorService.calculateRSI(history, 14);
            double ma20 = indicatorService.calculateMovingAverage(history, 20);
            double stdDev = indicatorService.calculateStdDev(history, 20);
            double bollingerUpper = ma20 + (2 * stdDev);
            double bollingerLower = ma20 - (2 * stdDev);
            
            String trend = indicatorService.determineTrend(price, ma20);
            String rsiSignal = indicatorService.getRsiSignal(rsi);
            boolean anomaly = indicatorService.detectAnomaly(history, price);
            
            AnalysisResult result = new AnalysisResult(
                symbol, price, rsi, ma20,
                bollingerUpper, bollingerLower, ma20,
                trend, rsiSignal, anomaly,
                priceData.getPriceChangePercent(),
                Instant.now()
            );
            
            String json = objectMapper.writeValueAsString(result);
            redisTemplate.opsForValue().set("analysis:" + symbol, json, 30, TimeUnit.SECONDS);
            
            if (anomaly) {
                log.warn(String.format("ANOMALI TESPIT: %s fiyati = %.2f (trend: %s, RSI: %.2f)", 
                    symbol, price, trend, rsi));
            } else {
                log.debug(String.format("Analiz tamamlandi: %s = %.2f | RSI: %.2f | Trend: %s", 
                    symbol, price, rsi, trend));
            }
        } catch (Exception e) {
            log.error("Analiz hatasi: {}", e.getMessage());
        }
    }
}
