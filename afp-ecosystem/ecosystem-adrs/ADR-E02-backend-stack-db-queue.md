# ADR-E02: Stack máy chủ, cơ sở dữ liệu, hàng đợi job, hạ tầng triển khai và scheme API

**Status**: Proposed · **Scope**: afp-backend · `api-contracts/_conventions.md` §2, §6 · trang web xoá tài khoản + chính sách · Data safety
**Người quyết**: Bình (P2) · **Đối trọng**: Nhi (P3) + agent `Backend Architect` · **Chặn**: mọi TASK afp-backend · `_conventions.md` §2 (đang `⏳ quyết-định-tạm`) · F-GD1-09, 36 (S0)

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Liên quan: ADR-E03 (AI), E04 (dữ liệu địa điểm), E06 (xác thực), E07 (mock-first), E09 (quan sát), E10 (môi trường, CI/CD).

## Context

- Backend sở hữu tài khoản, chuyến đi, lập lịch, xếp hạng, chi phí, dữ liệu địa điểm, xoá dữ liệu và **trang web** xoá tài khoản + chính sách (`ECOSYSTEM-PRD.md` §1–2; DECISIONS 23/10/2026 "trang web xoá tài khoản thuộc lane backend").
- Tạo lịch trình p95 < 60 giây (NFR-ATP-11), thao tác thường p95 < 2 giây (NFR-ATP-10), sẵn sàng ≥99,5%/tháng sau khi công khai (NFR-ATP-12). Thao tác chạy lâu mặc định `202` + `jobId` (`_conventions.md` §6).
- Tính hợp lệ phương án do **bộ kiểm tất định** của Backend quyết (R-06; rule `07-ai-project.md`); dữ liệu địa điểm có toạ độ, giờ mở cửa nhiều ca, thời lượng có thể thiếu (PRD-GD1 §9; `_conventions.md` §4 "không dùng 0 thay cho không biết").
- Gửi lại không tạo bản trùng (R-04, NFR-GD1-06); sửa từ hai thiết bị báo xung đột, không ghi đè (OQ-25, AC-F28.9). Mỗi người chỉ thấy dữ liệu của mình (R-03, NFR-GD1-03).
- Xoá tài khoản: dữ liệu đang dùng xoá ngay; **bản sao lưu và nhật ký xoá trong tối đa 30 ngày** (NFR-GD1-05, Q-25 đóng 23/10/2026, BRULE-ATP-42); không khôi phục theo yêu cầu (OQ-11). Xoá qua web xử lý tay ≤7 ngày (DECISIONS v1.3, AC-F09.5).
- RPO/RTO, audit trail, giới hạn tải còn mở (OQ-16 → NFR-GD1-04, 07, 08).
- Đường dẫn `/api/{surface}/v1/{domain}/{resource}` đang là quyết định tạm, chờ ADR này (`_conventions.md` §2).
- Team 4 người + agent AI; Backend TL Bình (P2), Backend dev Bichla (P4) phụ trách AI và dữ liệu (`docs/specflow/ROLES-AND-AGENTS.md`). Lịch S0 23–25/10: scaffold 2 hệ chạy.

## Options

**Kiến trúc và ngôn ngữ**

| Tiêu chí | A. Modular monolith TypeScript (API + worker cùng mã) | B. Microservices | C. Serverless + kho tài liệu (Firestore) | D. BaaS Postgres (Supabase) + hàm |
|---|---|---|---|---|
| Đáp ứng FL/NFR | Đủ: module khớp rule 03 backend; job dài chạy ở worker | Đủ nhưng thừa | Job dài, truy vấn không gian, bộ kiểm phức tạp khó; giới hạn thời gian hàm | Có Postgres + PostGIS; logic pipeline vẫn cần dịch vụ riêng |
| Kịp lịch S0–S3 | Kịp — một repo, một image | Không kịp với 2 người backend | Nhanh lúc đầu, chậm ở pipeline AI | Kịp phần CRUD, phần còn lại như A |
| Team đã quen | TypeScript phổ biến; chưa xác nhận | — | — | — |
| Rủi ro khoá nhà cung cấp | Thấp — container chạy được ở nhiều nơi | Thấp | Cao | Trung bình |
| Quyền riêng tư / Data safety | Một kho dữ liệu, xoá theo một khoá tài khoản | Dữ liệu rải nhiều kho, xoá khó | Thêm một bên xử lý | Thêm một bên xử lý |
| Cách thử nhanh (spike ≤4h) | Scaffold + `/healthz` + 1 job pg-boss + 1 truy vấn PostGIS | — | — | — |

**Hàng đợi job**

| Tiêu chí | A. Trên PostgreSQL (pg-boss) | B. Redis + BullMQ | C. Cloud Tasks / Pub/Sub |
|---|---|---|---|
| Đáp ứng | Đủ cho tải GĐ1; ghi job cùng giao dịch với chuyến đi | Đủ, thông lượng cao hơn | Đủ; đẩy HTTP vào worker |
| Thành phần thêm | Không | Thêm Redis phải vận hành, sao lưu | Thêm dịch vụ đám mây, khoá nền tảng |
| Thử nhanh | Có trong spike A | — | — |

**Hạ tầng triển khai**

| Tiêu chí | A. Google Cloud: Cloud Run + Cloud SQL PostgreSQL (PostGIS) | B. Một VPS + Docker Compose | C. PaaS khác (Render, Railway, Fly…) | D. Đám mây đặt tại Việt Nam |
|---|---|---|---|---|
| 99,5%/tháng | Dịch vụ quản lý, tự khởi động lại, sao lưu tự động | Tự lo HA, sao lưu, vá OS | Tuỳ nhà cung cấp | Tuỳ nhà cung cấp |
| Chung nền với Firebase (ADR-E06, E09) | Cùng dự án Google ⇒ IAM, bí mật một chỗ | Không | Không | Không |
| Vùng dữ liệu | Gần nhất là Singapore (`asia-southeast1`) — dữ liệu ra nước ngoài | Tuỳ chọn | Tuỳ chọn | Trong nước |
| Thử nhanh | Deploy image mẫu lên Cloud Run staging | — | — | — |

## Decision

1. **Kiến trúc A — modular monolith TypeScript.** Node.js **24 LTS**, TypeScript `strict`, framework **NestJS** (module NestJS = module trong rule 03 backend: `account`, `trip`, `planner`, `costing`, `place`, `routing`, `itinerary`, `web`, `integrations`; DI giúp đổi adapter thật/mock theo ADR-E07). Validation request và đầu ra AI bằng **Zod**. Một image, hai vai chạy:
   - `api`: HTTP cho surface `app` và `web` (trang web dựng phía máy chủ, HTML tối giản, tiếng Việt — F-GD1-09, 36; trang xác minh email và đặt lại mật khẩu — AC-F02.7, AC-F05.6).
   - `worker`: job tạo lịch trình, gửi email, việc định kỳ (hết hạn yêu cầu xoá qua web, dọn phương án chờ chọn, dọn bản ghi khoá idempotency).
2. **CSDL: PostgreSQL 16+ với PostGIS**, truy cập bằng **Drizzle ORM** + drizzle-kit, migration forward-only (kiểu `geometry`/`geography` của PostGIS dùng trực tiếp; Prisma yếu ở phần này). ID UUIDv7 (`_conventions.md` §4). Dữ liệu thiếu lưu `NULL` + cột trạng thái, không lưu 0.
3. **Hàng đợi A — pg-boss** trên cùng Postgres. Một chuyến đi tối đa một job tạo lịch trình đang chạy (AC-F14.6); trạng thái job lưu bền để mở lại thấy được (AC-F14.8).
4. **Hạ tầng A — Google Cloud**, vùng `asia-southeast1`: Cloud Run (`api` tự co giãn, `worker` luôn có ≥1 instance và CPU luôn cấp), Cloud SQL PostgreSQL có PostGIS, Secret Manager, Artifact Registry. Dự án tách theo môi trường (ADR-E10). **Điều kiện:** hiệu lực khi câu hỏi lưu trữ dữ liệu trong nước (mục Câu hỏi mở) không bắt buộc đặt máy chủ tại Việt Nam; nếu bắt buộc ⇒ chuyển D bằng ADR mới, mã nguồn không đổi vì chạy container.
5. **Scheme API:** REST + JSON. **Chốt** đường dẫn `/api/{surface}/v1/{domain}/{resource}` (`surface` ∈ `app`, `web`), `/internal/**`, `/healthz` đúng như `_conventions.md` §2; envelope §3; tạo lịch trình `202` + `jobId` + hỏi trạng thái định kỳ (§6, tham số ở ADR-E03).
6. **Quy tắc dữ liệu cắt ngang:**
   - Mọi bảng dữ liệu người dùng có khoá ngoại về `account.id`, `ON DELETE CASCADE`; test tự động đối chiếu danh sách bảng sau khi xoá (AC-F08.1, AC-F09.1).
   - Truy vấn dữ liệu người dùng luôn lọc theo `account.id` lấy từ token, kiểm ở tầng repository (R-03).
   - `Idempotency-Key`: bảng lưu khoá + tài khoản + băm request + response, giữ 24 giờ (R-04).
   - Sửa lịch trình: khoá lạc quan bằng cột `version`; lệch ⇒ HTTP 409 + mã lỗi xung đột (AC-F28.9).
   - Giới hạn tần suất: bộ đếm trong Postgres theo tài khoản và theo IP (Cloud Run nhiều instance nên không đếm trong bộ nhớ); ngưỡng chờ OQ-16.
7. **Sao lưu và giữ dữ liệu:** Cloud SQL sao lưu tự động hằng ngày, **giữ 7 bản** + khôi phục theo thời điểm 7 ngày ⇒ dữ liệu đã xoá rời khỏi sao lưu ≤8 ngày (trong hạn 30 ngày của NFR-GD1-05). Nhật ký xoá (mã băm tài khoản, thời điểm, không PII) giữ ≤30 ngày; khi khôi phục từ sao lưu phải chạy lại danh sách xoá từ nhật ký này. Log ứng dụng giữ 30 ngày (ADR-E09). Con số 7 ngày là **đề xuất**, chốt cùng RPO/RTO ở OQ-16.

Spike ≤4h (S0, trước Accepted): scaffold NestJS + Drizzle + pg-boss, `/healthz`, một truy vấn PostGIS bán kính, một job đi hết vòng `queued → done`, deploy lên Cloud Run staging.

## Consequences

- Tốt: một repo, một image, một CSDL ⇒ ít thành phần nhất cho 2 người backend; job dài tách khỏi API nên NFR-ATP-10 không bị kéo theo NFR-ATP-11; xoá dữ liệu theo một khoá tài khoản.
- Tốt: Postgres vừa là kho quan hệ, không gian, hàng đợi, bộ đếm giới hạn ⇒ sao lưu một chỗ, khớp chu kỳ xoá Q-25.
- Phải chấp nhận: thông lượng hàng đợi trên Postgres có trần — đủ cho GĐ1, xem lại khi tải tăng.
- Phải chấp nhận: worker luôn chạy (không co về 0) để job bắt đầu ngay.
- Phải chấp nhận: dữ liệu đặt ở Singapore cho tới khi có kết luận pháp lý (Câu hỏi mở).

| Hệ / mục | Hệ quả |
|---|---|
| Backend | Điền rule 02 (Nền tảng, Validation), 03 (cây thư mục NestJS), 04 (hiện thực quy ước), 05 (lệnh npm/pnpm, migration, eval); `architecture.md` §1–2, §4, §8 |
| App | Không đổi; dùng base URL theo môi trường (ADR-E10) |
| Contract | Bỏ nhãn `⏳ quyết-định-tạm` ở `_conventions.md` §2 (Backend TL làm, bump v0.2 + `CASC-E`, consumer ACK) — ADR này **không** sửa contract |
| Data safety | Nơi lưu: Google Cloud (Singapore); mã hoá khi truyền (NFR-GD1-10, HTTPS mặc định của Cloud Run); xoá theo yêu cầu |

- Việc phát sinh: TASK `foundation` scaffold backend + môi trường staging; cập nhật rule 02/03/04/05 backend cùng PR với ADR khi Accepted; DECISIONS một dòng.

## Câu hỏi mở

- OQ-16 (mở): RPO/RTO, audit trail, ngưỡng giới hạn tải — ADR này chỉ đề xuất mức sao lưu.
- Q-19 (mở): nghị định hướng dẫn Luật 91/2025/QH15 — có thể đặt điều kiện cho chuyển dữ liệu cá nhân ra nước ngoài.
- **Cần OQ mới:** dự án có thuộc diện phải lưu dữ liệu người dùng tại Việt Nam (Luật An ninh mạng 2018 và văn bản hướng dẫn) và phải lập hồ sơ chuyển dữ liệu ra nước ngoài (Luật 91/2025/QH15) khi máy chủ, nhà cung cấp AI đặt ngoài Việt Nam không? Chặn: điều kiện ở Decision mục 4; ảnh hưởng ADR-E03, E06, E09. Chủ đề xuất: P1, hạn trước 09/11/2026.
- Kỹ năng TypeScript/NestJS của team — chưa có nguồn; Backend TL xác nhận khi duyệt.

## Revisit khi

- Kết luận pháp lý yêu cầu dữ liệu ở Việt Nam ⇒ phương án D.
- Hàng đợi Postgres làm p95 tạo lịch trình vượt ngưỡng khi đo ở S3 (NFR-ATP-11).
- GĐ2/GĐ3 thêm thông báo đẩy, lưu ảnh (FL-25, 29) — đánh giá lại thành phần hạ tầng.
- Spike S0 không đạt hoặc team không quen NestJS (chuyển Fastify thuần, giữ phần còn lại).
