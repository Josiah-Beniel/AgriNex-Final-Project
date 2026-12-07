package com.agrinex.authservice.auth;

import com.agrinex.authservice.common.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class OtpService {

    private final OtpRepository otpRepository;
    private final JavaMailSender mailSender;

    @Value("${app.otp.expiry-minutes}")
    private int expiryMinutes;

    @Value("${app.otp.length}")
    private int otpLength;

    @Value("${app.otp.delivery:console}")
    private String delivery;

    @Value("${spring.mail.username:}")
    private String mailFrom;

    private final SecureRandom random = new SecureRandom();

    public String issueOtp(Long userId, OtpPurpose purpose, String toEmail) {

        String code = generateCode();

        OtpToken token = OtpToken.builder()
                .userId(userId)
                .otpCode(code)
                .purpose(purpose)
                .expiresAt(Instant.now().plus(expiryMinutes, ChronoUnit.MINUTES))
                .consumed(false)
                .createdAt(Instant.now())
                .build();

        otpRepository.save(token);

        sendOtp(toEmail, code, purpose);

        return code;
    }

    public void verifyOtp(Long userId, OtpPurpose purpose, String suppliedCode) {

        OtpToken token = otpRepository.findLatestActive(userId, purpose.name())
                .orElseThrow(() ->
                        new BadRequestException("No active OTP found. Please request a new one."));

        if (token.isConsumed()) {
            throw new BadRequestException("This OTP has already been used.");
        }

        if (token.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("OTP expired. Please request a new one.");
        }

        if (!token.getOtpCode().equals(suppliedCode.trim())) {
            throw new BadRequestException("Incorrect OTP code.");
        }

        token.setConsumed(true);

        otpRepository.save(token);
    }

    private String generateCode() {

        StringBuilder sb = new StringBuilder();

        for (int i = 0; i < otpLength; i++) {
            sb.append(random.nextInt(10));
        }

        return sb.toString();
    }

    private void sendOtp(String toEmail, String code, OtpPurpose purpose) {

        // ==========================
        // CONSOLE MODE
        // ==========================

        if ("console".equalsIgnoreCase(delivery)) {

            System.out.println();
            System.out.println("================================================");
            System.out.println("               AGRINEX AI OTP");
            System.out.println("================================================");
            System.out.println("Email      : " + toEmail);
            System.out.println("Purpose    : " + purpose);
            System.out.println("OTP Code   : " + code);
            System.out.println("Expires In : " + expiryMinutes + " Minutes");
            System.out.println("================================================");
            System.out.println();

            return;
        }

        // ==========================
        // EMAIL MODE
        // ==========================

        if (mailFrom == null || mailFrom.isBlank()) {
            log.warn("Mail username is not configured.");
            return;
        }

        try {

            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom(mailFrom);
            message.setTo(toEmail);

            if (purpose == OtpPurpose.REGISTER_VERIFY) {
                message.setSubject("Verify your AgriNex AI Account");
            } else {
                message.setSubject("Reset your AgriNex AI Password");
            }

            message.setText(
                    "Your verification code is: "
                            + code
                            + "\n\nThis OTP expires in "
                            + expiryMinutes
                            + " minutes."
            );

            mailSender.send(message);

            log.info("OTP email sent to {}", toEmail);

        } catch (Exception e) {

            log.error("Failed to send OTP email.", e);

        }
    }
}