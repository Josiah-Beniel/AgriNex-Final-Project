package com.agrinex.coreservice.notification;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table("notifications")
public class Notification {

    @Id
    private Long id;
    private Long userId;
    private NotificationCategory category;
    @Builder.Default
    private String tone = "info";
    private String title;
    private String message;
    @Builder.Default
    private boolean isRead = false;
    private Instant createdAt;
}
