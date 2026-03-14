package com.finpulse.data_collector_service.startup;

import com.finpulse.data_collector_service.service.BinanceWebSocketService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataCollectorStartup implements ApplicationRunner {
    
    private final BinanceWebSocketService binanceWebSocketService;

    @Override
    public void run(ApplicationArguments args) {
        log.info("Starting Binance WebSocket connection...");
        binanceWebSocketService.connect();
    }
}
