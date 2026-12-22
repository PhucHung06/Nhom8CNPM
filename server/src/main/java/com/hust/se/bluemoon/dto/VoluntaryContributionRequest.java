package com.hust.se.bluemoon.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class VoluntaryContributionRequest {

    @NotNull(message = "Vui lòng chọn quỹ đóng góp")
    private Integer feeItemId;

    @NotNull(message = "Vui lòng chọn hộ gia đình")
    private Integer householdId;

    @NotNull(message = "Số tiền đóng góp không được để trống")
    @DecimalMin(value = "1000.00", message = "Số tiền đóng góp tối thiểu 1.000 đ")
    private BigDecimal amount;

    private LocalDate contributionDate;

    @Size(max = 7, message = "Kỳ đợt đóng góp theo định dạng YYYY-MM")
    private String campaignPeriod;

    @Size(max = 20, message = "Hình thức thanh toán không hợp lệ")
    private String paymentMethod;

    @Size(max = 500, message = "Ghi chú tối đa 500 ký tự")
    private String note;
}
