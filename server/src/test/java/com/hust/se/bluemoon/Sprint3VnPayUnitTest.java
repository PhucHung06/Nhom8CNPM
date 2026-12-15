package com.hust.se.bluemoon;

import com.hust.se.bluemoon.util.VnPayUtil;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class Sprint3VnPayUnitTest {

    @Test
    void hmacSha512SignatureShouldVerifyValidAndRejectTamperedParams() {
        String secret = "TEST_SECRET_KEY_2026";
        Map<String, String> params = new HashMap<>();
        params.put("vnp_Amount", "15000000");
        params.put("vnp_ResponseCode", "00");
        params.put("vnp_TxnRef", "INV2026120001");
        params.put("vnp_TmnCode", "DEMOTMN1");

        String hash = VnPayUtil.hmacSHA512(secret, VnPayUtil.buildHashData(params));
        params.put("vnp_SecureHash", hash);

        assertTrue(VnPayUtil.verifySignature(params, secret));

        Map<String, String> tampered = new HashMap<>(params);
        tampered.put("vnp_Amount", "100000");
        assertFalse(VnPayUtil.verifySignature(tampered, secret));
    }
}