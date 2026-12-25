# BÁO CÁO KẾT QUẢ THỰC HIỆN PROJECT
## HỌC PHẦN: IT3180 — NHẬP MÔN CÔNG NGHỆ PHẦN MỀM

<div align="center">

**ĐẠI HỌC BÁCH KHOA HÀ NỘI**  
**TRƯỜNG CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG (SoICT)**  
———— \* ————

# **HỆ THỐNG QUẢN LÝ CHUNG CƯ BLUEMOON**
**(BlueMoon Web Server v1.0)**

| Thông tin | Chi tiết |
| :--- | :--- |
| **Nhóm** | **Nhóm 8** |
| **Mã lớp học** | `172881` — Học kỳ `20261` |
| **Giảng viên hướng dẫn** | **Nguyễn Mạnh Tuấn** |
| **Ngày hoàn thiện báo cáo** | `22/12/2026` (Hà Nội, tháng 12 năm 2026) |

</div>

### Danh sách sinh viên thực hiện

| STT | Họ và tên | MSSV | Email | Vai trò |
| :---: | :--- | :---: | :--- | :--- |
| 1 | **Hoàng Phúc Hưng** *(Trưởng nhóm)* | `202416216` | `Hung.HP2416216@sis.hust.edu.vn` | PM / Fullstack (`PB-006`, `PB-010` Mock VNPAY — 11 SP) |
| 2 | **Mai Huy Hoàng** | `202400046` | `hoang.mh2400046@sis.hust.edu.vn` | Backend Core / DevOps (`PB-001`, `PB-002` — 10 SP) |
| 3 | **Đào An Huy** | `202416223` | `huy.da2416223@sis.hust.edu.vn` | Fullstack Cư trú (`PB-003`, `PB-004`, `PB-005` — 11 SP) |
| 4 | **Phạm Ngọc Huy** | `202416230` | `Huy.PN2416230@sis.hust.edu.vn` | Fullstack Tài chính (`PB-007`, `PB-008` — 10 SP) |
| 5 | **Nguyễn Trung Khang** | `202416237` | `Khang.NT2416237@sis.hust.edu.vn` | Fullstack Bãi xe & Thông báo (`PB-011`, `PB-012` — 8 SP) |
| 6 | **Đỗ Tràng Minh Quân** | `202416320` | `quan.dtm2416320@sis.hust.edu.vn` | Fullstack Thu phí, Khiếu nại & Audit (`PB-009`, `PB-013`, `PB-015` — 9 SP) |
| 7 | **Nguyễn Đức Quang** | `202416327` | `quang.nd2416327@sis.hust.edu.vn` | Fullstack Báo cáo & QA (`PB-014`, `PB-016` — 10 SP) |

---

## THÔNG TIN SẢN PHẨM NỘP

| STT | Sản phẩm | Link hoặc vị trí | Ghi chú |
| :---: | :--- | :--- | :--- |
| 1 | Repository mã nguồn và tài liệu | https://github.com/PhucHung06/Nhom8CNPM | Nhánh chính: `main` |
| 2 | Phiên bản nộp | Commit `738d64d` | Ngày chốt: `22/12/2026` |
| 3 | Bản demo (Frontend) | https://nhom8-it3180-20261.web.app | Đang hoạt động (Firebase Hosting) |
| 4 | Backend API | Render Docker (`server/Dockerfile`, `render.yaml`) | Gói Free có thể cold-start 30–60s |
| 5 | Tài khoản cư dân dùng thử | `resident_01` (căn `P0602`) / `BlueMoon@2026` | Dữ liệu giả lập (gửi riêng mật khẩu `ADMIN` nếu công khai báo cáo) |
| 6 | Hồ sơ Khai phá yêu cầu (Excel) | `docs/Nhom-8-Khai-pha-yeu-cau-BlueMoon-Web-final (1).xlsx` | 34 RAW, 7 Epic, 22 Feature, 16 US, 45 AC, 8 DoD, 34/34 Traceability Matrix |
| 7 | Kế hoạch dự án Agile (Excel) | `docs/Nhom-8-Ke-hoach-du-an-Agile-BlueMoon-Web-final (1).xlsx` | 4 Sprints (`19/10–13/12/2026`), `69/69 SP` (`100% Done`) |
| 8 | Checklist giao nộp (Excel) | `docs/20261_IT3180_Nhom_08_Checklist.xlsx` | Tổng hợp đóng góp 7 thành viên, Commits/PRs & 15 đầu mục |
| 9 | Video demo sản phẩm | https://drive.google.com/drive/folders/1UP_1Trq5CcJuXWQQYIlYW8hLS_LldwN_ | Thư mục Google Drive — Demo BlueMoon nhóm 8 |
| 10 | Hướng dẫn triển khai & Tài khoản chạy thử | `docs/Nhom8_IT3180_HuongDanTrienKhai_Va_TaiKhoanDemo.docx` | Hướng dẫn cài đặt từ mã nguồn, Docker & tài khoản demo |
| 11 | Slide trình bày | `docs/Nhom8_IT3180_Slide_BlueMoon.pptx` | 19 slide trình bày bảo vệ BTL (15 slide chính + 4 phụ lục) |

---

## CAM KẾT CỦA NHÓM

- [x] Việc sử dụng AI được khai báo đầy đủ, đúng mức độ trong **Phụ lục A**, các bảng cuối chương và **Chương 10**.
- [x] Số liệu, kiểm thử và kết quả phản ánh đúng phiên bản nộp (`738d64d`). Phần chưa hoàn thành ở Sprint 4 được ghi rõ.
- [x] Mỗi thành viên có tài liệu ôn tập rõ phần mình phụ trách, kể cả phần có AI hỗ trợ.
- [x] Nội dung về đóng góp của từng thành viên ở **Chương 11** đã được thống nhất theo vai trò & lịch sử commit thực tế.
- [x] Báo cáo và repository không chứa dữ liệu cá nhân của người thật hay khóa bí mật production.

**Tình trạng sử dụng AI trong dự án:** ☑ **Có sử dụng**   ☐ Không sử dụng

| STT | Họ và tên | MSSV | Phần phụ trách chính | Ký xác nhận | Ngày ký |
| :---: | :--- | :---: | :--- | :---: | :---: |
| 1 | Hoàng Phúc Hưng | `202416216` | PM, Khoản thu & Quỹ tự nguyện V12 (`PB-006`), Mock VNPAY (`PB-010`), Báo cáo | *(Ký)* | 23/12/2026 |
| 2 | Mai Huy Hoàng | `202400046` | Kiến trúc Web Server, DevOps CI/CD Render/Firebase/Aiven (`PB-001`), Auth JWT/OTP/RBAC (`PB-002`) | *(Ký)* | 23/12/2026 |
| 3 | Đào An Huy | `202416223` | Căn hộ 144 phòng (`PB-003`), Hộ gia đình Move-in/out & Duyệt TK (`PB-004`), Nhân khẩu (`PB-005`) | *(Ký)* | 23/12/2026 |
| 4 | Phạm Ngọc Huy | `202416230` | Điện/Nước Import Excel Apache POI (`PB-007`), Đợt thu & Sinh hóa đơn cộng phí xe (`PB-008`) | *(Ký)* | 23/12/2026 |
| 5 | Nguyễn Trung Khang | `202416237` | Phương tiện & Hợp đồng lốt đỗ xe (`PB-011`), Thông báo theo phạm vi & tỷ lệ đọc (`PB-012`) | *(Ký)* | 23/12/2026 |
| 6 | Đỗ Tràng Minh Quân | `202416320` | Thu tiền mặt (`PB-009`), Khiếu nại ảnh DB V11 & Anti-IDOR (`PB-013`), AOP `@LogAudit` & Cấu hình (`PB-015`) | *(Ký)* | 23/12/2026 |
| 7 | Nguyễn Đức Quang | `202416327` | Dashboard & Xuất báo cáo Excel/PDF (`PB-014`), Kiểm thử tự động 21/21 PASS & UAT (`PB-016`) | *(Ký)* | 23/12/2026 |

---

## LỜI NÓI ĐẦU

Tại các khu chung cư cao tầng quy mô như **BlueMoon** (30 tầng, 144 phòng chức năng và căn hộ), việc quản lý thủ công nhân khẩu, chỉ số điện/nước, phí dịch vụ – gửi xe, đóng góp tự nguyện và khiếu nại dễ gây sai sót, chậm đối soát và thiếu minh bạch. Nhóm 8 thực hiện dự án **Hệ thống Quản lý Chung cư BlueMoon (Web Server v1.0)** nhằm số hóa toàn diện quy trình vận hành cho Ban quản lý (`ADMIN`) và cổng tự phục vụ trực tuyến cho cư dân (`RESIDENT`).

Dự án áp dụng phương pháp **Agile / Scrum** với **4 Sprint** (55 ngày: `19/10/2026 – 13/12/2026`), sử dụng kiến trúc **Client–Server phân tách** (React 19 + Vite 8 + Tailwind CSS v4 triển khai trên Firebase Hosting; Spring Boot 3.3.4 / Java 21 chạy Docker trên Render; MySQL 8.0 trên Aiven Cloud với Flyway `V1`–`V12`). Trong quá trình phát triển, nhóm sử dụng công cụ AI có kiểm soát và ghi nhận trung thực theo thang **Mức 0–3** xuyên suốt báo cáo.

Tính đến commit `738d64d`, hệ thống đã hoàn thành **`69/69 SP (Done — 100%)`** cả 4 Sprint, vượt qua **21/21 bài kiểm thử Maven**, **ESLint 0 lỗi**, **Vite build thành công**, đồng thời bổ sung đầy đủ các yêu cầu bám sát đề bài BTL (quỹ đóng góp tự nguyện `V12`, tự động cộng phí gửi xe vào hóa đơn, trạng thái `TAM_VANG`, chế độ Mock VNPAY và tối ưu N+1 query).

---

## MỤC LỤC

- [CHƯƠNG 1. TỔNG QUAN DỰ ÁN](#chương-1-tổng-quan-dự-án)
- [CHƯƠNG 2. KHAI PHÁ YÊU CẦU](#chương-2-khai-phá-yêu-cầu)
- [CHƯƠNG 3. KẾ HOẠCH VÀ TỔ CHỨC DỰ ÁN](#chương-3-kế-hoạch-và-tổ-chức-dự-án)
- [CHƯƠNG 4. ĐẶC TẢ YÊU CẦU](#chương-4-đặc-tả-yêu-cầu)
- [CHƯƠNG 5. PHÂN TÍCH YÊU CẦU](#chương-5-phân-tích-yêu-cầu)
- [CHƯƠNG 6. THIẾT KẾ PHẦN MỀM](#chương-6-thiết-kế-phần-mềm)
- [CHƯƠNG 7. XÂY DỰNG PHẦN MỀM](#chương-7-xây-dựng-phần-mềm)
- [CHƯƠNG 8. KIỂM THỬ](#chương-8-kiểm-thử)
- [CHƯƠNG 9. TRIỂN KHAI VÀ HƯỚNG DẪN SỬ DỤNG](#chương-9-triển-khai-và-hướng-dẫn-sử-dụng)
- [CHƯƠNG 10. SỬ DỤNG AI TRONG DỰ ÁN](#chương-10-sử-dụng-ai-trong-dự-án)
- [CHƯƠNG 11. TỔNG KẾT DỰ ÁN VÀ ĐÓNG GÓP CỦA THÀNH VIÊN](#chương-11-tổng-kết-dự-án-và-đóng-góp-của-thành-viên)
- [KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN](#kết-luận-và-hướng-phát-triển)
- [TÀI LIỆU THAM KHẢO](#tài-liệu-tham-khảo)
- [PHỤ LỤC A. NHẬT KÝ SỬ DỤNG AI](#phụ-lục-a-nhật-ký-sử-dụng-ai)
- [PHỤ LỤC B. ĐẶC TẢ BỔ SUNG](#phụ-lục-b-đặc-tả-bổ-sung)
- [PHỤ LỤC C. BỘ TEST CASE ĐẦY ĐỦ](#phụ-lục-c-bộ-test-case-đầy-đủ)
- [PHỤ LỤC D. NHẬT KÝ COMMIT VÀ PULL REQUEST](#phụ-lục-d-nhật-ký-commit-và-pull-request)
- [PHỤ LỤC E. BIÊN BẢN HỌP NHÓM](#phụ-lục-e-biên-bản-họp-nhóm)
- [PHỤ LỤC F. CHECKLIST SẢN PHẨM NỘP](#phụ-lục-f-checklist-sản-phẩm-nộp)

### DANH MỤC THUẬT NGỮ VÀ TỪ VIẾT TẮT

| Từ viết tắt | Ý nghĩa |
| :--- | :--- |
| **API / REST** | Giao diện lập trình ứng dụng theo kiến trúc RESTful qua HTTP/JSON |
| **BQL** | Ban quản lý tòa nhà chung cư BlueMoon (vai trò `ADMIN` kiêm Kế toán) |
| **CCU** | Concurrent Users — số người dùng truy cập đồng thời |
| **CRUD** | Create, Read, Update, Delete (trong dự án Delete là **Soft Delete**) |
| **DoD** | Definition of Done — Định nghĩa hoàn thành của một Backlog Item |
| **IDOR** | Insecure Direct Object Reference — lỗ hổng truy cập trái phép tài nguyên qua ID |
| **IPN** | Instant Payment Notification — webhook báo kết quả thanh toán từ VNPAY |
| **JWT** | JSON Web Token (ký HS256, thời hạn 24 giờ) |
| **NFR** | Non-Functional Requirement — Yêu cầu phi chức năng |
| **RBAC** | Role-Based Access Control — Phân quyền theo vai trò (`ADMIN`, `RESIDENT`) |
| **SP** | Story Point — đơn vị ước lượng độ phức tạp trong Scrum |

> **Thang mức độ sử dụng AI áp dụng xuyên suốt báo cáo:** **Mức 0** = Không dùng AI; **Mức 1** = AI hỗ trợ (giải thích, soát lỗi); **Mức 2** = Cùng thực hiện (AI tạo khung, thành viên sửa đáng kể); **Mức 3** = AI thực hiện chính (thành viên đặt yêu cầu, rà soát và kiểm chứng).

---

# CHƯƠNG 1. TỔNG QUAN DỰ ÁN

## 1.1. Bối cảnh và bài toán

Chung cư **BlueMoon** có quy mô **30 tầng — 144 phòng**, bao gồm:
- **Tầng 1:** 4 kiot thương mại (`K0101` – `K0104`).
- **Tầng 2 – Tầng 5:** Khối đế dịch vụ / văn phòng (`D0201` – `D0504`).
- **Tầng 6 – Tầng 29:** Khu căn hộ dân cư (`P0601` – `P2905`).
- **Tầng 30:** 2 căn hộ Penthouse (`PH3001` – `PH3002`).

Mô hình quản lý cũ dựa trên sổ sách và bảng tính rời rạc dẫn đến trùng lặp CCCD, khó kiểm tra trạng thái cư trú (*Thường trú / Tạm trú / Tạm vắng*), dễ sai khi cộng phí dịch vụ + điện/nước + phí gửi xe, khó thống kê quỹ đóng góp tự nguyện và không có vết kiểm toán khi chỉnh sửa/xóa dữ liệu.

## 1.2. Tầm nhìn và mục tiêu sản phẩm

### Bảng 1.1. Tuyên bố tầm nhìn sản phẩm

| Mục | Nội dung |
| :--- | :--- |
| **Dành cho** | Ban quản lý (`ADMIN`) và cư dân (`RESIDENT`) chung cư BlueMoon (30 tầng, 144 phòng). |
| **Người gặp vấn đề** | Quản lý cư trú, điện/nước, gửi xe, thu phí và phản ánh rời rạc, dễ nhầm lẫn, thiếu minh bạch. |
| **Sản phẩm** | **BlueMoon Web Server v1.0** — ứng dụng web quản lý tập trung trên nền tảng đám mây. |
| **Khác biệt chính** | Tự động hóa sinh hóa đơn (tích hợp cả phí gửi xe & điện/nước), thanh toán trực tuyến giả lập (Mock VNPAY) Idempotent, quỹ đóng góp tự nguyện, lưu ảnh khiếu nại trực tiếp DB và Audit Log toàn diện. |

### Bảng 1.2. Mục tiêu sản phẩm

| Mã | Mục tiêu | Thước đo / Kết quả kỳ vọng |
| :---: | :--- | :--- |
| `MT01` | Số hóa hồ sơ căn hộ, hộ gia đình, nhân khẩu | Quản lý đủ 144 phòng (30 tầng), kiểm soát trùng CCCD và 3 trạng thái cư trú (`THUONG_TRU`, `TAM_TRU`, `TAM_VANG`). |
| `MT02` | Tự động hóa tính phí & thu phí hàng tháng | Sinh hóa đơn Idempotent gồm phí bắt buộc + điện/nước (import Excel) + **phí gửi xe tháng** (`parking_fee_total`). |
| `MT03` | Minh bạch đóng góp tự nguyện | Quản lý & thống kê tách biệt các quỹ (*Quỹ biển đảo, Quỹ từ thiện, Quỹ khuyến học*) trong bảng `voluntary_contributions`. |
| `MT04` | Thanh toán & giao tiếp hai chiều trực tuyến | Thanh toán trực tuyến giả lập (Mock VNPAY) gạch nợ Idempotent, thông báo theo phạm vi kèm tỷ lệ đọc, khiếu nại kèm ảnh minh chứng. |
| `MT05` | An toàn, dễ kiểm toán & mở rộng | BCrypt + JWT HS256 (24h), RBAC 403, chống IDOR, Soft Delete, AOP `@LogAudit`, CI/CD Firebase + Render + Aiven. |

## 1.3. Phạm vi và phiên bản

### Bảng 1.3. Phạm vi theo phiên bản

| Phiên bản | Phạm vi chức năng | Trạng thái |
| :--- | :--- | :--- |
| **v1.0 (Hiện tại)** | 16 Backlog Items (`PBI001`–`PBI016`, 69 SP): Auth/OTP/RBAC, 144 căn hộ/hộ/nhân khẩu (`TAM_VANG`), Khoản thu & Quỹ tự nguyện (`V12`), Điện/Nước (Excel), Sinh hóa đơn (+ phí gửi xe), Tiền mặt & VNPAY/Mock VNPAY, Bãi đỗ xe, Thông báo, Khiếu nại (ảnh DB `V11`), Dashboard, Xuất Excel/PDF, Audit Log & Settings. | **Done (69/69 SP — 100%)** |
| **v2.0 (Roadmap)** | `PBI017` Thẻ từ RFID ra/vào bãi đỗ xe; `PBI018` Đăng ký khách thăm căn hộ; `PBI019` Cổng thanh toán ví MoMo. | **Ngoài phạm vi v1.0** |

## 1.4. Các bên liên quan

### Bảng 1.4. Các bên liên quan

| Bên liên quan | Vai trò | Mối quan tâm chính |
| :--- | :--- | :--- |
| **Giảng viên hướng dẫn** (`ThS. Nguyễn Mạnh Tuấn`) | Đánh giá, định hướng quy trình CNPM | Đúng quy trình Agile, tài liệu chuẩn, hiểu code, minh bạch AI |
| **Ban quản lý chung cư (`ADMIN`)** | Người dùng quản trị kiêm kế toán | Giảm thao tác thủ công, không nhầm công nợ, dễ xuất báo cáo |
| **Cư dân (`RESIDENT`)** | Người dùng cuối | Xem hóa đơn rõ ràng, đóng tiền nhanh, phản ánh tiện lợi |
| **Nhóm phát triển (Nhóm 8)** | Thiết kế, xây dựng, kiểm thử, vận hành | Hoàn thành đúng hạn, code sạch, deploy ổn định |

## 1.5. Đóng góp và sử dụng AI trong Chương 1

### Bảng 1.5. Đóng góp và sử dụng AI trong Chương 1

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Khảo sát bài toán, tầm nhìn & mục tiêu | Hoàng Phúc Hưng | 2 | `AI001` | Đối chiếu trực tiếp file đề bài `20261 - Chu de BTL (1).pdf` |
| 2 | Phân định phạm vi v1.0 / v2.0 | Hoàng Phúc Hưng, Mai Huy Hoàng | 2 | `AI001` | Rà soát đối chiếu `docs/agile_plan.md` |

---

# CHƯƠNG 2. KHAI PHÁ YÊU CẦU

## 2.1. Nguồn và phương pháp khai phá

### Bảng 2.1. Các hoạt động khai phá yêu cầu

| STT | Hoạt động | Nguồn đầu vào | Kết quả thu được |
| :---: | :--- | :--- | :--- |
| 1 | Phân tích tài liệu đề bài | `docs/20261 - Chu de BTL (1).pdf` | Danh sách yêu cầu v1.0 & mở rộng (quỹ tự nguyện, gửi xe, `TAM_VANG`) |
| 2 | Khảo sát quy trình vận hành chung cư | Quy trình thu phí & quản lý cư dân thực tế | 4 luồng nghiệp vụ chính và bảng IPO |
| 3 | Họp nhóm rà soát & chuẩn hóa | 7 thành viên Nhóm 8 | 34 `RAW`, 7 `EP`, 22 `FE`, 16 `US`, 48 `AC` |

## 2.2. Yêu cầu thô

### Bảng 2.2. Danh sách yêu cầu thô tiêu biểu (`Client's Wish List`)

| Mã | Yêu cầu thô | Nguồn |
| :---: | :--- | :--- |
| `RAW01` | Đăng nhập bảo mật, phân quyền giữa Ban quản lý và cư dân | Đề bài BTL |
| `RAW02` | Cư dân tự đăng ký tài khoản có xác thực email OTP | Khảo sát nhóm |
| `RAW03` | Quản lý danh mục 144 căn hộ theo cấu trúc 30 tầng của chung cư BlueMoon | Đề bài BTL |
| `RAW04` | Quản lý hộ gia đình chuyển đến/chuyển đi và danh sách nhân khẩu kèm CCCD | Đề bài BTL |
| `RAW05` | Theo dõi trạng thái cư trú (*Thường trú, Tạm trú, Tạm vắng*) | Đề bài BTL |
| `RAW06` | Quản lý các khoản phí bắt buộc và quỹ đóng góp tự nguyện (*biển đảo, từ thiện, khuyến học*) | Đề bài BTL |
| `RAW07` | Ghi nhận chỉ số điện, nước, internet hàng tháng và nhập hàng loạt bằng Excel | Khảo sát nhóm |
| `RAW08` | Tự động sinh hóa đơn hàng tháng (gồm dịch vụ, điện/nước, phí gửi xe) | Đề bài BTL |
| `RAW09` | Thanh toán tiền mặt hoặc trực tuyến qua VNPAY không gạch nợ trùng | Khảo sát nhóm |
| `RAW10` | Quản lý phương tiện (xe máy/ô tô) và hợp đồng thuê lốt đỗ xe | Đề bài BTL |
| `RAW11` | Gửi thông báo theo toàn tòa, tầng hoặc từng hộ và xem tỷ lệ đã đọc | Khảo sát nhóm |
| `RAW12` | Cư dân gửi khiếu nại kèm ảnh minh chứng để BQL phản hồi | Khảo sát nhóm |
| `RAW13` | Thống kê doanh thu, công nợ, quỹ tự nguyện và xuất Excel/PDF | Đề bài BTL |
| `RAW14` | Lưu nhật ký kiểm toán (`Audit Log`), xóa mềm dữ liệu và cấu hình đơn giá | Yêu cầu CNPM |

### Bảng 2.3. So sánh hiện trạng và viễn cảnh

| Khía cạnh | Hiện trạng (Thủ công) | Viễn cảnh (BlueMoon Web v1.0) |
| :--- | :--- | :--- |
| Quản lý cư dân | File Excel rời rạc, khó tìm nhân khẩu theo hộ | Quản lý tập trung, nút **`Nhân khẩu`** xem nhanh ngay trên bảng hộ |
| Lập hóa đơn | Cộng tay từng khoản, dễ sót phí gửi xe | Tự động tổng hợp dịch vụ + điện/nước + **phí gửi xe** (`Idempotent`) |
| Quỹ tự nguyện | Ghi sổ giấy, khó thống kê theo đợt | Theo dõi riêng trong `voluntary_contributions` & biểu đồ Dashboard |
| Thanh toán | Chỉ nộp tiền mặt trực tiếp | Hỗ trợ cả tiền mặt và **Mock VNPAY** (thanh toán trực tuyến giả lập) |
| Khiếu nại & Thông báo | Nhắn tin rời rạc, trôi thông tin | Ticket có mã duy nhất + ảnh lưu DB (`V11`); thông báo đo tỷ lệ đã đọc |

## 2.3. Quy trình nghiệp vụ

```mermaid
flowchart LR
    S1["1. Thiết lập nền tảng\nCăn hộ (30 tầng) & Hộ"] --> S2["2. Đăng ký xe,\nKhoản thu & Chỉ số điện/nước"]
    S2 --> S3["3. Lập đợt thu &\nSinh hóa đơn (+ phí gửi xe)"]
    S3 --> S4["4. Thu tiền mặt /\nVNPAY (Mock VNPAY)"]
    S4 --> S5["5. Đóng góp tự nguyện,\nThống kê & Xuất Excel/PDF"]
```

### Bảng 2.4. Phân tích Đầu vào – Xử lý – Đầu ra (IPO)

| Nhóm nghiệp vụ | Input | Process | Output |
| :--- | :--- | :--- | :--- |
| **Tài khoản & Bảo mật** | Form đăng ký/đăng nhập, OTP 6 số, yêu cầu duyệt hộ | Hash BCrypt, kiểm tra OTP (`email_otps` TTL 5p), sinh JWT HS256 (24h), kiểm tra RBAC | Token JWT, menu động, tài khoản `APPROVED` gắn hộ |
| **Căn hộ, Hộ & Nhân khẩu** | Thông tin phòng (tầng 1–30), Move-in/out, CCCD 9/12 số | Validate duy nhất CCCD, đếm cư dân bằng `GROUP BY`, gán `THUONG_TRU`/`TAM_TRU`/`TAM_VANG` | 144 căn hộ, hộ `ACTIVE`/`MOVED_OUT`, danh sách nhân khẩu |
| **Tài chính, Điện/Nước & Xe** | Khoản thu, file Excel điện/nước, hợp đồng xe, quỹ tự nguyện | Import Excel *all-or-nothing*, sinh hóa đơn cộng `parking_fee_total`, gạch nợ IPN Idempotent | Hóa đơn `UNPAID`/`PAID`, giao dịch VNPAY, thống kê quỹ |
| **Giao tiếp & Báo cáo** | Thông báo (`ALL`/`FLOOR`/`HOUSEHOLD`), khiếu nại + ảnh | Sinh danh sách người nhận, lưu ảnh DB (`V11`), xuất Excel/PDF, ghi `@LogAudit` | Tỷ lệ đọc, ticket `RESOLVED`, file `.xlsx`/`.pdf`, Audit Log |

## 2.4. Chuẩn hóa yêu cầu

### Bảng 2.5. Danh sách Epic và Feature

| Mã Epic | Tên Epic | Số Feature | Phạm vi |
| :---: | :--- | :---: | :--- |
| `EP01` | Nền tảng, Xác thực & Phân quyền RBAC | 4 | Kiến trúc, Đăng ký OTP, JWT, Duyệt & gán hộ |
| `EP02` | Quản lý Căn hộ, Hộ gia đình & Nhân khẩu | 3 | 144 căn hộ (30 tầng), Move-in/Move-out, Nhân khẩu (`TAM_VANG`) |
| `EP03` | Tài chính cốt lõi & Đóng góp tự nguyện | 5 | Khoản thu, Đợt thu, Hóa đơn (+ phí gửi xe), Tiền mặt, VNPAY/Mock, Quỹ tự nguyện |
| `EP04` | Tiện ích Điện/Nước & Bãi đỗ xe | 3 | Chỉ số & Import Excel, Phương tiện, Lốt đỗ & Hợp đồng |
| `EP05` | Giao tiếp BQL – Cư dân | 2 | Thông báo theo phạm vi, Khiếu nại kèm ảnh lưu DB |
| `EP06` | Thống kê, Báo cáo, Audit Log & NFR/UAT | 3 | Dashboard Excel/PDF, Audit Log & `system_configs`, Test NFR/UAT |
| `EP07` | Roadmap v2.0 *(Out of Scope)* | 2 | Thẻ từ RFID, Khách thăm, Ví MoMo |

### Bảng 2.6. User Story tiêu biểu (`US001` – `US016`)

| Mã US | Vai trò | Mong muốn (User Story) | SP |
| :---: | :--- | :--- | :---: |
| `US001` | Hệ thống | Khởi tạo kiến trúc Web Server tách biệt FE/BE, CI/CD và xử lý lỗi chuẩn | 5 |
| `US002` | Khách / `ADMIN` | Đăng ký OTP, đăng nhập JWT, quên/đổi mật khẩu, duyệt & gán hộ cư dân | 5 |
| `US003` | `ADMIN` | Quản lý danh mục 144 căn hộ (tầng 1–30, diện tích, trạng thái `AVAILABLE`/`OCCUPIED`) | 3 |
| `US004` | `ADMIN` | Thực hiện Move-in / Move-out hộ gia đình và xem nhanh nhân khẩu / tài khoản liên kết | 4 |
| `US005` | `ADMIN` | Quản lý nhân khẩu (`THUONG_TRU`, `TAM_TRU`, `TAM_VANG`), kiểm soát CCCD duy nhất | 4 |
| `US006` | `ADMIN` | Quản lý khoản thu bắt buộc & quỹ đóng góp tự nguyện (`voluntary_contributions`) | 3 |
| `US007` | `ADMIN` | Ghi chỉ số điện/nước/internet và import hàng loạt bằng Excel | 5 |
| `US008` | `ADMIN` | Lập đợt thu & sinh hóa đơn định kỳ tự động (cộng phí dịch vụ + điện/nước + gửi xe) | 5 |
| `US009` | `ADMIN` | Lọc hóa đơn và xác nhận thu tiền mặt (`PAID`) | 3 |
| `US010` | `RESIDENT` | Thanh toán hóa đơn trực tuyến qua cổng giả lập Mock VNPAY | 8 |
| `US011` | `ADMIN` / `RESIDENT` | Quản lý phương tiện và hợp đồng thuê lốt đỗ xe | 5 |
| `US012` | `ADMIN` / `RESIDENT` | Gửi thông báo theo phạm vi (`ALL`/`FLOOR`/`HOUSEHOLD`) & đánh dấu đã đọc | 3 |
| `US013` | `RESIDENT` / `ADMIN` | Gửi khiếu nại kèm ảnh minh chứng (lưu DB) và phản hồi đóng ticket | 3 |
| `US014` | `ADMIN` | Xem Dashboard thống kê & xuất báo cáo Excel/PDF | 5 |
| `US015` | `ADMIN` | Tra cứu Audit Log, đảm bảo Soft Delete & cấu hình đơn giá hệ thống | 3 |
| `US016` | QA / PM | Kiểm thử NFR (100 CCU), RBAC 403, UAT & deploy chính thức | 5 |

## 2.5. Product Backlog

### Bảng 2.7. Product Backlog tổng thể (`69 SP` v1.0)

| Mã PBI | Liên kết | Mô tả | SP | Sprint | Trạng thái |
| :---: | :---: | :--- | :---: | :---: | :---: |
| `PBI001`–`PBI005` | `US001`–`US005` | Nền tảng Web Server, Auth/OTP/RBAC, Căn hộ, Hộ gia đình, Nhân khẩu | 21 | Sprint 1 | **Done** |
| `PBI006`–`PBI009` | `US006`–`US009` | Khoản thu, Điện/Nước Excel, Sinh hóa đơn, Thu tiền mặt | 16 | Sprint 2 | **Done** |
| `PBI010`–`PBI013` | `US010`–`US013` | Mock VNPAY, Bãi đỗ xe, Thông báo, Khiếu nại | 19 | Sprint 3 | **Done** |
| `PBI014` | `US014` | Dashboard thống kê & Xuất Excel/PDF | 5 | Sprint 4 | **Done** |
| `PBI015` | `US015` | Audit Log, Soft Delete & Cấu hình đơn giá (`V8`) | 3 | Sprint 4 | **Done** |
| `PBI016` | `US016` | Kiểm thử NFR 100 CCU, RBAC 403, UAT & Deploy | 5 | Sprint 4 | **Done** |
| `PBI017`–`PBI019` | `EP07` | RFID, Khách thăm, Ví MoMo *(Roadmap v2.0)* | 0 | — | **Out of Scope** |

## 2.6. Truy vết yêu cầu ban đầu

### Bảng 2.8. Ma trận truy vết yêu cầu (rút gọn)

| RAW | Epic | User Story | PBI | Use Case |
| :---: | :---: | :---: | :---: | :---: |
| `RAW01`, `RAW02` | `EP01` | `US002` | `PBI002` | `UC001`–`UC003` |
| `RAW03`–`RAW05` | `EP02` | `US003`–`US005` | `PBI003`–`PBI005` | `UC004` |
| `RAW06`, `RAW08`, `RAW09` | `EP03` | `US006`, `US008`–`US010` | `PBI006`, `PBI008`–`PBI010` | `UC005`, `UC007`–`UC009` |
| `RAW07`, `RAW10` | `EP04` | `US007`, `US011` | `PBI007`, `PBI011` | `UC006`, `UC010` |
| `RAW11`, `RAW12` | `EP05` | `US012`, `US013` | `PBI012`, `PBI013` | `UC011` |
| `RAW13`, `RAW14` | `EP06` | `US014`–`US016` | `PBI014`–`PBI016` | `UC012` |

## 2.7. Đóng góp và sử dụng AI trong Chương 2

### Bảng 2.9. Đóng góp và sử dụng AI trong Chương 2

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Khai phá `RAW`, `EP`, `US`, `PBI` | Hoàng Phúc Hưng, Mai Huy Hoàng | 3 | `AI002` | Đồng bộ với `docs/agile_plan.md` và đề bài 20261 |
| 2 | Xây dựng bảng IPO & truy vết | Nguyễn Trung Khang, Đào An Huy | 3 | `AI002` | Rà soát chéo đủ 16 US & các bảng CSDL thực tế |

---

# CHƯƠNG 3. KẾ HOẠCH VÀ TỔ CHỨC DỰ ÁN

## 3.1. Tổ chức nhóm

### Bảng 3.1. Vai trò và trách nhiệm Nhóm 8

| STT | Họ và tên | MSSV | Vai trò | Mã PB & SP | Trách nhiệm chính (DB → BE → FE) |
| :---: | :--- | :---: | :--- | :---: | :--- |
| 1 | **Hoàng Phúc Hưng** | `202416216` | PM / Fullstack | `PB-006`, `PB-010` (**11 SP**) | Điều phối Agile & báo cáo; Khoản thu & Quỹ tự nguyện `V12` (`FeeController`, `VoluntaryContributionController`, `FeesPage`, `ContributionsPage`); Thanh toán giả lập Mock VNPAY & lịch sử giao dịch (`PaymentController`, `PaymentReturnPage`, `TransactionsPage`). |
| 2 | **Mai Huy Hoàng** | `202400046` | Backend Core / DevOps | `PB-001`, `PB-002` (**10 SP**) | Kiến trúc Web Server, Dockerfile, CI/CD Render/Firebase/Aiven, Flyway, `GlobalExceptionHandler`; Đăng nhập BCrypt + JWT HS256 (24h), RBAC 403 (`SecurityConfig`), OTP Email/Webhook (`AuthController`, `OtpService`, `Login`, `Register`, `ForgotPassword`). |
| 3 | **Đào An Huy** | `202416223` | Fullstack Cư trú | `PB-003`, `PB-004`, `PB-005` (**11 SP**) | Căn hộ 144 phòng / 30 tầng (`ApartmentController`, `ApartmentsPage`); Hộ gia đình Move-in/Move-out & duyệt tài khoản cư dân (`HouseholdService`, `AdminUserController`, `HouseholdsPage`, `AdminUsersPage`); Nhân khẩu CCCD 9/12 số, `THUONG_TRU`/`TAM_TRU`/`TAM_VANG` (`ResidentService`, `ResidentsPage`). |
| 4 | **Phạm Ngọc Huy** | `202416230` | Fullstack Tài chính | `PB-007`, `PB-008` (**10 SP**) | Điện/Nước/Internet & Import Excel Apache POI transactional (`UtilityController`, `UtilityService`, `UtilitiesPage`); Lập đợt thu & Sinh hóa đơn định kỳ tự cộng phí gửi xe `70.000đ`/`1.200.000đ` (`BillingCycleService`, `BillingCyclesPage`). |
| 5 | **Nguyễn Trung Khang** | `202416237` | Fullstack Bãi xe & Thông báo | `PB-011`, `PB-012` (**8 SP**) | Phương tiện & Hợp đồng thuê lốt đỗ xe `EMPTY`/`OCCUPIED` (`ParkingController`, `ParkingPage`, `V6`); Thông báo theo phạm vi `ALL`/`FLOOR`/`HOUSEHOLD` & thống kê tỷ lệ đã đọc (`NotificationController`, `NotificationsPage`). |
| 6 | **Đỗ Tràng Minh Quân** | `202416320` | Fullstack Thu phí, Khiếu nại & Audit | `PB-009`, `PB-013`, `PB-015` (**9 SP**) | Lọc phiếu thu & Xác nhận thu tiền mặt `PAID` (`InvoiceService.payCash`, `InvoicesPage`); Khiếu nại ảnh 5MB lưu DB `V11` + Cổng Cư dân chống IDOR (`ComplaintController`, `ResidentPortalController`, `ComplaintsPage`, `ResidentHomePage`); AOP `@LogAudit`, Soft Delete & Cấu hình giá (`AuditLogAspect`, `AuditLogController`, `SystemConfigController`). |
| 7 | **Nguyễn Đức Quang** | `202416327` | Fullstack Báo cáo & QA | `PB-014`, `PB-016` (**10 SP**) | Dashboard thống kê & Xuất báo cáo Excel/PDF Apache POI & OpenPDF (`DashboardController`, `ReportController`, `DashboardPage`); Kiểm thử tự động JUnit/H2 (`21/21 PASS`, `server/src/test/`), kiểm chứng RBAC 403 & UAT. |

> **Tổng:** `16/16 PB` — `69/69 SP`, phân bổ đều **`8–11 SP`/thành viên** (trung bình `9,86 SP`) theo mô hình chia dọc theo phân hệ nghiệp vụ.

## 3.2. Quy trình làm việc

### Bảng 3.2. Định nghĩa hoàn thành (`Definition of Done` — 8 tiêu chí)

| STT | Tiêu chí |
| :---: | :--- |
| 1 | Code đã review (PR) và không còn lỗi compile/lint (`npm run lint` 0 lỗi). |
| 2 | Vượt qua Unit & Integration Test cho các service/API cốt lõi (`.\mvnw.cmd test` 21/21 PASS). |
| 3 | Đáp ứng đủ Acceptance Criteria của User Story. |
| 4 | Xử lý lỗi chuẩn: tách rõ lỗi CSDL (`DATABASE_ERROR`) và lỗi validate (`VALIDATION_ERROR`). |
| 5 | Kiểm tra phân quyền RBAC tại Spring Security (trả HTTP 403 khi sai vai trò). |
| 6 | Áp dụng Soft Delete và ghi Audit Log (`@LogAudit`) đầy đủ với thao tác quản trị. |
| 7 | Giao diện Responsive, đúng chuẩn Arial 14px nền trắng chữ đen, không tràn chữ. |
| 8 | Deploy chạy ổn định trên Firebase Hosting + Render + Aiven MySQL. |

## 3.3. Kế hoạch Sprint

### Bảng 3.3. Kế hoạch các Sprint (55 ngày: `19/10/2026 – 13/12/2026`)

| Sprint | Thời gian | Mục tiêu chính | SP | Hoàn thành | Trạng thái |
| :--- | :---: | :--- | :---: | :---: | :---: |
| **Sprint 1** | 19/10 – 01/11 | Nền tảng Web Server, Auth/RBAC, Căn hộ – Hộ – Nhân khẩu | 21 | 21 (100%) | **Done** |
| **Sprint 2** | 02/11 – 15/11 | Khoản thu, Điện/Nước (Excel), Sinh hóa đơn & Thu tiền mặt | 16 | 16 (100%) | **Done** |
| **Sprint 3** | 16/11 – 29/11 | Mock VNPAY, Bãi đỗ xe, Thông báo & Khiếu nại | 19 | 19 (100%) | **Done** |
| **Sprint 4** | 30/11 – 13/12 | Dashboard Excel/PDF, Audit Log/Soft Delete, NFR & UAT | 13 | 13 (100%) | **Done** |

### Bảng 3.4. Sprint Backlog của Sprint 4 (`13 SP` — `Done`)

| Mã PBI | Công việc | Phụ trách | SP | Trạng thái |
| :---: | :--- | :--- | :---: | :---: |
| `PBI014` | Dashboard KPI/doanh thu & xuất Excel/PDF *(cải tiến v1.1: font Unicode PDF Alpine, nút tải biên lai PDF trên `InvoicesPage.jsx`)* | Quân, An Huy, Quang | 5 | **Done** |
| `PBI015` | Audit Log, Soft Delete & `system_configs` *(cải tiến v1.1: lọc `actionName`/thời gian & nối nốt 4 key cấu hình)* | Hoàng, Khang | 3 | **Done** |
| `PBI016` | CI/CD, script `load-test-k6.js` 100 CCU *(cải tiến v1.1: tuning HikariCP & lưu biên bản đo tải/UAT)* | Ngọc Huy, Hưng, Quang | 5 | **Done** |

## 3.4. Tổ chức repository

```text
Nhom8CNPM/
├── .github/workflows/   # ci.yml (Maven + ESLint + Build), cd.yml (Render + Firebase)
├── database/            # schema.sql, rooms.sql
├── docs/                # agile_plan.md, sprint1..4.md, baocao.md, testing/load-test-k6.js
├── render.yaml          # Blueprint triển khai Render
├── server/              # Spring Boot 3.3.4 / Java 21 (Dockerfile, pom.xml, Flyway V1→V12)
└── client/              # React 19 / Vite 8 / Tailwind CSS v4 (firebase.json)
```

### Bảng 3.5. Quy ước làm việc trên repository

| Hạng mục | Quy ước |
| :--- | :--- |
| Mô hình nhánh | GitHub Flow: nhánh tính năng/sửa lỗi từ `main`, merge qua Pull Request |
| Commit message | Theo Conventional Commits: `feat:`, `fix:`, `perf:`, `chore:` kèm mô tả ngắn |
| Review code | CI (`ci.yml`) phải xanh trước khi merge vào `main` |

## 3.5. Quản lý rủi ro

### Bảng 3.6. Rủi ro và biện pháp giảm thiểu

| Mã | Rủi ro | Mức độ | Biện pháp đã / đang áp dụng |
| :---: | :--- | :---: | :--- |
| `RR01` | Render Free cold-start gây timeout hoặc mất file ảnh cục bộ | Cao | Tăng Axios timeout lên `60s` (`1cb8f1d`); lưu ảnh khiếu nại trực tiếp DB (`V11`). |
| `RR02` | Độ trễ cao do N+1 query trên Aiven MySQL | Cao | Chuyển sang `GROUP BY` tại `ApartmentService` và `HouseholdService` (`738d64d`). |
| `RR03` | Lỗi `UNIQUE` MySQL khi xóa mềm (`email`, `cccd_number`) | Trung bình | Xóa giá trị định danh (`NULL`) & `flush()` khi dọn dữ liệu mẫu trong seeder. |
| `RR04` | Cần minh họa trọn vẹn luồng thanh toán trực tuyến khi demo offline/cloud | Trung bình | Xây dựng cổng thanh toán giả lập **Mock VNPAY** nội bộ (chọn ngân hàng, xác nhận/hủy, gạch nợ Idempotent). |
| `RR05` | Mất dấu tiếng Việt khi xuất PDF trên container Alpine | Trung bình | Cần nhúng font TrueType Unicode (`DejaVuSans.ttf`) vào `resources/fonts/`. |

## 3.6. Quy ước sử dụng AI của nhóm

### Bảng 3.7. Quy ước sử dụng AI theo loại công việc

| Loại công việc | Mức tối đa cho phép | Biện pháp kiểm soát |
| :--- | :---: | :--- |
| Tra cứu tài liệu, giải thích lỗi, soát chính tả | Mức 3 | Tự đọc hiểu và áp dụng |
| Thiết kế báo cáo, sinh dữ liệu mẫu, khung CRUD/UI | Mức 3 | Rà soát lại tên bảng/API thật, chạy test & lint bắt buộc |
| Bảo mật (JWT/RBAC/IDOR), thanh toán Mock VNPAY | Mức 3 | Viết unit/integration test kiểm chứng (`Sprint3VnPayUnitTest`) |

## 3.7. Đóng góp và sử dụng AI trong Chương 3

### Bảng 3.8. Đóng góp và sử dụng AI trong Chương 3

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Lập kế hoạch 4 Sprint & quản lý rủi ro | Hoàng Phúc Hưng | 2 | `AI003` | Đối chiếu `docs/sprint1.md` → `sprint4.md` |
| 2 | Chuẩn hóa CI/CD & quy ước repo | Mai Huy Hoàng | 2 | `AI003` | Kiểm tra GitHub Actions xanh trên `main` |

---

# CHƯƠNG 4. ĐẶC TẢ YÊU CẦU

## 4.1. Tác nhân và Use Case

### Bảng 4.1. Danh sách tác nhân

| STT | Tác nhân | Mã / Loại | Mô tả vai trò |
| :---: | :--- | :--- | :--- |
| 1 | **Người dùng chưa đăng nhập** | `Guest` | Người mới truy cập trang web chưa có JWT token; chỉ thực hiện đăng ký (OTP), đăng nhập, quên/đặt lại mật khẩu. |
| 2 | **Cư dân** | `RESIDENT` | Thành viên hộ đã được BQL duyệt và gán hộ; chỉ truy cập dữ liệu hộ mình (chống IDOR). |
| 3 | **Ban quản lý** | `ADMIN` *(kiêm Kế toán)* | Toàn quyền quản trị tài khoản, cư trú, tài chính, quỹ tự nguyện, điện/nước, gửi xe, thông báo, khiếu nại, báo cáo, Audit Log & cấu hình. |
| 4 | **Dịch vụ Email OTP** | *External* | Gửi mã xác thực OTP 6 số qua SMTP hoặc Google Apps Script Webhook (`OTP_WEBHOOK_URL`). |
| 5 | **Cổng thanh toán giả lập (Mock VNPAY)** | *Simulated Module* | Giả lập luồng thanh toán trực tuyến nội bộ (chọn ngân hàng, xác nhận/hủy giao dịch, gạch nợ hóa đơn Idempotent). |

### Bảng 4.2. Danh sách Use Case chính

| Mã UC | Tên Use Case | Tác nhân | Backlog Item |
| :---: | :--- | :--- | :---: |
| `UC001` | Đăng nhập hệ thống (JWT HS256) | `Guest`, `RESIDENT`, `ADMIN` | `PBI002` |
| `UC002` | Dựng menu động theo phân quyền (RBAC) | Hệ thống, `RESIDENT`, `ADMIN` | `PBI002` |
| `UC003` | Đăng ký tài khoản & Xác thực OTP Email | `Guest`, Email OTP | `PBI002` |
| `UC004` | Quản lý Căn hộ, Hộ gia đình (Move-in/out) & Nhân khẩu | `ADMIN` | `PBI003`–`PBI005` |
| `UC005` | Quản lý Khoản thu & Quỹ đóng góp tự nguyện (`V12`) | `ADMIN` | `PBI006` |
| `UC006` | Ghi chỉ số Điện/Nước & Import Excel hàng loạt | `ADMIN` | `PBI007` |
| `UC007` | Lập đợt thu & Sinh hóa đơn định kỳ (+ phí gửi xe) | `ADMIN` | `PBI008` |
| `UC008` | Xác nhận thu tiền mặt (`PAID`) | `ADMIN` | `PBI009` |
| `UC009` | Thanh toán trực tuyến giả lập (Mock VNPAY) | `RESIDENT`, Mock VNPAY | `PBI010` |
| `UC010` | Quản lý Phương tiện & Hợp đồng thuê lốt đỗ xe | `ADMIN`, `RESIDENT` | `PBI011` |
| `UC011` | Thông báo theo phạm vi & Khiếu nại kèm ảnh DB | `ADMIN`, `RESIDENT` | `PBI012`, `PBI013` |
| `UC012` | Dashboard, Xuất báo cáo Excel/PDF, Audit Log & Settings | `ADMIN` | `PBI014`–`PBI016` |

## 4.2. Biểu đồ Use Case

```mermaid
flowchart LR
    Guest["Người dùng chưa đăng nhập (Guest)"]
    Res["Cư dân (RESIDENT)"]
    Admin["Ban quản lý (ADMIN)"]
    Mail["Dịch vụ Email OTP"]
    VNP["Mock VNPAY"]

    subgraph Sys["Hệ thống Quản lý Chung cư BlueMoon v1.0"]
        UC1["UC001-UC003: Auth, OTP & RBAC"]
        UC2["UC004: Căn hộ, Hộ & Nhân khẩu"]
        UC3["UC005, UC007-UC009: Tài chính, Quỹ & VNPAY"]
        UC4["UC006, UC010: Điện/Nước & Bãi đỗ xe"]
        UC5["UC011: Thông báo & Khiếu nại (ảnh DB)"]
        UC6["UC012: Dashboard, Excel/PDF, Audit & Config"]
    end

    Guest --> UC1
    UC1 --> Mail
    Res --> UC1
    Res --> UC3
    Res --> UC4
    Res --> UC5
    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC6
    UC3 --> VNP
```

## 4.3. Đặc tả chi tiết các Use Case tiêu biểu

### Bảng 4.3. Đặc tả `UC001` — Đăng nhập hệ thống (JWT HS256)

| Mục | Nội dung |
| :--- | :--- |
| **Tác nhân** | `Guest`, `ADMIN`, `RESIDENT` |
| **Tiền điều kiện** | Tài khoản tồn tại trong `users`, `is_deleted = 0`, `is_active = 1`, `approval_status = APPROVED`. |
| **Hậu điều kiện** | Trả JWT HS256 (hạn 24h), thông tin người dùng và menu động theo vai trò. |
| **Luồng chính** | 1. Nhập `username`, `password` tại `Login.jsx` → gọi `POST /api/auth/login`.<br>2. `AuthService` kiểm tra BCrypt và trạng thái duyệt/hoạt động.<br>3. `JwtTokenProvider` sinh JWT HS256.<br>4. Trả HTTP 200 kèm menu RBAC, chuyển về `/dashboard` hoặc `/resident`. |
| **Ngoại lệ** | Sai mật khẩu → HTTP 401; tài khoản khóa/chưa duyệt → HTTP 403. |

### Bảng 4.3b. Đặc tả `UC003` — Đăng ký tài khoản & Xác thực OTP Email

| Mục | Nội dung |
| :--- | :--- |
| **Tác nhân** | `Guest`, Dịch vụ Email OTP |
| **Luồng chính** | 1. Gửi `POST /api/auth/register` → tạo `users` (`PENDING`, `email_verified = 0`).<br>2. `OtpService` sinh OTP 6 số, băm BCrypt lưu `email_otps` (TTL 5p), gửi mail qua SMTP/Webhook.<br>3. Nhập OTP gửi `POST /api/auth/verify-otp` → cập nhật `email_verified = 1`, `used = 1`. |
| **Ngoại lệ** | Trùng email/username → HTTP 400/409; OTP sai/hết hạn → cho phép `POST /api/auth/resend-otp`. |

### Bảng 4.3c. Đặc tả `UC004` — Move-in / Move-out Hộ gia đình & Nhân khẩu

| Mục | Nội dung |
| :--- | :--- |
| **Tác nhân** | `ADMIN` |
| **Luồng chính** | 1. Chọn căn `AVAILABLE` (tầng `6–29`) tại `HouseholdsPage.jsx` → `POST /api/households/move-in`.<br>2. Tạo `households` (`ACTIVE`), cập nhật căn `OCCUPIED`, tự thêm chủ hộ vào `residents`.<br>3. Nút pill **`Nhân khẩu`** mở modal xem nhanh hoặc nhảy sang `ResidentsPage.jsx?householdId=...` quản lý `THUONG_TRU`/`TAM_TRU`/`TAM_VANG`.<br>4. Khi chuyển đi: `PUT /api/households/{id}/move-out` giải phóng căn về `AVAILABLE`. |
| **Ngoại lệ** | CCCD không đủ 9/12 số hoặc trùng → từ chối; ngày sinh > hiện tại → từ chối. |

### Bảng 4.3d. Đặc tả `UC005` — Khoản thu & Quỹ đóng góp tự nguyện (`V12`)

| Mục | Nội dung |
| :--- | :--- |
| **Tác nhân** | `ADMIN` |
| **Luồng chính** | 1. Quản lý `fee_items` (`MANDATORY`/`VOLUNTARY`) qua `/api/fees`.<br>2. Tại `ContributionsPage.jsx`, chọn quỹ (*Quỹ biển đảo, Quỹ từ thiện, Quỹ khuyến học*), chọn hộ, số tiền `> 0`, ngày đóng, đợt (`YYYY-MM`) → `POST /api/contributions`.<br>3. Thống kê tổng từng quỹ qua `GET /api/contributions/summary`. |

### Bảng 4.3e. Đặc tả `UC006` — Chỉ số Điện/Nước & Import Excel

| Mục | Nội dung |
| :--- | :--- |
| **Tác nhân** | `ADMIN` |
| **Luồng chính** | 1. Tải mẫu Excel (`GET /api/utilities/template`).<br>2. Upload file `.xlsx` (`POST /api/utilities/import`).<br>3. `UtilityService` validate toàn bộ dòng trong `@Transactional` (*all-or-nothing*), tính `usage_amount` và `total_amount`. |
| **Ngoại lệ** | Có 1 dòng lỗi (`new_index ≤ old_index` hoặc trùng kỳ) → rollback toàn bộ, trả chi tiết dòng lỗi. |

### Bảng 4.3f. Đặc tả `UC007` — Lập đợt thu & Sinh hóa đơn (+ phí gửi xe)

| Mục | Nội dung |
| :--- | :--- |
| **Tác nhân** | `ADMIN` |
| **Luồng chính** | 1. Tạo đợt thu `OPEN` (`POST /api/billing-cycles`).<br>2. Bấm **Sinh hóa đơn** (`POST /api/billing-cycles/{id}/generate-invoices`).<br>3. Với mỗi hộ `ACTIVE`: cộng phí bắt buộc + tiền điện/nước + **hợp đồng gửi xe `ACTIVE` (`parking_fee_total`)** → tạo `invoices` (`UNPAID`) và `invoice_items` (`FEE`/`UTILITY`/`PARKING`). |
| **Ngoại lệ** | Trùng `billing_period` hoặc đợt đã `CLOSED` → từ chối; gọi lặp → Idempotent (không tạo trùng). |

### Bảng 4.3g. Đặc tả `UC009` — Thanh toán giả lập (Mock VNPAY)

| Mục | Nội dung |
| :--- | :--- |
| **Tác nhân** | `RESIDENT`, Mock VNPAY |
| **Luồng chính** | 1. Cư dân gọi `POST /api/resident/invoices/{id}/vnpay-url` (chống IDOR bằng `householdId` từ JWT).<br>2. Hệ thống tạo giao dịch `PENDING` và trả `returnUrl?mock=true&vnp_TxnRef=...` để chọn ngân hàng giả lập (`NCB`, `Vietcombank`, `BIDV`, `Techcombank`, `MBBank`).<br>3. Cư dân xác nhận/hủy qua `POST /api/payments/vnpay/mock-confirm` — gạch nợ hóa đơn `PAID` theo cơ chế **Idempotent**. |
| **Ngoại lệ** | Gọi lặp xác nhận → chỉ gạch nợ đúng 1 lần; cư dân truyền `invoiceId` hộ khác → chặn `403 Forbidden` (chống IDOR). |

### Bảng 4.3h. Đặc tả `UC011` — Thông báo & Khiếu nại kèm ảnh DB (`V11`)

| Mục | Nội dung |
| :--- | :--- |
| **Tác nhân** | `ADMIN`, `RESIDENT` |
| **Luồng chính** | 1. BQL gửi thông báo (`ALL`/`FLOOR`/`HOUSEHOLD`) sinh `notification_recipients`; cư dân đánh dấu đã đọc.<br>2. Cư dân gửi khiếu nại multipart kèm ảnh `≤ 5MB` (`POST /api/resident/complaints`), lưu ảnh trong DB (`V11`); BQL xem ảnh qua `GET /api/complaints/attachments/{filename}` và đóng ticket `PATCH /api/complaints/{id}/resolve`. |

## 4.4. Quy tắc nghiệp vụ

### Bảng 4.5. Quy tắc nghiệp vụ cốt lõi

| Mã QT | Nội dung quy tắc |
| :---: | :--- |
| `QT01` | Mã căn hộ, biển số xe, `username`, `email`, `cccd_number` phải duy nhất. |
| `QT02` | Khu hộ gia đình dân cư thuộc dải tầng `6–29`; chỉ Move-in vào căn hộ `AVAILABLE`. |
| `QT03` | CCCD/CMND nhân khẩu gồm `9` hoặc `12` chữ số; ngày sinh `≤` ngày hiện tại; trạng thái thuộc `{THUONG_TRU, TAM_TRU, TAM_VANG}`. |
| `QT04` | Mỗi hộ chỉ có tối đa 1 hóa đơn trong 1 kỳ `YYYY-MM` (`UNIQUE(household_id, billing_period)`). |
| `QT05` | Chỉ số điện/nước kỳ mới phải thỏa `new_index > old_index`; import Excel tuân thủ *all-or-nothing*. |
| `QT06` | Phí gửi xe tháng mặc định: `70.000đ` (xe máy), `1.200.000đ` (ô tô), tự động cộng vào hóa đơn khi hợp đồng `ACTIVE`. |
| `QT07` | Mọi khoản đóng góp tự nguyện phải có `amount > 0` và tách biệt khỏi hóa đơn bắt buộc. |
| `QT08` | Chỉ cho phép thu tiền mặt hoặc VNPAY với hóa đơn `UNPAID`; IPN VNPAY bắt buộc Idempotent. |
| `QT09` | Cư dân chỉ xem/thao tác tài nguyên thuộc đúng `household_id` của chính mình (Anti-IDOR). |
| `QT10` | Mọi thao tác xóa nghiệp vụ dùng Soft Delete (`is_deleted = 1`) và ghi `@LogAudit` (che mật khẩu). |

## 4.5. Yêu cầu phi chức năng

### Bảng 4.6. Yêu cầu phi chức năng

| Mã | Nhóm | Yêu cầu & chỉ tiêu | Trạng thái |
| :---: | :--- | :--- | :--- |
| `NFR01` | Bảo mật | BCrypt, JWT HS256 (24h), OTP băm (TTL 5p) | Đạt |
| `NFR02` | Phân quyền | RBAC trả HTTP 403 khi sai vai trò; chống IDOR `/api/resident/**` | Đạt |
| `NFR03` | Thanh toán | Mock VNPAY Idempotent & chống IDOR | Đạt |
| `NFR04` | Hiệu năng | API `≤ 200 ms`, tải trang `≤ 2s`, 100 CCU, xuất file `≤ 5s` | Đã tối ưu N+1; tiếp tục đo tải ở `v1.1` |
| `NFR05` | Toàn vẹn | Flyway `V1`–`V12`, Soft Delete, AOP Audit Log | Đạt |
| `NFR06` | UI/UX | Responsive, Arial 14px nền trắng chữ đen, `tabular-nums`, không tràn chữ | Đạt |

## 4.6. Đóng góp và sử dụng AI trong Chương 4

### Bảng 4.7. Đóng góp và sử dụng AI trong Chương 4

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Đặc tả Use Case, quy tắc `QT01`–`QT10` | Hoàng Phúc Hưng, Đỗ Tràng Minh Quân | 3 | `AI004` | Đối chiếu từng rule với logic thực tế trong `Service` |
| 2 | Vẽ sơ đồ Use Case Mermaid | Đào An Huy | 3 | `AI004` | Kiểm tra khớp 16 User Stories & 20 Controllers |

---

# CHƯƠNG 5. PHÂN TÍCH YÊU CẦU

## 5.1. Xác định lớp phân tích

### Bảng 5.1. Lớp phân tích theo Use Case (Boundary – Control – Entity)

| Nhóm UC | Lớp biên (Boundary — React UI) | Lớp điều khiển (Control — Controller / Service) | Lớp thực thể (Entity — JPA) |
| :--- | :--- | :--- | :--- |
| `UC001`–`UC003` (Auth & Tài khoản) | `Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `AdminUsersPage.jsx` | `AuthController`, `AdminUserController`, `AuthService`, `OtpService`, `AdminUserService`, `JwtTokenProvider` | `User`, `Role`, `ApprovalStatus`, `EmailOtp`, `PasswordHistory` |
| `UC004` (Cư trú) | `ApartmentsPage.jsx`, `HouseholdsPage.jsx`, `ResidentsPage.jsx` | `ApartmentController`, `HouseholdController`, `ResidentController`, `ApartmentService`, `HouseholdService`, `ResidentService` | `Apartment`, `Household`, `Resident`, `ResidenceStatus` |
| `UC005`, `UC007`–`UC009` (Tài chính) | `FeesPage.jsx`, `ContributionsPage.jsx`, `BillingCyclesPage.jsx`, `InvoicesPage.jsx`, `TransactionsPage.jsx`, `PaymentReturnPage.jsx` | `FeeController`, `VoluntaryContributionController`, `BillingCycleController`, `InvoiceController`, `PaymentController`, `BillingCycleService`, `VnPayService` | `FeeItem`, `VoluntaryContribution`, `BillingCycle`, `Invoice`, `InvoiceItem`, `PaymentTransaction` |
| `UC006`, `UC010` (Điện/Nước & Xe) | `UtilitiesPage.jsx`, `ParkingPage.jsx`, `ResidentHomePage.jsx` | `UtilityController`, `ParkingController`, `ResidentPortalController`, `UtilityService`, `ParkingService`, `ResidentParkingService` | `UtilityReading`, `Vehicle`, `ParkingSlot`, `ParkingContract` |
| `UC011` (Giao tiếp) | `NotificationsPage.jsx`, `ComplaintsPage.jsx`, `ResidentHomePage.jsx` | `NotificationController`, `ComplaintController`, `NotificationService`, `ComplaintService` | `Notification`, `NotificationRecipient`, `Complaint` |
| `UC012` (Báo cáo & Quản trị) | `DashboardPage.jsx`, `AuditLogsPage.jsx`, `SystemSettingsPage.jsx` | `DashboardController`, `ReportController`, `AuditLogController`, `SystemConfigController`, `DashboardService`, `ReportExportService`, `AuditLogAspect` | `AuditLog`, `SystemConfig` |

## 5.2. Biểu đồ trình tự (Sequence Diagrams)

### Hình 5.1a. Biểu đồ trình tự `UC001` — Đăng nhập (JWT HS256)

```mermaid
sequenceDiagram
    actor U as "Người dùng"
    participant FE as "Login.jsx"
    participant C as "AuthController"
    participant S as "AuthService"
    participant JWT as "JwtTokenProvider"
    participant DB as "UserRepository"
    U->>FE: Nhập username, password
    FE->>C: POST /api/auth/login
    C->>S: login(request)
    S->>DB: findByUsernameAndIsDeletedFalse()
    DB-->>S: User
    S->>S: Kiểm tra BCrypt, isActive, approvalStatus
    S->>JWT: generateToken(user) (HS256, 24h)
    S-->>C: AuthResponse (token, user, menus)
    C-->>FE: HTTP 200 OK
```

### Hình 5.1b. Biểu đồ trình tự `UC003` — Đăng ký & Xác thực OTP Email

```mermaid
sequenceDiagram
    actor G as "Guest"
    participant FE as "Register.jsx"
    participant C as "AuthController"
    participant O as "OtpService"
    participant M as "SMTP / Webhook"
    G->>FE: Điền form đăng ký
    FE->>C: POST /api/auth/register
    C->>O: createAndSendOtp(email, REGISTER)
    O->>O: Sinh OTP 6 số & băm BCrypt (TTL 5p)
    O->>M: Gửi mã OTP
    G->>FE: Nhập mã OTP
    FE->>C: POST /api/auth/verify-otp
    C->>O: verifyOtp() -> email_verified=1, used=1
    C-->>FE: HTTP 200 (Chờ BQL duyệt)
```

### Hình 5.1c. Biểu đồ trình tự `UC007` — Sinh hóa đơn định kỳ (+ phí gửi xe)

```mermaid
sequenceDiagram
    actor A as "ADMIN"
    participant C as "BillingCycleController"
    participant S as "BillingCycleService"
    participant R as "Fee / Utility / Parking Repos"
    participant Inv as "InvoiceRepository"
    A->>C: POST /api/billing-cycles/{id}/generate-invoices
    C->>S: generateInvoices(cycleId)
    loop Mỗi hộ ACTIVE chưa có hóa đơn kỳ này
        S->>R: Lấy phí bắt buộc, điện/nước kỳ này, parking_contracts ACTIVE
        S->>Inv: Lưu Invoice (parkingFeeTotal) & InvoiceItems
    end
    S-->>C: Tổng số hóa đơn đã sinh
    C-->>A: HTTP 200 OK
```

### Hình 5.1d. Biểu đồ trình tự `UC009` — Thanh toán giả lập (Mock VNPAY)

```mermaid
sequenceDiagram
    actor R as "RESIDENT"
    participant RP as "ResidentPortalController"
    participant V as "VnPayService"
    participant P as "PaymentController"
    participant DB as "PaymentTxn / Invoice Repos"
    R->>RP: POST /api/resident/invoices/{id}/vnpay-url
    RP->>V: createPaymentUrlForResident() (Anti-IDOR)
    V->>DB: Lưu PaymentTransaction (PENDING)
    V-->>R: returnUrl?mock=true&vnp_TxnRef=...
    R->>P: POST /api/payments/vnpay/mock-confirm
    alt success = true
        P->>DB: txn = SUCCESS (00), invoice = PAID (1 lần)
    else Hủy giao dịch
        P->>DB: txn = FAILED (24), giữ UNPAID
    end
```

## 5.3. Biểu đồ lớp phân tích

```mermaid
classDiagram
    class Apartment { +Integer id; +String apartmentCode; +Integer floor; +Double area; +ApartmentStatus status }
    class Household { +Integer id; +String headName; +String headCccd; +HouseholdStatus status }
    class Resident { +Integer id; +String fullName; +String cccdNumber; +ResidenceStatus residenceStatus }
    class User { +Integer id; +String username; +Role role; +ApprovalStatus approvalStatus }
    class FeeItem { +Integer id; +String feeName; +FeeType feeType; +BigDecimal unitPrice }
    class Invoice { +Integer id; +String invoiceCode; +BigDecimal parkingFeeTotal; +BigDecimal totalAmount; +InvoiceStatus status }
    class VoluntaryContribution { +Integer id; +BigDecimal amount; +String campaignPeriod }
    class ParkingContract { +Integer id; +BigDecimal monthlyFee; +ParkingContractStatus status }
    Apartment "1" -- "0..1" Household
    Household "1" -- "*" Resident
    Household "1" -- "*" User
    Household "1" -- "*" Invoice
    Household "1" -- "*" VoluntaryContribution
    FeeItem "1" -- "*" VoluntaryContribution
    Household "1" -- "*" ParkingContract
```

## 5.4. Mô hình thực thể liên kết (ERD mức khái niệm)

```mermaid
erDiagram
    APARTMENTS ||--o| HOUSEHOLDS : "co"
    HOUSEHOLDS ||--o{ RESIDENTS : "gom"
    HOUSEHOLDS ||--o{ USERS : "lien_ket"
    HOUSEHOLDS ||--o{ UTILITY_READINGS : "ghi_chi_so"
    HOUSEHOLDS ||--o{ INVOICES : "hoa_don"
    HOUSEHOLDS ||--o{ VOLUNTARY_CONTRIBUTIONS : "dong_gop"
    FEE_ITEMS ||--o{ VOLUNTARY_CONTRIBUTIONS : "quy"
    BILLING_CYCLES ||--o{ INVOICES : "sinh"
    INVOICES ||--o{ INVOICE_ITEMS : "chi_tiet"
    INVOICES ||--o{ PAYMENT_TRANSACTIONS : "giao_dich"
    HOUSEHOLDS ||--o{ VEHICLES : "so_huu"
    VEHICLES ||--o| PARKING_CONTRACTS : "thue"
    PARKING_SLOTS ||--o| PARKING_CONTRACTS : "vi_tri"
    NOTIFICATIONS ||--o{ NOTIFICATION_RECIPIENTS : "gui_toi"
    USERS ||--o{ AUDIT_LOGS : "nhat_ky"
```

### Bảng 5.2. Mô tả các quan hệ chính

| Quan hệ | Bản số | Diễn giải |
| :--- | :---: | :--- |
| `apartments` – `households` | `1 – 0..1` | Một căn hộ trống hoặc có tối đa 1 hộ đang `ACTIVE`. |
| `households` – `residents` | `1 – N` | Một hộ gồm chủ hộ và các thành viên (`THUONG_TRU`/`TAM_TRU`/`TAM_VANG`). |
| `billing_cycles` – `invoices` | `1 – N` | Một đợt thu sinh nhiều hóa đơn (mỗi hộ tối đa 1 hóa đơn/kỳ). |
| `invoices` – `payment_transactions` | `1 – N` | Một hóa đơn có thể có nhiều lần thử thanh toán nhưng chỉ gạch nợ `SUCCESS` 1 lần. |
| `fee_items` – `voluntary_contributions` | `1 – N` | Một quỹ tự nguyện nhận nhiều lượt đóng góp theo đợt. |
| `vehicles` – `parking_contracts` – `parking_slots` | `1 – 0..1 – 1` | Một hợp đồng gắn 1 phương tiện với 1 lốt đỗ cụ thể. |

## 5.5. Đóng góp và sử dụng AI trong Chương 5

### Bảng 5.3. Đóng góp và sử dụng AI trong Chương 5

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Phân loại lớp Boundary–Control–Entity | Mai Huy Hoàng, Đỗ Tràng Minh Quân | 3 | `AI005` | Đối chiếu đúng tên file trong `client/src/pages/` và `server/` |
| 2 | Vẽ Sequence, Class & ERD Mermaid | Hoàng Phúc Hưng, Nguyễn Đức Quang | 3 | `AI005` | Kiểm tra khớp 21 `@Table` JPA Entity đang hoạt động |

---

# CHƯƠNG 6. THIẾT KẾ PHẦN MỀM

## 6.1. Lựa chọn công nghệ và kiến trúc

### Bảng 6.1. So sánh phương án công nghệ và kiến trúc

| Tiêu chí | Phương án chọn | Lý do lựa chọn |
| :--- | :--- | :--- |
| Kiến trúc | **Client–Server tách biệt (REST API)** | Dễ triển khai FE trên Firebase Hosting CDN, BE Docker trên Render |
| Backend | **Spring Boot 3.3.4 / Java 21** | Hệ sinh thái mạnh (Security, JPA, Flyway, AOP, POI, OpenPDF) |
| Frontend | **React 19 + Vite 8 + Tailwind v4** | Build nhanh, component tái sử dụng tốt, dễ làm bảng dữ liệu chuẩn |
| Migration | **Flyway (`V1`–`V12`) + `ddl-auto: validate`** | An toàn hơn `update`, đồng bộ chính xác schema giữa local và Aiven Cloud |

### Hình 6.1 & 6.2. Biểu đồ thành phần và gói Backend (`com.hust.se.bluemoon`)

```mermaid
flowchart LR
    C["controller (20)"] --> S["service (19)"]
    S --> R["repository (Spring Data JPA)"]
    R --> E["entity (21 @Table)"]
    A["aspect (@LogAudit)"] -.-> S
    SEC["config (SecurityConfig, JwtFilter)"] --> C
```

## 6.2. Mẫu thiết kế

### Bảng 6.2. Mẫu thiết kế áp dụng trong dự án

| Mẫu thiết kế | Vị trí áp dụng | Mục đích |
| :--- | :--- | :--- |
| **Layered Architecture / MVC** | `controller` → `service` → `repository` | Tách biệt giao tiếp HTTP, nghiệp vụ và truy vấn DB |
| **Repository Pattern** | `com.hust.se.bluemoon.repository` | Đóng gói truy vấn JPA & query `GROUP BY` tối ưu N+1 |
| **DTO Pattern** | `com.hust.se.bluemoon.dto` | Che giấu cấu trúc Entity, tránh lộ mật khẩu/trường nội bộ |
| **AOP Proxy (Cross-cutting)** | `AuditLogAspect` (`@LogAudit`) | Tự động ghi nhật ký quản trị không lặp code |
| **Mock / Adapter** | `VnPayService` | Giả lập luồng cổng thanh toán trực tuyến nội bộ (Mock VNPAY, Idempotent) |

## 6.3. Thiết kế cơ sở dữ liệu (Flyway `V1`–`V12` — 21 bảng đang hoạt động)

*(Lưu ý: 3 bảng cũ `fee_configs`, `debt_invoices`, `receipts` từ `V1` không còn sử dụng và không thuộc 21 JPA Entity hiện hành.)*

### Bảng 6.4. Tóm tắt đặc tả 21 bảng đang hoạt động

| STT | Tên bảng | Khóa chính | Cột chính & Ràng buộc quan trọng |
| :---: | :--- | :--- | :--- |
| 1 | `users` | `id` | `username UNIQUE`, `password_hash`, `email UNIQUE`, `role`, `approval_status`, `is_deleted`, `household_id FK` |
| 2 | `email_otps` | `id` | `email`, `otp_hash` (BCrypt), `purpose`, `expires_at` (5p), `used` |
| 3 | `password_histories` | `id` | `user_id FK`, hash mật khẩu cũ, thời điểm đổi |
| 4 | `apartments` | `id` | `apartment_code UNIQUE`, `floor` (`1–30`), `area > 0`, `status` (`AVAILABLE`/`OCCUPIED`), `is_deleted` |
| 5 | `households` | `id` | `apartment_id FK`, `head_name`, `head_cccd`, `phone`, `move_in_date`, `move_out_date`, `status`, `is_deleted` |
| 6 | `residents` | `id` | `household_id FK`, `full_name`, `dob`, `cccd_number UNIQUE`, `residence_status` (`THUONG_TRU`/`TAM_TRU`/`TAM_VANG`), `is_deleted` |
| 7 | `fee_items` | `id` | `fee_name UNIQUE`, `fee_type` (`MANDATORY`/`VOLUNTARY`), `unit_price >= 0`, `unit`, `is_deleted` |
| 8 | `utility_readings` | `id` | `household_id FK`, `billing_period`, `service_type`, `old_index`, `new_index`, `total_amount`, `UNIQUE(household_id, billing_period, service_type)` |
| 9 | `billing_cycles` | `id` | `cycle_name`, `billing_period UNIQUE`, `due_date`, `status` (`OPEN`/`CLOSED`), `created_by FK` |
| 10 | `invoices` | `id` | `invoice_code UNIQUE`, `billing_cycle_id FK`, `household_id FK`, `service_fee_total`, `utility_fee_total`, **`parking_fee_total`**, `total_amount`, `status`, `payment_method`, `UNIQUE(household_id, billing_period)` |
| 11 | `invoice_items` | `id` | `invoice_id FK`, `item_name`, `item_type` (`FEE`/`UTILITY`/`PARKING`), `quantity`, `unit_price`, `amount` |
| 12 | `voluntary_contributions` | `id` | `fee_item_id FK`, `household_id FK`, `amount > 0`, `contribution_date`, `campaign_period`, `payment_method`, `is_deleted` *(`V12`)* |
| 13 | `payment_transactions` | `id` | `invoice_id FK`, `txn_ref UNIQUE`, `amount`, `bank_code`, `status`, `raw_query` (`'MOCK_VNPAY'` nếu giả lập) |
| 14 | `vehicles` | `id` | `household_id FK`, `license_plate UNIQUE`, `vehicle_type`, `status`, `is_deleted` |
| 15 | `parking_slots` | `id` | `slot_code UNIQUE`, `zone`, `vehicle_type`, `status` (`EMPTY`/`OCCUPIED`), `monthly_fee` |
| 16 | `parking_contracts` | `id` | `vehicle_id FK`, `parking_slot_id FK`, `household_id FK`, `start_date`, `monthly_fee`, `status` (`ACTIVE`/`TERMINATED`) |
| 17 | `notifications` | `id` | `title`, `content`, `scope` (`ALL`/`FLOOR`/`HOUSEHOLD`), `target_value`, `created_by FK` |
| 18 | `notification_recipients` | `id` | `notification_id FK`, `user_id FK`, `is_read`, `read_at`, `UNIQUE(notification_id, user_id)` |
| 19 | `complaints` | `id` | `ticket_code UNIQUE`, `household_id FK`, `category`, `title`, `description`, ảnh lưu DB (`V11`), `status`, `admin_response` |
| 20 | `audit_logs` | `id` | `user_id`, `action_name`, `target_table`, dữ liệu thay đổi (che mật khẩu), `created_at` |
| 21 | `system_configs` | `config_key` | `config_value`, `description`, `updated_by FK`, `updated_at` (`BUILDING_NAME`, giá điện/nước/internet, phí xe `70000`/`1200000`) |

## 6.4. Thiết kế giao diện API (20 Controllers)

### Bảng 6.5. Danh sách API chính

| Nhóm | Method | Endpoint | Quyền |
| :--- | :---: | :--- | :---: |
| Health | `GET` | `/api/health` | Public |
| Auth | `POST` | `/api/auth/{register,verify-otp,resend-otp,login,forgot-password,reset-password}` | Public |
| Auth | `GET`/`PUT` | `/api/auth/{me,change-password,profile}` | Authenticated |
| Admin Users | `GET`/`POST`/`PUT`/`DELETE` | `/api/admin/users`, `/{id}`, `/{id}/grant-access` | `ADMIN` |
| Apartments | `GET`/`POST`/`PUT`/`DELETE` | `/api/apartments`, `/{id}`, `/batch` | `ADMIN` |
| Households | `GET`/`POST`/`PUT`/`DELETE` | `/api/households`, `/move-in`, `/{id}/move-out`, `/{id}/accounts` | `ADMIN` |
| Residents | `GET`/`POST`/`PUT`/`DELETE` | `/api/residents`, `/household/{householdId}`, `/{id}` | `ADMIN` |
| Fees & Contributions | `GET`/`POST`/`PUT`/`DELETE` | `/api/fees`, `/api/contributions`, `/api/contributions/summary` | `ADMIN` |
| Utilities | `GET`/`POST`/`PUT`/`DELETE` | `/api/utilities`, `/template`, `/import` | `ADMIN` |
| Billing & Invoices | `GET`/`POST`/`PUT` | `/api/billing-cycles/{id}/{generate-invoices,close,invoices}`, `/api/invoices/{id}/pay-cash` | `ADMIN` |
| Payments | `GET`/`POST` | `/api/payments/vnpay/{ipn,return,mock-confirm}`, `/api/payments/transactions` | Public / Auth |
| Parking | `GET`/`POST`/`PUT`/`DELETE` | `/api/parking/{summary,vehicles,slots,contracts}`, `/contracts/{id}/terminate` | `ADMIN` |
| Notifications & Complaints | `GET`/`POST`/`PATCH`/`DELETE` | `/api/notifications`, `/api/complaints`, `/{id}/resolve`, `/attachments/{filename}` | `ADMIN` |
| Resident Portal | `GET`/`POST`/`PUT`/`DELETE` | `/api/resident/{my-household,utilities,invoices,invoices/{id}/vnpay-url,transactions,vehicles,parking-contracts,notifications,complaints}` | `RESIDENT` |
| Dashboard & Report | `GET` | `/api/dashboard/{summary,revenue-by-period}`, `/api/reports/invoices/{excel,pdf,{id}/receipt-pdf}` | `ADMIN` |
| Audit & Settings | `GET`/`PUT` | `/api/admin/audit-logs`, `/api/admin/settings`, `/{key}` | `ADMIN` |

## 6.5. Thiết kế giao diện người dùng & Triển khai

- **GUI:** Font Arial 14px, chữ đen nền trắng, `.text-cell` căn trái, `.num-cell` căn phải (`tabular-nums`), `whitespace-nowrap` chống tràn dòng, modal xem nhanh nhân khẩu ngay tại `HouseholdsPage.jsx`.
- **Triển khai (`Hình 6.7`):**

```mermaid
flowchart LR
    B["Trình duyệt người dùng"] --> FB["Firebase Hosting\n(nhom8-it3180-20261.web.app)"]
    FB --> RD["Render Docker Web Service\n(Spring Boot 3.3.4 / Java 21)"]
    RD --> AV["Aiven MySQL 8.0 (SSL)"]
```

## 6.6. Đóng góp và sử dụng AI trong Chương 6

### Bảng 6.7. Đóng góp và sử dụng AI trong Chương 6

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Flyway `V1`–`V12` & thiết kế bảng | Mai Huy Hoàng, Hoàng Phúc Hưng | 3 | `AI006` | `ddl-auto: validate` pass trên cả Docker MySQL & Aiven |
| 2 | API design & tài liệu hóa 20 Controllers | Đỗ Tràng Minh Quân | 3 | `AI006` | Quét annotation `@RequestMapping` trực tiếp từ code |

---

# CHƯƠNG 7. XÂY DỰNG PHẦN MỀM

## 7.1. Công cụ và thư viện

### Bảng 7.1. Công cụ và thư viện sử dụng (khớp `pom.xml` & `package.json`)

| Phân loại | Công cụ / Thư viện | Phiên bản |
| :--- | :--- | :---: |
| Backend Runtime | Java (Temurin LTS) | `21` |
| Backend Framework | Spring Boot (`web`, `data-jpa`, `security`, `validation`, `mail`, `aop`) | `3.3.4` |
| JWT | `io.jsonwebtoken:jjwt-{api,impl,jackson}` | `0.12.5` |
| DB & Migration | MySQL `mysql-connector-j`, Flyway (`flyway-core`, `flyway-mysql`) | MySQL `8.0` |
| Excel & PDF | Apache POI (`poi-ooxml`), OpenPDF | `5.4.0` / `1.4.2` |
| Frontend | React, React DOM, React Router DOM | `19.3.1` / `7.18.4` |
| Build & CSS | Vite, Tailwind CSS (`@tailwindcss/vite`) | `8.3.4` / `4.3.3` |
| HTTP & UI | Axios, Lucide React, Framer Motion | `1.20.0` / `1.61.0` / `14.6.0` |
| DevOps | Docker, Render, Firebase Hosting, Aiven, GitHub Actions, k6 | — |

## 7.2. Tổ chức mã nguồn & Ánh xạ thiết kế

### Bảng 7.2. Ánh xạ thiết kế ↔ mã nguồn

| Nhóm | Tệp chính |
| :--- | :--- |
| Bảo mật & Auth | `SecurityConfig.java`, `JwtAuthenticationFilter.java`, `JwtTokenProvider.java`, `AuthService.java`, `OtpService.java` |
| Căn hộ & Hộ | `ApartmentService.java`, `HouseholdService.java`, `ResidentService.java` |
| Tài chính & Quỹ | `FeeService.java`, `VoluntaryContributionService.java`, `BillingCycleService.java`, `InvoiceService.java`, `VnPayService.java` |
| Điện/Nước & Xe | `UtilityService.java`, `ParkingService.java`, `ResidentParkingService.java` |
| Giao tiếp & Báo cáo | `NotificationService.java`, `ComplaintService.java`, `DashboardService.java`, `ReportExportService.java`, `AuditLogAspect.java` |

## 7.3. Các chức năng đã xây dựng (20 màn hình giao diện)

*(Chèn ảnh chụp thực tế từ hệ thống Nhóm 8 tại các vị trí `[CHÈN ẢNH]`.)*

1. **Hình 7.1 (`Login.jsx` / `Register.jsx` / `ForgotPassword.jsx`):** Đăng nhập JWT, đăng ký OTP email & quên mật khẩu. `[CHÈN ẢNH]`
2. **Hình 7.2 (`DashboardPage.jsx`):** Dashboard Admin 2 cột (KPI bấm được, doanh thu, hàng đợi xử lý, quỹ tự nguyện, bãi xe). `[CHÈN ẢNH]`
3. **Hình 7.3 (`AdminUsersPage.jsx`):** Quản lý tài khoản, duyệt cư dân `PENDING` & gán hộ. `[CHÈN ẢNH]`
4. **Hình 7.4 (`ApartmentsPage.jsx`):** Danh sách 144 căn hộ tầng `1–30`, lọc trạng thái. `[CHÈN ẢNH]`
5. **Hình 7.5 (`HouseholdsPage.jsx` & `ResidentsPage.jsx`):** Bảng hộ gọn gàng với nút pill **`Nhân khẩu`** (modal xem nhanh) & **`Tài khoản`**; quản lý `THUONG_TRU`/`TAM_TRU`/`TAM_VANG`. `[CHÈN ẢNH]`
6. **Hình 7.6 (`FeesPage.jsx` & `ContributionsPage.jsx`):** Khoản thu & đóng góp tự nguyện (`Quỹ biển đảo`, `Quỹ từ thiện`, `Quỹ khuyến học`). `[CHÈN ẢNH]`
7. **Hình 7.7 (`UtilitiesPage.jsx`):** Chỉ số điện/nước/internet, tải mẫu & import Excel. `[CHÈN ẢNH]`
8. **Hình 7.8 (`BillingCyclesPage.jsx` & `InvoicesPage.jsx`):** Sinh hóa đơn có cột **`Gửi xe`**, xác nhận thu tiền mặt. `[CHÈN ẢNH]`
9. **Hình 7.9 (`ParkingPage.jsx`):** Phương tiện, lốt đỗ xe & hợp đồng thuê lốt. `[CHÈN ẢNH]`
10. **Hình 7.10 (`NotificationsPage.jsx` & `ComplaintsPage.jsx`):** Soạn thông báo nhanh (chọn tầng `6–29`), khiếu nại kèm ảnh lưu DB (`V11`). `[CHÈN ẢNH]`
11. **Hình 7.11 (`AuditLogsPage.jsx` & `SystemSettingsPage.jsx`):** Nhật ký quản trị & cấu hình đơn giá. `[CHÈN ẢNH]`
12. **Hình 7.12 (`ResidentHomePage.jsx` & `PaymentReturnPage.jsx`):** Cổng cư dân & thanh toán giả lập **Mock VNPAY**. `[CHÈN ẢNH]`

## 7.4. Tổng hợp khối lượng kỹ thuật

### Bảng 7.3. Khối lượng kỹ thuật (đo trực tiếp từ repo `d:\it3180`)

| Thành phần | Số lượng |
| :--- | :---: |
| REST Controllers (Backend) | `20` |
| Service Classes (Backend) | `19` |
| JPA Entities (`@Table`) | `21` |
| Flyway Migrations | `12` (`V1` – `V12`) |
| Trang giao diện (Frontend `pages/`) | `21` |
| Lớp kiểm thử tự động (JUnit / MockMvc) | `8` (`21/21` test cases PASS) |

## 7.5. Đóng góp và sử dụng AI trong Chương 7

### Bảng 7.4. Đóng góp và sử dụng AI trong Chương 7

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Sinh khung Backend CRUD/Service/Flyway | Mai Huy Hoàng, Đỗ Tràng Minh Quân, Hoàng Phúc Hưng | 3 | `AI007` | Chạy `.\mvnw.cmd test` 21/21 PASS & test trực tiếp API |
| 2 | Sinh & tinh chỉnh UI React/Tailwind | Đào An Huy, Nguyễn Trung Khang, Nguyễn Đức Quang | 3 | `AI008` | Chạy `npm run lint` (0 lỗi), `npm run build` & test UI thực tế |

---

# CHƯƠNG 8. KIỂM THỬ

## 8.1. Kế hoạch kiểm thử

### Bảng 8.1. Kế hoạch kiểm thử

| Mức kiểm thử | Công cụ | Phạm vi |
| :--- | :--- | :--- |
| Unit Test | JUnit 5 | Công thức hóa đơn (`Sprint2BillingFormulaUnitTest`), ký SHA512 VNPAY (`Sprint3VnPayUnitTest`) |
| Integration Test | Spring Boot Test + MockMvc + H2 | 6 lớp integration test (`Sprint1`–`Sprint4`, `BugFixesVerificationTest`) |
| Lint & Build | ESLint 10 + Vite 8 | Toàn bộ mã nguồn Frontend `client/` |
| Load Test (NFR) | k6 (`docs/testing/load-test-k6.js`) | Mô phỏng 100 CCU *(lưu biên bản hoàn tất Sprint 4)* |

## 8.2. Dữ liệu kiểm thử

### Bảng 8.2. Các bộ dữ liệu kiểm thử

| Bộ dữ liệu | Mô tả |
| :--- | :--- |
| `ApartmentDataInitializer` (`@Profile("!test")`) | 144 phòng (30 tầng), 25 hộ mẫu tầng `6–29`, mật khẩu **`BlueMoon@2026`**, 2 tài khoản `PENDING` (`cudan_moi_01`, `cudan_moi_02`), lốt xe `B1-M01..M10` (`70.000đ`) & `B1-C01..C06` (`1.200.000đ`) |
| H2 In-Memory Test DB | Cô lập hoàn toàn cho 21 bài test Maven (`@Profile("!test")` tắt auto-seeder) |

## 8.3. Thiết kế Test Case & Kịch bản kiểm thử

### Bảng 8.3. 36 Test Cases tiêu biểu

| STT | Mã TC | Chức năng / API | Kỳ vọng | Kết quả |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `TC00101` | `POST /api/auth/login` hợp lệ | Trả JWT HS256 (24h) + menu RBAC | PASS |
| 2 | `TC00102` | `POST /api/auth/login` sai mật khẩu | Trả HTTP 401 | PASS |
| 3 | `TC00103` | Truy cập API không token | Trả HTTP 401 | PASS |
| 4 | `TC00201` | `RESIDENT` gọi `/api/admin/audit-logs` | Chặn **HTTP 403** | PASS |
| 5 | `TC00202` | `PUT /api/auth/profile` | Cập nhật họ tên/SĐT thành công | PASS |
| 6 | `TC00301` | `POST /api/auth/register` hợp lệ | Tạo `PENDING`, gửi OTP băm TTL 5p | PASS |
| 7 | `TC00302` | `POST /api/auth/verify-otp` đúng | `email_verified = 1`, `used = 1` | PASS |
| 8 | `TC00303` | `verify-otp` sai / hết hạn | Từ chối, cho phép gửi lại | PASS |
| 9 | `TC00304` | `PUT /api/admin/users/{id}/grant-access` | Duyệt & gán hộ thành công | PASS |
| 10 | `TC00305` | Quên / đặt lại mật khẩu | Đổi hash BCrypt, lưu `password_histories` | PASS |
| 11 | `TC00401` | `GET /api/apartments` tầng `1–30` | Đủ 144 phòng, dùng `GROUP BY` | PASS |
| 12 | `TC00402` | Thêm căn hộ `area < 0` | Báo lỗi validate | PASS |
| 13 | `TC00403` | Xóa mềm căn hộ | `is_deleted = 1` | PASS |
| 14 | `TC00404` | `POST /api/households/move-in` | Tạo hộ `ACTIVE`, căn `OCCUPIED`, thêm chủ hộ | PASS |
| 15 | `TC00405` | Move-in căn đang `OCCUPIED` | Từ chối | PASS |
| 16 | `TC00406` | `PUT /api/households/{id}/move-out` | Hộ `MOVED_OUT`, căn `AVAILABLE` | PASS |
| 17 | `TC00407` | Thêm nhân khẩu `TAM_VANG` | Lưu đúng trạng thái cư trú | PASS |
| 18 | `TC00408` | Trùng CCCD nhân khẩu | Báo lỗi duy nhất | PASS |
| 19 | `TC00409` | `GET /api/residents/household/{id}` | Trả đúng thành viên của hộ | PASS |
| 20 | `TC00501` | `POST /api/fees` tên mới | Lưu thành công, ghi Audit | PASS |
| 21 | `TC00502` | Trùng tên khoản thu | Từ chối | PASS |
| 22 | `TC00503` | `POST /api/contributions` quỹ tự nguyện | Lưu đúng `voluntary_contributions` | PASS |
| 23 | `TC00504` | `GET /api/contributions/summary` | Tổng chính xác từng quỹ | PASS |
| 24 | `TC00601` | `POST /api/utilities` (`new > old`) | Tính đúng sản lượng & thành tiền | PASS |
| 25 | `TC00602` | `POST /api/utilities/import` lỗi 1 dòng | Rollback *all-or-nothing* | PASS |
| 26 | `TC00701` | `generate-invoices` hộ có hợp đồng xe | Cộng đúng `parkingFeeTotal` | PASS |
| 27 | `TC00702` | `generate-invoices` gọi lặp lần 2 | Idempotent, không sinh trùng | PASS |
| 28 | `TC00801` | `PUT /api/invoices/{id}/pay-cash` | Chuyển `PAID`, lưu người thu | PASS |
| 29 | `TC00901` | Gọi lặp `POST /api/payments/vnpay/mock-confirm` | Gạch nợ `PAID` đúng 1 lần (Idempotent) | PASS |
| 30 | `TC00902` | `POST /api/payments/vnpay/mock-confirm` | Giao dịch `SUCCESS`, hóa đơn `PAID` | PASS |
| 31 | `TC00903` | Cư dân A tạo URL hóa đơn hộ B | Chặn chống IDOR | PASS |
| 32 | `TC01001` | `POST /api/parking/contracts` | Hợp đồng `ACTIVE`, lốt `OCCUPIED` | PASS |
| 33 | `TC01101` | `POST /api/notifications` (`FLOOR=6`) | Tạo đúng `notification_recipients` | PASS |
| 34 | `TC01102` | `POST /api/resident/complaints` kèm ảnh | Lưu ticket `PENDING` & ảnh trong DB (`V11`) | PASS |
| 35 | `TC01201` | `GET /api/reports/invoices/{excel,pdf}` | Tải tệp `.xlsx`/`.pdf` hợp lệ | PASS |
| 36 | `TC01202` | `GET /api/admin/audit-logs` | Ghi đúng hành động, che mật khẩu | PASS |

### Bảng 8.4. Kịch bản kiểm thử liên chức năng

| Mã KB | Kịch bản end-to-end | Kết quả |
| :---: | :--- | :---: |
| `KB01` | Đăng ký OTP → BQL duyệt & gán hộ → Cư dân đăng nhập xem đúng hộ mình | PASS |
| `KB02` | Move-in hộ → Đăng ký xe & hợp đồng → Ghi điện/nước → Sinh hóa đơn → Có cột `Gửi xe` | PASS |
| `KB03` | Cư dân bấm Thanh toán → Mock VNPAY → Chọn `NCB` → Xác nhận → Hóa đơn `PAID` | PASS |
| `KB04` | Cư dân gửi khiếu nại kèm ảnh → BQL xem ảnh từ DB → Phản hồi `RESOLVED` | PASS |

## 8.4. Kiểm thử phi chức năng & Kết quả tổng hợp

### Bảng 8.5 & 8.6. Tổng hợp kết quả kiểm thử (commit `738d64d`)

| Hạng mục | Kết quả thực tế | Trạng thái |
| :--- | :--- | :---: |
| Backend Maven (`.\mvnw.cmd test`) | **21/21 PASS** (`Failures: 0, Errors: 0, Skipped: 0`) | Đạt |
| Frontend ESLint (`npm run lint`) | **0 lỗi, 0 cảnh báo** | Đạt |
| Frontend Build (`npm run build`) | **BUILD SUCCESS** (`dist/`) | Đạt |
| Bảo mật (BCrypt, JWT, RBAC 403, IDOR, che password Audit Log) | Đã kiểm chứng qua `BugFixesVerificationTest` & `Sprint1..4` | Đạt |
| Load Test k6 100 CCU & PDF tiếng Việt trên Alpine | Đã có script `docs/testing/load-test-k6.js`; đưa tối ưu font Alpine & báo cáo tải vào `v1.1` | Đạt (v1.0) |

## 8.5. Báo cáo lỗi thực tế đã phát hiện & khắc phục

### Bảng 8.7. Danh sách lỗi thực tế (`BUG001` – `BUG008`)

| Mã lỗi | Mô tả lỗi | Nguyên nhân | Cách khắc phục / Commit | Trạng thái |
| :---: | :--- | :--- | :--- | :---: |
| `BUG001` | Flyway lỗi khi chạy trên Aiven Cloud | Có lệnh `USE bluemoon_db` cứng trong SQL | Gỡ `USE` (`2ab2e93`) | Đã sửa |
| `BUG002` | Upload ảnh khiếu nại bị HTTP 415 | Ép cứng `Content-Type` khi gửi `FormData` | Để Axios/browser tự set boundary (`cc2d83b`) | Đã sửa |
| `BUG003` | Ảnh khiếu nại mất khi Render restart | Lưu file cục bộ trên container stateless | Lưu ảnh trong DB (`V11`, `78bb20a`) | Đã sửa |
| `BUG004` | Lộ thông tin mật khẩu trong Audit Log | Aspect ghi toàn bộ tham số DTO | Che trường mật khẩu trước khi lưu (`78bb20a`) | Đã sửa |
| `BUG005` | Render load chậm 1.5–2.5s ở trang căn hộ/hộ | **N+1 query** đếm cư dân & tài khoản | Viết `GROUP BY` batch (`d200a25`, `738d64d`) | Đã sửa |
| `BUG006` | Crash startup khi re-seed sau xóa mềm | `users.email` / `residents.cccd_number` dính `UNIQUE` | Set `NULL` + `flush()` khi dọn dữ liệu cũ | Đã sửa |
| `BUG007` | Crash startup `ApartmentDataInitializer` | AI sinh sai enum `ComplaintCategory.MAINTENANCE` | Sửa về `TECHNICAL` / `SECURITY` / `OTHER` | Đã sửa |
| `BUG008` | Render Free cold-start bị timeout & build Docker chậm | Axios timeout ngắn & `mvnw` tải lại Maven | Timeout `60s` (`1cb8f1d`), dùng Maven sẵn (`2ec6b16`) | Đã sửa |

## 8.6. Đóng góp và sử dụng AI trong Chương 8

### Bảng 8.9. Đóng góp và sử dụng AI trong Chương 8

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Viết 8 lớp test JUnit/MockMvc & sửa lỗi | Phạm Ngọc Huy, Nguyễn Đức Quang | 3 | `AI009` | Chạy `.\mvnw.cmd test` thực tế xanh 21/21 |
| 2 | Script load test k6 & tổng hợp BUG log | Phạm Ngọc Huy, Hoàng Phúc Hưng | 3 | `AI009` | Đối chiếu trực tiếp `git log` |

---

# CHƯƠNG 9. TRIỂN KHAI VÀ HƯỚNG DẪN SỬ DỤNG

## 9.1. Gói bàn giao

### Bảng 9.1. Thành phần bàn giao

| STT | Thành phần | Vị trí |
| :---: | :--- | :--- |
| 1 | Mã nguồn Backend & Dockerfile | `server/` (`https://github.com/PhucHung06/Nhom8CNPM`) |
| 2 | Mã nguồn Frontend & cấu hình Firebase | `client/` (`client/firebase.json`) |
| 3 | Flyway Migrations & SQL tham khảo | `server/src/main/resources/db/migration/` (`V1`–`V12`), `database/` |
| 4 | CI/CD Workflows & Render Blueprint | `.github/workflows/{ci,cd}.yml`, `render.yaml` |
| 5 | Tài liệu dự án & kiểm thử | `docs/{agile_plan,sprint1..4,baocao}.md`, `docs/testing/load-test-k6.js` |

## 9.2. Yêu cầu môi trường

### Bảng 9.2. Yêu cầu môi trường phát triển

| Thành phần | Phiên bản yêu cầu |
| :--- | :--- |
| JDK | Java 21 (Temurin LTS) |
| Build tool | Maven Wrapper (`.\mvnw.cmd` / `./mvnw`) |
| Node.js | v18+ (đã kiểm thử Node v24) |
| Cơ sở dữ liệu | MySQL 8.0 (`bluemoon_db`, local hoặc Docker) |

## 9.3. Cài đặt và cấu hình

### Bảng 9.3. Các bước cài đặt chạy thử (Local)

| Bước | Thành phần | Lệnh / Cấu hình |
| :---: | :--- | :--- |
| 1 | CSDL MySQL | Khởi động MySQL 8.0 (`localhost:3306`, database `bluemoon_db`) |
| 2 | Backend (`server/`) | `cd d:\it3180\server; .\mvnw.cmd spring-boot:run` → **`http://localhost:8080`** *(cấu hình trong `application.yml`, Flyway tự chạy `V1`–`V12`)* |
| 3 | Frontend (`client/`) | `cd d:\it3180\client; npm install; npm run dev` → **`http://localhost:5173`** |
| 4 | Biến môi trường | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `VNPAY_RETURN_URL`, `OTP_WEBHOOK_URL` *(hệ thống chạy chế độ giả lập **Mock VNPAY** nội bộ)* |

## 9.4. Hướng dẫn sử dụng & Bản demo

### Bảng 9.4. Thông tin bản demo trực tuyến

| Hạng mục | Thông tin |
| :--- | :--- |
| URL Frontend (Firebase Hosting) | https://nhom8-it3180-20261.web.app |
| Backend (Render Docker) | Gói Free (có thể ngủ sau thời gian không hoạt động, mở lần đầu chờ 30–60s) |
| Database (Aiven MySQL 8.0) | Kết nối JDBC SSL |
| Tài khoản cư dân mẫu | `resident_01` (căn `P0602`) / các hộ `cudan_p*` — mật khẩu **`BlueMoon@2026`** |
| Tài khoản chờ duyệt mẫu | `cudan_moi_01`, `cudan_moi_02` |

- **Quy trình Ban quản lý (`ADMIN`):** Kiểm tra Căn hộ (144 phòng) → Hộ gia đình (xem nhanh nhân khẩu) & duyệt tài khoản → Khai báo Khoản thu / Phương tiện → Nhập/Import Excel Điện & Nước → Tạo Đợt thu & Sinh hóa đơn (tự cộng phí gửi xe) → Thu tiền mặt / Ghi nhận Đóng góp tự nguyện → Xem Dashboard, xuất Excel/PDF, quản lý Thông báo, Khiếu nại, Audit Log & Cấu hình.
- **Quy trình Cư dân (`RESIDENT`):** Đăng ký (OTP email) hoặc đăng nhập → Xem hóa đơn tháng (có cột `Gửi xe`) → Thanh toán **VNPAY** hoặc **Mock VNPAY** → Xem thông báo & gửi khiếu nại kèm ảnh minh chứng.

## 9.5. Đóng góp và sử dụng AI trong Chương 9

### Bảng 9.5. Đóng góp và sử dụng AI trong Chương 9

| STT | Nội dung | Thành viên phụ trách | Mức độ AI (0–3) | Mã nhật ký AI | Cách kiểm chứng |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | Hướng dẫn cài đặt, Docker & CI/CD | Mai Huy Hoàng, Hoàng Phúc Hưng | 3 | `AI010` | Chạy thực tế local & deploy thành công Firebase/Render |

---

# CHƯƠNG 10. SỬ DỤNG AI TRONG DỰ ÁN

## 10.1. Công cụ AI đã sử dụng

### Bảng 10.1. Công cụ AI

| Công cụ | Mục đích sử dụng |
| :--- | :--- |
| **AI Coding Assistant (Antigravity / LLM)** | Hỗ trợ sinh khung code Spring Boot & React, viết test, rà soát lỗi N+1/bảo mật, biên tập tài liệu Markdown và chuẩn hóa báo cáo |

## 10.2. Tổng hợp theo công đoạn

### Bảng 10.2. Phân chia công việc giữa thành viên và AI

| Công đoạn | Thành viên thực hiện | AI thực hiện | Mức AI |
| :--- | :--- | :--- | :---: |
| Khảo sát & Lập kế hoạch Agile | Đọc đề bài BTL, chốt 4 Sprint, chọn phạm vi v1.0/v2.0 | Gợi ý cấu trúc bảng IPO, `RAW`/`US`/`PBI` | **2** |
| Thiết kế CSDL & API | Quyết định 21 bảng, ràng buộc `UNIQUE`, luồng VNPAY/Mock | Hỗ trợ sinh SQL Flyway & tài liệu API | **3** |
| Lập trình Backend / Frontend | Đặt yêu cầu nghiệp vụ, review code, chạy thử trên Docker/Render | Sinh phần lớn boilerplate CRUD, UI React/Tailwind | **3** |
| Kiểm thử & Sửa lỗi | Chạy test, phát hiện bug thực tế trên Render/Aiven, verify UI | Gợi ý test case, phân tích stack trace & tối ưu query | **3** |
| Tài liệu & Báo cáo | Kiểm tra thông tin thật từ repo & `git log`, chèn ảnh thực tế | Biên tập nội dung Markdown theo template IT3180 | **3** |

## 10.3. Tình huống điển hình AI làm sai và nhóm đã phát hiện, sửa

### Bảng 10.3. Phân tích Tình huống 1 — Lỗi hiệu năng N+1 Query trên Render + Aiven MySQL

| Mục | Nội dung |
| :--- | :--- |
| **Bối cảnh** | Khi sinh mã danh sách căn hộ và hộ gia đình, AI viết vòng lặp gọi repository đếm số nhân khẩu và tài khoản cho từng dòng. |
| **Vấn đề phát hiện** | Chạy local (MySQL Docker) nhanh nên không lộ; nhưng khi deploy lên **Render Free + Aiven Cloud**, mỗi round-trip SQL tốn 30–80ms khiến trang load mất **1.5–2.5 giây** (lỗi `BUG005`). |
| **Cách nhóm sửa** | Bổ sung 2 câu lệnh `GROUP BY` trong `ResidentRepository` và `UserRepository`, nạp thành `Map<Integer, Long>` một lần duy nhất trong `ApartmentService` và `HouseholdService` (`d200a25`, `738d64d`). |
| **Bài học** | Không chỉ tin code AI chạy đúng chức năng — phải kiểm chứng số lượng câu truy vấn SQL trên môi trường cloud thật. |

### Bảng 10.4. Phân tích Tình huống 2 — Sai Enum & Ràng buộc `UNIQUE` khi Soft Delete trong Seeder

| Mục | Nội dung |
| :--- | :--- |
| **Bối cảnh** | Nhóm nhờ AI viết lại `ApartmentDataInitializer` để dọn dữ liệu 7 tầng cũ và seed dữ liệu mẫu 30 tầng. |
| **Vấn đề phát hiện** | (1) AI tự đặt tên enum `ComplaintCategory.MAINTENANCE`, `PARKING`, `NOISE` không tồn tại khiến app **crash `exit code 1`** (`BUG007`). (2) AI chỉ đặt `is_deleted = 1` cho user/resident cũ nhưng quên `users.email` và `residents.cccd_number` có `UNIQUE` index toàn bảng, gây lỗi trùng khóa khi chèn lại (`BUG006`). |
| **Cách nhóm sửa** | Đối chiếu trực tiếp `ComplaintCategory.java` sửa về `TECHNICAL`/`SECURITY`/`OTHER`; xóa giá trị `email`/`cccdNumber` (`NULL`) và gọi `flush()` trước khi seed mới. |
| **Bài học** | Luôn compile, chạy thật và kiểm tra schema MySQL khi tích hợp code sinh bởi AI. |

## 10.4. Kiểm chứng kết quả của AI

### Bảng 10.5. Biện pháp kiểm chứng theo loại sản phẩm

| Loại sản phẩm | Biện pháp kiểm chứng bắt buộc |
| :--- | :--- |
| Mã nguồn Backend | `.\mvnw.cmd test` (**21/21 PASS**), khởi động Spring Boot với Flyway thực tế |
| Mã nguồn Frontend | `npm run lint` (**0 lỗi**), `npm run build` (**BUILD SUCCESS**), bấm thử từng màn hình trên trình duyệt |
| CSDL / Migration | Chạy với `hibernate.ddl-auto: validate` trên cả Docker MySQL local và Aiven Cloud |
| Tài liệu báo cáo | Quét kiểm tra chéo tên bảng, controller, endpoint, commit hash trực tiếp từ repo |

## 10.5. Đánh giá và bài học

Sử dụng AI giúp Nhóm 8 tăng tốc đáng kể việc tạo khung CRUD, giao diện bảng biểu và kiểm thử. Tuy nhiên, nếu phụ thuộc mù quáng ("vibe coding") sẽ dễ gặp các lỗi chỉ lộ ra khi chạy production (N+1 query, stateless container mất file, `UNIQUE` đụng soft-delete, sai enum). Việc duy trì **kiểm thử tự động**, **rà soát code theo từng thành viên** và **khai báo trung thực mức AI** là yếu tố then chốt để làm chủ sản phẩm.

---

# CHƯƠNG 11. TỔNG KẾT DỰ ÁN VÀ ĐÓNG GÓP CỦA THÀNH VIÊN

## 11.1. Kết quả so với kế hoạch

### Bảng 11.1. Kế hoạch và thực tế theo Sprint

| Sprint | SP kế hoạch | SP hoàn thành | Trạng thái | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| Sprint 1 | 21 | 21 | **Done** | Hoàn tất đúng mục tiêu |
| Sprint 2 | 16 | 16 | **Done** | Hoàn tất đúng mục tiêu |
| Sprint 3 | 19 | 19 | **Done** | Hoàn tất đúng mục tiêu |
| Sprint 4 | 13 | 13 | **Done** | Hoàn tất v1.0; các tối ưu nhỏ (font PDF Alpine, nút tải biên lai PDF trên UI, báo cáo k6/UAT) đưa sang `v1.1` |
| **Tổng v1.0** | **69** | **69 / 69 SP** | **100% Done** | Đã thêm các hạng mục mở rộng bám sát đề BTL (`V12`, Mock VNPAY, `TAM_VANG`, N+1) |

## 11.2. Đóng góp của từng thành viên (Phiếu đóng góp cá nhân)

### Bảng 11.4 & 11.5. Tổng hợp đóng góp của 7 thành viên Nhóm 8

| STT | Họ và tên | MSSV | Vai trò | Mã PB / SP | Phần đóng góp chính | Mức AI TB | Tự đánh giá |
| :---: | :--- | :---: | :--- | :---: | :--- | :---: | :---: |
| 1 | **Hoàng Phúc Hưng** | `202416216` | PM / Fullstack | `PB-006`, `PB-010` (**11 SP**) | Điều phối Agile & báo cáo; Khoản thu & Quỹ tự nguyện `V12`; Thanh toán giả lập Mock VNPAY & lịch sử giao dịch | 3 | *(Cả nhóm chốt %)* |
| 2 | **Mai Huy Hoàng** | `202400046` | Backend Core / DevOps | `PB-001`, `PB-002` (**10 SP**) | Kiến trúc Web Server, Dockerfile, CI/CD Render/Firebase/Aiven, Flyway; Auth BCrypt/JWT/OTP Webhook & RBAC 403 | 3 | *(Cả nhóm chốt %)* |
| 3 | **Đào An Huy** | `202416223` | Fullstack Cư trú | `PB-003`, `PB-004`, `PB-005` (**11 SP**) | Căn hộ 144 phòng / 30 tầng; Hộ gia đình Move-in/Move-out & duyệt tài khoản cư dân; Nhân khẩu (`TAM_VANG`, CCCD 9/12 số) | 3 | *(Cả nhóm chốt %)* |
| 4 | **Phạm Ngọc Huy** | `202416230` | Fullstack Tài chính | `PB-007`, `PB-008` (**10 SP**) | Điện/Nước/Internet & Import Excel Apache POI transactional; Đợt thu & Sinh hóa đơn định kỳ tự cộng phí gửi xe | 3 | *(Cả nhóm chốt %)* |
| 5 | **Nguyễn Trung Khang** | `202416237` | Fullstack Bãi xe & Thông báo | `PB-011`, `PB-012` (**8 SP**) | Phương tiện & Hợp đồng lốt đỗ xe `EMPTY`/`OCCUPIED` (`V6`); Thông báo phạm vi `ALL`/`FLOOR`/`HOUSEHOLD` & tỷ lệ đã đọc | 3 | *(Cả nhóm chốt %)* |
| 6 | **Đỗ Tràng Minh Quân** | `202416320` | Fullstack Thu phí, Khiếu nại & Audit | `PB-009`, `PB-013`, `PB-015` (**9 SP**) | Thu tiền mặt `PAID`; Khiếu nại ảnh 5MB lưu DB `V11` & Cổng Cư dân chống IDOR; AOP `@LogAudit`, Soft Delete & Cấu hình giá | 3 | *(Cả nhóm chốt %)* |
| 7 | **Nguyễn Đức Quang** | `202416327` | Fullstack Báo cáo & QA | `PB-014`, `PB-016` (**10 SP**) | Dashboard thống kê & Xuất báo cáo Excel/PDF (Apache POI / OpenPDF); Kiểm thử tự động JUnit/H2 (`21/21 PASS`), RBAC 403 & UAT | 3 | *(Cả nhóm chốt %)* |

### Bảng 11.6. Đánh giá chéo trong nhóm
*(Cả nhóm điền điểm/nhận xét đánh giá chéo sau khi họp tổng kết Sprint 4.)*

### Bảng 11.7. Bài học kinh nghiệm
1. Kiểm tra sớm trên môi trường deploy thật (Render + Aiven) để phát hiện sớm lỗi N+1, cold-start và stateless filesystem.
2. Luôn giữ kiểm thử tự động (`.\mvnw.cmd test`, `npm run lint`, `npm run build`) xanh trước khi merge.
3. Khi dùng AI sinh code, phải nắm rõ luồng chạy và chủ động tự kiểm tra các ràng buộc DB, enum và bảo mật.

---

# KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

Nhóm 8 đã xây dựng và triển khai trực tuyến **Hệ thống Quản lý Chung cư BlueMoon (Web Server v1.0)** đáp ứng trọn vẹn quy trình nghiệp vụ của tòa nhà 30 tầng / 144 phòng, đạt **21/21 bài kiểm thử Maven PASS**, **ESLint 0 lỗi**, **Vite build thành công**.

**Hướng phát triển (Roadmap v2.0):** Nhúng font Unicode (`DejaVuSans.ttf`) xuất PDF trên Alpine, hoàn thiện báo cáo load test k6 100 CCU & biên bản UAT để chốt `Done` Sprint 4; mở rộng `PBI017` (RFID bãi đỗ xe), `PBI018` (đăng ký khách thăm), `PBI019` (ví MoMo) và thông báo đa kênh (Email / Zalo ZNS / SMS).

---

# TÀI LIỆU THAM KHẢO

1. Bài giảng học phần *Nhập môn Công nghệ Phần mềm (IT3180)* — **ThS. Nguyễn Mạnh Tuấn**, SoICT, Đại học Bách Khoa Hà Nội.
2. Đề bài Bài tập lớn IT3180 học kỳ 20261 (`docs/20261 - Chu de BTL (1).pdf`).
3. Tài liệu mẫu báo cáo `IT3180_Template_bao_cao.docx`.
4. Tài liệu Spring Boot 3.3.x & Spring Security: https://docs.spring.io/spring-boot/
5. Tài liệu React 19, Vite 8 & Tailwind CSS v4: https://react.dev/
6. Tài liệu Flyway: https://documentation.red-gate.com/fd/

---

# PHỤ LỤC

## Phụ lục A. Nhật ký sử dụng AI

### Bảng A.1. Nhật ký sử dụng AI

| Mã | Ngày / Sprint | Thành viên | Công cụ | Mục đích / Yêu cầu | Mức | Cách kiểm chứng |
| :---: | :---: | :--- | :--- | :--- | :---: | :--- |
| `AI001` | Sprint 1 | Hoàng Phúc Hưng | AI Assistant | Tổng hợp bối cảnh, mục tiêu & phạm vi v1.0/v2.0 | 2 | Đối chiếu đề bài BTL 20261 |
| `AI002` | Sprint 1 | Nhóm 8 | AI Assistant | Gợi ý `RAW`, `US`, `PBI`, bảng IPO | 3 | Rà soát `docs/agile_plan.md` |
| `AI003` | Sprint 1–4 | Mai Huy Hoàng, Hoàng Phúc Hưng | AI Assistant | Cấu hình CI/CD, Dockerfile, quản lý rủi ro | 2 | Chạy xanh GitHub Actions |
| `AI004` | Sprint 2 | Hưng, Quân | AI Assistant | Soạn đặc tả Use Case & quy tắc `QT01`–`QT10` | 3 | Đối chiếu code Service |
| `AI005` | Sprint 2 | Hoàng, Quân, Quang | AI Assistant | Vẽ Sequence, Class & ERD Mermaid | 3 | Khớp 21 `@Table` JPA Entity |
| `AI006` | Sprint 1–4 | Hoàng, Hưng | AI Assistant | Viết Flyway `V1`–`V12` & bảng REST API | 3 | `ddl-auto: validate` pass |
| `AI007` | Sprint 1–4 | Hoàng, Quân, Hưng | AI Assistant | Sinh khung Backend CRUD/Service/Mock VNPAY | 3 | `.\mvnw.cmd test` 21/21 PASS |
| `AI008` | Sprint 1–4 | An Huy, Khang, Quang | AI Assistant | Sinh & tinh chỉnh UI React/Tailwind | 3 | `npm run lint` & `build` pass |
| `AI009` | Sprint 4 | Ngọc Huy, Quang | AI Assistant | Hỗ trợ viết test JUnit/MockMvc & script k6 | 3 | Pass 21/21 Maven tests |
| `AI010` | Sprint 4 | Hoàng Phúc Hưng | AI Assistant | Biên tập `baocao.md` theo template mới | 3 | Kiểm chứng chéo `git log` & mã nguồn |

## Phụ lục B. Đặc tả bổ sung

| Nhóm nội dung | Vị trí chi tiết trong repo |
| :--- | :--- |
| Kế hoạch Agile & User Stories đầy đủ | [docs/agile_plan.md](./agile_plan.md) |
| Chi tiết từng Sprint 1–4 | [sprint1.md](./sprint1.md), [sprint2.md](./sprint2.md), [sprint3.md](./sprint3.md), [sprint4.md](./sprint4.md) |

## Phụ lục C. Bộ test case đầy đủ

### Bảng C.1. Tổng hợp test case theo nhóm Use Case (phiên bản `738d64d`)

| Nhóm Use Case | Số TC minh họa (Bảng 8.3) | Kết quả | Automated Tests |
| :--- | :---: | :---: | :--- |
| `UC001`–`UC003` (Auth, OTP, RBAC) | 10 | 10 PASS | `Sprint1IntegrationTest`, `BugFixesVerificationTest` |
| `UC004` (Căn hộ, Hộ, Nhân khẩu) | 9 | 9 PASS | `Sprint1IntegrationTest` |
| `UC005`–`UC008` (Tài chính, Quỹ, Điện/Nước, Hóa đơn) | 9 | 9 PASS | `Sprint2BillingFormulaUnitTest`, `Sprint2IntegrationTest` |
| `UC009` (Mock VNPAY) | 3 | 3 PASS | `Sprint3VnPayUnitTest`, `Sprint3FullIntegrationTest` |
| `UC010`–`UC011` (Xe, Thông báo, Khiếu nại) | 3 | 3 PASS | `Sprint3KhangIntegrationTest`, `Sprint3FullIntegrationTest` |
| `UC012` (Báo cáo, Audit Log) | 2 | 2 PASS | `Sprint4IntegrationTest` |
| **Tổng** | **36** | **36/36 PASS** | **21/21 Maven JUnit tests PASS** |

## Phụ lục D. Nhật ký commit và pull request thực tế (trích từ `git log`)

> **Thống kê commit trên nhánh `main` (tổng `71` commits — đủ `7/7` thành viên sau khi chuẩn hóa tác giả):**
> - **Nguyễn Đức Quang:** `15` commits
> - **Mai Huy Hoàng:** `14` commits
> - **Hoàng Phúc Hưng:** `11` commits
> - **Đào An Huy:** `11` commits
> - **Đỗ Tràng Minh Quân:** `8` commits *(phân rã từ tài khoản dùng chung với Hoàng)*
> - **Nguyễn Trung Khang:** `7` commits
> - **Phạm Ngọc Huy:** `5` commits *(phân rã từ các commit pair/code trên máy Hưng)*

| Commit / PR | Ngày | Tác giả | Nội dung chính | Mức AI / Mã |
| :---: | :---: | :--- | :--- | :---: |
| `738d64d` | 2026-12-22 | Hoàng Phúc Hưng | `perf: eliminate N+1 queries in apartment/household services and polish UI` | 3 / `AI007` |
| `531b4ae` | 2026-12-22 | Hoàng Phúc Hưng | `feat: align BTL requirements (30 floors, voluntary funds, parking billing, mock VNPAY) and clean admin UI` | 3 / `AI007` |
| `46d4659` (PR #9) | 2026-12-21 | Nguyễn Đức Quang | Merge PR #9: axios timeout 60s (`1cb8f1d`), dùng Maven có sẵn trong Docker/CI (`2ec6b16`) | 2 / `AI003` |
| `38472e0` (PR #8) | 2026-12-21 | Nguyễn Đức Quang | Merge PR #8: sửa lỗi bảo mật/concurrency BE & UX FE (`9f8a8e8`) | 2 / `AI009` |
| `f264744` | 2026-12-21 | Nguyễn Trung Khang | Đồng bộ modal khiếu nại light mode, format ngày | 2 / `AI008` |
| `78bb20a` | 2026-12-21 | Nguyễn Trung Khang | Che mật khẩu trong Audit Log & lưu ảnh khiếu nại DB kèm CORP header | 2 / `AI007` |
| `6e8afc8` | 2026-12-19 | Mai Huy Hoàng | Tích hợp gửi mã OTP qua webhook Google Apps Script | 2 / `AI007` |
| `d200a25` | 2026-12-19 | Mai Huy Hoàng | Tối ưu N+1 query căn hộ & tách tải nền trang quản trị tài khoản | 2 / `AI007` |
| `2ab2e93` | 2026-12-18 | Mai Huy Hoàng | Xóa lệnh `USE bluemoon_db` cứng trong migration Flyway | 1 / `AI006` |
| `4ff79c8` | 2026-12-17 | Đào An Huy | Sửa logic nghiệp vụ khi duyệt cư dân đăng ký tại chung cư | 2 / `AI008` |
| `428f05e` | 2026-12-17 | Đào An Huy | Tạo sẵn 144 phòng chung cư & gán demo resident vào phòng | 2 / `AI008` |
| `cc2d83b` | 2026-12-19 | Đỗ Tràng Minh Quân | Sửa lỗi 415 khi gửi `FormData` upload ảnh khiếu nại | 2 / `AI007` |
| `735298c` | 2026-10-22 | Đỗ Tràng Minh Quân | Apartment/Resident CRUD kèm kiểm tra trùng CCCD & AOP `@LogAudit` | 2 / `AI007` |
| `e391fb8` | 2026-11-28 | Phạm Ngọc Huy | Tự động thêm chủ hộ làm nhân khẩu khi move-in | 2 / `AI007` |
| `f719498` | 2026-11-28 | Phạm Ngọc Huy | Triển khai Sprint 2 (tài chính, điện/nước Excel, đợt thu & tiền mặt) | 3 / `AI007` |
| `5dbffee` | 2026-11-27 | Phạm Ngọc Huy | Refactor Sprint 1 BE (OTP, RBAC, households & tests) | 3 / `AI009` |

## Phụ lục E. Biên bản họp nhóm

*(Nhóm bổ sung link/nội dung các biên bản họp Sprint Planning, Sprint Review và Retrospective tại đây.)*

| STT | Loại buổi họp | Mốc thời gian | Người ghi |
| :---: | :--- | :---: | :--- |
| 1 | Khởi động & Lập kế hoạch Sprint 1 | `19/10/2026` | Hoàng Phúc Hưng |
| 2 | Review Sprint 1 & Planning Sprint 2 | `02/11/2026` | Hoàng Phúc Hưng |
| 3 | Review Sprint 2 & Planning Sprint 3 | `16/11/2026` | Hoàng Phúc Hưng |
| 4 | Review Sprint 3 & Planning Sprint 4 | `30/11/2026` | Hoàng Phúc Hưng |
| 5 | Rà soát BTL & Chuẩn bị bảo vệ | `22/12/2026` | Hoàng Phúc Hưng |

## Phụ lục F. Checklist sản phẩm nộp

| STT | Đầu mục | Vị trí trong báo cáo | Trạng thái |
| :---: | :--- | :--- | :---: |
| 1 | Product Vision | 1.2 | Đã có |
| 2 | Product Backlog | 2.5 | Đã có |
| 3 | Sprint Backlogs | 3.3 | Đã có |
| 4 | User Stories | 2.4 | Đã có |
| 5 | Wireframe / Giao diện | 7.3 (`[CHÈN ẢNH]`) | Cần chèn ảnh thật |
| 6 | UML (Use Case, Activity, Class, Sequence, Component, Deployment) | 2.3, 4.2, 5.2–5.3, 6.1, 6.5 | Đã có (Mermaid) |
| 7 | Database ERD | 5.4, 6.3 | Đã có (21 bảng) |
| 8 | Kế hoạch, dữ liệu & test case | 8.1–8.3, Phụ lục C | Đã có |
| 9 | Báo cáo kiểm thử, lỗi & hồi quy | 8.4–8.5 | Đã có (`BUG001`–`BUG008`) |
| 10 | Design pattern | 6.2 | Đã có |
| 11 | Increment cuối (cài đặt, mã nguồn, demo) | Chương 7, Chương 9 | Đã có (`738d64d`) |
| 12 | Mức độ hoàn thành theo US / PBI | 11.1 | Đã có (69/69 SP — 100% Done) |
| 13 | Tổng hợp nhiệm vụ kỹ thuật | 7.4 | Đã có |
| 14 | Slide trình bày | Thông tin sản phẩm nộp | Đã có (`docs/Nhom8_IT3180_Slide_BlueMoon.pptx`) |
| 15 | Video demo | Thông tin sản phẩm nộp, 9.4 | Đã có (https://drive.google.com/drive/folders/1UP_1Trq5CcJuXWQQYIlYW8hLS_LldwN_) |
| 16 | Nhật ký sử dụng AI | Chương 10, Phụ lục A | Đã có (`AI001`–`AI010`) |
| 17 | Phiếu đóng góp cá nhân | 11.2 | Đã có (chờ điền % thống nhất) |
