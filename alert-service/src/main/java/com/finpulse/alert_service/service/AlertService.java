package com.finpulse.alert_service.service;

import com.finpulse.alert_service.model.AlertEvent;
import com.finpulse.alert_service.model.AlertRule;
import com.finpulse.alert_service.model.PriceData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlertService {
    
    private final AlertRuleService alertRuleService;
    private final SimpMessagingTemplate messagingTemplate;

    @KafkaListener(topics = "price-updates", groupId = "alert-group")
    public void checkAlerts(PriceData priceData) {
        List<AlertRule> rules = alertRuleService.getAllRules();
        
        for (AlertRule rule : rules) {
            if (!rule.isActive()) continue;
            if (!rule.getSymbol().equals(priceData.getSymbol())) continue;
            
            boolean triggered = false;
            
            if (rule.getCondition().equals("ABOVE") && priceData.getPrice() > rule.getTargetPrice()) {
                triggered = true;
            } else if (rule.getCondition().equals("BELOW") && priceData.getPrice() < rule.getTargetPrice()) {
                triggered = true;
            }
            
            if (triggered) {
                AlertEvent event = new AlertEvent(
                    "PRICE_ALERT",
                    priceData.getSymbol(),
                    priceData.getPrice(),
                    rule.getTargetPrice(),
                    rule.getCondition(),
                    rule.getMessage(),
                    Instant.now()
                );
                
                messagingTemplate.convertAndSend("/topic/alerts", event);
                
                log.warn("ALARM TETIKLENDI: {} fiyati {} {} degerini gecti",
                    priceData.getSymbol(), priceData.getPrice(),
                    rule.getCondition().equals("ABOVE") ? "ustune" : "altina");
            }
        }
    }
}
