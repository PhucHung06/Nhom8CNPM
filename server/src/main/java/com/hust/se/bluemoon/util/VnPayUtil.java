package com.hust.se.bluemoon.util;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

public final class VnPayUtil {

    private VnPayUtil() {
    }

    public static String hmacSHA512(String key, String data) {
        if (key == null || data == null) {
            throw new IllegalArgumentException("Key và dữ liệu ký HMAC-SHA512 không được null");
        }
        try {
            Mac hmac512 = Mac.getInstance("HmacSHA512");
            SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
            hmac512.init(secretKey);
            byte[] result = hmac512.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(2 * result.length);
            for (byte b : result) {
                sb.append(String.format("%02x", b & 0xff));
            }
            return sb.toString();
        } catch (Exception ex) {
            throw new IllegalStateException("Lỗi tạo chữ ký HMAC-SHA512", ex);
        }
    }

    public static String buildHashData(Map<String, String> params) {
        List<String> fieldNames = new ArrayList<>(params.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = params.get(fieldName);
            if (fieldValue != null && !fieldValue.isEmpty()) {
                hashData.append(fieldName)
                        .append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));
                if (itr.hasNext()) {
                    hashData.append('&');
                }
            }
        }
        return trimTrailingAmpersand(hashData.toString());
    }

    public static String buildQueryString(Map<String, String> params) {
        List<String> fieldNames = new ArrayList<>(params.keySet());
        Collections.sort(fieldNames);
        StringBuilder query = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = params.get(fieldName);
            if (fieldValue != null && !fieldValue.isEmpty()) {
                query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII))
                        .append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));
                if (itr.hasNext()) {
                    query.append('&');
                }
            }
        }
        return trimTrailingAmpersand(query.toString());
    }

    public static boolean verifySignature(Map<String, String> allParams, String hashSecret) {
        if (allParams == null || hashSecret == null) {
            return false;
        }
        String providedHash = allParams.get("vnp_SecureHash");
        if (providedHash == null || providedHash.isBlank()) {
            return false;
        }
        Map<String, String> filtered = new HashMap<>();
        for (Map.Entry<String, String> entry : allParams.entrySet()) {
            String k = entry.getKey();
            if ("vnp_SecureHash".equals(k) || "vnp_SecureHashType".equals(k)) {
                continue;
            }
            if (entry.getValue() != null && !entry.getValue().isEmpty()) {
                filtered.put(k, entry.getValue());
            }
        }
        String expectedHash = hmacSHA512(hashSecret, buildHashData(filtered));
        return expectedHash.equalsIgnoreCase(providedHash);
    }

    private static String trimTrailingAmpersand(String s) {
        if (s.endsWith("&")) {
            return s.substring(0, s.length() - 1);
        }
        return s;
    }
}