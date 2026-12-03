package com.careeros.controller;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.careeros.dto.CareerDiscoveryResponse;
import com.careeros.dto.CareerRecommendation;
import com.careeros.service.CareerDiscoveryService;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class CareerAiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void discoverReturnsDistinctScoresAndHeuristicDisclaimer() throws Exception {
        String payload = """
                {
                  "educationLevel": "Undergraduate (3rd Year)",
                  "degreeAndBranch": "B.Tech Computer Science",
                  "currentSkills": ["Python", "SQL", "Machine Learning", "Git"],
                  "interests": ["Artificial Intelligence", "Data Analytics"],
                  "preferredDirection": "AI, ML & Data",
                  "internshipGoal": "Land a Summer 2027 ML engineering internship"
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/ai/discover")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.aiGenerated").value(false))
                .andExpect(jsonPath("$.source").value("curated-demo"))
                .andExpect(jsonPath("$.notice").isNotEmpty())
                .andExpect(jsonPath("$.scoreDisclaimer", containsString("heuristic estimates")))
                .andExpect(jsonPath("$.recommendations", hasSize(3)))
                .andExpect(jsonPath("$.recommendations[*].title", hasItem("AI & Machine Learning Engineer")))
                .andExpect(jsonPath("$.recommendations[0].matchReason").isNotEmpty())
                .andExpect(jsonPath("$.recommendations[0].requiredSkills").isArray())
                .andExpect(jsonPath("$.recommendations[0].suggestedNextSteps").isArray())
                .andReturn();

        CareerDiscoveryResponse response = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                CareerDiscoveryResponse.class
        );
        Set<Integer> uniqueScores = response.recommendations().stream()
                .map(CareerRecommendation::matchScore)
                .collect(Collectors.toSet());
        assertEquals(3, uniqueScores.size(), "Top 3 recommendations should have distinct scores");
        assertTrue(response.recommendations().get(0).matchScore() > response.recommendations().get(1).matchScore());
        assertTrue(response.recommendations().get(1).matchScore() > response.recommendations().get(2).matchScore());
    }

    @Test
    void discoverHandlesGsocCarefullyWithoutClaimingGuaranteedInternship() throws Exception {
        String payload = """
                {
                  "educationLevel": "Undergraduate (2nd Year)",
                  "degreeAndBranch": "B.Tech Information Technology",
                  "currentSkills": ["Java", "Git", "SQL"],
                  "interests": ["Backend Systems", "Open Source"],
                  "preferredDirection": "Backend & Cloud Systems",
                  "internshipGoal": "Prepare for GSoC and backend internships"
                }
                """;

        mockMvc.perform(post("/api/ai/discover")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendations[0].matchReason",
                        containsString("Google Summer of Code (GSoC)")))
                .andExpect(jsonPath("$.recommendations[0].matchReason",
                        containsString("does not guarantee an internship")));
    }

    @Test
    void exactSkillMatchingDoesNotConfuseJavaWithJavaScript() throws Exception {
        String payload = """
                {
                  "educationLevel": "Undergraduate (2nd Year)",
                  "degreeAndBranch": "B.Tech Computer Science",
                  "currentSkills": ["Java"],
                  "interests": ["Web Development"],
                  "preferredDirection": "Software Engineering (Full-Stack)",
                  "internshipGoal": "Build full-stack skills for next year internships"
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/ai/discover")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andReturn();

        CareerDiscoveryResponse response = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                CareerDiscoveryResponse.class
        );

        String topReason = response.recommendations().get(0).matchReason();
        assertFalse(topReason.contains("JavaScript"), "Selecting Java must not imply JavaScript");
    }

    @Test
    void discoverNormalizesEnginneringTypoAndKeepsDistinctScoresInSensibleRange() throws Exception {
        String payload = """
                {
                  "educationLevel": "Undergraduate (1st Year)",
                  "degreeAndBranch": "B.Tech Computer Enginnering",
                  "currentSkills": ["Scratch"],
                  "interests": ["Problem Solving"],
                  "preferredDirection": "Undecided — Explore best matches",
                  "internshipGoal": "Learn software enginnering and prepare for google summer of code."
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/ai/discover")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendations", hasSize(3)))
                .andExpect(jsonPath("$.recommendations[0].matchReason", containsString("Engineering")))
                .andExpect(jsonPath("$.recommendations[0].matchReason", containsString("Google Summer of Code (GSoC)")))
                .andReturn();

        CareerDiscoveryResponse response = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                CareerDiscoveryResponse.class
        );
        for (CareerRecommendation rec : response.recommendations()) {
            assertFalse(rec.matchReason().toLowerCase().contains("enginnering"));
            assertTrue(rec.matchScore() >= 35 && rec.matchScore() <= 95);
        }
        Set<Integer> uniqueScores = response.recommendations().stream()
                .map(CareerRecommendation::matchScore)
                .collect(Collectors.toSet());
        assertEquals(3, uniqueScores.size());
    }

    @Test
    void discoverReturnsValidationErrorWhenRequiredFieldsAreMissing() throws Exception {
        String invalidPayload = """
                {
                  "educationLevel": "",
                  "degreeAndBranch": "",
                  "currentSkills": [],
                  "interests": [],
                  "preferredDirection": "",
                  "internshipGoal": ""
                }
                """;

        mockMvc.perform(post("/api/ai/discover")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation failed"))
                .andExpect(jsonPath("$.details.educationLevel").exists())
                .andExpect(jsonPath("$.details.currentSkills").exists())
                .andExpect(jsonPath("$.details.interests").exists())
                .andExpect(jsonPath("$.details.internshipGoal").exists());
    }
}
