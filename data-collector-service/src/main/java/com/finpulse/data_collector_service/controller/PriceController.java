package com.finpulse.data_collector_service.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/collector")
public class PriceController {

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of(
            "status", "running",
            "service", "data-collector-service",
            "description", "Collecting real-time prices from Binance"
        );
    }
}
