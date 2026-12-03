package com.careeros.dto;

import java.util.List;

/**
 * Single recommended career path returned by Career Discovery.
 */
public record CareerRecommendation(
        String id,
        String title,
        String description,
        String matchReason,
        List<String> requiredSkills,
        List<String> suggestedNextSteps,
        int matchScore
) {
}
