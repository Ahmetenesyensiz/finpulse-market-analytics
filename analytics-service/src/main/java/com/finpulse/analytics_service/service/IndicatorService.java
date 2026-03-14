package com.finpulse.analytics_service.service;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IndicatorService {

    public double calculateRSI(List<Double> prices, int period) {
        if (prices.size() < period + 1) return 50.0;
        
        double gains = 0, losses = 0;
        for (int i = prices.size() - period; i < prices.size(); i++) {
            double change = prices.get(i) - prices.get(i - 1);
            if (change > 0) gains += change;
            else losses += Math.abs(change);
        }
        
        if (losses == 0) return 100.0;
        double rs = (gains / period) / (losses / period);
        return 100 - (100 / (1 + rs));
    }

    public double calculateMovingAverage(List<Double> prices, int period) {
        if (prices.size() < period) return prices.isEmpty() ? 0 : prices.get(prices.size() - 1);
        
        List<Double> slice = prices.subList(prices.size() - period, prices.size());
        return slice.stream().mapToDouble(Double::doubleValue).average().orElse(0);
    }

    public double calculateStdDev(List<Double> prices, int period) {
        if (prices.size() < period) return 0;
        
        double mean = calculateMovingAverage(prices, period);
        List<Double> slice = prices.subList(prices.size() - period, prices.size());
        double variance = slice.stream()
            .mapToDouble(p -> Math.pow(p - mean, 2))
            .average()
            .orElse(0);
        return Math.sqrt(variance);
    }

    public String determineTrend(double currentPrice, double movingAverage) {
        double diff = ((currentPrice - movingAverage) / movingAverage) * 100;
        if (diff > 1) return "YUKSELIS";
        if (diff < -1) return "DUSUS";
        return "YATAY";
    }

    public String getRsiSignal(double rsi) {
        if (rsi > 70) return "ASIRI_ALIM";
        if (rsi < 30) return "ASIRI_SATIM";
        return "NORMAL";
    }

    public boolean detectAnomaly(List<Double> prices, double currentPrice) {
        if (prices.size() < 10) return false;
        
        double avg = calculateMovingAverage(prices, Math.min(prices.size(), 20));
        double changePercent = Math.abs((currentPrice - avg) / avg) * 100;
        return changePercent > 3.0;
    }
}
