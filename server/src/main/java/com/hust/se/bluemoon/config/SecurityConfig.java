package com.hust.se.bluemoon.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtAuthenticationFilter;
        private final ObjectMapper objectMapper;

        @Value("${app.cors.allowed-origins:http://localhost:5173}")
        private String allowedOriginsRaw;

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                http
                                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                                .csrf(AbstractHttpConfigurer::disable)
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                                .exceptionHandling(ex -> ex
                                                .authenticationEntryPoint((req, res, authEx) -> writeErrorResponse(res,
                                                                HttpServletResponse.SC_UNAUTHORIZED, "UNAUTHORIZED",
                                                                "Vui lòng đăng nhập để tiếp tục"))
                                                .accessDeniedHandler((req, res, accessEx) -> writeErrorResponse(res,
                                                                HttpServletResponse.SC_FORBIDDEN, "FORBIDDEN",
                                                                "Bạn không có quyền truy cập tài nguyên này")))
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(
                                                                "/error",
                                                                "/api/health",
                                                                "/api/auth/login",
                                                                "/api/auth/register",
                                                                "/api/auth/verify-otp",
                                                                "/api/auth/resend-otp",
                                                                "/api/auth/forgot-password",
                                                                "/api/auth/reset-password",
                                                                "/api/payments/vnpay/ipn",
                                                                "/api/payments/vnpay/return",
                                                                "/api/complaints/attachments/**")
                                                .permitAll()
                                                .requestMatchers(
                                                                "/api/admin/**",
                                                                "/api/apartments/**",
                                                                "/api/households/**",
                                                                "/api/residents/**",
                                                                "/api/fees/**",
                                                                "/api/utilities/**",
                                                                "/api/billing-cycles/**",
                                                                "/api/invoices/**",
                                                                "/api/notifications/**",
                                                                "/api/parking/**",
                                                                "/api/complaints/**",
                                                                "/api/payments/transactions/**",
                                                                "/api/dashboard/**",
                                                                "/api/reports/**")
                                                .hasRole("ADMIN")
                                                .anyRequest().authenticated())
                                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

                return http.build();
        }

        private void writeErrorResponse(HttpServletResponse response, int status, String errorType, String message)
                        throws IOException {
                response.setStatus(status);
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.setCharacterEncoding("UTF-8");
                Map<String, Object> body = new LinkedHashMap<>();
                body.put("timestamp", LocalDateTime.now().toString());
                body.put("status", status);
                body.put("errorType", errorType);
                body.put("message", message);
                response.getWriter().write(objectMapper.writeValueAsString(body));
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {
                CorsConfiguration configuration = new CorsConfiguration();
                List<String> origins = Arrays.stream(allowedOriginsRaw.split(","))
                                .map(String::trim)
                                .filter(s -> !s.isEmpty())
                                .toList();
                configuration.setAllowedOrigins(origins);
                configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
                configuration.setAllowedHeaders(List.of("*"));
                configuration.setAllowCredentials(true);
                configuration.setMaxAge(3600L);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
                source.registerCorsConfiguration("/**", configuration);
                return source;
        }
}