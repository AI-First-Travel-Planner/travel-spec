---
name: task-review
description: Dùng khi user gõ /task-review TASK-NNN — chấm 1 task FRS theo checklist A–N, read-only.
---
<!-- AUTHORED LOCALLY 2026-07-09 · rev v2 2026-08-10 (thêm gate L ngân sách · M song song · N chain/DAG) — KHÔNG thuộc KNOWLEDGE v1.7 generator; đề xuất merge vào template repo official (xem ../nexlab-reference/specflow-generator/knowledge/specflow-task-skills-v2-proposal.md). -->
# Skill: task-review
> Mục đích: kiểm tra 1 task đã viết theo chuẩn FRS (xem /task-write) có ĐỦ, ĐÚNG, và ĐỦ NHỎ ĐỂ CHẠY SONG SONG không. **Read-only — chỉ report, không tự sửa.**

## Protocol
1. Đọc `docs/specs/tasks/TASK-NNN.md` + nguồn đối chiếu: `PRD.md`, `architecture.md`, `TEST_PLAN.md`, `../afp-ecosystem/prd/PRD-GDn.md`, `../afp-ecosystem/api-contracts/*` + `registry.md`, **rules** (`03-structure.md` ranh giới module + `04-conventions.md` envelope/casing/error-code + `07-ai-project.md`), và **design của consumer**: từ `consumers:` trong front-matter contract → đọc `../afp-design/app/{MASTER.md,pages/{page}.md}`.
2. Chấm checklist — mỗi mục **PASS / FAIL + lý do 1 dòng**:
   - **A. Cấu trúc**: đủ 12 mục template? Header + metadata còn nguyên (không bị đổi giá trị)?
   - **B. Truy vết**: FR/US/NFR/ADR/design/contract đầy đủ và ID **có thật** trong PRD/architecture?
   - **C. Đầy đủ vs PRD**: mọi FR/AC thuộc scope task trong PRD đều được phản ánh? Không FR nào rớt?
   - **D. Contract fidelity**: mọi endpoint/field/error code trong FRS **tồn tại trong contract pin**? Không field ngoài contract, không mã bịa? Response **envelope** + **casing** (camelCase JSON ↔ snake_case DB) + error code UPPER_SNAKE khớp `04-conventions.md`?
   - **E. AC (EARS)**: đúng dạng `WHEN … THE SYSTEM SHALL …`, testable? **AC gốc giữ nguyên giá trị** (không bị sửa)?
   - **F. Test Cases**: ≥3? map được tới SP-* trong TEST_PLAN? **Giá trị kỳ vọng gốc giữ nguyên**?
   - **G. UX & States**: 4 trạng thái chuẩn (loading/empty/error/offline) + tham chiếu design page?
   - **H. Xử lý lỗi**: bảng `error_code → UX` dùng đúng mã của contract?
   - **I. Guardrail hệ**: không quyết định kiến trúc mới; thiếu hụt ghi ở "Câu hỏi mở" thay vì tự chế.
   - **J. Route & ranh giới module** ⛔: mọi path API ở mục 5 theo `_conventions.md` §2; segment `{domain}` = module **sở hữu** theo rule 03 (không phải resource, không phải module khác); `/internal/**` + `/healthz` là ngoại lệ. Task có AI: phần quyết hợp lệ nằm ở code tất định, không giao AI (rule 07) và có ≥1 eval case. Sai = **BLOCKER**.
   - **K. App sufficiency (consumer)** ⛔: với mỗi consumer trong `consumers:` của contract → đọc design page liên quan (`../afp-design/app/pages/*`) → field req/resp ở mục 5 **đủ** cho màn/luồng App cần chưa? Thiếu field = **gap chặn** (contract chưa đủ).
   - **L. Ngân sách & tách** ⛔: task trong ngân sách **≤8h · ≤24 file (§12) · ≤6 FR-T · ≤3 endpoint · ≤2 màn**? Đếm thật, không tin `Complexity` khai trong header. Vượt ≥1 trần = **BLOCKER** — báo cáo phải kèm **điểm cắt cụ thể** (danh sách task con đề xuất + §12 dự kiến của từng cái), không chỉ nói "nên tách". Task thuộc chain: mỗi task con tự trace ≥1 FR/US + tự có ≥3 Test Case chưa (cắt-theo-tầng hoặc cắt-để-lách = cắt sai)?
   - **M. An toàn song song** ⛔: chạy và **in nguyên kết quả vào báo cáo**:
     ```bash
     bash .claude/skills/_shared/task-collision.sh "<giá trị Nhóm việc>" TASK-NNN
     ```
     FAIL nếu: `Parallel` để trần `yes`/`no` không mệnh đề · `Parallel: yes` mà script ra file trùng · `Parallel: no` mà không nêu đích danh file + task trùng · §12 ghi tắt/glob khiến script không so được (gate vô hiệu = coi như FAIL).
   - **N. Chain & dependency DAG**: mỗi dep có `(blocks|contract|file|data)` + lý do 1 dòng? Mã task dep **tồn tại thật** (`docs/specs/tasks/TASK-XXX.md` có trên đĩa; dep chéo hệ ghi rõ tên hệ)? Không có vòng — lần theo dep của dep, deps phải là **DAG**? Task thuộc chain: mọi thành viên tham chiếu chéo nhau và `(i/n)` khớp? Dep loại `contract` mà contract ĐÃ pin nhưng vẫn `Parallel: no` → mất song song oan, nêu mock-first.
3. Đối chiếu chéo — liệt kê cụ thể:
   - FR trong PRD thuộc scope task nhưng **thiếu** trong FRS.
   - Endpoint/field/error code **bịa** (không có trong contract) → vi phạm rule 09.
   - AC/Test Cases bị **đổi giá trị** so với bản gốc → vi phạm rule 03.
   - Path API sai `_conventions.md` §2 / sai module sở hữu → vi phạm rule 03 = **BLOCKER**.
   - Field App cần theo design page nhưng **thiếu** trong contract/FRS → **gap** (contract chưa đủ) — KHÔNG tự thêm field, escalate theo rule 09.
   - File trong §12 bị task khác cùng nhóm việc khai → nêu đích danh cặp (file, TASK) từ output lệnh M.
4. **Verdict**: `PASS` (đủ điều kiện `/implement-task`) | `NEEDS-FIX` (lệch nhẹ, mục A–I) | **`BLOCKED`** (gap J/K/L/M, hoặc N có vòng) + danh sách mục cần chỉnh (tên mục + lý do), gợi ý chạy `/task-write` để sửa.
   - ⚠️ **`BLOCKED` chặn `/implement-task`** — KHÔNG được implement khi còn gap route/contract/FE/ngân sách/song song (xem gate ở `implement-task` bước 2).

## Chế độ legacy
Task chưa mang grammar header v2 (không có `**Chain**`, `Parallel` để trần `yes`/`no`) → **L/M/N in INFO, KHÔNG hạ verdict**. Luật mới chỉ ràng task mới và task đang được viết lại; không biến kho task cũ thành BLOCKED hàng loạt.
Ngoại lệ: **ma trận của M vẫn in đầy đủ** — đụng độ file là rủi ro thi công có thật bất kể task viết từ bao giờ; chỉ là không chặn.

## Gate chính
- Read-only — chỉ report. KHÔNG tự sửa task (sửa là việc của `/task-write`).
- Gap **J (route)** / **K (FE sufficiency)** / **L (ngân sách)** / **M (song song)** / contract fidelity (D) = **BLOCKER** → verdict `BLOCKED` → chặn `/implement-task`.
- Mục M phải chạy lệnh thật và dán output; **suy đoán "chắc không đụng" = FAIL mục M**.

## Outputs
- Báo cáo checklist A–N · output `task-collision.sh` nguyên văn · danh sách lệch (thiếu FR / mã bịa / AC-test bị đổi / path sai route rules / field FE thiếu / vượt ngân sách kèm điểm cắt / file trùng) · **Verdict** PASS | NEEDS-FIX | BLOCKED + việc cần làm.
