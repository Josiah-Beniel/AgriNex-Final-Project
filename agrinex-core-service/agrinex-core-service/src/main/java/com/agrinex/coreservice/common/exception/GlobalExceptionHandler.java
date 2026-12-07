
package com.agrinex.coreservice.common.exception;

import com.agrinex.coreservice.common.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleNotFound(
            ResourceNotFoundException ex) {

        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(ex.getMessage()));
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadRequest(
            BadRequestException ex) {

        return ResponseEntity
                .badRequest()
                .body(ApiResponse.error(ex.getMessage()));
    }

    @ExceptionHandler({
            UnauthorizedException.class,
            BadCredentialsException.class
    })
    public ResponseEntity<ApiResponse<Void>> handleUnauthorized(
            RuntimeException ex) {

        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error(ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(
            MethodArgumentNotValidException ex) {

        Map<String, String> errors = new LinkedHashMap<>();

        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            errors.put(fe.getField(), fe.getDefaultMessage());
        }

        return ResponseEntity
                .badRequest()
                .body(
                        new ApiResponse<>(
                                false,
                                "Validation failed",
                                errors,
                                Instant.now()
                        )
                );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGeneric(Exception ex) {

        // Temporary diagnostic logging.
        // This lets us see the real exception in the Core Service terminal.
        System.out.println();
        System.out.println("==============================================");
        System.out.println("        AGRINEX CORE SERVICE ERROR");
        System.out.println("==============================================");
        System.out.println("Exception type : " + ex.getClass().getName());
        System.out.println("Exception msg  : " + ex.getMessage());
        System.out.println("Stack trace:");
        ex.printStackTrace();
        System.out.println("==============================================");
        System.out.println();

        return ResponseEntity
                .internalServerError()
                .body(
                        ApiResponse.error(
                                "Unexpected error: " + ex.getMessage()
                        )
                );
    }
}
