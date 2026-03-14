package com.finpulse.alert_service.controller;

import com.finpulse.alert_service.model.AlertRule;
import com.finpulse.alert_service.service.AlertRuleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AlertController {
    
    private final AlertRuleService alertRuleService;

    @GetMapping
    public List<AlertRule> getAllRules() {
        return alertRuleService.getAllRules();
    }

    @PostMapping
    public AlertRule createRule(@RequestBody Map<String, Object> body) {
        String symbol = (String) body.get("symbol");
        String condition = (String) body.get("condition");
        double targetPrice = Double.parseDouble(body.get("targetPrice").toString());
        String message = (String) body.getOrDefault("message", symbol + " fiyat alarmi");
        
        return alertRuleService.createRule(symbol, condition, targetPrice, message);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> deleteRule(@PathVariable String id) {
        alertRuleService.deleteRule(id);
        return Map.of("message", "Alarm silindi", "id", id);
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "running", "service", "alert-service");
    }
}
