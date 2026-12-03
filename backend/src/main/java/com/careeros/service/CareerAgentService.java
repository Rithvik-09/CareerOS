package com.careeros.service;

import com.careeros.dto.AgentRequest;
import com.careeros.dto.AgentResponse;
import com.careeros.exception.AiServiceException;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;

/**
 * Answers career questions with Gemini when configured, and falls back to
 * transparent curated guidance when the key is missing or Gemini fails.
 */
@Service
public class CareerAgentService {

    private final GeminiClientService geminiClientService;

    public CareerAgentService(GeminiClientService geminiClientService) {
        this.geminiClientService = geminiClientService;
    }

    public AgentResponse ask(AgentRequest request) {
        if (geminiClientService.isConfigured()) {
            try {
                return askGemini(request);
            } catch (AiServiceException ex) {
                // Fall through to curated guidance so the student still gets an answer.
            }
        }
        return new AgentResponse(curatedReply(request), "curated-demo", false);
    }

    private AgentResponse askGemini(AgentRequest request) {
        String system = """
                You are CareerOS, a practical and honest career coach for college students.
                Reply as JSON: {"reply": "..."}.
                Keep the reply under 150 words, concrete and actionable, with at most 4 short steps.
                Never guarantee internships, jobs, or selection into programs.
                """;
        String prompt = String.format(
                "Target career: %s%nCurrent skills: %s%nMissing skills: %s%nGoal: %s%nQuestion: %s",
                nullToEmpty(request.targetCareer()),
                join(request.currentSkills()),
                join(request.missingSkills()),
                nullToEmpty(request.goal()),
                request.message());
        GeminiReply payload = geminiClientService.generateStructuredJson(system, prompt, GeminiReply.class);
        if (payload == null || payload.reply() == null || payload.reply().isBlank()) {
            throw new AiServiceException(org.springframework.http.HttpStatus.BAD_GATEWAY, "Empty agent reply.");
        }
        return new AgentResponse(payload.reply().trim(), "gemini-ai", true);
    }

    String curatedReply(AgentRequest request) {
        String q = request.message().toLowerCase(Locale.ROOT);
        String career = nullToEmpty(request.targetCareer()).isBlank() ? "your target role" : request.targetCareer();
        List<String> missing = request.missingSkills() == null ? List.of() : request.missingSkills();

        if (q.contains("resume") || q.contains("cv")) {
            return "Resume tips for " + career + ": lead with 2-3 projects, each with the stack, what you built, and one measurable result. "
                    + "Add a live link and GitHub link, keep it to one page, and list skills you can actually discuss in an interview.";
        }
        if (q.contains("interview")) {
            return "Interview prep for " + career + ": 1) rehearse explaining each project in 2 minutes, 2) practice 2-3 timed coding problems a day, "
                    + "3) review core concepts for the role, 4) prepare 3 stories about teamwork and debugging.";
        }
        if (q.contains("project")) {
            return "Build one deployed project that proves " + career + " skills"
                    + (missing.isEmpty() ? "" : ", using " + String.join(", ", missing.stream().limit(3).toList()))
                    + ". Add tests, a clear README, and a live link. See the Project Ideas module for options.";
        }
        if (q.contains("learn") || q.contains("first") || q.contains("skill") || q.contains("start")) {
            return missing.isEmpty()
                    ? "You cover the listed skills for " + career + ". Go deeper: build a project, contribute to open source, and practice interviews."
                    : "Start with " + missing.get(0) + (missing.size() > 1 ? ", then " + missing.get(1) : "")
                            + ". Learn the basics, build a small demo, and push it to GitHub. The 30-Day Roadmap module lays this out day by day.";
        }
        return "For " + career + ": close your biggest skill gap first, build one deployed project, and apply to hackathons or open-source programs. "
                + "Ask me about skills, projects, your resume, or interviews for more specific advice.";
    }

    private static String nullToEmpty(String s) {
        return s == null ? "" : s;
    }

    private static String join(List<String> list) {
        return list == null ? "" : String.join(", ", list);
    }

    private record GeminiReply(String reply) {
    }
}
