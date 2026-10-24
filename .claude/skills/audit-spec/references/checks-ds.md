# Checks — DS-1.0 (Design Spec vs FL + PRD)

Đơn vị đếm traceability: **màn + user flow + common component** (ngược) · **màn trong Sitemap FL** (xuôi).

## B1 — Cây truy vết
Map: SCR-ID (Sitemap FL) → Screen Spec → flows. Verify DS header trỏ đúng FL version + PRD version được cung cấp.

## B2 — Xuôi (coverage)
- 100% màn trong Sitemap FL (kể cả `[HỆ THỐNG]`) có Screen Spec đủ schema. Màn FL không có spec → P0 "thiếu spec".
- Mọi màn xuất hiện trong ≥1 flow *hoặc* có entry point rõ trong spec. Không cả hai → **[MỒ CÔI]** P1 (P0 nếu mã Must theo Coverage Matrix FL).
- Cặp cross-ref bắt buộc trong Config digest: đủ mặt, không thiếu cặp nào → thiếu = P1.

## B3 — Ngược (hallucination guard)
- **SCR-ID ngoài Sitemap FL → [NGHI BỊA] P0, không ngoại lệ.** SCR-ID khai sinh duy nhất ở tầng FL; DS cần màn mới phải quay về vòng `[ĐỀ XUẤT]` của FL.
- Nội dung spec (data field, component, flow) vênh mô tả mã PRD mà màn được map → **[LỆCH NGUỒN]** P1.
- Flow/element không gắn được với màn/mã nào → **[NGHI BỊA]** P0.

## B4 — Logic & chặt chẽ
- Flow tham chiếu SCR-ID không tồn tại trong Sitemap FL.
- **Guard:** flow không khai Guard (kể cả `Guard: không`) → P1; Guard tham chiếu state/dữ liệu không được tạo ở màn/flow trước → P1 (dữ liệu từ hư không).
- Thứ tự bước flow bất khả thi; flow phê duyệt thiếu nhánh từ chối/lỗi → P1.
- **Quyền & PII:** quyền role mâu thuẫn giữa các màn; quy tắc che PII mâu thuẫn giữa các màn cùng hiển thị một field; PII trong Config digest không được che → P1 (P0 nếu field lộ trên màn public).
- **States theo platform:** mobile thiếu `offline`/`stale-data`; kiosk thiếu `idle`/`timeout-warning`/`session-reset`; web live data thiếu `disconnected` → **[SAI CẤU TRÚC]** P1.
- **Paired SCR:** khai 1 chiều (A trỏ B, B không trỏ A) → P1; nội dung 2 vế vênh (format/TTL/thông điệp) → P1; cặp bắt buộc theo digest không khai → P1.
- Platform màn khác platform role trong FL → **[SAI NỀN TẢNG]** P1.
- Có Architecture & Flows: flow vênh sequence/state machine đã chốt → **[LỆCH NGUỒN]** P1, surface cho người.
- Common Components: component gọi trong màn không tồn tại trong section / component liệt kê không dùng ở SCR nào → **[FORMAT]** P2; 2 component trùng chức năng khác tên → đề xuất gộp, P2.

## B4b — Cấu trúc & bề mặt
- Header đủ: Schema DS-1.0 · Version · FL nguồn + version · PRD nguồn + version · Config digest · Chunk. Thiếu Schema/version chain → **[SAI CẤU TRÚC]** P0; thiếu digest → P1.
- Đủ & đúng thứ tự 3 mục: (1) Screen Spec per WS, bảng đủ **10 cột: Màn hình/loại · Platform · Mã PRD · Mục đích · Primary action · Data · Components · States · Quyền · Paired SCR** → (2) Common Components → (3) User Flows. Màn thiếu field schema (Platform/States/Quyền) → **[SAI CẤU TRÚC]** P0 nếu chặn design, P1 nếu vá được.
- Chunk theo cùng ranh giới workspace với FL; phủ đủ; terminology lock; chính tả; format Notion (bảng đủ cột không vỡ ô, Mermaid đóng-mở đúng).

## B7 — Stress-test tầng DS
1. Designer vẽ được wireframe màn bất kỳ mà không cần hỏi thêm không? Chỗ nào phải hỏi → finding.
2. Mọi SCR-ID trong flow tồn tại trong Sitemap FL? Zero SCR-ID mới?
3. Flow chạy end-to-end không cần dữ liệu từ hư không? Guard đủ và có nguồn?
4. Màn nào mồ côi không?
5. Field PII nào lộ trên màn không nên lộ không?
6. Cặp Paired SCR bắt buộc đủ, khớp 2 vế chưa?
7. Nếu sai, chỗ nào dễ sai nhất → thêm caveat.
