package com.hust.se.bluemoon.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hust.se.bluemoon.entity.EmailOtp;
import com.hust.se.bluemoon.entity.OtpPurpose;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.EmailOtpRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class OtpService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private static final HttpClient HTTP_CLIENT = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NORMAL)
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    private final EmailOtpRepository emailOtpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    @Value("${app.otp.expiration-minutes:5}")
    private long expirationMinutes;

    @Value("${app.otp.dev-log-enabled:true}")
    private boolean devLogEnabled;

    @Value("${app.otp.webhook-url:}")
    private String webhookUrl;

    @Value("${app.otp.webhook-token:}")
    private String webhookToken;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${spring.mail.username:noreply@bluemoon.vn}")
    private String mailFrom;

    @Transactional
    public void generateAndSendOtp(String rawEmail, OtpPurpose purpose) {
        String email = rawEmail.trim().toLowerCase();
        emailOtpRepository.invalidateActiveOtps(email, purpose);

        String otpCode = String.format("%06d", RANDOM.nextInt(1_000_000));
        EmailOtp entity = EmailOtp.builder()
                .email(email)
                .otpHash(passwordEncoder.encode(otpCode))
                .purpose(purpose)
                .expiresAt(LocalDateTime.now().plusMinutes(expirationMinutes))
                .used(false)
                .build();
        emailOtpRepository.save(entity);

        if (devLogEnabled) {
            log.info("[OTP-DEV] Email: {} | Purpose: {} | OTP: {} (TTL {} phút)", email, purpose, otpCode, expirationMinutes);
        }

        String subject = purpose == OtpPurpose.REGISTER
                ? "[BlueMoon] Mã OTP xác thực đăng ký tài khoản"
                : "[BlueMoon] Mã OTP đặt lại mật khẩu";
        String body = "Mã xác thực OTP của bạn là: " + otpCode
                + "\nMã có hiệu lực trong " + expirationMinutes + " phút. Vui lòng không chia sẻ mã này.";

        if (StringUtils.hasText(webhookUrl)) {
            sendViaWebhook(email, subject, body);
        } else if (StringUtils.hasText(mailHost)) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(StringUtils.hasText(mailFrom) ? mailFrom : "noreply@bluemoon.vn");
            message.setTo(email);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        }
    }

    private void sendViaWebhook(String to, String subject, String body) {
        try {
            String payload = OBJECT_MAPPER.writeValueAsString(Map.of(
                    "token", webhookToken == null ? "" : webhookToken,
                    "to", to,
                    "subject", subject,
                    "body", body
            ));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(webhookUrl.trim()))
                    .timeout(Duration.ofSeconds(15))
                    .header("Content-Type", "application/json; charset=UTF-8")
                    .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = HTTP_CLIENT.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("OTP webhook lỗi HTTP {}: {}", response.statusCode(), response.body());
                throw BusinessException.badRequest("Không thể gửi email OTP lúc này. Vui lòng thử lại sau.");
            }

            JsonNode json = OBJECT_MAPPER.readTree(response.body());
            if (!json.path("ok").asBoolean(false)) {
                log.error("OTP webhook trả lỗi: {}", response.body());
                throw BusinessException.badRequest("Không thể gửi email OTP lúc này. Vui lòng thử lại sau.");
            }
        } catch (BusinessException ex) {
            throw ex;
        } catch (Exception ex) {
            if (ex instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            log.error("Lỗi khi gọi OTP webhook tới {}: {}", to, ex.getMessage());
            throw BusinessException.badRequest("Không thể gửi email OTP lúc này. Vui lòng thử lại sau.");
        }
    }

    @Transactional
    public void verifyOtp(String rawEmail, OtpPurpose purpose, String otpCode) {
        String email = rawEmail.trim().toLowerCase();
        EmailOtp latest = emailOtpRepository
                .findTopByEmailAndPurposeAndUsedFalseOrderByCreatedAtDesc(email, purpose)
                .orElseThrow(() -> BusinessException.badRequest("Không tìm thấy mã OTP hợp lệ. Vui lòng yêu cầu gửi lại mã."));

        if (latest.getExpiresAt().isBefore(LocalDateTime.now())) {
            latest.setUsed(true);
            emailOtpRepository.save(latest);
            throw BusinessException.badRequest("Mã OTP đã hết hạn (quá " + expirationMinutes + " phút). Vui lòng gửi lại mã mới.");
        }

        if (!passwordEncoder.matches(otpCode.trim(), latest.getOtpHash())) {
            throw BusinessException.badRequest("Mã OTP không chính xác");
        }

        latest.setUsed(true);
        emailOtpRepository.save(latest);
    }
}
