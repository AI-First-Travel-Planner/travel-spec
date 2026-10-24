# Checks — FL-1.0 (Feature List vs PRD)

Đơn vị đếm traceability: **màn hình** (ngược) · **mã PRD** (xuôi).

## B1 — Cây truy vết
Map: mã PRD → SCR-ID. Verify FL header trỏ đúng PRD version được cung cấp.

## B2 — Xuôi (coverage)
- 100% mã PRD có mặt trong Coverage Matrix; mỗi mã → `Đủ / Thiếu / Thiếu một phần / N/A — non-UI (+lý do) / [ĐỀ XUẤT]`.
- Mã Thiếu chưa đóng vòng và không có `[ĐỀ XUẤT]` → P0 "thiếu tính năng".
- `N/A — non-UI` không có màn là ĐÚNG — nhưng mã thực chất cần UI mà đánh non-UI → P1; ngược lại bịa màn cho mã backend → **[NGHI BỊA]** P0.
- Tính năng 2 vế / đa kênh / self-service: mỗi vế có màn ở đúng workspace chưa.

## B3 — Ngược (hallucination guard)
- Mỗi màn trong Sitemap + Inventory trỏ về ≥1 mã PRD → hợp lệ. Không trỏ được → **[NGHI BỊA]** P0.
- Trỏ được nhưng chức năng màn vênh mô tả mã → **[LỆCH NGUỒN]** P1.
- Miễn trừ:
  - `[ĐỀ XUẤT]` hợp lệ: (a) nhãn rõ, (b) trỏ đúng mã PRD Thiếu, (c) nằm mục chờ xác nhận.
  - `[HỆ THỐNG]` hợp lệ: (a) nhãn rõ, (b) bản chất đúng màn khung (auth, splash, settings, lỗi toàn cục, idle/timeout kiosk…) — màn nghiệp vụ đội lốt → **[NGHI BỊA]** P0, (c) đủ bộ tối thiểu theo platform: mobile splash · onboarding/permission · auth · settings · notification; kiosk idle/attract · timeout-warning · session-reset. Thiếu bộ → **[SAI CẤU TRÚC]** P1.

## B4 — Logic & chặt chẽ
- SCR-ID trùng; một màn hai tên (vi phạm naming convention) → **[CHÍNH TẢ]** P1 nếu gây nhầm màn.
- Entry point: mỗi màn `page` top-level có đường vào từ navigation; màn `modal/panel` có màn cha. Không có → **[MỒ CÔI]** P1 (P0 nếu mã Must). *(Check mồ côi theo flow nằm ở tầng DS — tầng FL chỉ check navigation.)*
- Platform per role khớp Config digest; màn đặt sai workspace/platform cho role → **[SAI NỀN TẢNG]** P1.
- Quan hệ n-n hợp lý: 1 mã map >4 màn hoặc 1 màn gánh >6 mã → flag nghi vấn granularity (P2, kèm đề xuất tách/gộp).

## B4b — Cấu trúc & bề mặt
- Header đủ: Schema FL-1.0 · Version · PRD nguồn + version · Config digest · Chunk count. Thiếu Schema/Version/PRD-version → **[SAI CẤU TRÚC]** P0 (gãy chain); thiếu digest → P1.
- Đủ & đúng thứ tự 4 mục: (1) Roles & Workspaces + quy ước WS + platform per role → (2) Sitemap (gồm `[HỆ THỐNG]`) → (3) Feature Inventory → (4) Coverage Matrix. Thiếu mục → **[SAI CẤU TRÚC]** P0 nếu chặn tầng DS, P1 nếu vá được.
- Priority kéo đúng từ PRD (không tự gán → **[NGHI BỊA]** P1); MoSCoW + hệ dự án nếu digest quy định.
- Chunk: phủ tất cả workspace đã khai ở header; terminology lock; chính tả; format Notion.

## B7 — Stress-test tầng FL
1. Designer hỏi "màn này ở đâu ra?" — trả lời bằng 1 mã hoặc nhãn miễn trừ hợp lệ không?
2. Có mã nào bị nuốt nửa vế / thiếu kênh không?
3. Màn nào không có đường vào không?
4. Bộ `[HỆ THỐNG]` đủ cho từng platform chưa?
5. FL này đưa cho gen-design-spec chạy — có chỗ nào buộc quay lại hỏi không? → finding.
