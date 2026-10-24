---
name: gen-prd-feature-list
description: Tạo PRD dạng bảng từ plan / SOW / mục tiêu thô, rồi phân rã PRD thành Feature List (Roles/Workspaces, Sitemap SCR-ID gồm màn hệ thống, Feature Inventory, Coverage Matrix MoSCoW). Skill đầu chuỗi pipeline spec — output là 2 artifact PRD (schema PRD-1.0) + Feature List (schema FL-1.0) làm input cho gen-design-spec và audit-spec. Trigger khi user nói "tạo PRD", "viết PRD từ SOW/plan/mục tiêu/BRD", "gen feature list", "tạo feature list từ PRD", "phân rã PRD ra màn hình", "danh sách màn hình", "sitemap từ PRD", "coverage matrix" — hoặc paste plan/SOW/mục tiêu kèm yêu cầu ra tài liệu sản phẩm có cấu trúc. Đã có PRD chuẩn rồi → chạy thẳng Phase B (Feature List). KHÔNG dùng để spec chi tiết màn hình (Screen Spec, States, Flows — đó là gen-design-spec), KHÔNG dùng để audit (đó là audit-spec).
---

# Gen PRD + Feature List

> **Version 1.1 · 2026-09** — skill đầu chuỗi. Pipeline:
> `plan / SOW / mục tiêu → [skill này: Phase A → checkpoint → Phase B] → PRD (PRD-1.0) + Feature List (FL-1.0) → [gen-design-spec] → Design Spec (DS-1.0) → [audit-spec chấm từng artifact]`

Hai artifact RIÊNG (2 trang Notion), mỗi artifact tự khai **schema version ở header** — audit-spec và gen-design-spec nhận diện qua header này, không qua version skill.

## Project config — sống DUY NHẤT ở skill này

Config dự án nằm trong `project_configs/` của skill này (template + config có sẵn). Đầu mỗi lần chạy: hỏi user dự án nào, load config nếu có. **Mọi artifact xuất ra nhúng khối "Config digest"** — trích các rule đã áp (terminology lock, role→WS mapping, platform per role, cặp cross-ref bắt buộc, PII rules, priority mapping) — để gen-design-spec và audit-spec đọc từ artifact, KHÔNG cần bản sao config ở skill khác.

## Đầu vào

| # | Input | Phase | Bắt buộc |
|---|---|---|---|
| 1 | Nguồn: plan / SOW / mục tiêu / BRD / RFP (một hoặc nhiều) | A | Có |
| 2 | Project config | A | Tùy |
| 3 | Platform target theo role (không có trong nguồn/config → hỏi) | B | Có |
| 4 | PRD có sẵn (nếu user đã có → skip Phase A, verify schema rồi vào B) | B | Thay #1 |

**Escape hatch (siết):** CHỈ chạy với khối Giả định khi user nói rõ "cứ chạy" / tương đương explicit. User chưa trả lời câu hỏi input → CHỜ. Khi chạy với giả định: khối **Giả định** ở đầu artifact, liệt kê từng cái. Không đoán ngầm.

## PHASE A — PRD từ nguồn

**A1 — Tách nguồn thành outcome.** Đọc hết nguồn (nhiều tài liệu → đọc hết, ghi precedence: tài liệu hợp đồng/SOW thắng về scope; plan thắng về phân kỳ). Tách thành các *kết quả nghiệp vụ rời rạc* — mỗi outcome kiểm chứng được, không vụn theo câu chữ. Nguồn mơ hồ → liệt kê các cách hiểu, flag cho user chọn, không tự bịa.

**A2 — Sinh bảng PRD.** Mỗi outcome → 1..n dòng PRD. Cột bắt buộc (schema PRD-1.0, chi tiết + ví dụ: `references/schemas.md`):

`Mã · Tên · Mô tả · Pain point · Input/Output · Priority (MoSCoW) · Nguồn`

- **Nguồn:** mỗi dòng trỏ về mục cụ thể trong tài liệu gốc (số mục SOW, tên hạng mục plan, câu mục tiêu). Không trỏ được → KHÔNG được ghi thành dòng PRD; đưa vào mục "Đề xuất bổ sung — chờ xác nhận" riêng.
- **Priority:** suy từ nguồn (hạng mục bắt buộc hợp đồng = Must…); nguồn không đủ căn cứ → hỏi user, không tự gán. Config có hệ phân kỳ riêng → ghi 2 cột (MoSCoW + hệ dự án).
- Soát tính năng 2 vế / đa kênh / self-service ngay tầng này — nửa vế bị nuốt ở PRD thì downstream không cứu được.
- Unknown → đánh dấu `[chờ xác nhận]`, không bịa.

**A3 — Đóng artifact PRD.** Header bắt buộc:

```
> Schema: PRD-1.0 · Version: v1.0 · Ngày: … · Nguồn: [links] · Config: [tên + digest]
> Change log: v1.0 khởi tạo
```

**CHECKPOINT A→B (bắt buộc, không skip):** trình PRD cho user duyệt — số mã per trụ cột, các mục `[chờ xác nhận]`, các cách hiểu cần chọn. **User confirm PRD rồi mới sang Phase B.** PRD sai thì mọi tầng sau sai — đây là checkpoint rẻ nhất chuỗi.

## PHASE B — Feature List từ PRD

**B1 — Roles & Workspaces.** Gom theo người thao tác. Mã WS mặc định: `OP` · `SV` · `AD` · `EU`; phát sinh → tự đặt 2 ký tự, ghi bảng quy ước. Config có mapping riêng → config thắng. Ghi **platform per role** (web desktop / responsive / mobile app / kiosk).

**Naming convention màn hình:** tên = danh từ ngắn, tiếng Việt, không động từ; một màn một tên, nhất quán 100% mọi nơi; modal/panel = hành động + đối tượng.

**B2 — Sitemap & Navigation.** Cây per workspace; SCR-ID `SCR-[WS]-[NN]`; loại `page/modal/panel/tab`; top-level vs detail; entry points.

**Màn hệ thống — nhãn `[HỆ THỐNG]`:** splash, onboarding, auth/OTP, settings, notification center, lỗi toàn cục, session timeout, force update… Gán nhãn `[HỆ THỐNG]` thay Mã PRD. Sinh đủ theo platform: mobile tối thiểu splash · onboarding/permission · auth · settings · notification; kiosk tối thiểu idle/attract · timeout-warning · session-reset. Không vào Coverage Matrix.

**B3 — Feature Inventory.** Map mã PRD → màn (n-n được phép). Mỗi màn ghi mã liên quan hoặc `[HỆ THỐNG]`.

**B4 — Coverage Matrix.** 100% mã PRD → SCR-ID → `Đủ / Thiếu / Thiếu một phần / N/A — non-UI` (+1 dòng lý do cho non-UI, không bịa màn). Mã Thiếu → đề xuất màn `[ĐỀ XUẤT]` → user confirm → cập nhật về Đủ. Cột Priority kéo từ PRD.

**Đóng artifact FL.** Header:

```
> Schema: FL-1.0 · Version: v1.0 · PRD nguồn: [link] vX.Y · Config digest: [khối rule đã áp]
```

Cấu trúc FL 4 mục theo thứ tự: (1) Roles & Workspaces + quy ước WS + platform per role → (2) Sitemap (gồm `[HỆ THỐNG]`) → (3) Feature Inventory → (4) Coverage Matrix.

## Diff mode — khi nguồn hoặc PRD thay đổi

- Nguồn đổi → Phase A delta: bump PRD version, ghi change log (mã thêm/bớt/sửa + lý do từ nguồn).
- PRD đổi version → Phase B delta: mã bớt → màn chỉ phục vụ mã đó đánh `[NGỪNG — chờ user xóa]`, màn đa mã → gỡ reference; mã thêm/sửa → chạy B3–B4 phần delta. FL bump version + change log.
- KHÔNG regen từ đầu khi đã có artifact.

## Trình bày & lưu

Tiếng Việt; PRD và Coverage Matrix dạng bảng Notion thật, không markdown thô. Output là trang con Notion dưới nơi user chỉ định. PRD >50 mã: chunk FL theo workspace, ghi tổng số chunk ở header để audit phủ đủ.

## Handoff

- FL được user duyệt → chạy **gen-design-spec** (input: PRD + FL).
- Nghiệm thu độc lập từng artifact → **audit-spec** (chấm theo schema trong header).

## Chuẩn văn phong (self-check trước khi đóng artifact)

Artifact (PRD, Feature List) có người đọc/duyệt → rà văn phong để không lọt giọng AI/dịch máy. Audit sâu (số liệu, mâu thuẫn, trình bày) → hand-off `content-audit`.

- **Không AI-ish:** cắt mở đầu/kết sáo và câu đối xứng máy móc ("không chỉ… mà còn", "vừa… vừa"); câu trần thuật ngắn, không nghe như bản dịch.
- **Không buzzword marketing** ("toàn diện", "đột phá", "mượt mà", "nâng tầm") → phát biểu cụ thể đo được, hoặc cắt.
- **Viết tắt** expand lần đầu; KHÔNG tự chế viết tắt; giữ chuẩn ngành. **Thuật ngữ** EN + chú thích Việt lần đầu, một thuật ngữ một cách gọi (theo terminology lock/config nếu có).
- **Số liệu** trace nguồn; số tròn cảm tính không nguồn → `[chờ xác nhận]`.
- **Giọng** B2B trung tính ngôi thứ ba; không "em/anh" trong thân; không emoji trong bản đi trình.

## Definition of Done

- [ ] **Chuẩn văn phong đã rà** (không AI-ish/buzzword, viết tắt expand, thuật ngữ nhất quán, không "em/anh" trong thân)
- [ ] Phase A: 100% dòng PRD có cột Nguồn trỏ được về tài liệu gốc; không dòng nào bịa; `[chờ xác nhận]` cho unknowns; header PRD-1.0 + version + change log + config digest
- [ ] Checkpoint A→B đã được user confirm
- [ ] Phase B: 100% mã PRD trong Coverage Matrix; `[HỆ THỐNG]` đủ theo platform; naming nhất quán; header FL-1.0 trỏ đúng PRD version
- [ ] Mã Thiếu đã đóng vòng hoặc `[ĐỀ XUẤT]` chờ confirm
- [ ] Đã soát 2 vế / đa kênh / self-service ở cả 2 phase
- [ ] Config digest nhúng trong cả 2 artifact

## Prompt tái sử dụng (ngắn — nguồn sự thật là SKILL.md này)

```
Chạy skill gen-prd-feature-list theo SKILL.md: Phase A sinh PRD schema PRD-1.0 từ nguồn
tôi cung cấp (mọi dòng có cột Nguồn, không bịa, [chờ xác nhận] cho unknowns), dừng ở
checkpoint chờ tôi duyệt PRD, rồi Phase B sinh Feature List schema FL-1.0 (Roles/WS →
Sitemap gồm [HỆ THỐNG] → Inventory → Coverage Matrix). Nhúng Config digest. Tiếng Việt.
[Dán nguồn + tên project config vào đây]
```
