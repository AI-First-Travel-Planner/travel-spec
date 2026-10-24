# Schema DEV-PRD-1.1 — cấu trúc + quy tắc từng mục

Người tiêu thụ là AI Agent. Nguyên tắc viết xuyên suốt: **mỗi mục tự chứa, mọi tham chiếu bằng mã (FR-xx / NFR-xx / BR-xx / OQ-xx / E-xx), không tham chiếu bằng "như trên" hay "xem phần trước".**

## Header bắt buộc

```
> Schema: DEV-PRD-1.1 · Version: vX.Y · Ngày: YYYY-MM-DD
> Nguồn: [tên + link/mã từng tài liệu, kèm tầng precedence đã áp]
> Terminology lock: [đã áp / không có]
> Change log: vX.Y — [FR/NFR/BR/OQ thêm/bớt/sửa + lý do trỏ về nguồn]
```

## Mục 0 — Context block cho agent

3–6 câu: sản phẩm là gì, giải bài toán gì, cho ai, ràng buộc lớn nhất. Agent đọc mục này trước mọi task. Không marketing, không tính từ rỗng.

Kèm bảng **thuật ngữ dự án** nếu có terminology lock: thuật ngữ · nghĩa · cấm dùng thay bằng.

## Mục 1 — Problem statement · Goals & Non-goals

- Problem: vấn đề nghiệp vụ, trỏ nguồn.
- Goals: đánh số G-xx, mỗi goal kiểm chứng được. **Success metrics: chỉ khi nguồn có** (KPI, chỉ tiêu nghiệm thu) — ghi kèm goal tương ứng; nguồn không có → không tự đặt chỉ số.
- **Non-goals: bắt buộc có.** Những gì hệ thống chủ đích KHÔNG làm (trỏ nguồn loại trừ nếu có — mục exclusion SOW/BRD) **+ mọi hạng mục Priority "Won't"**. Agent không có mục này sẽ tự mở rộng scope.

## Mục 2 — Personas & Roles

Bảng: **Mã** (ngắn, viết hoa — ví dụ EU, ADM, OPS; FR trỏ Actor bằng mã này) · Role · Mô tả · Quyền mức nghiệp vụ (thấy gì, làm được gì, KHÔNG làm được gì). Đây là input cho agent viết authorization — quyền mơ hồ ở đây thành lỗ hổng phân quyền trong code.

## Mục 3 — Functional Requirements

Mỗi FR một khối, format cố định:

```
### FR-xx — [Tên: danh từ ngắn]
- **Mô tả:** 2–4 câu hành vi quan sát được. Không giải pháp kỹ thuật.
- **Actor:** role nào thao tác (mã từ Mục 2).
- **Input/Output:** dữ liệu vào / kết quả ra mức nghiệp vụ.
- **AC:**
  - AC-xx.1 — Given [tiền đề] When [hành động] Then [kết quả quan sát được]
  - AC-xx.2 — … `[derived]` (hệ quả tất yếu của nghiệp vụ, nguồn không nói trực tiếp)
  - AC-xx.3 — `[chờ xác nhận — OQ-yy]` (từng DÒNG AC được phép ở trạng thái chờ,
    đứng chung khối với AC sourced/derived — không thay thế cả khối)
  - Vùng tốt 3–7 AC/FR; vượt hẳn → cân nhắc tách FR.
- **Business rules áp dụng:** BR-aa, BR-bb (mã từ Mục 7) hoặc "—".
- **Phụ thuộc:** FR khác / integration point (E-xx) hoặc "—".
- **Priority:** Must / Should / Could / Won't (+ cột phân kỳ dự án nếu nguồn có).
- **Nguồn:** mục cụ thể trong tài liệu gốc (số mục SOW / req ID BRD / dòng ghi chú).
```

Quy tắc:
- Nhóm FR theo trụ cột/module nếu ≥15 FR, mã dạng `FR-[NHÓM]-xx`.
- AC bao phủ cả **đường lỗi** (input sai, hết hạn, không quyền) — sourced khi nguồn nói, `[derived]` khi là hệ quả tất yếu. Không chỉ happy path.
- FR phụ thuộc E-xx trạng thái "chưa rõ" → gắn `[AT-RISK — E-xx]` ngay trên dòng tiêu đề FR.
- Priority "Won't" không tạo FR — đổ về Non-goals (Mục 1).
- Mã không tái sử dụng; FR bỏ đánh `[NGỪNG — vX.Y]`.

### Ví dụ FR đạt chuẩn

```
### FR-BK-03 — Mã QR check-in
- **Mô tả:** Khách có lịch hẹn active hiển thị mã QR trong app để check-in tại
  điểm tự phục vụ. Token gắn với lịch hẹn, có thời hạn, hết hạn thì làm mới được
  ngay trong màn hình.
- **Actor:** EU (khách có tài khoản).
- **Input/Output:** Lịch hẹn active → QR token có TTL; quét hợp lệ → phiên
  check-in mở, trạng thái lịch hẹn chuyển "đã check-in".
- **AC:**
  - AC-BK-03.1 — Given lịch hẹn active When khách mở màn QR Then token hiển thị
    kèm thời gian còn hiệu lực.
  - AC-BK-03.2 — Given token hết hạn When khách bấm làm mới Then token mới sinh
    ra, token cũ vô hiệu. `[derived]`
  - AC-BK-03.3 — Given token đã dùng để check-in When quét lần hai Then hệ thống
    từ chối và hiển thị trạng thái "đã check-in". `[derived]`
- **Business rules áp dụng:** BR-02 (một lịch hẹn chỉ check-in một lần `[derived]`).
- **Phụ thuộc:** FR-BK-01 (đặt lịch); E-01 (hệ thống hàng đợi).
- **Priority:** Must.
- **Nguồn:** SOW mục 4.2.3 "check-in tự phục vụ".
```

## Mục 4 — Non-Functional Requirements

Bảng: NFR-xx · Nhóm (performance / security / compliance / availability / i18n / a11y) · Yêu cầu **đo được** (ngưỡng, điều kiện đo) · Nguồn.

- Nguồn chỉ nói định tính ("bảo mật cao") → NFR ghi lại nguyên văn + `[chờ xác nhận — OQ-xx]` để chốt ngưỡng. Không tự đặt số.
- Compliance/pháp lý nêu trong nguồn (bảo vệ dữ liệu cá nhân, quy định ngành) → bắt buộc thành NFR riêng, không gộp.
- **Checklist rà bắt buộc — nguồn im lặng nhóm nào thì sinh OQ nhóm đó, không bỏ trống im lặng:**
  1. Security (authn/authz, mã hóa dữ liệu nhạy cảm)
  2. Audit trail (thao tác nào ghi dấu, ai làm gì lúc nào)
  3. Data retention & xóa dữ liệu
  4. Concurrency (hai người sửa cùng bản ghi, double-submit)
  5. Backup / recovery (RPO/RTO có ràng buộc không)
  6. Giới hạn tải & rate limit (đầu vào public có chặn lạm dụng không)

## Mục 5 — Data entities (mức nghiệp vụ)

Bảng per entity: Entity · Thuộc tính chính · Quan hệ (n-1/n-n với entity khác) · **Cờ PII/nhạy cảm per thuộc tính** · Nguồn.

- **Entity có vòng đời trạng thái (lịch hẹn, đơn hàng, yêu cầu duyệt…) → bắt buộc khai lifecycle:** danh sách trạng thái + bảng transition hợp lệ (từ → tới · ai/điều gì kích hoạt · sourced hay `[derived]`). Transition không khai = transition cấm — agent không được tự thêm đường tắt trạng thái. Đây là nguồn bug số một khi agent thi công.
- KHÔNG chuẩn hóa database, không đặt kiểu dữ liệu, không index — đó là tầng Architecture.
- Cờ PII quan trọng với agent: quyết định masking, logging, retention khi code.

## Mục 6 — Integration points & external dependencies

Bảng: E-xx · Hệ thống ngoài · Chiều (đọc / ghi / hai chiều) · Dữ liệu trao đổi mức nghiệp vụ · Trạng thái sẵn sàng (có API / chưa rõ / thủ công) · Fallback nếu nguồn nêu · Nguồn.

Trạng thái "chưa rõ" → sinh OQ tương ứng. Agent cần biết integration nào mock được, cái nào là blocker.

## Mục 7 — Business rules & edge cases

Rule cắt ngang nhiều FR tách riêng tại đây, mã BR-xx, mỗi rule: phát biểu + FR nào áp dụng + Nguồn. **BR áp cùng cơ chế ba tầng như AC:** sourced (từ nguồn) / `[derived]` (hệ quả tất yếu của nghiệp vụ, cùng phép thử — bỏ rule này thì hệ thống theo nguồn có còn chạy đúng đời thực không) / phát minh (cấm — vào "Đề xuất bổ sung"). Ví dụ loại rule thuộc mục này: giới hạn số lượng, điều kiện hủy/hoàn, khung giờ, ràng buộc trạng thái, quy tắc làm tròn/tính phí.

Edge case nguồn có nhắc nhưng chưa đủ thành AC → liệt kê tại đây kèm `[chờ xác nhận]`.

## Mục 8 — Scope & Phasing

Nguồn có phân kỳ (giai đoạn / milestone / MVP-sau) → bảng map FR → kỳ. Nguồn không có → ghi "Nguồn không phân kỳ" và bỏ trống, không tự chia.

## Mục 9 — Coverage nguồn ràng buộc (chiều ngược)

Trace xuôi FR→Nguồn không chứng minh được là không sót — bảng này mới chứng minh. Liệt kê **100% mục của nguồn tầng ràng buộc**, ở **mức lá** (mục nhỏ nhất còn chứa yêu cầu — SOW 4.2.3 chứ không phải 4.2; req ID BRD từng cái một):

- Tầng ràng buộc = tầng cao nhất hiện diện trong bộ nguồn (định nghĩa ở SKILL.md). **Không có SOW/BRD** (nguồn chỉ là yêu cầu thô) → bảng chạy trên danh sách outcome đã chuẩn hóa ở Phase 1 — mỗi outcome một dòng, vẫn bắt buộc, không bỏ mục này.

Bảng: Mã mục nguồn · Nội dung tóm 1 dòng · Được cover bởi (FR-xx / NFR-xx / BR-xx) · Trạng thái (Đã cover / Không cover — lý do / Chờ xác nhận — OQ-xx).

- "Không cover" phải có lý do đứng được (trùng mục khác, ngoài phạm vi kỳ này theo chính nguồn, user đã loại ngày …) — không được để trống.
- Mục chưa cover trình **đầu tiên** tại checkpoint.

## Mục 10 — Open Questions

Bảng: OQ-xx · Câu hỏi · **Block FR/NFR nào** (hoặc "cắt ngang" cho OQ từ checklist NFR / rule toàn cục — kèm phạm vi, ví dụ "cắt ngang — mọi FR có thao tác ghi") · Nguồn gây mơ hồ · Trạng thái (mở / user đã chọn ngày …).

Đây là hợp đồng làm việc giữa PRD và agent: agent KHÔNG được tự trả lời OQ để tiếp tục — task chạm OQ mở thì dừng và hỏi. OQ được trả lời → giữ dòng, đổi trạng thái, AC liên quan viết lại và ghi change log.

## Mục 11 — Các mục điều kiện

- **Ngoài scope nguồn ràng buộc — chờ xác nhận:** yêu cầu xuất hiện ở tầng precedence thấp nhưng không có trong SOW/BRD. User duyệt mới chuyển thành FR (ghi "Nguồn: user confirm ngày …").
- **Đề xuất bổ sung — chờ xác nhận:** điều skill nhận thấy thiếu (vế còn lại của tính năng 2 chiều, luồng ngược…) nhưng không có nguồn. Cùng cơ chế duyệt.
- **Giả định:** chỉ khi chạy escape hatch, liệt kê từng giả định.
