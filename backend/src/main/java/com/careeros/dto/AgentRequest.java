package com.careeros.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Question sent to POST /api/ai/agent with the student's career context.
 */
public record AgentRequest(
        @NotBlank(message = "Message is required")
        @Size(max = 500, message = "Message must be 500 characters or fewer")
        String message,

        @Size(max = 100, message = "Target career must be 100 characters or fewer")
        String targetCareer,

        @Size(max = 25) List<@Size(max = 50) String> currentSkills,

        @Size(max = 25) List<@Size(max = 50) String> missingSkills,

        @Size(max = 300, message = "Goal must be 300 characters or fewer")
        String goal
) {
}
