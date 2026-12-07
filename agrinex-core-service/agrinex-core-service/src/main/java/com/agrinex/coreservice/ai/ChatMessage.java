package com.agrinex.coreservice.ai;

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
@Table("chat_messages")
public class ChatMessage {

    @Id
    private Long id;
    private Long userId;
    private Long farmId;
    private ChatRole role;
    @Builder.Default
    private String language = "en";
    private String message;
    private Instant createdAt;
}
