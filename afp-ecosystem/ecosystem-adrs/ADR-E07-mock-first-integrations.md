# ADR-E07: Mock-first cho dịch vụ ngoài, bật thật bằng cấu hình

**Status**: Proposed · **Scope**: afp-backend (`integrations`) · afp-app (lớp data) · mục §5 "Mock" của mọi contract · môi trường dev/staging/prod
**Người quyết**: Bình (P2) · **Đối trọng**: Sang (P1) + agent `Backend Architect` · **Chặn**: mọi tích hợp INT-01 → 05 · làn song song App ‖ Backend sau cổng (WORKFLOW §4)

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Liên quan: ADR-E03 (AI), E04 (dữ liệu), E05 (tuyến), E06 (danh tính, email), E10 (môi trường).

## Context

- Bốn dịch vụ ngoài chưa chọn xong khi soạn ADR (24/10): AI, dữ liệu địa điểm, bản đồ/tuyến, email (INT-01 → 04 "chưa rõ", OQ-01). Nhà cung cấp AI chọn sau spike (ADR-E03); dịch vụ email chọn trước khi dựng khung gửi thư (ADR-E06).
- Luồng AI phải chạy đầu–cuối trên 1 điểm đến trong nhóm Luồng AI (PRD-GD1 §13 G3). WORKFLOW §4: "contract đã pin ⇒ app chạy bằng mock, không chờ backend (mock-first)".
- Rule 03 backend: chỉ `integrations/` gọi dịch vụ ngoài, mỗi adapter có bản thật + bản mock. `_conventions.md` §1 có mục §5 "Mock — magic value cho môi trường thử".
- Eval tất định chạy trong CI (rule 07) — cần đầu ra AI tái lập được, không gọi mạng.
- Closed testing chạy bản prod ngay từ lúc mở (ADR-E10): bản người thử dùng **không được** chạy mock lẫn vào.

## Options

| Tiêu chí | A. Adapter thật + mock trong Backend, chọn bằng biến môi trường theo từng dịch vụ | B. Chờ có tài khoản rồi tích hợp thẳng | C. Mỗi client tự stub (app giả lập dữ liệu, backend giả lập riêng) |
|---|---|---|---|
| Đáp ứng FL/NFR | Đủ; test được luồng phía máy chủ (idempotency, job, lỗi AI) với mock | Đủ khi có tài khoản | App và backend lệch nhau, không test được luồng máy chủ |
| Kịp lịch GĐ1 | Không chặn ai | Chặn nhóm Luồng AI tới khi chọn xong nhà cung cấp | Nhanh lúc đầu, tốn khi ráp |
| Team đã quen | Mẫu phổ biến | — | — |
| Rủi ro khoá nhà cung cấp | Thấp — interface trung lập | Cao | Trung bình |
| Quyền riêng tư / Data safety | Mock không gửi dữ liệu ra ngoài ở dev/CI | — | — |
| Cách thử nhanh (spike ≤4h) | Một adapter AI mock trả đầu ra cố định theo magic value | — | — |

## Decision

Chọn **A**:

1. **Mỗi dịch vụ một interface** trong `integrations/`: `PlannerModel` (AI), `PlaceSource` (dữ liệu địa điểm, dùng ở lệnh nạp và — nếu ADR-E04 buộc — lúc tạo lịch trình), `RouteProvider` (tuyến), `Mailer` (email), `IdentityProvider` (Firebase Admin, ADR-E06). Mỗi interface có bản thật và bản mock tất định.
2. **Chọn bằng biến môi trường theo từng dịch vụ:** `INTEGRATION_AI`, `INTEGRATION_PLACES`, `INTEGRATION_ROUTES`, `INTEGRATION_MAIL`, `INTEGRATION_IDENTITY` ∈ `mock` | `real`.

   | Môi trường | Mặc định |
   |---|---|
   | dev (máy dev, CI) | tất cả `mock`, trừ `IDENTITY` dùng Firebase Auth Emulator hoặc mock |
   | staging | tất cả `real` (khoá staging); được bật `mock` từng dịch vụ để QA tái lập tình huống |
   | prod | tất cả `real`; **khởi động thất bại nếu có dịch vụ nào là `mock`** |

3. **Magic value:** mỗi contract ghi ở mục §5 các giá trị kích hoạt tình huống của mock (vd chuyến đi có ghi chú/ngân sách đặc biệt ⇒ AI trả sai schema, AI hết thời gian, không có phương án hợp lệ; email chứa hậu tố đặc biệt ⇒ gửi thư lỗi; cặp địa điểm đặc biệt ⇒ không có tuyến). Magic value chỉ có tác dụng khi dịch vụ đó là `mock`.
4. **Mock AI** đọc kịch bản từ `afp-backend/evals/fixtures/` (đầu ra mẫu theo schema của ADR-E03) ⇒ eval tất định trong CI dùng chung kịch bản.
5. **App:** trước khi endpoint thật có trên staging, app dùng repository giả trong source set `dev` dựng từ ví dụ của contract; source set này **không** vào bản `staging`/`prod` (ADR-E10). Từ khi endpoint có trên staging, app trỏ staging.
6. **Gate:** PR đổi contract phải cập nhật mock và magic value cùng PR (Backend TL kiểm khi review).

## Consequences

- Tốt: nhóm Luồng AI viết `planner` trên mock trong lúc spike chọn nhà cung cấp; App không chờ Backend; QA tái lập được lỗi dịch vụ ngoài (AC-F14.4, F20.2, F32.2, F02.4).
- Phải chấp nhận: phải giữ mock khớp contract — gate ở mục 6.
- Phải chấp nhận: rủi ro "mock mãi" — dịch vụ nào chưa `real` trên staging vào cuối nhóm Luồng AI ghi BLOCKERS của hệ, có chủ.

| Hệ / mục | Hệ quả |
|---|---|
| Backend | `integrations/*` thật + mock; kiểm cấu hình lúc khởi động; `architecture.md` §5 điền bảng adapter |
| App | Source set `dev` có repository giả; không có mã mock trong bản phát hành |
| Contract | Mục §5 "Mock" bắt buộc có nội dung ở mọi contract có gọi dịch vụ ngoài |
| Data safety | Không đổi — bản phát hành chỉ chạy `real` |

- Việc phát sinh: rule 02 backend cột "Mock" (đã có); mục kiểm cấu hình prod trong TASK `foundation` backend.

## Câu hỏi mở

Không có câu hỏi mở riêng; phụ thuộc thời điểm chọn nhà cung cấp ở ADR-E03, E04, E06.

## Revisit khi

- Số dịch vụ ngoài tăng ở GĐ2/GĐ3 (thông báo đẩy, thời tiết, lưu ảnh) — thêm interface theo cùng mẫu.
- Cần bật/tắt dịch vụ trên prod không cần deploy lại (khi đó cân nhắc cấu hình từ xa).
