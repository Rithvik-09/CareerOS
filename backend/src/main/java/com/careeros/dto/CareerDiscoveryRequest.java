package com.careeros.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Student assessment payload submitted to POST /api/ai/discover.
 */
public record CareerDiscoveryRequest(
        @NotBlank(message = "Education level is required")
        @Size(max = 80, message = "Education level must be 80 characters or fewer")
        String educationLevel,

        @NotBlank(message = "Degree and branch are required")
        @Size(max = 120, message = "Degree and branch must be 120 characters or fewer")
        String degreeAndBranch,

        @NotEmpty(message = "Add at least one current technical skill")
        @Size(max = 25, message = "Provide up to 25 technical skills")
        List<@NotBlank(message = "Skill entries cannot be blank") @Size(max = 50) String> currentSkills,

        @NotEmpty(message = "Select at least one area of interest")
        @Size(max = 15, message = "Provide up to 15 areas of interest")
        List<@NotBlank(message = "Interest entries cannot be blank") @Size(max = 60) String> interests,

        @NotBlank(message = "Preferred career direction is required")
        @Size(max = 100, message = "Preferred career direction must be 100 characters or fewer")
        String preferredDirection,

        @NotBlank(message = "Internship goal is required")
        @Size(max = 300, message = "Internship goal must be 300 characters or fewer")
        String internshipGoal
) {
}
