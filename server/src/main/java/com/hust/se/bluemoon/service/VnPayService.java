package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.PaymentTransactionResponse;
import com.hust.se.bluemoon.dto.VnPayUrlResponse;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.InvoiceRepository;
import com.hust.se.bluemoon.repository.PaymentTransactionRepository;
import com.hust.se.bluemoon.util.VnPayUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class VnPayService {

    private static final DateTimeFormatter VNP_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final InvoiceRepository invoiceRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;

    @Value("${vnpay.tmn-code:}")
    private String tmnCode;

    @Value("${vnpay.hash-secret:}")
    private String hashSecret;

    @Value("${vnpay.pay-url:https://sandbox.vnpayment.vn/paymentv2/vpcpay.html}")
    private String payUrl;

    @Value("${vnpay.return-url:http://localhost:5173/payment/vnpay-return}")
    private String returnUrl;

    @Transactional
    @LogAudit(action = "CREATE_VNPAY_PAYMENT_URL", targetTable = "payment_transactions")
    public VnPayUrlResponse createPaymentUrlForResident(Integer householdId, Integer invoiceId, String clientIp) {
        if (householdId == null) {
            throw BusinessException.forbidden("Tài khoản của bạn chưa được gắn với hộ gia đình nào");
        }
        Invoice invoice = invoiceRepository.findDetailById(invoiceId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hóa đơn có ID: " + invoiceId));
        if (!invoice.getHousehold().getId().equals(householdId)) {
            throw BusinessException.forbidden("Bạn không có quyền thanh toán hóa đơn của hộ gia đình khác");
        }
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw BusinessException.badRequest("Hóa đơn " + invoice.getInvoiceCode() + " đã được thanh toán");
        }
        if (invoice.getTotalAmount() == null || invoice.getTotalAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw BusinessException.badRequest("Số tiền hóa đơn phải lớn hơn 0 để thanh toán trực tuyến");
        }

        LocalDateTime nowVn = LocalDateTime.now(VN_ZONE);
        String txnRef = invoice.getInvoiceCode().replaceAll("[^A-Za-z0-9]", "")
                + nowVn.format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
                + String.format("%03d", new Random().nextInt(1000));

        // Chế độ thanh toán giả lập khi máy chủ chưa cấu hình VNPAY thật
        if (!isVnPayConfigured()) {
            PaymentTransaction mockTxn = PaymentTransaction.builder()
                    .invoice(invoice)
                    .txnRef(txnRef)
                    .amount(invoice.getTotalAmount())
                    .status(PaymentTransactionStatus.PENDING)
                    .rawQuery("MOCK_VNPAY")
                    .build();
            paymentTransactionRepository.save(mockTxn);

            String mockUrl = returnUrl
                    + "?mock=true&vnp_TxnRef=" + txnRef
                    + "&invoiceCode=" + invoice.getInvoiceCode()
                    + "&amount=" + invoice.getTotalAmount().toPlainString();

            return VnPayUrlResponse.builder()
                    .paymentUrl(mockUrl)
                    .txnRef(txnRef)
                    .invoiceCode(invoice.getInvoiceCode())
                    .amount(invoice.getTotalAmount())
                    .build();
        }

        long vnpAmount = invoice.getTotalAmount()
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .longValue();

        Map<String, String> vnpParams = new HashMap<>();
        vnpParams.put("vnp_Version", "2.1.0");
        vnpParams.put("vnp_Command", "pay");
        vnpParams.put("vnp_TmnCode", tmnCode);
        vnpParams.put("vnp_Amount", String.valueOf(vnpAmount));
        vnpParams.put("vnp_CurrCode", "VND");
        vnpParams.put("vnp_TxnRef", txnRef);
        vnpParams.put("vnp_OrderInfo",
                "Thanh toan hoa don " + invoice.getInvoiceCode() + " ky " + invoice.getBillingPeriod());
        vnpParams.put("vnp_OrderType", "billpayment");
        vnpParams.put("vnp_Locale", "vn");
        vnpParams.put("vnp_ReturnUrl", returnUrl);
        vnpParams.put("vnp_IpAddr", normalizeClientIp(clientIp));
        vnpParams.put("vnp_CreateDate", nowVn.format(VNP_DATE_FORMAT));
        vnpParams.put("vnp_ExpireDate", nowVn.plusMinutes(15).format(VNP_DATE_FORMAT));

        String hashData = VnPayUtil.buildHashData(vnpParams);
        String secureHash = VnPayUtil.hmacSHA512(hashSecret, hashData);
        String queryUrl = VnPayUtil.buildQueryString(vnpParams) + "&vnp_SecureHash=" + secureHash;

        PaymentTransaction txn = PaymentTransaction.builder()
                .invoice(invoice)
                .txnRef(txnRef)
                .amount(invoice.getTotalAmount())
                .status(PaymentTransactionStatus.PENDING)
                .rawQuery(queryUrl)
                .build();
        paymentTransactionRepository.save(txn);

        return VnPayUrlResponse.builder()
                .paymentUrl(payUrl + "?" + queryUrl)
                .txnRef(txnRef)
                .invoiceCode(invoice.getInvoiceCode())
                .amount(invoice.getTotalAmount())
                .build();
    }

    @Transactional
    public Map<String, String> processIpn(Map<String, String> params) {
        if (hashSecret == null || hashSecret.isBlank() || !VnPayUtil.verifySignature(params, hashSecret)) {
            return Map.of("RspCode", "97", "Message", "Invalid Checksum");
        }

        String txnRef = params.get("vnp_TxnRef");
        if (txnRef == null || txnRef.isBlank()) {
            return Map.of("RspCode", "01", "Message", "Order not Found");
        }

        Optional<PaymentTransaction> txnOpt = paymentTransactionRepository.findByTxnRefWithInvoice(txnRef);
        if (txnOpt.isEmpty()) {
            return Map.of("RspCode", "01", "Message", "Order not Found");
        }

        PaymentTransaction txn = txnOpt.get();
        String rawAmount = params.get("vnp_Amount");
        long expectedVnpAmount = txn.getAmount()
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .longValue();
        long receivedVnpAmount;
        try {
            receivedVnpAmount = Long.parseLong(rawAmount);
        } catch (Exception ex) {
            return Map.of("RspCode", "04", "Message", "Invalid Amount");
        }
        if (receivedVnpAmount != expectedVnpAmount) {
            return Map.of("RspCode", "04", "Message", "Invalid Amount");
        }

        // Idempotent: giao dịch đã xử lý thành công trước đó
        if (txn.getStatus() == PaymentTransactionStatus.SUCCESS) {
            return Map.of("RspCode", "02", "Message", "Order already confirmed");
        }

        String responseCode = params.getOrDefault("vnp_ResponseCode", "");
        String transactionStatus = params.getOrDefault("vnp_TransactionStatus", responseCode);

        txn.setVnpTransactionNo(params.get("vnp_TransactionNo"));
        txn.setVnpResponseCode(responseCode);
        txn.setBankCode(params.get("vnp_BankCode"));
        txn.setPayDate(params.get("vnp_PayDate"));
        txn.setRawQuery(params.toString());

        if ("00".equals(responseCode) && ("00".equals(transactionStatus) || transactionStatus.isEmpty())) {
            txn.setStatus(PaymentTransactionStatus.SUCCESS);
            Invoice invoice = txn.getInvoice();
            if (invoice.getStatus() != InvoiceStatus.PAID) {
                invoice.setStatus(InvoiceStatus.PAID);
                invoice.setPaymentMethod(PaymentMethod.VNPAY);
                invoice.setPaidAt(LocalDateTime.now());
                invoiceRepository.save(invoice);
            }
        } else {
            txn.setStatus(PaymentTransactionStatus.FAILED);
        }

        paymentTransactionRepository.save(txn);
        return Map.of("RspCode", "00", "Message", "Confirm Success");
    }

    @Transactional
    public Map<String, Object> processReturn(Map<String, String> params) {
        boolean validSignature = hashSecret != null && !hashSecret.isBlank()
                && VnPayUtil.verifySignature(params, hashSecret);
        String txnRef = params.get("vnp_TxnRef");
        String responseCode = params.getOrDefault("vnp_ResponseCode", "99");

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("validSignature", validSignature);
        result.put("txnRef", txnRef);
        result.put("responseCode", responseCode);
        result.put("vnpTransactionNo", params.get("vnp_TransactionNo"));
        result.put("bankCode", params.get("vnp_BankCode"));

        if (!validSignature) {
            result.put("success", false);
            result.put("message", "Chữ ký bảo mật VNPAY không hợp lệ");
            return result;
        }

        // Đồng bộ trạng thái nếu IPN chưa kịp gọi trong môi trường local/sandbox
        Map<String, String> ipnResult = processIpn(params);
        PaymentTransaction txn = txnRef != null
                ? paymentTransactionRepository.findByTxnRefWithInvoice(txnRef).orElse(null)
                : null;

        boolean success = "00".equals(responseCode) && txn != null
                && txn.getStatus() == PaymentTransactionStatus.SUCCESS;
        result.put("success", success);
        result.put("rspCode", ipnResult.get("RspCode"));
        if (txn != null) {
            result.put("invoiceCode", txn.getInvoice().getInvoiceCode());
            result.put("amount", txn.getAmount());
            result.put("status", txn.getStatus().name());
        }
        result.put("message", success
                ? "Thanh toán hóa đơn qua VNPAY thành công!"
                : "Giao dịch thanh toán chưa hoàn tất hoặc bị hủy (Mã phản hồi: " + responseCode + ")");
        return result;
    }

    @Transactional(readOnly = true)
    public List<PaymentTransactionResponse> searchTransactions(
            Integer householdId,
            PaymentTransactionStatus status,
            String keyword) {
        return paymentTransactionRepository.searchTransactions(householdId, status, keyword)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "MOCK_VNPAY_CONFIRM", targetTable = "payment_transactions")
    public Map<String, Object> confirmMockPayment(String txnRef, boolean success, String bankCode) {
        if (isVnPayConfigured()) {
            throw BusinessException.badRequest("Cổng thanh toán giả lập đã tắt khi cấu hình VNPAY thật");
        }
        if (txnRef == null || txnRef.isBlank()) {
            throw BusinessException.badRequest("Thiếu mã giao dịch");
        }
        PaymentTransaction txn = paymentTransactionRepository.findByTxnRefWithInvoice(txnRef.trim())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy giao dịch: " + txnRef));

        LocalDateTime nowVn = LocalDateTime.now(VN_ZONE);
        String chosenBank = (bankCode != null && !bankCode.isBlank()) ? bankCode.trim().toUpperCase() : "NCB";

        if (txn.getStatus() != PaymentTransactionStatus.SUCCESS) {
            txn.setBankCode(chosenBank);
            txn.setPayDate(nowVn.format(VNP_DATE_FORMAT));
            txn.setVnpTransactionNo("MOCK" + nowVn.format(DateTimeFormatter.ofPattern("HHmmssSSS")));
            txn.setVnpResponseCode(success ? "00" : "24");
            txn.setStatus(success ? PaymentTransactionStatus.SUCCESS : PaymentTransactionStatus.FAILED);
            txn.setRawQuery("MOCK_VNPAY_" + (success ? "SUCCESS" : "CANCELLED") + "_" + chosenBank);
            paymentTransactionRepository.save(txn);

            if (success) {
                Invoice invoice = txn.getInvoice();
                if (invoice.getStatus() != InvoiceStatus.PAID) {
                    invoice.setStatus(InvoiceStatus.PAID);
                    invoice.setPaymentMethod(PaymentMethod.VNPAY);
                    invoice.setPaidAt(LocalDateTime.now());
                    invoiceRepository.save(invoice);
                }
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("validSignature", true);
        result.put("mock", true);
        result.put("txnRef", txn.getTxnRef());
        result.put("responseCode", txn.getVnpResponseCode());
        result.put("vnpTransactionNo", txn.getVnpTransactionNo());
        result.put("bankCode", txn.getBankCode());
        result.put("invoiceCode", txn.getInvoice().getInvoiceCode());
        result.put("amount", txn.getAmount());
        result.put("status", txn.getStatus().name());
        result.put("success", txn.getStatus() == PaymentTransactionStatus.SUCCESS);
        result.put("message", txn.getStatus() == PaymentTransactionStatus.SUCCESS
                ? "Thanh toán hóa đơn (giả lập VNPAY) thành công!"
                : "Bạn đã hủy giao dịch thanh toán giả lập.");
        return result;
    }

    private boolean isVnPayConfigured() {
        return tmnCode != null && !tmnCode.isBlank() && hashSecret != null && !hashSecret.isBlank();
    }

    private String normalizeClientIp(String clientIp) {
        if (clientIp != null && !clientIp.isBlank()) {
            String firstIp = clientIp.split(",")[0].trim();
            if (!firstIp.isBlank()) {
                return firstIp;
            }
        }
        return "127.0.0.1";
    }

    private PaymentTransactionResponse toResponse(PaymentTransaction pt) {
        return PaymentTransactionResponse.builder()
                .id(pt.getId())
                .invoiceId(pt.getInvoice().getId())
                .invoiceCode(pt.getInvoice().getInvoiceCode())
                .billingPeriod(pt.getInvoice().getBillingPeriod())
                .apartmentCode(pt.getInvoice().getHousehold().getApartment().getApartmentCode())
                .headName(pt.getInvoice().getHousehold().getHeadName())
                .txnRef(pt.getTxnRef())
                .amount(pt.getAmount())
                .vnpTransactionNo(pt.getVnpTransactionNo())
                .vnpResponseCode(pt.getVnpResponseCode())
                .bankCode(pt.getBankCode())
                .payDate(pt.getPayDate())
                .status(pt.getStatus().name())
                .createdAt(pt.getCreatedAt())
                .updatedAt(pt.getUpdatedAt())
                .build();
    }
}