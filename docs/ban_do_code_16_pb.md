# Bản đồ Code & Debug 16 Product Backlog (BlueMoon v1.0)

> **Cách dùng:** Nhấn **`Ctrl + Shift + V`** để mở **Markdown Preview**, sau đó click thẳng vào tên file màu xanh để mở code ngay.

---

## Mục lục nhanh (7 thành viên — 16 PB / 69 SP)

| Thành viên | MSSV | PB phụ trách | Tổng SP |
|---|---|---|---|
| **Mai Huy Hoàng** | `202400046` | [PB-001](#pb-001--kiến-trúc-web-server-health-flyway--cicd), [PB-002](#pb-002--xác-thực-jwt-otp-emailwebhook--rbac) | 10 SP |
| **Đào An Huy** | `202416223` | [PB-003](#pb-003--quản-lý-căn-hộ-144-phòng--30-tầng), [PB-004](#pb-004--hộ-gia-đình-move-inmove-out--duyệt-tài-khoản-cư-dân), [PB-005](#pb-005--quản-lý-nhân-khẩu-cccd-thường-trú--tạm-trú--tạm-vắng) | 11 SP |
| **Hoàng Phúc Hưng** *(Nhóm trưởng)* | `202416216` | [PB-006](#pb-006--khoản-thu--quỹ-đóng-góp-tự-nguyện-v12), [PB-010](#pb-010--cổng-cư-dân--thanh-toán-giả-lập-mock-vnpay) | 11 SP |
| **Phạm Ngọc Huy** | `202416230` | [PB-007](#pb-007--chỉ-số-điện--nước--internet--import-excel), [PB-008](#pb-008--đợt-thu--sinh-hóa-đơn-định-kỳ-tự-cộng-phí-gửi-xe) | 10 SP |
| **Đỗ Tràng Minh Quân** | `202416320` | [PB-009](#pb-009--quản-lý-phiếu-thu--xác-nhận-thu-tiền-mặt-paid), [PB-013](#pb-013--khiếu-nại-cư-dân-ảnh-lưu-db-v11--anti-idor), [PB-015](#pb-015--nhật-ký-hệ-thống-logaudit-aop--cấu-hình-đơn-giá) | 9 SP |
| **Nguyễn Trung Khang** | `202416237` | [PB-011](#pb-011--quản-lý-phương-tiện-lốt-đỗ-xe--hợp-đồng-gửi-xe), [PB-012](#pb-012--thông-báo-theo-phạm-vi-allfloorhousehold--tỷ-lệ-đọc) | 8 SP |
| **Nguyễn Đức Quang** | `202416327` | [PB-014](#pb-014--dashboard-thống-kê--xuất-báo-cáo-excel--pdf), [PB-016](#pb-016--kiểm-thử-tự-động-junit--integration-test-2121-pass) | 10 SP |

### Mẹo debug nhanh theo 6 tầng
| Triệu chứng lỗi | Tầng cần mở trước |
|---|---|
| Sai giao diện, nút không bấm được, form không gửi | **UI** (`client/src/pages/*.jsx`) |
| Lỗi `401` bị đá về `/login`, lỗi mạng, sai baseURL, sai định dạng lỗi | **API** (`client/src/api/*.js`, `axiosClient.js`) |
| Lỗi `400`/`403`/`404`, sai URL endpoint, thiếu `@Valid` | **Controller** (`controller/*Controller.java`) |
| Lỗi nghiệp vụ (`409` trùng dữ liệu, sai tiền, không rollback) | **Service** (`service/*Service.java`) |
| Query chậm (N+1), lọc sai, thiếu `JOIN FETCH` | **Repository** (`repository/*Repository.java`) |
| Lỗi lệch cột / constraint / migration Flyway | **DB** (`entity/*.java`, `db/migration/V*.sql`) |

---

## PB-001 — Kiến trúc Web Server, Health, Flyway & CI/CD
**Phụ trách:** Mai Huy Hoàng (`202400046`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **Config / Core** | [GlobalExceptionHandler.java](../server/src/main/java/com/hust/se/bluemoon/config/GlobalExceptionHandler.java), [ApartmentDataInitializer.java](../server/src/main/java/com/hust/se/bluemoon/config/ApartmentDataInitializer.java) | Bắt lỗi toàn cục trả JSON chuẩn (`VALIDATION_ERROR`, `DATABASE_ERROR`); khởi tạo dữ liệu căn hộ mẫu khi DB trống. |
| **Controller** | [HealthController.java](../server/src/main/java/com/hust/se/bluemoon/controller/HealthController.java) | Endpoint health-check cho Render biết dịch vụ Spring Boot đã sẵn sàng. |
| **API Client** | [axiosClient.js](../client/src/api/axiosClient.js) | `baseURL` từ `VITE_API_BASE_URL`, `timeout: 60000` chờ cold-start Render, tự gắn JWT và đá về `/login` khi `401`. |
| **DB / Migrations** | [V1__init.sql](../server/src/main/resources/db/migration/V1__init.sql), [V4__sprint1_web_v1_refactor.sql](../server/src/main/resources/db/migration/V4__sprint1_web_v1_refactor.sql) | Khởi tạo schema MySQL gốc và refactor sang kiến trúc Web v1.0; Flyway tự chạy theo thứ tự `V1 → V12`. **HOẶC** xem trực tiếp trên MySQL Workbench / DBeaver (`bluemoon_db` → `Tables`, đủ 21 bảng) hoặc `SHOW TABLES;`. |

---

## PB-002 — Xác thực JWT, OTP Email/Webhook & RBAC
**Phụ trách:** Mai Huy Hoàng (`202400046`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [Login.jsx](../client/src/pages/Login.jsx), [Register.jsx](../client/src/pages/Register.jsx), [ForgotPassword.jsx](../client/src/pages/ForgotPassword.jsx) | Form đăng nhập JWT, đăng ký cư dân xác thực OTP email và quên/đặt lại mật khẩu. |
| **API** | [authApi.js](../client/src/api/authApi.js), [axiosClient.js](../client/src/api/axiosClient.js) | Gửi credentials / OTP request và bỏ qua redirect `401` trên 3 route public (`PUBLIC_AUTH_PATHS`). |
| **Security / Filter** | [SecurityConfig.java](../server/src/main/java/com/hust/se/bluemoon/config/SecurityConfig.java), [JwtAuthenticationFilter.java](../server/src/main/java/com/hust/se/bluemoon/config/JwtAuthenticationFilter.java) | Cấu hình RBAC (`ADMIN` / `RESIDENT`), chặn `403` sai quyền, trích `Bearer` JWT gắn vào `SecurityContext`. |
| **Controller** | [AuthController.java](../server/src/main/java/com/hust/se/bluemoon/controller/AuthController.java) | Mở API login, register, gửi/xác thực OTP, forgot/reset password. |
| **Service** | [AuthService.java](../server/src/main/java/com/hust/se/bluemoon/service/AuthService.java), [OtpService.java](../server/src/main/java/com/hust/se/bluemoon/service/OtpService.java) | Mã hóa BCrypt, sinh/kiểm tra JWT HS256 (24h), kiểm tra lịch sử mật khẩu, gửi OTP 6 số qua SMTP hoặc Webhook. |
| **Repository** | [UserRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/UserRepository.java), [EmailOtpRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/EmailOtpRepository.java), [PasswordHistoryRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/PasswordHistoryRepository.java) | Tra cứu tài khoản theo username/email, xác minh OTP còn hạn và kiểm tra trùng mật khẩu cũ. |
| **DB** | [User.java](../server/src/main/java/com/hust/se/bluemoon/entity/User.java), [EmailOtp.java](../server/src/main/java/com/hust/se/bluemoon/entity/EmailOtp.java), [V2__add_password_management.sql](../server/src/main/resources/db/migration/V2__add_password_management.sql) | Bảng `users`, `email_otps`, `password_histories`. **HOẶC** mở MySQL (`bluemoon_db` → bảng `users`, `email_otps`, `password_histories`). |

---

## PB-003 — Quản lý Căn hộ (144 phòng / 30 tầng)
**Phụ trách:** Đào An Huy (`202416223`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [ApartmentsPage.jsx](../client/src/pages/ApartmentsPage.jsx) | Danh sách 144 căn hộ tầng 1–30, lọc theo tầng/trạng thái/từ khóa. |
| **API** | [apartmentApi.js](../client/src/api/apartmentApi.js) | Gọi CRUD căn hộ và bộ lọc qua `axiosClient`. |
| **Controller** | [ApartmentController.java](../server/src/main/java/com/hust/se/bluemoon/controller/ApartmentController.java) | REST API `/api/apartments` validate DTO bằng `@Valid`. |
| **Service** | [ApartmentService.java](../server/src/main/java/com/hust/se/bluemoon/service/ApartmentService.java) | Kiểm tra mã căn hộ duy nhất, trạng thái trống/đang ở, tối ưu truy vấn tránh N+1. |
| **Repository / DB** | [ApartmentRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/ApartmentRepository.java), [Apartment.java](../server/src/main/java/com/hust/se/bluemoon/entity/Apartment.java), [V3__enhance_apartments_household.sql](../server/src/main/resources/db/migration/V3__enhance_apartments_household.sql) | Bảng `apartments` lưu mã phòng, tầng, diện tích (`m²`), trạng thái. **HOẶC** mở MySQL (`bluemoon_db` → bảng `apartments`). |

---

## PB-004 — Hộ gia đình (Move-in/Move-out) & Duyệt tài khoản cư dân
**Phụ trách:** Đào An Huy (`202416223`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [HouseholdsPage.jsx](../client/src/pages/HouseholdsPage.jsx), [AdminUsersPage.jsx](../client/src/pages/AdminUsersPage.jsx) | Bảng hộ gọn (modal xem nhanh nhân khẩu & tài khoản); màn hình duyệt tài khoản `PENDING` và gán hộ. |
| **API** | [householdApi.js](../client/src/api/householdApi.js), [adminUserApi.js](../client/src/api/adminUserApi.js) | Gọi API Move-in/Move-out, đổi chủ hộ, duyệt/từ chối tài khoản cư dân. |
| **Controller** | [HouseholdController.java](../server/src/main/java/com/hust/se/bluemoon/controller/HouseholdController.java), [AdminUserController.java](../server/src/main/java/com/hust/se/bluemoon/controller/AdminUserController.java) | REST API quản lý hộ gia đình và tài khoản người dùng dành cho `ADMIN`. |
| **Service** | [HouseholdService.java](../server/src/main/java/com/hust/se/bluemoon/service/HouseholdService.java), [AdminUserService.java](../server/src/main/java/com/hust/se/bluemoon/service/AdminUserService.java) | Tự động thêm chủ hộ vào danh sách nhân khẩu khi Move-in; gán `householdId` khi duyệt cư dân; tối ưu `GROUP BY` chống N+1. |
| **Repository / DB** | [HouseholdRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/HouseholdRepository.java), [Household.java](../server/src/main/java/com/hust/se/bluemoon/entity/Household.java), [V9__seed_resident_demo_household.sql](../server/src/main/resources/db/migration/V9__seed_resident_demo_household.sql) | Bảng `households` liên kết căn hộ và seed hộ demo `P0602` (`resident_01`). **HOẶC** mở MySQL (`bluemoon_db` → bảng `households`). |

---

## PB-005 — Quản lý Nhân khẩu (CCCD, Thường trú / Tạm trú / Tạm vắng)
**Phụ trách:** Đào An Huy (`202416223`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [ResidentsPage.jsx](../client/src/pages/ResidentsPage.jsx) | CRUD nhân khẩu, lọc theo hộ gia đình và trạng thái `THUONG_TRU` / `TAM_TRU` / `TAM_VANG`. |
| **API** | [residentApi.js](../client/src/api/residentApi.js) | Gọi API tìm kiếm, thêm/sửa/xóa và cập nhật trạng thái cư trú. |
| **Controller** | [ResidentController.java](../server/src/main/java/com/hust/se/bluemoon/controller/ResidentController.java) | Mở REST API `/api/residents` với `@Valid`. |
| **Service** | [ResidentService.java](../server/src/main/java/com/hust/se/bluemoon/service/ResidentService.java) | Kiểm tra định dạng/trùng CCCD (9/12 số), đồng bộ quan hệ chủ hộ và lịch sử tạm vắng/tạm trú. |
| **Repository / DB** | [ResidentRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/ResidentRepository.java), [Resident.java](../server/src/main/java/com/hust/se/bluemoon/entity/Resident.java) | Bảng `residents` gắn khóa ngoại tới `households`. **HOẶC** mở MySQL (`bluemoon_db` → bảng `residents`). |

---

## PB-006 — Khoản thu & Quỹ đóng góp tự nguyện (V12)
**Phụ trách:** Hoàng Phúc Hưng (`202416216`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [FeesPage.jsx](../client/src/pages/FeesPage.jsx), [ContributionsPage.jsx](../client/src/pages/ContributionsPage.jsx) | Lọc có **debounce 150ms**; dùng chung **1 Modal** cho Thêm/Sửa; xóa có confirm. |
| **API** | [feeApi.js](../client/src/api/feeApi.js), [contributionApi.js](../client/src/api/contributionApi.js), [axiosClient.js](../client/src/api/axiosClient.js) | Tự gắn header `Authorization: Bearer <JWT>`; lỗi `401` đá về `/login`; chuẩn hóa lỗi tiếng Việt. |
| **Controller** | [FeeController.java](../server/src/main/java/com/hust/se/bluemoon/controller/FeeController.java), [VoluntaryContributionController.java](../server/src/main/java/com/hust/se/bluemoon/controller/VoluntaryContributionController.java) | Mở REST API `/api/fees` và `/api/contributions`; validate đầu vào bằng `@Valid`. |
| **Service** | [FeeService.java](../server/src/main/java/com/hust/se/bluemoon/service/FeeService.java), [VoluntaryContributionService.java](../server/src/main/java/com/hust/se/bluemoon/service/VoluntaryContributionService.java) | **Xóa mềm** giữ lịch sử hóa đơn; tạo trùng tên bản ghi đã xóa mềm thì **tự khôi phục** (tránh lỗi `UNIQUE`); `getSummary` gom nhóm bằng `Map`/`Set` trên RAM (chỉ 2 câu query). |
| **Repository** | [FeeItemRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/FeeItemRepository.java), [VoluntaryContributionRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/VoluntaryContributionRepository.java) | Dùng `JOIN FETCH` & `LEFT JOIN FETCH` (`collectedBy` có thể null) để **chống N+1 query**. |
| **DB** | [FeeItem.java](../server/src/main/java/com/hust/se/bluemoon/entity/FeeItem.java), [VoluntaryContribution.java](../server/src/main/java/com/hust/se/bluemoon/entity/VoluntaryContribution.java), [V12__btl_voluntary_contributions_and_parking_billing.sql](../server/src/main/resources/db/migration/V12__btl_voluntary_contributions_and_parking_billing.sql) | 2 bảng `fee_items` và `voluntary_contributions`. **HOẶC** mở MySQL (`bluemoon_db` → bảng `fee_items`, `voluntary_contributions`). |

---

## PB-007 — Chỉ số Điện / Nước / Internet & Import Excel
**Phụ trách:** Phạm Ngọc Huy (`202416230`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [UtilitiesPage.jsx](../client/src/pages/UtilitiesPage.jsx) | Nhập/lọc chỉ số điện/nước/internet theo kỳ, tải file Excel mẫu và import hàng loạt. |
| **API** | [utilityApi.js](../client/src/api/utilityApi.js) | Gửi `FormData` import Excel (`axiosClient` tự bỏ `Content-Type` JSON để browser set `multipart/form-data`). |
| **Controller** | [UtilityController.java](../server/src/main/java/com/hust/se/bluemoon/controller/UtilityController.java) | REST API đọc/ghi chỉ số, tải template Excel và endpoint upload import. |
| **Service** | [UtilityService.java](../server/src/main/java/com/hust/se/bluemoon/service/UtilityService.java) | Đọc file Excel bằng **Apache POI** trong `@Transactional`, kiểm tra chỉ số mới ≥ chỉ số cũ trước khi lưu. |
| **Repository / DB** | [UtilityReadingRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/UtilityReadingRepository.java), [UtilityReading.java](../server/src/main/java/com/hust/se/bluemoon/entity/UtilityReading.java), [V5__sprint2_finance_utilities.sql](../server/src/main/resources/db/migration/V5__sprint2_finance_utilities.sql) | Bảng `utility_readings` lưu chỉ số cũ/mới và lượng tiêu thụ theo hộ/kỳ. **HOẶC** mở MySQL (`bluemoon_db` → bảng `utility_readings`). |

---

## PB-008 — Đợt thu & Sinh hóa đơn định kỳ (tự cộng phí gửi xe)
**Phụ trách:** Phạm Ngọc Huy (`202416230`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [BillingCyclesPage.jsx](../client/src/pages/BillingCyclesPage.jsx) | Tạo đợt thu theo tháng/năm, bấm sinh hóa đơn hàng loạt và xem trạng thái đợt thu. |
| **API** | [billingCycleApi.js](../client/src/api/billingCycleApi.js) | Gọi API tạo đợt thu, kích hoạt sinh hóa đơn và đóng đợt thu. |
| **Controller** | [BillingCycleController.java](../server/src/main/java/com/hust/se/bluemoon/controller/BillingCycleController.java) | REST API `/api/billing-cycles` điều phối sinh hóa đơn. |
| **Service** | [BillingCycleService.java](../server/src/main/java/com/hust/se/bluemoon/service/BillingCycleService.java) | Tính tự động phí dịch vụ, điện/nước và **phí gửi xe** (`70.000đ` xe máy / `1.200.000đ` ô tô); ràng buộc `UNIQUE(household_id, billing_cycle_id)` chống sinh trùng. |
| **Repository / DB** | [BillingCycleRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/BillingCycleRepository.java), [InvoiceItemRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/InvoiceItemRepository.java), [BillingCycle.java](../server/src/main/java/com/hust/se/bluemoon/entity/BillingCycle.java), [InvoiceItem.java](../server/src/main/java/com/hust/se/bluemoon/entity/InvoiceItem.java) | Bảng `billing_cycles` và `invoice_items`. **HOẶC** mở MySQL (`bluemoon_db` → bảng `billing_cycles`, `invoice_items`). |

---

## PB-009 — Quản lý Phiếu thu & Xác nhận thu tiền mặt (`PAID`)
**Phụ trách:** Đỗ Tràng Minh Quân (`202416320`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [InvoicesPage.jsx](../client/src/pages/InvoicesPage.jsx) | Bảng phiếu thu có cột **Gửi xe**, lọc trạng thái/kỳ thu, modal xem chi tiết và nút xác nhận thu tiền mặt. |
| **API** | [invoiceApi.js](../client/src/api/invoiceApi.js) | Gọi API lọc hóa đơn, lấy chi tiết `invoice_items` và xác nhận thu tiền mặt. |
| **Controller** | [InvoiceController.java](../server/src/main/java/com/hust/se/bluemoon/controller/InvoiceController.java) | REST API `/api/invoices` phục vụ tra cứu và thao tác `payCash`. |
| **Service** | [InvoiceService.java](../server/src/main/java/com/hust/se/bluemoon/service/InvoiceService.java) | `payCash` chuyển trạng thái hóa đơn sang `PAID` trong `@Transactional`, chống thu trùng và ghi `@LogAudit`. |
| **Repository / DB** | [InvoiceRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/InvoiceRepository.java), [Invoice.java](../server/src/main/java/com/hust/se/bluemoon/entity/Invoice.java) | Bảng `invoices` lưu tổng tiền, hạn nộp, trạng thái thanh toán. **HOẶC** mở MySQL (`bluemoon_db` → bảng `invoices`). |

---

## PB-010 — Cổng Cư dân & Thanh toán giả lập Mock VNPAY
**Phụ trách:** Hoàng Phúc Hưng (`202416216`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [ResidentHomePage.jsx](../client/src/pages/ResidentHomePage.jsx), [PaymentReturnPage.jsx](../client/src/pages/PaymentReturnPage.jsx), [TransactionsPage.jsx](../client/src/pages/TransactionsPage.jsx) | Cư dân xem hóa đơn hộ mình → bấm thanh toán → trang kết quả giả lập Mock VNPAY → lịch sử giao dịch. |
| **API** | [paymentApi.js](../client/src/api/paymentApi.js), [axiosClient.js](../client/src/api/axiosClient.js) | Gửi yêu cầu khởi tạo/xác nhận Mock VNPAY kèm JWT của `RESIDENT`. |
| **Controller** | [ResidentPortalController.java](../server/src/main/java/com/hust/se/bluemoon/controller/ResidentPortalController.java), [PaymentController.java](../server/src/main/java/com/hust/se/bluemoon/controller/PaymentController.java) | **Anti-IDOR:** Lấy `householdId` **từ JWT ở Backend**, không tin ID từ Frontend gửi lên. |
| **Service** | [VnPayService.java](../server/src/main/java/com/hust/se/bluemoon/service/VnPayService.java) | **Chỉ làm Mock VNPAY**; tạo `txnRef` duy nhất (`invoiceCode + timestamp VN + 3 số ngẫu nhiên`); **Idempotent** trong `confirmMockPayment` (kiểm tra `status != SUCCESS` trước khi gạch nợ). |
| **Repository / DB** | [PaymentTransactionRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/PaymentTransactionRepository.java), [InvoiceRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/InvoiceRepository.java), [PaymentTransaction.java](../server/src/main/java/com/hust/se/bluemoon/entity/PaymentTransaction.java), [V7__sprint3_vnpay_complaints.sql](../server/src/main/resources/db/migration/V7__sprint3_vnpay_complaints.sql) | Bảng `payment_transactions` và `invoices`. **HOẶC** mở MySQL (`bluemoon_db` → bảng `payment_transactions`, `invoices`). |

---

## PB-011 — Quản lý Phương tiện, Lốt đỗ xe & Hợp đồng gửi xe
**Phụ trách:** Nguyễn Trung Khang (`202416237`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [ParkingPage.jsx](../client/src/pages/ParkingPage.jsx) | Quản lý 3 tab: Phương tiện, Lốt đỗ xe (`EMPTY`/`OCCUPIED`) và Hợp đồng thuê lốt. |
| **API** | [parkingApi.js](../client/src/api/parkingApi.js) | Gọi API CRUD xe, gán/trả lốt đỗ và gia hạn/hủy hợp đồng gửi xe. |
| **Controller** | [ParkingController.java](../server/src/main/java/com/hust/se/bluemoon/controller/ParkingController.java) | REST API `/api/parking` cho quản lý phương tiện và lốt đỗ. |
| **Service** | [ParkingService.java](../server/src/main/java/com/hust/se/bluemoon/service/ParkingService.java), [ResidentParkingService.java](../server/src/main/java/com/hust/se/bluemoon/service/ResidentParkingService.java) | Đồng bộ trạng thái lốt đỗ khi tạo/kết thúc hợp đồng; kiểm tra biển số trùng; phục vụ xem xe theo hộ cư dân. |
| **Repository / DB** | [VehicleRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/VehicleRepository.java), [ParkingSlotRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/ParkingSlotRepository.java), [ParkingContractRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/ParkingContractRepository.java), [Vehicle.java](../server/src/main/java/com/hust/se/bluemoon/entity/Vehicle.java), [ParkingSlot.java](../server/src/main/java/com/hust/se/bluemoon/entity/ParkingSlot.java), [ParkingContract.java](../server/src/main/java/com/hust/se/bluemoon/entity/ParkingContract.java), [V6__sprint3_parking_notifications.sql](../server/src/main/resources/db/migration/V6__sprint3_parking_notifications.sql) | 3 bảng `vehicles`, `parking_slots`, `parking_contracts` liên kết tính phí gửi xe sang `PB-008`. **HOẶC** mở MySQL (`bluemoon_db` → bảng `vehicles`, `parking_slots`, `parking_contracts`). |

---

## PB-012 — Thông báo theo phạm vi (`ALL`/`FLOOR`/`HOUSEHOLD`) & Tỷ lệ đọc
**Phụ trách:** Nguyễn Trung Khang (`202416237`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [NotificationsPage.jsx](../client/src/pages/NotificationsPage.jsx) | Soạn thông báo nhanh (chọn toàn tòa, theo tầng hoặc theo hộ), xem danh sách và tỷ lệ đã đọc. |
| **API** | [notificationApi.js](../client/src/api/notificationApi.js) | Gọi API tạo thông báo, lấy hộp thư và đánh dấu đã đọc. |
| **Controller** | [NotificationController.java](../server/src/main/java/com/hust/se/bluemoon/controller/NotificationController.java) | REST API `/api/notifications` phân quyền `ADMIN` gửi / `RESIDENT` đọc. |
| **Service** | [NotificationService.java](../server/src/main/java/com/hust/se/bluemoon/service/NotificationService.java) | Phân phối người nhận theo `scope` (`ALL` / `FLOOR` / `HOUSEHOLD`) và tính tỷ lệ đã đọc. |
| **Repository / DB** | [NotificationRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/NotificationRepository.java), [NotificationRecipientRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/NotificationRecipientRepository.java), [Notification.java](../server/src/main/java/com/hust/se/bluemoon/entity/Notification.java), [NotificationRecipient.java](../server/src/main/java/com/hust/se/bluemoon/entity/NotificationRecipient.java) | 2 bảng `notifications` và `notification_recipients`. **HOẶC** mở MySQL (`bluemoon_db` → bảng `notifications`, `notification_recipients`). |

---

## PB-013 — Khiếu nại cư dân (Ảnh lưu DB V11) & Anti-IDOR
**Phụ trách:** Đỗ Tràng Minh Quân (`202416320`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [ComplaintsPage.jsx](../client/src/pages/ComplaintsPage.jsx), [ComplaintCreateModal.jsx](../client/src/pages/complaints/ComplaintCreateModal.jsx), [ComplaintDetailModal.jsx](../client/src/pages/complaints/ComplaintDetailModal.jsx), [useComplaints.js](../client/src/pages/complaints/useComplaints.js) | Tách riêng custom hook `useComplaints` và 2 modal tạo/xem chi tiết kèm upload ảnh (`FormData`). |
| **API** | [complaintApi.js](../client/src/api/complaintApi.js) | Gửi `multipart/form-data` không bị lỗi HTTP `415` nhờ `axiosClient` tự gỡ `Content-Type` JSON. |
| **Controller** | [ComplaintController.java](../server/src/main/java/com/hust/se/bluemoon/controller/ComplaintController.java) | REST API tạo khiếu nại, cập nhật trạng thái xử lý và stream ảnh từ DB. |
| **Service** | [ComplaintService.java](../server/src/main/java/com/hust/se/bluemoon/service/ComplaintService.java) | Lưu ảnh nhị phân trực tiếp vào DB (tối đa 5MB, không mất file khi Render restart) + kiểm tra quyền chống IDOR. |
| **Repository / DB** | [ComplaintRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/ComplaintRepository.java), [Complaint.java](../server/src/main/java/com/hust/se/bluemoon/entity/Complaint.java), [V11__store_complaint_image_in_db.sql](../server/src/main/resources/db/migration/V11__store_complaint_image_in_db.sql) | Bảng `complaints` bổ sung cột lưu dữ liệu ảnh `MEDIUMBLOB` và `content_type`. **HOẶC** mở MySQL (`bluemoon_db` → bảng `complaints`). |

---

## PB-014 — Dashboard thống kê & Xuất báo cáo Excel / PDF
**Phụ trách:** Nguyễn Đức Quang (`202416327`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [DashboardPage.jsx](../client/src/pages/DashboardPage.jsx) | Dashboard Admin 2 cột (KPI bấm được, doanh thu, hàng đợi xử lý, quỹ tự nguyện, bãi xe) và nút xuất Excel/PDF. |
| **API** | [dashboardApi.js](../client/src/api/dashboardApi.js) | Tải JSON thống kê KPI và nhận file nhị phân (`responseType: 'blob'`) khi xuất Excel/PDF. |
| **Controller** | [DashboardController.java](../server/src/main/java/com/hust/se/bluemoon/controller/DashboardController.java), [ReportController.java](../server/src/main/java/com/hust/se/bluemoon/controller/ReportController.java) | REST API `/api/dashboard` và `/api/reports` trả header `Content-Disposition` cho trình duyệt tải file. |
| **Service** | [DashboardService.java](../server/src/main/java/com/hust/se/bluemoon/service/DashboardService.java), [ReportExportService.java](../server/src/main/java/com/hust/se/bluemoon/service/ReportExportService.java) | Tổng hợp số liệu tài chính/cư trú/bãi xe; xuất Excel (**Apache POI**) và PDF (**OpenPDF**). **HOẶC** kiểm tra số liệu trực tiếp trên MySQL (`bluemoon_db` → tổng hợp từ `apartments`, `households`, `invoices`, `voluntary_contributions`, `parking_slots`). |

---

## PB-015 — Nhật ký hệ thống (`@LogAudit` AOP) & Cấu hình đơn giá
**Phụ trách:** Đỗ Tràng Minh Quân (`202416320`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **UI** | [AuditLogsPage.jsx](../client/src/pages/AuditLogsPage.jsx), [SystemSettingsPage.jsx](../client/src/pages/SystemSettingsPage.jsx) | Tra cứu nhật ký thao tác quản trị và chỉnh sửa cấu hình đơn giá hệ thống. |
| **API** | [adminSystemApi.js](../client/src/api/adminSystemApi.js) | Gọi API lọc log theo người dùng/hành động và cập nhật `system_configs`. |
| **AOP / Annotation** | [LogAudit.java](../server/src/main/java/com/hust/se/bluemoon/aspect/LogAudit.java), [AuditLogAspect.java](../server/src/main/java/com/hust/se/bluemoon/aspect/AuditLogAspect.java) | Custom annotation `@LogAudit` + Spring AOP tự ghi vết mọi thao tác thêm/sửa/xóa và ẩn dữ liệu nhạy cảm. |
| **Controller** | [AuditLogController.java](../server/src/main/java/com/hust/se/bluemoon/controller/AuditLogController.java), [SystemConfigController.java](../server/src/main/java/com/hust/se/bluemoon/controller/SystemConfigController.java) | REST API `/api/audit-logs` và `/api/system-configs` chỉ mở cho `ADMIN`. |
| **Service** | [SystemConfigService.java](../server/src/main/java/com/hust/se/bluemoon/service/SystemConfigService.java) | Đọc/cập nhật cặp `key-value` cấu hình đơn giá dùng chung cho tính phí và sinh hóa đơn. |
| **Repository / DB** | [AuditLogRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/AuditLogRepository.java), [SystemConfigRepository.java](../server/src/main/java/com/hust/se/bluemoon/repository/SystemConfigRepository.java), [AuditLog.java](../server/src/main/java/com/hust/se/bluemoon/entity/AuditLog.java), [SystemConfig.java](../server/src/main/java/com/hust/se/bluemoon/entity/SystemConfig.java), [V8__sprint4_system_config_indexes.sql](../server/src/main/resources/db/migration/V8__sprint4_system_config_indexes.sql) | Bảng `audit_logs`, `system_configs` và các index tối ưu truy vấn. **HOẶC** mở MySQL (`bluemoon_db` → bảng `audit_logs`, `system_configs`). |

---

## PB-016 — Kiểm thử tự động (JUnit / Integration Test 21/21 PASS)
**Phụ trách:** Nguyễn Đức Quang (`202416327`)

| Tầng | File cần mở được | Ý chính & Điểm debug |
|---|---|---|
| **Config Test** | [application-test.yml](../server/src/test/resources/application-test.yml) | Cấu hình profile test chạy độc lập không đụng tới DB Aiven thật. |
| **Sprint 1–2 Tests** | [Sprint1IntegrationTest.java](../server/src/test/java/com/hust/se/bluemoon/Sprint1IntegrationTest.java), [Sprint2BillingFormulaUnitTest.java](../server/src/test/java/com/hust/se/bluemoon/Sprint2BillingFormulaUnitTest.java), [Sprint2IntegrationTest.java](../server/src/test/java/com/hust/se/bluemoon/Sprint2IntegrationTest.java) | Kiểm thử Auth/RBAC, hộ/nhân khẩu, công thức tính hóa đơn và luồng tài chính Sprint 2. |
| **Sprint 3–4 Tests** | [Sprint3FullIntegrationTest.java](../server/src/test/java/com/hust/se/bluemoon/Sprint3FullIntegrationTest.java), [Sprint3KhangIntegrationTest.java](../server/src/test/java/com/hust/se/bluemoon/Sprint3KhangIntegrationTest.java), [Sprint3VnPayUnitTest.java](../server/src/test/java/com/hust/se/bluemoon/Sprint3VnPayUnitTest.java), [Sprint4IntegrationTest.java](../server/src/test/java/com/hust/se/bluemoon/Sprint4IntegrationTest.java), [BugFixesVerificationTest.java](../server/src/test/java/com/hust/se/bluemoon/BugFixesVerificationTest.java) | Kiểm thử bãi xe, thông báo, Mock VNPAY, Dashboard/Audit/Config và regression test các bug đã sửa (`21/21 PASS`). |
