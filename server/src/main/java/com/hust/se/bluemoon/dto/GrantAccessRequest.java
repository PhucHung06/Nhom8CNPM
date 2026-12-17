package com.hust.se.bluemoon.dto;

import com.hust.se.bluemoon.entity.ApprovalStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GrantAccessRequest {

    @NotNull(message = "Trạng thái duyệt không được để trống")
    private ApprovalStatus approvalStatus;

    // Dùng khi gán vào hộ gia đình đã có sẵn
    private Integer householdId;

    // Dùng khi Admin chọn "Tạo hộ gia đình mới" ngay trong modal Grant-access
    private Boolean createNewHousehold = false;
    private Integer apartmentId;
    private String headName;
    private String headCccd;
    private String phone;
}