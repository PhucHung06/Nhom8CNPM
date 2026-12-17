package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.AdminCreateUserRequest;
import com.hust.se.bluemoon.dto.GrantAccessRequest;
import com.hust.se.bluemoon.dto.UserSummaryResponse;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.ApartmentRepository;
import com.hust.se.bluemoon.repository.HouseholdRepository;
import com.hust.se.bluemoon.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final HouseholdRepository householdRepository;
    private final ApartmentRepository apartmentRepository;
    private final PasswordEncoder passwordEncoder;

    private static final int MIN_HOUSEHOLD_FLOOR = 6;
    private static final int MAX_HOUSEHOLD_FLOOR = 29;

    @Transactional(readOnly = true)
    public List<UserSummaryResponse> getUsers(String keyword, Role role, ApprovalStatus approvalStatus) {
        return userRepository.searchUsers(keyword, role, approvalStatus)
                .stream()
                .map(AuthService::toSummary)
                .toList();
    }

    @Transactional
    @LogAudit(action = "CREATE_USER", targetTable = "users")
    public UserSummaryResponse createInternalUser(AdminCreateUserRequest request) {
        String username = request.getUsername().trim();
        if (userRepository.existsByUsernameAndIsDeletedFalse(username)) {
            throw BusinessException.conflict("Tên đăng nhập '" + username + "' đã tồn tại");
        }

        String email = StringUtils.hasText(request.getEmail()) ? request.getEmail().trim().toLowerCase() : null;
        if (email != null && userRepository.existsByEmailAndIsDeletedFalse(email)) {
            throw BusinessException.conflict("Email '" + email + "' đã được sử dụng");
        }

        Household household = null;
        if (request.getRole() == Role.RESIDENT && request.getHouseholdId() != null) {
            household = householdRepository.findByIdAndIsDeletedFalse(request.getHouseholdId())
                    .orElseThrow(() -> BusinessException.notFound("Hộ gia đình không tồn tại"));
            if (household.getStatus() != HouseholdStatus.ACTIVE) {
                validateResidentialFloor(household.getApartment());
                throw BusinessException.badRequest("Chỉ được gán tài khoản vào hộ gia đình đang cư trú (ACTIVE)");
            }
        }

        User user = User.builder()
                .username(username)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .email(email)
                .phone(StringUtils.hasText(request.getPhone()) ? request.getPhone().trim() : null)
                .role(request.getRole())
                .isActive(true)
                .isDeleted(false)
                .approvalStatus(ApprovalStatus.APPROVED)
                .emailVerified(true)
                .household(household)
                .passwordChangedAt(LocalDateTime.now())
                .forcePasswordChange(false)
                .build();

        return AuthService.toSummary(userRepository.save(user));
    }

    @Transactional
    @LogAudit(action = "GRANT_ACCESS", targetTable = "users")
    public UserSummaryResponse grantAccess(Integer userId, GrantAccessRequest request) {
        User user = userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tài khoản"));

        if (request.getApprovalStatus() == ApprovalStatus.APPROVED) {
            if (!Boolean.TRUE.equals(user.getEmailVerified())) {
                throw BusinessException.badRequest("Tài khoản chưa xác thực OTP email, không thể phê duyệt");
            }

            if (user.getRole() == Role.RESIDENT) {
                Household targetHousehold;

                if (Boolean.TRUE.equals(request.getCreateNewHousehold())) {
                    if (request.getApartmentId() == null) {
                        throw BusinessException.badRequest("Vui lòng chọn căn hộ cho hộ gia đình mới");
                    }
                    Apartment apartment = apartmentRepository.findByIdAndIsDeletedFalse(request.getApartmentId())
                            .orElseThrow(() -> BusinessException.notFound("Căn hộ không tồn tại"));

                    validateResidentialFloor(apartment);

                    if (apartment.getStatus() == ApartmentStatus.OCCUPIED
                            || householdRepository.existsByApartmentIdAndStatusAndIsDeletedFalse(
                                    apartment.getId(), HouseholdStatus.ACTIVE)) {
                        throw BusinessException.conflict(
                                "Căn hộ " + apartment.getApartmentCode() + " đang có hộ gia đình cư trú");
                    }

                    String headName = StringUtils.hasText(request.getHeadName())
                            ? request.getHeadName().trim()
                            : (StringUtils.hasText(user.getFullName()) ? user.getFullName().trim() : null);
                    if (!StringUtils.hasText(headName)) {
                        throw BusinessException.badRequest("Vui lòng nhập tên chủ hộ");
                    }
                    if (headName.length() > 100) {
                        throw BusinessException.badRequest("Tên chủ hộ không được vượt quá 100 ký tự");
                    }

                    String headCccd = StringUtils.hasText(request.getHeadCccd())
                            ? request.getHeadCccd().trim()
                            : null;
                    if (headCccd == null || !headCccd.matches("^\\d{9,12}$")) {
                        throw BusinessException.badRequest("Số CCCD/CMND chủ hộ phải gồm 9 đến 12 chữ số");
                    }

                    String phone = StringUtils.hasText(request.getPhone())
                            ? request.getPhone().trim()
                            : (StringUtils.hasText(user.getPhone()) ? user.getPhone().trim() : null);
                    if (!StringUtils.hasText(phone)) {
                        throw BusinessException.badRequest("Vui lòng nhập số điện thoại liên hệ của chủ hộ");
                    }
                    if (phone.length() > 15) {
                        throw BusinessException.badRequest("Số điện thoại không được vượt quá 15 ký tự");
                    }

                    Household newHousehold = Household.builder()
                            .apartment(apartment)
                            .headName(headName)
                            .headCccd(headCccd)
                            .phone(phone)
                            .moveInDate(LocalDate.now())
                            .status(HouseholdStatus.ACTIVE)
                            .isDeleted(false)
                            .build();

                    targetHousehold = householdRepository.save(newHousehold);

                    apartment.setStatus(ApartmentStatus.OCCUPIED);
                    apartmentRepository.save(apartment);
                } else {
                    if (request.getHouseholdId() == null) {
                        throw BusinessException.badRequest("Vui lòng chọn hộ gia đình hoặc tạo hộ mới");
                    }
                    targetHousehold = householdRepository.findByIdAndIsDeletedFalse(request.getHouseholdId())
                            .orElseThrow(() -> BusinessException.notFound("Hộ gia đình không tồn tại"));

                    if (targetHousehold.getStatus() != HouseholdStatus.ACTIVE) {
                        throw BusinessException.badRequest("Không thể gán quyền vào hộ gia đình đã chuyển đi");
                    }

                    validateResidentialFloor(targetHousehold.getApartment());
                }

                user.setHousehold(targetHousehold);
            }
        } else if (request.getApprovalStatus() == ApprovalStatus.REJECTED) {
            user.setHousehold(null);
        }

        user.setApprovalStatus(request.getApprovalStatus());
        return AuthService.toSummary(userRepository.save(user));
    }

    @Transactional
    @LogAudit(action = "SOFT_DELETE_USER", targetTable = "users")
    public void softDeleteUser(Integer userId, Integer currentUserId) {
        if (userId.equals(currentUserId)) {
            throw BusinessException.badRequest("Không thể tự xóa tài khoản đang đăng nhập");
        }
        User user = userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tài khoản"));
        user.setIsDeleted(true);
        user.setIsActive(false);
        userRepository.save(user);
    }

    private void validateResidentialFloor(Apartment apartment) {
        Integer floor = apartment != null ? apartment.getFloor() : null;
        if (floor == null || floor < MIN_HOUSEHOLD_FLOOR || floor > MAX_HOUSEHOLD_FLOOR) {
            throw BusinessException.badRequest(
                    "Chỉ được phép đăng ký và gán hộ dân vào các căn hộ từ tầng "
                            + MIN_HOUSEHOLD_FLOOR + " đến tầng " + MAX_HOUSEHOLD_FLOOR
                            + (apartment != null
                                    ? " (phòng " + apartment.getApartmentCode() + " thuộc tầng " + floor + ")"
                                    : "")
            );
        }
    }
}