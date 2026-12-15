package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.SystemConfigResponse;
import com.hust.se.bluemoon.dto.SystemConfigUpdateRequest;
import com.hust.se.bluemoon.entity.SystemConfig;
import com.hust.se.bluemoon.entity.User;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.SystemConfigRepository;
import com.hust.se.bluemoon.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SystemConfigService {

    private final SystemConfigRepository systemConfigRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    @Transactional(readOnly = true)
    public List<SystemConfigResponse> getAllConfigs() {
        return systemConfigRepository.findAllByOrderByConfigKeyAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "UPDATE_SYSTEM_CONFIG", targetTable = "system_configs")
    public SystemConfigResponse updateConfig(String key, SystemConfigUpdateRequest request) {
        String normalizedKey = key.trim().toUpperCase();
        SystemConfig config = systemConfigRepository.findById(normalizedKey)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy cấu hình: " + normalizedKey));

        if (normalizedKey.endsWith("_PRICE") || normalizedKey.endsWith("_FEE")) {
            try {
                BigDecimal val = new BigDecimal(request.getConfigValue().trim());
                if (val.compareTo(BigDecimal.ZERO) < 0) {
                    throw BusinessException.badRequest("Giá trị đơn giá/phí không được âm");
                }
            } catch (NumberFormatException ex) {
                throw BusinessException.badRequest("Cấu hình '" + normalizedKey + "' phải là một số hợp lệ");
            }
        }

        User admin = authService.getCurrentAuthenticatedUser();
        User adminEntity = userRepository.findByIdAndIsDeletedFalse(admin.getId()).orElse(null);

        config.setConfigValue(request.getConfigValue().trim());
        if (request.getDescription() != null) {
            config.setDescription(request.getDescription().trim());
        }
        config.setUpdatedBy(adminEntity);

        return toResponse(systemConfigRepository.save(config));
    }

    @Transactional(readOnly = true)
    public BigDecimal getDecimalValue(String key, BigDecimal fallback) {
        return systemConfigRepository.findById(key)
                .map(c -> {
                    try {
                        return new BigDecimal(c.getConfigValue().trim());
                    } catch (Exception ex) {
                        return fallback;
                    }
                })
                .orElse(fallback);
    }

    private SystemConfigResponse toResponse(SystemConfig c) {
        return SystemConfigResponse.builder()
                .configKey(c.getConfigKey())
                .configValue(c.getConfigValue())
                .description(c.getDescription())
                .updatedByName(c.getUpdatedBy() != null ? c.getUpdatedBy().getFullName() : null)
                .updatedAt(c.getUpdatedAt())
                .build();
    }
}