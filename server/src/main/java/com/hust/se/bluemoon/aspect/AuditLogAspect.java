package com.hust.se.bluemoon.aspect;

import com.hust.se.bluemoon.entity.AuditLog;
import com.hust.se.bluemoon.entity.User;
import com.hust.se.bluemoon.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Aspect
@Component
@Slf4j
@RequiredArgsConstructor
public class AuditLogAspect {

    private static final Pattern SENSITIVE_FIELD_PATTERN = Pattern.compile(
            "(?i)(oldPassword|newPassword|confirmPassword|password|otp|secret|token)=([^,\\)\\]]+)");

    private final AuditLogRepository auditLogRepository;

    @AfterReturning(value = "@annotation(logAudit)", returning = "result")
    public void logSystemAction(JoinPoint joinPoint, LogAudit logAudit, Object result) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof User currentUser) {
                Integer recordId = extractRecordId(result, joinPoint.getArgs());
                String sanitizedArgs = formatSanitizedArgs(joinPoint.getArgs());
                String details = "Executed: " + joinPoint.getSignature().getName() + " with args: " + sanitizedArgs;
                if (details.length() > 1000) {
                    details = details.substring(0, 997) + "...";
                }

                AuditLog audit = AuditLog.builder()
                        .user(currentUser)
                        .actionName(logAudit.action())
                        .targetTable(logAudit.targetTable())
                        .recordId(recordId)
                        .details(details)
                        .build();

                auditLogRepository.save(audit);
                log.info("[AUDIT] Action: {} on table {} (recordId={}) by user: {}", logAudit.action(),
                        logAudit.targetTable(), recordId, currentUser.getUsername());
            }
        } catch (Exception e) {
            log.error("[AUDIT ERROR] Không thể ghi Audit Log: {}", e.getMessage());
        }
    }

    private String formatSanitizedArgs(Object[] args) {
        if (args == null || args.length == 0) {
            return "[]";
        }
        return Arrays.stream(args)
                .map(this::sanitizeSingleArg)
                .collect(Collectors.joining(", ", "[", "]"));
    }

    private String sanitizeSingleArg(Object arg) {
        if (arg == null) {
            return "null";
        }
        if (arg instanceof MultipartFile file) {
            return "MultipartFile(name=" + file.getOriginalFilename() + ", size=" + file.getSize() + ")";
        }
        String raw = String.valueOf(arg);
        return SENSITIVE_FIELD_PATTERN.matcher(raw).replaceAll("$1=***");
    }

    private Integer extractRecordId(Object result, Object[] args) {
        if (result != null) {
            try {
                Method getIdMethod = result.getClass().getMethod("getId");
                Object idVal = getIdMethod.invoke(result);
                if (idVal instanceof Integer intId) {
                    return intId;
                }
            } catch (Exception ignored) {
            }
        }
        if (args != null && args.length > 0 && args[0] instanceof Integer argId) {
            return argId;
        }
        return null;
    }
}
