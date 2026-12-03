package com.careeros.controller;

import com.careeros.dto.CareerDiscoveryRequest;
import com.careeros.dto.CareerDiscoveryResponse;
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

    public CareerAiController(CareerDiscoveryService careerDiscoveryService) {
        this.careerDiscoveryService = careerDiscoveryService;
    }

    @PostMapping("/discover")
    public ResponseEntity<CareerDiscoveryResponse> discoverCareers(
            @Valid @RequestBody CareerDiscoveryRequest request
    ) {
        return ResponseEntity.ok(careerDiscoveryService.discoverCareers(request));
    }
}
