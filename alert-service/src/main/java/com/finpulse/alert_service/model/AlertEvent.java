package com.finpulse.alert_service.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AlertEvent {
    private String type; // PRICE_ALERT veya ANOMALY
    private String symbol;
    private double price;
    private double targetPrice;
    private String condition;
    private String message;
    private Instant triggeredAt;
}
