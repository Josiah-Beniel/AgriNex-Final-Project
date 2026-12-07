package com.agrinex.authservice.auth;

import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jdbc.repository.query.Query;

import java.util.Optional;

public interface OtpRepository extends CrudRepository<OtpToken, Long> {

    @Query("""
        SELECT * FROM otp_tokens
        WHERE user_id = :userId AND purpose = :purpose AND consumed = false
        ORDER BY created_at DESC LIMIT 1
        """)
    Optional<OtpToken> findLatestActive(@Param("userId") Long userId, @Param("purpose") String purposeName);
}
