package com.finpulse.data_collector_service.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.finpulse.data_collector_service.model.PriceData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BinanceWebSocketService extends TextWebSocketHandler {
    
    private final KafkaTemplate<String, PriceData> kafkaTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    private static final String KAFKA_TOPIC = "price-updates";
    private static final List<String> SYMBOLS = List.of("btcusdt", "ethusdt", "bnbusdt", "solusdt", "xrpusdt");

    public void connect() {
        String streams = String.join("/", SYMBOLS.stream().map(s -> s + "@ticker").toList());
        String url = "wss://stream.binance.com:9443/stream?streams=" + streams;
        
        StandardWebSocketClient client = new StandardWebSocketClient();
        try {
            client.execute(this, url);
            log.info("Binance WebSocket connection established");
        } catch (Exception e) {
            log.error("Failed to connect to Binance WebSocket: {}", e.getMessage());
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        try {
            JsonNode root = objectMapper.readTree(message.getPayload());
            JsonNode data = root.get("data");
            
            if (data == null) return;

            PriceData priceData = new PriceData(
                data.get("s").asText(),
                data.get("c").asDouble(),
                data.get("v").asDouble(),
                data.get("P").asDouble(),
                Instant.now()
            );

            kafkaTemplate.send(KAFKA_TOPIC, priceData.getSymbol(), priceData);
            log.debug("Sent to Kafka: {} = {}", priceData.getSymbol(), priceData.getPrice());
        } catch (Exception e) {
            log.error("Error processing message: {}", e.getMessage());
        }
    }
}
