package com.agrinex.authservice.auth;

import com.agrinex.authservice.auth.dto.*;
import com.agrinex.authservice.common.exception.BadRequestException;
import com.agrinex.authservice.common.exception.UnauthorizedException;
import com.agrinex.authservice.client.NotificationClient;
import com.agrinex.authservice.security.JwtService;
import com.agrinex.authservice.user.User;
import com.agrinex.authservice.user.UserRepository;
import com.agrinex.authservice.user.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpService otpService;
    private final NotificationClient notificationClient;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new BadRequestException("An account with this email already exists.");
        }

        User user = User.builder()
                .fullName(req.fullName())
                .email(req.email().toLowerCase())
                .phone(req.phone())
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(UserRole.FARMER)
                .preferredLanguage("en")
                .emailVerified(false)
                .enabled(true)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
        user = userRepository.save(user);

        otpService.issueOtp(user.getId(), OtpPurpose.REGISTER_VERIFY, user.getEmail());
        notificationClient.notifySystem(user.getId(), "Welcome to AgriNex AI",
                "Verify your account with the OTP sent to your email to unlock your farm dashboard.");

        return buildAuthResponse(user);
    }

    public void verifyRegistration(OtpVerifyRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new BadRequestException("No account found for this email."));
        otpService.verifyOtp(user.getId(), OtpPurpose.REGISTER_VERIFY, req.otpCode());
        user.setEmailVerified(true);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password.");
        }
        if (!user.isEnabled()) {
            throw new UnauthorizedException("This account has been disabled.");
        }
        return buildAuthResponse(user);
    }

    public void requestPasswordReset(ForgotPasswordRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new BadRequestException("No account found for this email."));
        otpService.issueOtp(user.getId(), OtpPurpose.PASSWORD_RESET, user.getEmail());
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new BadRequestException("No account found for this email."));
        otpService.verifyOtp(user.getId(), OtpPurpose.PASSWORD_RESET, req.otpCode());
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
    }

    public AuthResponse refresh(RefreshTokenRequest req) {
        String email;
        try {
            email = jwtService.extractEmail(req.refreshToken());
        } catch (Exception e) {
            throw new UnauthorizedException("Invalid refresh token.");
        }
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token."));
        if (!jwtService.isTokenValid(req.refreshToken(), user.getEmail())) {
            throw new UnauthorizedException("Refresh token expired or invalid.");
        }
        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String access = jwtService.generateAccessToken(user.getId(), user.getEmail(), user.getRole().name());
        String refresh = jwtService.generateRefreshToken(user.getId(), user.getEmail());
        return new AuthResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole().name(),
                access, refresh, user.isEmailVerified());
    }
}
