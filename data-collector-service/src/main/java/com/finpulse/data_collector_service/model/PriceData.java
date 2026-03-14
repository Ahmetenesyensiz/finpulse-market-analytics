package com.finpulse.data_collector_service.model;

import com.fasterxml.jackson.annotation.JsonFormat;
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
    
    @JsonFormat(shape = JsonFormat.Shape.STRING)
    private Instant timestamp;
}
