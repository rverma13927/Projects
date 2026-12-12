package com.example.webhook;

import org.springframework.boot.SpringApplication;

public class TestWebhookPlatformApplication {

	public static void main(String[] args) {
		SpringApplication.from(WebhookPlatformApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
