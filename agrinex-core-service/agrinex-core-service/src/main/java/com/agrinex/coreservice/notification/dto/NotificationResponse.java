package com.agrinex.coreservice.notification.dto;

import com.agrinex.coreservice.notification.Notification;

import java.time.Instant;

public record NotificationResponse(
        Long id, String category, String tone, String title, String message, boolean isRead, Instant createdAt
) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(n.getId(), n.getCategory().name(), n.getTone(), n.getTitle(),
                n.getMessage(), n.isRead(), n.getCreatedAt());
    }
}
