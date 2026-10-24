---
name: gen-dev-prd
description: >-
  Tạo PRD dev-grade từ BRD / SOW / yêu cầu thô / meeting notes — MỘT file markdown đủ đầy để AI Agent (Claude Code) chạy development mà không phải đoán nghiệp vụ. Output schema DEV-PRD-1.1 gồm FR đánh số kèm AC dạng Given/When/Then testable, NFR đo được, data entities, integration points, business rules, open questions — mọi dòng trace về nguồn, tuyệt đối không bịa. Dùng standalone (đưa thẳng PRD cho Claude Code) hoặc cắm vào sdd-orchestrator thay Phase 0–1 khi đã có tài liệu yêu cầu (skip phỏng vấn brain-dump). Trigger khi user nói "gen PRD cho dev", "PRD cho AI Agent", "PRD cho Claude Code", "PRD từ BRD", "PRD để agent chạy development", "chuẩn hóa yêu cầu thành PRD dev", "convert BRD sang PRD" — hoặc paste BRD/yêu cầu kèm ý định để agent thi công. PHÂN BIỆT: cần PRD dạng bảng + Feature List/Sitemap cho nhánh DESIGN (designer vẽ màn hình) → dùng gen-prd-feature-list. Cần Architecture/Tasks/zip đầy đủ → skill này ra PRD trước rồi chuyển sdd-orchestrator. KHÔNG audit (→ audit-spec / nexlab-audit).
---

# Gen Dev PRD — PRD dev-grade cho AI Agent

> **Version 1.3 · 2026-09.** Vị trí trong hệ sinh thái:
> - Standalone: `BRD / yêu cầu → [skill này] → 01-prd.md → Claude Code thi công`
> - Cắm vào SDD chain: `01-prd.md → sdd-orchestrator Phase 2 (Architecture) → Phase 3 (Tasks) → zip`
> - KHÁC `gen-prd-feature-list`: skill đó ra PRD bảng + Feature List cho nhánh design (designer/gen-design-spec tiêu thụ, output Notion). Skill này ra PRD văn bản dev-grade cho AI Agent tiêu thụ, output file markdown.

Người tiêu thụ output là **AI Agent**, không phải người đọc lướt. Điều đó quyết định cách viết: mỗi FR tự chứa (self-contained — agent đọc 1 FR làm được 1 task, không phải lục cả file), AC là test case thô, business rules cắt ngang tách riêng có mã để FR trỏ tới, PII gắn cờ ngay tại entity.

## Đầu vào

| # | Input | Bắt buộc |
|---|---|---|
| 1 | Nguồn yêu cầu: BRD / SOW / hợp đồng / plan / yêu cầu thô / meeting notes / email — một hoặc nhiều | Có |
| 2 | Terminology lock của dự án (thuật ngữ bắt buộc/cấm, viết tắt) — không có → hỏi 1 lần, user bỏ qua thì dùng nguyên văn nguồn | Tùy |
| 3 | Ngôn ngữ output (mặc định tiếng Việt; thuật ngữ kỹ thuật giữ tiếng Anh) | Tùy |

**Escape hatch (siết):** Input **Bắt buộc** chưa có → CHỜ, không chạy. Input **Tùy** đã hỏi mà user không trả lời → dùng mặc định ghi trong bảng, đi tiếp, KHÔNG chờ. Chạy với khối Giả định chỉ khi user nói rõ "cứ chạy" hoặc tương đương explicit; khi đó mục **Giả định** trong PRD liệt kê từng cái, không đoán ngầm.

## Precedence ladder — khi nhiều nguồn mâu thuẫn

Mặc định (user có thể override khi giao nguồn):

```
Hợp đồng / SOW  >  BRD  >  Plan / Master plan  >  Yêu cầu thô / meeting notes / email
```

- Tầng trên thắng về **scope** (có/không có trong phạm vi). Tầng dưới được phép **chi tiết hóa** tầng trên, không được **mở rộng** tầng trên — yêu cầu thô mô tả tính năng không có trong SOW/BRD → vào mục "Ngoài scope nguồn ràng buộc — chờ xác nhận", không thành FR.
- Hai nguồn CÙNG tầng mâu thuẫn nhau → liệt kê cả hai cách hiểu, flag cho user chọn. Không tự quyết.
- Nguồn mới hơn không mặc nhiên thắng nguồn cũ — thứ tự tầng thắng, trừ khi user chỉ định.
- **Tầng ràng buộc** (dùng cho Mục 9 coverage và rule scope) = **tầng cao nhất hiện diện trong bộ nguồn**. Có SOW → SOW; chỉ có BRD → BRD; chỉ có yêu cầu thô → chính danh sách outcome đã chuẩn hóa ở Phase 1 đóng vai tầng ràng buộc.

## PHASE 1 — INGEST & chuẩn hóa

1. **Đọc hết mọi nguồn.** Ghi nhận từng nguồn: loại (tầng precedence), ngày, mã mục tham chiếu được (số mục SOW, req ID BRD, dòng meeting note). **Nguồn không mở được** (link fail, file lỗi, thiếu quyền) → DỪNG, báo user; tuyệt đối KHÔNG tái tạo nội dung nguồn từ tên file, tiêu đề link hay ngữ cảnh — nội dung bịa từ nguồn không đọc được đầu độc toàn bộ PRD phía sau.
2. **Chuẩn hóa yêu cầu thô** (bước này tồn tại vì input đời thực bẩn):
   - Gom các yêu cầu **trùng ý khác chữ** thành một, giữ reference về mọi chỗ xuất hiện.
   - Yêu cầu **mâu thuẫn nhau** → flag cặp mâu thuẫn, đưa vào danh sách chờ user chọn ở checkpoint.
   - Yêu cầu **mơ hồ** (nhiều cách hiểu hợp lệ) → liệt kê các cách hiểu, không tự chọn.
3. **Tách thành outcome nghiệp vụ** — mỗi outcome kiểm chứng được, không vụn theo câu chữ nguồn.
4. **Soát hệ thống ngay tầng này:** tính năng 2 vế (gửi ↔ nhận, tạo ↔ duyệt), đa kênh, đa role, luồng ngược (hủy/hoàn/sửa), trạng thái lỗi. Nửa vế bị nuốt ở PRD thì agent sẽ code thiếu nửa hệ thống.

## PHASE 2 — DRAFT PRD

Dựng PRD theo schema **DEV-PRD-1.1** — cấu trúc đầy đủ, quy tắc từng mục, và ví dụ FR đạt chuẩn nằm ở `references/prd-template.md`. **Đọc file đó trước khi viết.** Các quy tắc bất biến:

- **Mọi FR có cột Nguồn** trỏ về mục cụ thể trong tài liệu gốc. Không trỏ được → không được là FR; vào mục "Đề xuất bổ sung — chờ xác nhận".
- **AC ba tầng — phân biệt rạch ròi:**
  - *Sourced:* hành vi suy trực tiếp từ nguồn. Viết bình thường.
  - *Derived `[derived]`:* hệ quả **tất yếu** của nghiệp vụ dù nguồn không nói — có đặt lịch tất yếu có trùng giờ, có token TTL tất yếu có hết hạn/làm mới, có thao tác ghi tất yếu có input sai. Được phép viết (không viết thì agent code thiếu error handling), bắt buộc đánh dấu `[derived]` cuối dòng AC để user quét nhanh ở checkpoint. Phép thử: bỏ AC này đi thì tính năng theo nguồn có còn chạy đúng trong đời thực không — không còn ⇒ derived hợp lệ.
  - *Phát minh yêu cầu mới:* tính năng/hành vi nguồn không có và không tất yếu → CẤM thành AC, vào "Đề xuất bổ sung — chờ xác nhận". **Bịa AC là lỗi nặng nhất của skill này** — agent sẽ code và test theo AC bịa, sai lan xuống toàn bộ codebase.
  - Nguồn không đủ căn cứ và không derive được → AC ghi `[chờ xác nhận — OQ-xx]`.
- **Số AC per FR: vùng tốt 3–7.** Vượt hẳn → dấu hiệu FR nên tách.
- **Không quyết định giải pháp kỹ thuật.** Không chọn tech stack, không thiết kế API endpoint, không vẽ ERD chuẩn hóa — đó là tầng Architecture (sdd-orchestrator Phase 2). Data entities dừng ở mức nghiệp vụ.
- **NFR phải đo được** hoặc `[chờ xác nhận]`. "Hệ thống phải nhanh" không phải NFR. **Nguồn im lặng ≠ bỏ qua im lặng:** rà bắt buộc checklist NFR trong template (security, audit trail, retention, concurrency, backup/recovery, giới hạn tải) — nhóm nào nguồn không nhắc → sinh OQ nhóm đó. Cấm tự đặt ngưỡng số, nhưng cũng cấm để PRD trắng tầng này.
- **Priority (MoSCoW)** suy từ nguồn (hạng mục bắt buộc hợp đồng = Must); nguồn không đủ căn cứ → hỏi user, không tự gán. **"Won't" không tạo FR** — đổ về Non-goals (Mục 1), tránh hai danh sách loại trừ mâu thuẫn nhau.
- **Cờ khả thi:** FR phụ thuộc integration point có trạng thái sẵn sàng "chưa rõ" → tự động gắn `[AT-RISK — E-xx]` ngay cạnh mã FR. Agent và PM nhìn một phát ra task nào blocker-bound.
- **Co giãn theo cỡ nguồn (light mode):** nguồn là 1 yêu cầu nghiệp vụ nhỏ → mục nào không có nội dung từ nguồn ghi "—", KHÔNG độn chữ cho đầy schema. Boilerplate rỗng cũng là một dạng bịa.
- Unknown ở bất kỳ đâu → `[chờ xác nhận]` + một dòng OQ-xx tương ứng. Mỗi OQ ghi rõ **block FR nào** — agent nhìn vào biết task nào chưa khởi công được.

**CHECKPOINT (bắt buộc, không skip):** trình cho user trước khi đóng file:
- **Coverage nguồn ràng buộc:** mọi mục SOW/BRD → FR cover hay lý do không cover — mục chưa cover nêu nổi bật đầu tiên. Trace xuôi (FR→nguồn) không chứng minh được không sót; bảng này mới chứng minh.
- Tổng số FR / NFR / BR per nhóm · danh sách FR gắn `[AT-RISK]` · **danh sách AC `[derived]` gom riêng** để user quét một lượt · danh sách mâu thuẫn cần chọn · danh sách OQ và FR bị block · các mục "Ngoài scope nguồn ràng buộc" và "Đề xuất bổ sung".
- **PRD >20 FR → checkpoint theo nhóm/module:** duyệt nhóm đầu chốt pattern, các nhóm sau trình gọn theo pattern đã duyệt. Phần toàn cục (coverage Mục 9, OQ, AT-RISK, danh sách derived, mâu thuẫn) KHÔNG chia theo nhóm — trình một lần tại checkpoint tổng cuối cùng trước export.
- User confirm rồi mới sang Phase 3. PRD sai thì agent code sai — đây là checkpoint rẻ nhất của toàn chuỗi thi công.

## PHASE 3 — EXPORT

- Xuất file duy nhất: `01-prd.md` (đưa vào SDD chain) hoặc `<project>-prd.md` (standalone) — hỏi user đích dùng nếu chưa rõ, mặc định `01-prd.md`.
- Header file khai schema + version + change log (mẫu trong template). Downstream nhận diện qua header, không qua version skill.
- Có công cụ trình file cho user (present_files hoặc tương đương) → dùng nó. Không có → xuất code block hoàn chỉnh.

## Diff mode — khi nguồn thay đổi

- Nguồn đổi / thêm nguồn → KHÔNG regen từ đầu. Bump version PRD, ghi change log: FR/NFR/BR/OQ thêm/bớt/sửa + lý do trỏ về nguồn mới. **Mục 9 coverage update theo:** mục nguồn mới vào bảng, trạng thái cover xác định lại.
- **OQ được user trả lời → resolve tại chỗ:** AC `[chờ xác nhận — OQ-xx]` viết lại thành AC thật (Nguồn: "user confirm ngày …"), OQ chuyển trạng thái, thay đổi vào change log. Không xóa OQ khỏi bảng.
- FR bị bỏ → giữ mã, đánh `[NGỪNG — vX.Y]`, không tái sử dụng mã. Agent đang thi công cần biết task nào chết.

## Ranh giới — skill này KHÔNG làm

- KHÔNG sinh Architecture / ADR / Tasks / CLAUDE.md / zip → `sdd-orchestrator-lite/full` (PRD của skill này cắm thẳng vào Phase 2 của chain đó).
- KHÔNG sinh Feature List / Sitemap / Coverage Matrix **kiểu MoSCoW × màn hình của nhánh design** → `gen-prd-feature-list`. Lưu ý phân biệt: bảng "Coverage nguồn ràng buộc" (Mục 9 template) là chiều ngược nguồn→FR và là **nghĩa vụ bắt buộc của chính skill này** — không thuộc loại trừ trên.
- KHÔNG audit artifact → `audit-spec` (nếu muốn chấm, xuất xong chuyển).
- KHÔNG viết code sản phẩm trong cuộc trò chuyện chạy skill.

## Chuẩn văn phong (self-check)

Artifact có người review (PM/dev) → ngôn ngữ sạch, kiểm chứng được. Audit sâu → hand-off `content-audit`.

- **Nhất quán thuật ngữ:** một khái niệm một cách gọi xuyên PRD (theo terminology lock nếu có); expand viết tắt lần đầu; KHÔNG tự chế viết tắt.
- **Không buzzword/marketing** ("toàn diện", "mượt mà", "đột phá") — mô tả cụ thể, đo được.
- **Không bịa để đầy:** số/hành vi không nguồn → `[chờ xác nhận]`, không độn boilerplate (đã có light mode).
- **Câu rõ, không AI-ish:** bỏ mở/kết sáo và câu đối xứng máy móc; ưu tiên câu trần thuật ngắn.

## Definition of Done

- [ ] **Chuẩn văn phong đã rà** (thuật ngữ nhất quán, không buzzword, viết tắt expand, không bịa để đầy)
- [ ] Đọc `references/prd-template.md` trước khi draft
- [ ] **Coverage matrix chiều ngược đủ 100% mục nguồn ràng buộc** — mục chưa cover có lý do hoặc nằm trong OQ
- [ ] 100% FR có Nguồn trỏ được về tài liệu gốc; không FR nào bịa
- [ ] 100% AC thuộc đúng một tầng: sourced / `[derived]` / `[chờ xác nhận — OQ-xx]`; không AC phát minh
- [ ] Checklist NFR rà bắt buộc đã chạy — nhóm nguồn im lặng đều có OQ
- [ ] Entity có vòng đời → đã khai transition hợp lệ
- [ ] FR phụ thuộc E-xx "chưa rõ" đều gắn `[AT-RISK]`
- [ ] Actor của mọi FR ∈ Roles đã khai Mục 2
- [ ] Mâu thuẫn giữa nguồn đã flag và user đã chọn (hoặc còn nằm trong OQ)
- [ ] Mọi OQ ghi rõ FR bị block
- [ ] Đã soát 2 vế / đa kênh / luồng ngược / trạng thái lỗi
- [ ] Light mode: không mục nào độn boilerplate cho đầy schema
- [ ] Checkpoint đã được user confirm trước khi export
- [ ] Header DEV-PRD-1.1 + version + change log + precedence đã áp

## Prompt tái sử dụng (ngắn — nguồn sự thật là SKILL.md này)

```
Chạy skill gen-dev-prd theo SKILL.md: ingest nguồn tôi cung cấp (precedence ladder,
chuẩn hóa yêu cầu thô, flag mâu thuẫn, nguồn không mở được thì dừng báo), draft PRD
schema DEV-PRD-1.1 theo references/prd-template.md (mọi FR có Nguồn, AC ba tầng
sourced/[derived]/[chờ xác nhận], coverage nguồn ràng buộc chiều ngược, không bịa),
dừng ở checkpoint chờ tôi duyệt, rồi export 01-prd.md. Tiếng Việt.
[Dán / đính kèm nguồn vào đây]
```
