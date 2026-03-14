package com.finpulse.analytics_service.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.finpulse.analytics_service.model.AnalysisResult;
import com.finpulse.analytics_service.service.PriceHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AnalyticsController {
    
    private final StringRedisTemplate redisTemplate;
    private final PriceHistoryService priceHistoryService;
    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());
    
    private static final List<String> SYMBOLS = List.of("BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT", "XRPUSDT");

    @GetMapping("/all")
    public List<AnalysisResult> getAllAnalysis() {
        List<AnalysisResult> results = new ArrayList<>();
        for (String symbol : SYMBOLS) {
            String json = redisTemplate.opsForValue().get("analysis:" + symbol);
            if (json != null) {
                try {
                    results.add(objectMapper.readValue(json, AnalysisResult.class));
                } catch (Exception e) {
                    // skip
                }
            }
        }
        return results;
    }

    @GetMapping("/{symbol}")
    public AnalysisResult getAnalysis(@PathVariable String symbol) throws Exception {
        String json = redisTemplate.opsForValue().get("analysis:" + symbol.toUpperCase());
        if (json == null) return null;
        return objectMapper.readValue(json, AnalysisResult.class);
    }

    @GetMapping("/history/{symbol}")
    public Map<String, Object> getHistory(@PathVariable String symbol) {
        List<Double> history = priceHistoryService.getHistory(symbol.toUpperCase());
        return Map.of(
            "symbol", symbol.toUpperCase(),
            "prices", history,
            "count", history.size()
        );
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "running", "service", "analytics-service");
    }
}
