package com.example.webhook.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

@ConfigurationProperties(prefix = "webhook")
public record WebhookProperties(
        Jwt jwt,
        Kafka kafka,
        Worker worker,
        Retry retry,
        Security security,
        CircuitBreaker circuitBreaker,
        RateLimit rateLimit,
        Outbox outbox) {

    public record Jwt(String secret, Duration ttl) {}

    public record Kafka(String deliveryTopic, int partitions) {}

    public record Worker(int concurrency, int httpPoolSize, int httpQueueCapacity,
    Duration connectTimeout, Duration readTimeout, Duration overallTimeout) {}

    public record Retry(int maxAttempts, long initialDelayMs, double multiplier, long maxDelayMs) {}

    public record Security(boolean allowPrivateUrls, boolean requireHttps) {}

    public record CircuitBreaker(int failureThreshold) {}

    public record RateLimit(Bucket inbound, Bucket outbound) {
        public record Bucket(int capacity, double refillPerSecond) {}
    }

    public record Outbox(long pollIntervalMs, int batchSize) {}
}



