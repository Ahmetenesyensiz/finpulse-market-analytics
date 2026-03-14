package com.finpulse.analytics_service.service;

import com.finpulse.analytics_service.model.PriceData;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PriceHistoryService {
    
    private static final int MAX_HISTORY = 50;
    private final Map<String, List<Double>> priceHistory = new ConcurrentHashMap<>();

    public void addPrice(String symbol, double price) {
        priceHistory.computeIfAbsent(symbol, k -> new ArrayList<>());
        List<Double> history = priceHistory.get(symbol);
        history.add(price);
        
        if (history.size() > MAX_HISTORY) {
            history.remove(0);
        }
    }

    public List<Double> getHistory(String symbol) {
        return priceHistory.getOrDefault(symbol, new ArrayList<>());
    }

    public int getHistorySize(String symbol) {
        return getHistory(symbol).size();
    }
}
