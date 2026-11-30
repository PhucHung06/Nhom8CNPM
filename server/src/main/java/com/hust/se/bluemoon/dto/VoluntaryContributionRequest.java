package com.hust.se.bluemoon.dto;

import com.hust.se.bluemoon.entity.PaymentMethod;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class VoluntaryContributionRequest {

    @NotNull(message = "Hộ gia đình không được để trống")
    private Integer householdId;

    @NotNull(message = "Số tiền đóng góp không được để trống")
    @DecimalMin(value = "0.00", message = "Số tiền đóng góp phải lớn hơn hoặc bằng 0")
    private BigDecimal amount;

    private LocalDate contributionDate;

    private PaymentMethod paymentMethod;

    @Size(max = 500, message = "Ghi chú tối đa 500 ký tự")
    private String note;
}
