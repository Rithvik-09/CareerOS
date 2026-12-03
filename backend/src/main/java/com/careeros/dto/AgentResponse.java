package com.careeros.dto;

/**
 * Career agent reply, flagged as AI-generated or curated fallback guidance.
 */
public record AgentResponse(String reply, String source, boolean aiGenerated) {
}
