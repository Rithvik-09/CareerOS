package com.careeros.dto;

import java.time.Instant;
import java.util.List;

/**
 * Response payload for POST /api/ai/discover, explicitly indicating whether results
 * came from Gemini AI or the transparent curated demo matcher.
 */
public record CareerDiscoveryResponse(
        List<CareerRecommendation> recommendations,
        String source,
        boolean aiGenerated,
        String notice,
        String scoreDisclaimer,
        Instant generatedAt
) {
}
