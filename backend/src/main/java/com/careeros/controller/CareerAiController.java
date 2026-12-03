package com.careeros.controller;

import com.careeros.dto.AgentRequest;
import com.careeros.dto.AgentResponse;
import com.careeros.dto.CareerDiscoveryRequest;
import com.careeros.dto.CareerDiscoveryResponse;
import com.careeros.service.CareerAgentService;
import com.careeros.service.CareerDiscoveryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoints for AI-assisted and demo-fallback career intelligence modules.
 */
@RestController
@RequestMapping("/api/ai")
public class CareerAiController {

    private final CareerDiscoveryService careerDiscoveryService;

    private final CareerAgentService careerAgentService;

    public CareerAiController(
            CareerDiscoveryService careerDiscoveryService,
            CareerAgentService careerAgentService
    ) {
        this.careerDiscoveryService = careerDiscoveryService;
        this.careerAgentService = careerAgentService;
    }

    @PostMapping("/agent")
    public ResponseEntity<AgentResponse> askAgent(@Valid @RequestBody AgentRequest request) {
        return ResponseEntity.ok(careerAgentService.ask(request));
    }

    @PostMapping("/discover")
    public ResponseEntity<CareerDiscoveryResponse> discoverCareers(
            @Valid @RequestBody CareerDiscoveryRequest request
    ) {
        return ResponseEntity.ok(careerDiscoveryService.discoverCareers(request));
    }
}
