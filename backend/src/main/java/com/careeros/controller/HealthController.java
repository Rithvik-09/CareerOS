package com.careeros.controller;

import com.careeros.config.AppProperties;
import com.careeros.dto.HealthResponse;
import java.time.Instant;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Basic service health and AI readiness endpoint.
 */
@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final AppProperties appProperties;

    public HealthController(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @GetMapping
    public ResponseEntity<HealthResponse> getHealth() {
        boolean aiConfigured = appProperties.getGemini().isConfigured();
        String mode = aiConfigured ? "ai-ready" : "demo-mode";

        HealthResponse response = new HealthResponse(
                "UP",
                "CareerOS",
                "0.1.0",
                aiConfigured,
                mode,
                Instant.now()
        );
        return ResponseEntity.ok(response);
    }
}
