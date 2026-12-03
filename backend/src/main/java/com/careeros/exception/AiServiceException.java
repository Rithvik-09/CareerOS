package com.careeros.exception;

import org.springframework.http.HttpStatus;

/**
 * Represents an upstream AI provider or configuration failure with an explicit HTTP status.
 */
public class AiServiceException extends RuntimeException {

    private final HttpStatus status;

    public AiServiceException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
