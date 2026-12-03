package com.careeros.dto;

import java.time.Instant;

/**
 * Public health and readiness payload exposed at GET /api/health.
 */
public record HealthResponse(
        String status,
        String application,
        String version,
        boolean aiConfigured,
        String mode,
        Instant timestamp
) {
}
