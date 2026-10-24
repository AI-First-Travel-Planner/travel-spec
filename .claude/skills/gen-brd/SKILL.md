---
name: gen-brd
description: >-
  Tạo Business Requirements Document (BRD) chuẩn chuyên gia (BABOK v3, ISO 29148) từ module spec, meeting notes, SOW — ra tài liệu NGẮN 23 mục để khách ký, làm nguồn cho PRD và Design Spec. Có Business Need, Objectives SMART, phân loại BR/SR/FR/NFR/TR, Gap As-is→To-be, tác động chuyển đổi, vênh nguồn có quy tắc ưu tiên, AC Given/When/Then, truy vết 2 chiều tới số câu buổi, mã theo dải nhóm, Change Request sau ký, audit 37 tiêu chí. Hai mode: VIẾT mới và AUDIT-ONLY trên BRD có sẵn. Trigger: "tạo BRD", "viết BRD", "BRD để khách ký", "audit BRD", "BRD chuẩn chưa", "BRD thiếu gì", "soát BRD", hoặc paste đặc tả/meeting note muốn ra yêu cầu nghiệp vụ cấp cao để ký. Skill này là ENGINE dùng chung mọi dự án — constants riêng dự án (thuật ngữ khoá, mã module, người ký, page id) nạp từ skill dự án có `project_constants.md` (ví dụ daikin-ba-notion), không hard-code vào đây. KHÔNG dùng cho data model, wireframe, screen spec (module page, gen-design-spec) hay PRD feature list (gen-prd-feature-list).
---

# gen-brd — Business Requirements Document chuẩn chuyên gia

BRD trả lời **WHY** (Business Need) → **WHAT** (yêu cầu nghiệp vụ) ở tầng business, để **khách ký**. Không HOW. Ngắn: 10–25 trang. Sau ký, mọi thay đổi qua Change Request.

## Vị trí trong pipeline

```
Nguồn (SOW · meeting notes · module spec chi tiết · hiện trạng)
    ↓ gen-brd  (elicitation check → viết → audit 37 tiêu chí, references/brd_audit.md)
BRD-1.2 — ngắn, để ký, trace 2 chiều
    ↓ gen-prd-feature-list
PRD-1.0 + FL-1.0
    ↓ gen-design-spec
DS-1.0
    ↓ audit-spec  (chỉ soát PRD/FL/DS — KHÔNG soát BRD)
```

Nếu dự án đã có **module page** (data model, action matrix, rule chi tiết), BRD **không lặp** — mỗi yêu cầu chỉ nêu + trace về mục module page. Khác audience: module page cho BA/dev, BRD cho khách ký.

## Engine và constants — ai thắng ai

| Lớp | Nguồn | Nội dung | Override được? |
|---|---|---|---|
| Engine (skill này) | `references/brd_schema.md`, `references/brd_audit.md`, `assets/brd_template_notion.md` | 23 mục, 37 tiêu chí, quy tắc đánh mã, quy tắc vênh nguồn, elicitation tối thiểu | **Không** — dự án nào cũng đủ 23 mục, cùng audit |
| Constants dự án | `<skill dự án>/project_constants.md` theo schema `references/constants_schema.md` | MODULE code, thuật ngữ khoá/cấm, emoji/❓ convention, icon Notion đã verify, parent page id, người ký, voice riêng | **Có** — constants thắng template ở voice · thuật ngữ · emoji · icon · header bảng |

Ví dụ trong schema/template là minh hoạ, **không phải constants** — không bê tên hệ thống, nhóm khách, mã module trong ví dụ sang dự án thật.

## Khi nào chạy
- Module đã meeting xong với **business owner và người dùng cuối** (không chỉ IT), đủ chốt để ký.
- Trước khi làm PRD.
- Khi cần sign-off phạm vi trước khi build.
- **Audit-only**: user có BRD sẵn (Notion / .md / .docx) muốn soát → Bước 0, Bước 1, rồi nhảy thẳng Bước 5.

## Quy trình

### Bước 0 — Xác định mode
- User nói "tạo/viết BRD" → mode VIẾT (Bước 1→5).
- User nói "audit/soát/chuẩn chưa/thiếu gì" + có BRD sẵn → mode AUDIT-ONLY (Bước 1 → Bước 5, không viết).

### Bước 1 — Nạp schema và constants
1. Đọc `references/brd_schema.md` (23 mục, phân loại BR/SR/FR/NFR/TR, quy tắc vênh nguồn, elicitation tối thiểu).
2. Đọc `references/constants_schema.md` để biết key cần nạp.
3. Tìm constants dự án theo thứ tự:
   - a) User nêu tên dự án → tìm `/mnt/skills/user/*/project_constants.md` và `/mnt/skills/plugins/*/project_constants.md` có trường `project` khớp.
   - b) Không nêu → liệt kê các `project_constants.md` tìm thấy, hỏi **đúng 1 câu** dự án nào.
   - c) Không có file nào → hỏi 1 câu "dự án này chưa có constants — chạy generic hay anh cung cấp thuật ngữ khoá / mã module / người ký?" rồi chạy generic. **Không dừng im, không tự chế constants.**
4. Constants đã nạp: **không chế thuật ngữ** ngoài đó. Từ cấm trong constants → không xuất hiện ở bất kỳ mục nào.
5. Fetch nguồn mới nhất — không dựa context cũ.

### Bước 2 — Elicitation check (dừng nếu thiếu)
Xác nhận 5 mục trong `brd_schema.md` → "Elicitation tối thiểu". Thiếu ≥2 → **dừng**, báo user nguồn nào cần bổ sung, không viết.

### Bước 3 — Audit độ sẵn sàng
- Business Need nêu được bằng 1 đoạn có "chi phí của việc không làm"?
- Objectives đo được (chỉ số + baseline + target + mốc)?
- Phạm vi in/out chốt?
- ≥70% yêu cầu không ❓ (tiêu chí 1b trong audit)?
- Có người ký (business owner + sponsor) xác định — lấy từ constants nếu có?
Câu nào "không" → báo user, dừng hoặc viết bản nháp đánh dấu rõ "chưa đủ để ký".

### Bước 4 — Viết theo `references/brd_schema.md`
- Copy `assets/brd_template_notion.md`, thay `[MOD]` bằng MODULE code từ constants, điền theo thứ tự: 2 Need → 3 As-is → 4 Objectives → 5 Phạm vi → 8 Yêu cầu → 11 Gap → 12 Tác động → còn lại → 1 Tóm tắt **viết sau cùng**.
- Mỗi yêu cầu: 1 câu, phân loại, MoSCoW, tiêu chí chấp nhận **1 câu đo được**, phụ thuộc, nguồn tới đơn vị nhỏ nhất (số câu buổi / mục biên bản / dòng SOW), trạng thái. **Mã theo dải nhóm** `[LOẠI]-[MOD]-[nhóm×10+stt]` cho **mọi** loại (BR · SR · FR · NFR · TR · BRULE · AC · RISK · OBJ) — chèn không đánh lại.
- **AC riêng** (mục 16b): mỗi BR Must ≥1 AC-[MOD]-xx Given/When/Then. Cột "Tiêu chí chấp nhận" ở mục 8 là 1 câu đo được; 16b là GWT chi tiết — không lặp nguyên văn.
- **Phụ thuộc chéo** (mục 13b): BRD khác, buổi chưa họp, module khác.
- Tích hợp: sequence diagram khi ≥2 hệ thống; bảng có cột Trạng thái spec (giá trị theo constants: emoji hoặc text).
- **Không** ERD, data model field-level, danh sách màn hình SCR — trace module page / DS.
- Objectives SMART có baseline. Không "cải thiện", "tối ưu" thiếu số.
- **TR-xx (transition)** bắt buộc có: migrate, đào tạo, song song hệ cũ.
- Vênh nguồn → mục 17 bảng: A nói · B nói · ưu tiên theo quy tắc · ai quyết · hạn. Không tự chọn.
- Chưa chốt → `<span color="red">❓ ...</span>` kèm buổi/người/hạn.
- Truy vết 2 chiều: (a) yêu cầu → nguồn; (b) coverage SOW mục / yêu cầu khách → mã; (c) OBJ → requirement. Trống = sót.
- Voice: cho người ký. Không jargon, không viết tắt chưa giải thích, không mã nội bộ trong body, không ghi chú nội bộ của đơn vị tư vấn. Câu ngắn. Voice riêng dự án theo constants.
- Format Notion theo `assets/notion_ops.md` (bắt buộc đọc khi render Notion): fetch trước edit · **full-table replace khi đổi colgroup** · **callout không lồng block** · **không lồng table trong table** · mermaid tránh `()`/`&` · batch 5–8 ops · verify sau batch · icon lấy từ constants, không có thì dùng bộ đã verify trong notion_ops. File .md/.docx: markdown chuẩn (docx → skill docx).

### Bước 5 — Audit 37 tiêu chí trước khi giao
Chạy `references/brd_audit.md`. Báo finding 🔴/🟡/🟢 dạng danh sách đánh số, **chờ user confirm** rồi fix. Ghi Change log. Sau khi user/AI format lại → audit lại nhóm C (fidelity). Mode AUDIT-ONLY dừng ở report, chỉ fix khi user confirm.

## Sau sign-off
- Trạng thái → "Đã ký". Mọi thay đổi yêu cầu → **Change Request** (CR-xx: lý do · ảnh hưởng phạm vi/thời gian/chi phí · ai duyệt · re-sign nếu đổi phạm vi). Không sửa trực tiếp BR đã ký.
- Yêu cầu bị bỏ → trạng thái Withdrawn, giữ mã, ghi lý do.

## Output
- Notion page (mặc định nếu có MCP) — parent theo constants (`brd_parent_page`); không có thì trang con của module page hoặc hỏi user. Header ghi `Schema: BRD-1.2`.
- Hoặc .md / .docx theo yêu cầu.

## Không làm
- Không lặp data model / action matrix — chỉ trace.
- Không viết PRD/feature list — gen-prd-feature-list.
- Không tự chốt thứ nguồn chưa chốt; không tự chọn khi nguồn vênh.
- Không bê BRD module này sang module khác; không bê ví dụ trong schema sang dự án thật.
- Không viết khi elicitation thiếu ≥2 mục.
- Không hard-code constants dự án vào skill này — mọi thứ riêng dự án đi qua `project_constants.md`.

## Reference
- `references/brd_schema.md` — 23 mục, quy tắc đánh mã theo dải, phân loại requirement, chuẩn chất lượng, quy tắc vênh, elicitation tối thiểu, so sánh BRD/module/PRD/DS.
- `references/constants_schema.md` — key bắt buộc/tuỳ chọn của `project_constants.md` dự án.
- `references/brd_audit.md` — 37 tiêu chí audit.
- `assets/brd_template_notion.md` — template Notion, copy rồi điền.
- `assets/notion_ops.md` — gotchas render Notion qua MCP (đọc khi output Notion).
