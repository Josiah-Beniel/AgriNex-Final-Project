package com.agrinex.adminservice.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;

/**
 * Maps to the SAME existing `users` table used by Auth Service and Core Service.
 * Admin Service does not own this table and does not run any schema migrations against it.
 */
@Data
@Builder(toBuilder = true)
@NoArgsConstructor
@AllArgsConstructor
@Table("users")
public class User {

    @Id
    private Long id;

    private String fullName;
    private String email;
    private String phone;
    private String passwordHash;

    @Builder.Default
    private UserRole role = UserRole.FARMER;

    @Builder.Default
    private String preferredLanguage = "en";

    @Builder.Default
    private boolean emailVerified = false;

    @Builder.Default
    private boolean enabled = true;

    private Instant createdAt;
    private Instant updatedAt;
}
