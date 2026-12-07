package com.agrinex.coreservice.notification;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public Notification create(Long userId, NotificationCategory category, String tone, String title, String message) {
        Notification n = Notification.builder()
                .userId(userId)
                .category(category)
                .tone(tone)
                .title(title)
                .message(message)
                .isRead(false)
                .createdAt(Instant.now())
                .build();
        return notificationRepository.save(n);
    }

    public Notification notifySystem(Long userId, String title, String message) {
        return create(userId, NotificationCategory.SYSTEM, "primary", title, message);
    }

    public Notification notifyWeather(Long userId, String title, String message) {
        return create(userId, NotificationCategory.WEATHER, "sky", title, message);
    }

    public Notification notifyAi(Long userId, String title, String message) {
        return create(userId, NotificationCategory.AI, "primary", title, message);
    }

    public java.util.List<Notification> listForUser(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public long unreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    public void markRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    public void markAllRead(Long userId) {
        listForUser(userId).forEach(n -> {
            if (!n.isRead()) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        });
    }
}
