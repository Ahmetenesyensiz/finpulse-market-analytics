package com.finpulse.analytics_service.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PriceData {
    private String symbol;
    private double price;
    private double volume;
    private double priceChangePercent;
    private Instant timestamp;
}
