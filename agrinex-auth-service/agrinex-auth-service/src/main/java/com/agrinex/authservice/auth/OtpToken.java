package com.agrinex.authservice.auth;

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
@Table("otp_tokens")
public class OtpToken {

    @Id
    private Long id;
    private Long userId;
    private String otpCode;
    private OtpPurpose purpose;
    private Instant expiresAt;
    @Builder.Default
    private boolean consumed = false;
    private Instant createdAt;
}
