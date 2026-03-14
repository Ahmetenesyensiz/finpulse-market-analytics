package com.finpulse.analytics_service.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AnalysisResult {
    private String symbol;
    private double currentPrice;
    private double rsi;
    private double movingAverage20;
    private double bollingerUpper;
    private double bollingerLower;
    private double bollingerMiddle;
    private String trend;
    private String rsiSignal;
    private boolean anomaly;
    private double priceChangePercent;
    private Instant lastUpdated;
}
