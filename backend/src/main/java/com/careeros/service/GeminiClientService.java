package com.careeros.service;

import com.careeros.config.AppProperties;
import com.careeros.exception.AiServiceException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Backend-only client for calling the Google Gemini REST API.
 * Keeps GEMINI_API_KEY exclusively on the server and parses structured JSON replies.
 */
@Service
public class GeminiClientService {

    private static final Logger log = LoggerFactory.getLogger(GeminiClientService.class);
    private static final String GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/";

    private final AppProperties appProperties;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    public GeminiClientService(AppProperties appProperties, ObjectMapper objectMapper) {
        this.appProperties = appProperties;
        this.objectMapper = objectMapper;

        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        requestFactory.setReadTimeout(Duration.ofSeconds(25));

        this.restClient = RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }

    public boolean isConfigured() {
        return appProperties.getGemini().isConfigured();
    }

    /**
     * Sends a prompt to Gemini requesting a JSON response and deserializes it into targetType.
     */
    public <T> T generateStructuredJson(String systemInstruction, String userPrompt, Class<T> targetType) {
        if (!isConfigured()) {
            throw new AiServiceException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "GEMINI_API_KEY is not configured on the backend."
            );
        }

        String model = appProperties.getGemini().getModel();
        String url = GEMINI_BASE_URL + model + ":generateContent";

        Map<String, Object> body = Map.of(
                "systemInstruction", Map.of(
                        "parts", List.of(Map.of("text", systemInstruction))
                ),
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", userPrompt)))
                ),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "temperature", 0.4
                )
        );

        try {
            String apiKey = appProperties.getGemini().getApiKey().trim();
            String rawResponse = restClient.post()
                    .uri(url + "?key={key}", apiKey)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(rawResponse);
            String jsonText = root.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text")
                    .asText();

            if (jsonText == null || jsonText.isBlank()) {
                throw new AiServiceException(
                        HttpStatus.BAD_GATEWAY,
                        "Gemini returned an empty response payload."
                );
            }

            return objectMapper.readValue(jsonText, targetType);
        } catch (AiServiceException ex) {
            throw ex;
        } catch (RestClientResponseException ex) {
            log.warn("Gemini API returned HTTP {}: {}", ex.getStatusCode().value(), ex.getResponseBodyAsString());
            throw new AiServiceException(
                    HttpStatus.BAD_GATEWAY,
                    "Gemini API rejected the request (HTTP " + ex.getStatusCode().value() + "). Verify GEMINI_API_KEY and model."
            );
        } catch (RestClientException ex) {
            log.warn("Gemini API unreachable: {}", ex.getClass().getSimpleName());
            throw new AiServiceException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to reach Gemini API. Verify network access and GEMINI_API_KEY."
            );
        } catch (Exception ex) {
            throw new AiServiceException(
                    HttpStatus.BAD_GATEWAY,
                    "Failed to parse structured response from Gemini API."
            );
        }
    }
}
