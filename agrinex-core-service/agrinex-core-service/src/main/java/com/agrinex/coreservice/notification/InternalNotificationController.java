package com.agrinex.coreservice.notification;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.common.exception.UnauthorizedException;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Internal, service-to-service endpoint used by the Auth Service to create notifications
 * (e.g. the welcome message after registration) on the Core Service's behalf.
 * <p>
 * This route is permitAll in SecurityConfig (there is no end-user JWT at registration time),
 * so it is authenticated instead with a shared secret header. Keep this endpoint off any
 * public API documentation / gateway route exposed to the browser.
 */
@RestController
@RequestMapping("/api/v1/internal/notifications")
@RequiredArgsConstructor
public class InternalNotificationController {

    private final NotificationService notificationService;

    @Value("${app.internal.api-key}")
    private String internalApiKey;

    public record InternalNotificationRequest(
            @NotNull Long userId,
            @NotBlank String category,
            String tone,
            @NotBlank String title,
            @NotBlank String message
    ) {}

    @PostMapping
    public ApiResponse<Void> create(@RequestHeader("X-Internal-Api-Key") String apiKey,
                                     @RequestBody InternalNotificationRequest req) {
        if (apiKey == null || !apiKey.equals(internalApiKey)) {
            throw new UnauthorizedException("Invalid internal API key.");
        }
        notificationService.create(req.userId(), NotificationCategory.valueOf(req.category()),
                req.tone() == null || req.tone().isBlank() ? "info" : req.tone(), req.title(), req.message());
        return ApiResponse.ok("Notification created.", null);
    }
}
