package com.finpulse.alert_service.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.finpulse.alert_service.model.AlertRule;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AlertRuleService {
    
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());
    
    private static final String KEY_PREFIX = "alert:rule:";

    public AlertRule createRule(String symbol, String condition, double targetPrice, String message) {
        AlertRule rule = new AlertRule(
            UUID.randomUUID().toString(),
            symbol.toUpperCase(),
            condition.toUpperCase(),
            targetPrice,
            message,
            true
        );
        
        try {
            String json = objectMapper.writeValueAsString(rule);
            redisTemplate.opsForValue().set(KEY_PREFIX + rule.getId(), json);
            log.info("Alarm kurali olusturuldu: {} {} {}", symbol, condition, targetPrice);
        } catch (Exception e) {
            log.error("Alarm kurali kaydedilemedi: {}", e.getMessage());
        }
        
        return rule;
    }

    public List<AlertRule> getAllRules() {
        List<AlertRule> rules = new ArrayList<>();
        Set<String> keys = redisTemplate.keys(KEY_PREFIX + "*");
        
        if (keys == null) return rules;
        
        for (String key : keys) {
            try {
                String json = redisTemplate.opsForValue().get(key);
                if (json != null) rules.add(objectMapper.readValue(json, AlertRule.class));
            } catch (Exception e) {
                log.error("Kural okunamadi: {}", e.getMessage());
            }
        }
        
        return rules;
    }

    public void deleteRule(String id) {
        redisTemplate.delete(KEY_PREFIX + id);
        log.info("Alarm kurali silindi: {}", id);
    }
}
