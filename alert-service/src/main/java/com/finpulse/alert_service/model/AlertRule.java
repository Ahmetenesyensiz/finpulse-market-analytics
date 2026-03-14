package com.finpulse.alert_service.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AlertRule {
    private String id;
    private String symbol;
    private String condition; // ABOVE veya BELOW
    private double targetPrice;
    private String message;
    private boolean active;
}
