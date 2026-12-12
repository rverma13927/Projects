package com.example.webhook;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.resilience.annotation.EnableResilientMethods;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class) // we use JWT/API keys, no default user
@ConfigurationPropertiesScan
@EnableScheduling   // outbox relay, metric gauges (ch05, ch11)
@EnableResilientMethods        // @Retryable (ch08)
public class WebhookPlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(WebhookPlatformApplication.class, args);
    }
}



