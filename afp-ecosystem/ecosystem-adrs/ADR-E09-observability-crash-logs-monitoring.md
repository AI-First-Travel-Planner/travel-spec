# ADR-E09: Quan sát vận hành — crash reporting, log, giám sát (GĐ1 không analytics)

**Status**: Accepted (Sang duyệt 26/10/2026) · **Scope**: afp-app (crash) · afp-backend (log, metric, cảnh báo, uptime) · Data safety · chính sách quyền riêng tư
**Người quyết**: Bình (P2) + Nhi (P3) · **Đối trọng**: Sang (P1) + agent `Backend Architect` / `Mobile Release Engineer` · **Chặn**: FL-32 (NFR-ATP-10, 11, 12) · AC-F37.5 · khai Data safety lần đầu trước khi mở closed testing

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Liên quan: ADR-E01 (SDK app), E02 (hạ tầng VPS + Docker Compose; sửa 26/10/2026 theo Decision 4 của E02, ADR còn `Proposed` nên sửa tại chỗ), E03 (bản ghi chạy AI), E10 (CI tải mapping, kiểm phụ thuộc).

## Context

- **GĐ1 không thu dữ liệu phân tích sử dụng**; Data safety khai nhật ký lỗi (DECISIONS 23/10/2026 v1.6; OQ-17 đóng; AC-F37.5).
- Đo NFR: thao tác thường p95 < 2 giây (NFR-ATP-10), tạo lịch trình p95 < 60 giây (NFR-ATP-11) — đo 100 lần ở nhóm Hoàn thiện, cách đo còn mở (OQ-15); sẵn sàng ≥99,5%/tháng **đo từ tháng đầu sau khi công khai** (NFR-ATP-12, G-05) ⇒ cần giám sát uptime từ trước công khai để có số liệu.
- Không log mật khẩu, token, email, vị trí, nội dung prompt có dữ liệu người dùng (rule 02 backend); NFR-ATP-01 đo cả "công cụ báo lỗi"; `afp-app/docs/specs/TEST_PLAN.md`: crash report không chứa dữ liệu cá nhân.
- Nhật ký xoá trong tối đa 30 ngày sau khi xoá tài khoản (NFR-GD1-05, Q-25, BRULE-ATP-42). Audit trail mở (OQ-16).
- Closed testing và đơn production: theo dõi crash, ANR trong 14 ngày; Android vitals của Play.
- Hạ tầng backend trên một VPS + Docker Compose (chuyển sang Google Cloud sau), app có Firebase (ADR-E02, E06).
- PRD-GD1 §8.3 và `ECOSYSTEM-PRD.md` §1: dịch vụ ngoài chỉ gọi từ Backend, **trừ đăng nhập Google và bản đồ hiển thị phía App — chốt ở ADR-E**. SDK crash phía app là một ngoại lệ thứ ba, chưa có trong danh sách đó.

## Options

**Crash phía app**

| Tiêu chí | A. Firebase Crashlytics (không kèm Analytics) | B. Sentry (app + backend) | C. Chỉ Android vitals của Play Console |
|---|---|---|---|
| Đáp ứng FL/NFR | Crash, ANR, lỗi không gây crash (cả lỗi Dart); giải mã stack bằng mapping R8 + symbol Dart | Như A + gom lỗi backend chung một chỗ | Chỉ có số liệu tổng, stack hạn chế, trễ — không đủ để sửa nhanh trong 14 ngày |
| Kịp lịch GĐ1 | Kịp — cùng dự án Firebase đã có (ADR-E06) | Kịp | Không cần làm gì |
| Team đã quen | Phổ biến trên Android | Phổ biến | — |
| Rủi ro khoá nhà cung cấp | Trung bình | Trung bình (có bản tự vận hành) | — |
| Quyền riêng tư / Data safety | Thêm Google là bên nhận nhật ký lỗi + mã cài đặt; không kéo Analytics nếu không khai báo phụ thuộc đó | Thêm một bên mới (Sentry) | Không thêm bên nào |
| Cách thử nhanh (spike ≤4h) | Gây crash thử trên bản release đã minify, thấy stack đã giải mã | Tương tự | — |

**Log, metric, cảnh báo phía backend**

| Tiêu chí | A. Cloud Logging + Cloud Monitoring (uptime check, cảnh báo) + Error Reporting | B. Ngăn xếp tự dựng (Grafana, Loki, Prometheus) | C. SaaS quan sát riêng | D. Tối giản trên VPS: log JSON ra stdout + Actuator/Micrometer + dịch vụ kiểm uptime bên ngoài |
|---|---|---|---|---|
| Đáp ứng | Đủ cho GĐ1; log JSON từ stdout của Cloud Run vào thẳng | Đủ, phải vận hành | Đủ, thêm một bên nhận log | Đủ cho GĐ1: log, metric p95, cảnh báo cơ bản; ít thành phần nhất |
| Giữ log | Bucket mặc định giữ 30 ngày ⇒ khớp NFR-GD1-05 | Tự cấu hình | Tuỳ | Docker log driver `json-file` xoay vòng theo kích thước + cron xoá file >30 ngày ⇒ khớp NFR-GD1-05 |
| Kết luận | Dùng khi chuyển sang Google Cloud | Không kịp | Không cần | **Chọn** (đề xuất, Sang xác nhận) |

## Decision

**1. App — Firebase Crashlytics (phương án A), không có SDK analytics:**
   - Chỉ khai báo plugin `firebase_crashlytics` (ADR-E01); **cấm** plugin `firebase_analytics`, thư viện Android `firebase-analytics`, `play-services-measurement*`, SDK quảng cáo. Lỗi Dart bắt qua `FlutterError.onError` + `PlatformDispatcher.onError`. CI kiểm danh sách phụ thuộc và merged manifest (ADR-E10); không có quyền `AD_ID`.
   - Tắt thu thập ở flavor `dev`; bật ở `staging`, `prod`. Mapping R8 và symbol Dart (`--split-debug-info`) tải lên mỗi bản release (ADR-E10).
   - **Không** gọi `setUserId`, không ghi email, token, nội dung chuyến đi vào log hay custom key ⇒ báo cáo crash không gắn với tài khoản, không phải "nhật ký của tài khoản" cần xoá theo BRULE-ATP-42. Custom key được phép: tên màn, `X-Correlation-Id` của request gần nhất, flavor, `versionCode`.
   - Theo dõi thêm Android vitals trên Play Console trong closed testing.

**2. Backend — tối giản trên VPS (phương án D):** log JSON ra stdout, Docker lưu `json-file` có xoay vòng; metric qua Spring Actuator + Micrometer (endpoint metric chỉ mở trong mạng nội bộ của Compose, không công khai); uptime và cảnh báo bằng một dịch vụ kiểm uptime bên ngoài gọi `GET /healthz` (nhà cung cấp chưa chọn ⏳ OQ mới; đây là một bên nhận dữ liệu thêm, không chứa PII). Khi chuyển sang Google Cloud thì dùng phương án A (Cloud Logging + Cloud Monitoring + Error Reporting) bằng ADR mới. Các mục dưới đây giữ nguyên, trừ chỗ ghi khác:
   - **Log có cấu trúc** (JSON, một dòng một sự kiện): `timestamp`, `level`, `correlationId`, `route`, `status`, `latencyMs`, `accountId` (UUIDv7 nội bộ, không email), `jobId`, `errorCode` (mã ổn định theo `_conventions.md` §3). Bộ lọc tự động xoá trường `password`, `token`, `email`, `Authorization`; không ghi body của route đăng ký, đăng nhập, đặt lại mật khẩu (ADR-E06). Không ghi prompt và đầu ra AI vào log (chúng nằm ở bản ghi chạy AI trong CSDL — ADR-E03).
   - Giữ log **30 ngày** (cron xoá file log Docker cũ hơn 30 ngày; không giữ bản sao lâu hơn). Log trên VPS mất nếu máy hỏng; chấp nhận ở GĐ1.
   - **Metric:** p50/p95 độ trễ theo route (NFR-ATP-10); thời gian job tạo lịch trình theo bước — truy xuất ứng viên, gọi AI, tuyến, xếp giờ + kiểm, chi phí (NFR-ATP-11); tỷ lệ lỗi và độ trễ gọi AI, Routes, email; độ sâu và tuổi job cũ nhất trong hàng đợi; tỷ lệ đầu ra AI sai schema và tỷ lệ ID ngoài danh sách (ADR-E03 M1, M2).
   - **Uptime:** dịch vụ kiểm uptime bên ngoài (phải kiểm từ ngoài VPS, vì giám sát ngay trên máy sẽ chết cùng máy) gọi `GET /healthz` của prod mỗi 1 phút từ nhiều vùng, bắt đầu từ ngày mở closed testing — số liệu này là cơ sở báo cáo NFR-ATP-12 sau khi công khai.
   - **Cảnh báo** (gửi email nhóm + kênh chat của đội; ngưỡng là đề xuất, chốt cùng OQ-16):

     | Cảnh báo | Ngưỡng đề xuất |
     |---|---|
     | Uptime `/healthz` lỗi | 2 lần kiểm liên tiếp |
     | Tỷ lệ 5xx | >2% trong 15 phút |
     | p95 job tạo lịch trình | >60 giây trong 1 giờ |
     | Lỗi gọi AI | >20% trong 15 phút |
     | Job cũ nhất trong hàng đợi | >2 phút |
     | Gửi email thất bại | >5 thư trong 1 giờ |

   - Truy vết phân tán (OpenTelemetry → Cloud Trace) **chưa bật** ở GĐ1; `correlationId` xuyên App → API → job nền (cùng tiến trình, truyền qua MDC khi giao việc cho thread pool) là đủ.
   - **Người trực:** lịch trực theo ngày cho cửa sổ Google xét đơn (P2 lập, P1 duyệt).

**3. Không analytics phía máy chủ:** không gắn sự kiện hành vi người dùng; metric chỉ ở mức vận hành (đếm, độ trễ, lỗi). Báo cáo F-GD1-40 là dữ liệu chức năng, không phải analytics.

## Consequences

- Tốt: đủ số liệu để sửa lỗi trong 14 ngày closed testing và đo NFR-ATP-10, 11, 12; log tự hết hạn đúng 30 ngày; crash không gắn tài khoản nên xoá tài khoản không cần dọn công cụ báo lỗi.
- Phải chấp nhận: Crashlytics không có breadcrumb tự động khi không có Analytics — bù bằng custom key `correlationId`.
- Phải chấp nhận: báo cáo crash lưu ở Google theo chu kỳ của dịch vụ (dài hơn 30 ngày) — chấp nhận vì không chứa định danh tài khoản; ghi rõ trong chính sách quyền riêng tư.

| Hệ / mục | Hệ quả |
|---|---|
| App | Rule 02 dòng "Crash / analytics" ⇒ "Firebase Crashlytics — không analytics"; seam khởi tạo trong `core`; TEST_PLAN thêm kiểm crash report không chứa PII |
| Backend | Logger JSON + bộ lọc trường nhạy cảm; metric và cảnh báo dựng bằng mã hạ tầng (ADR-E10); `/healthz` |
| Contract | `X-Correlation-Id` đã có (`_conventions.md` §5) — không đổi |
| Data safety | Thu thập: nhật ký sự cố, dữ liệu chẩn đoán, mã định danh thiết bị/cài đặt do Crashlytics thu (đối chiếu công bố dữ liệu của Firebase khi khai); mục đích: phân tích sự cố, ổn định ứng dụng; chia sẻ: Google (Firebase); **không** khai "phân tích sử dụng" |

- Ngoại lệ "App gọi thẳng dịch vụ ngoài": ADR này đề xuất thêm **Firebase Crashlytics** vào danh sách ngoại lệ của `ECOSYSTEM-PRD.md` §1 / PRD-GD1 §8.3 (cùng Firebase Auth SDK ở ADR-E06). Khi Accepted, BA cập nhật câu chữ hai tài liệu đó (ADR không sửa PRD).
- Việc phát sinh: TASK `foundation` logger + `/healthz` + uptime check (nhóm Nền); TASK khởi tạo Crashlytics trong bản khung trước khi mở closed testing; dashboard p95 cho đo ở nhóm Hoàn thiện.

## Câu hỏi mở

- OQ-15 (mở): bộ thao tác và cấu hình môi trường đo p95 — metric ở mục 2 là nơi lấy số.
- OQ-16 (mở): audit trail (xoá tài khoản, đặt lại mật khẩu, yêu cầu xoá qua web) — đề xuất ghi sự kiện không PII vào bảng riêng giữ ≤30 ngày; ngưỡng cảnh báo chốt cùng OQ-16.
- Vùng lưu log và báo cáo crash ngoài Việt Nam: Sang chốt 26/10/2026 không bị ràng buộc dữ liệu trong nước (ADR-E02, Q-19 chỉ theo dõi); không cần OQ mới cho việc này.
- **Cần OQ mới:** chọn dịch vụ kiểm uptime bên ngoài (và kênh nhận cảnh báo); Sang xác nhận phương án D.

## Revisit khi

- Chủ dự án quyết thu analytics (GĐ2 trở đi hoặc sau 1 tháng vận hành cho KPI Q-28) ⇒ ADR mới + cập nhật Data safety trước bản đó.
- Lượng log hoặc metric vượt khả năng xem nhanh của đội ⇒ bật truy vết phân tán.
- Crash-free dưới mức ngưỡng dừng rollout (chốt trước khi nộp production).
