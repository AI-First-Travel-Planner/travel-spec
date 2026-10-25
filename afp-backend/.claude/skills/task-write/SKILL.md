---
name: task-write
description: Dùng khi user gõ /task-write TASK-NNN — cân ngân sách, tách nếu quá to, rồi viết lại task thành FRS đầy đủ.
---
<!-- AUTHORED LOCALLY 2026-07-09 · rev v2 2026-08-10 (ngân sách + Chain + Parallel có bằng chứng) — KHÔNG thuộc KNOWLEDGE v1.7 generator; đề xuất merge vào template repo official (xem ../nexlab-reference/specflow-generator/knowledge/specflow-task-skills-v2-proposal.md). -->
# Skill: task-write
> Mục đích: nâng 1 task card ngắn (Description + AC + Test + Files) thành **FRS đầy đủ**, nhất quán với PRD/architecture/TEST_PLAN/design/contract của hệ — và **giữ task đủ nhỏ để chạy song song**.

## Đối tượng đọc (viết cho cả 2)
- **BA/PM review**: tầng nghiệp vụ đọc hiểu được, không cần biết code.
- **Claude Code /implement-task**: tầng kỹ thuật (endpoint/field/error code/ADR/Files) đủ để code không phải tự chế.

## Bước 0 — Ngân sách & Tách (CHẠY TRƯỚC, không bỏ qua)

> Task to là thứ đắt nhất: nó chiếm trọn một session dài, đụng nhiều file, và chặn mọi task khác cùng vùng. Ngân sách dưới đây tồn tại để việc song song là **thuộc tính có sẵn**, không phải thứ dán nhãn sau.

**Ngân sách 1 task** (chuẩn SpecFlow `M ≤16h` là trần tuyệt đối; đây là ngân sách siết của repo):

| Chiều | Trần |
|---|---|
| Công | **≤8h** (`Complexity` XS/S/M — L bị cấm) |
| File chạm (§12) | **≤24** |
| FR-T{NNN}-k | **≤6** |
| Endpoint API | **≤3** |
| Màn hình | **≤2** |

Ước từ card + PRD TRƯỚC khi soạn. Vượt **≥1 trần** → **KHÔNG viết FRS vào một file**. DỪNG, trình phương án tách, chờ user approve rồi mới viết N file (đây là spec change — gate `new-spec`, rule 01).

### Cắt thế nào (theo thứ tự ưu tiên)
1. **Vertical slice theo endpoint / theo màn** — mặc định. Mỗi task = 1 endpoint (hoặc 1 màn) + DTO + test của chính nó ⇒ §12 rời nhau ⇒ `Parallel: yes` có thật.
2. **Theo ranh giới file** khi không cắt được theo endpoint: chia sao cho §12 của các task con giao nhau = ∅.
3. **Nền dùng chung tách thành task đầu chain** (`blocks` các task còn lại) — chỉ khi phần nền thật sự dùng lại ≥2 nơi. Task nền phải nhỏ và tự đứng được, KHÔNG ôm luôn endpoint/màn đầu tiên.

### Hai kiểu cắt SAI (từ chối, cắt lại)
- **Cắt theo tầng** ("task chỉ repository", "task chỉ DTO", "task chỉ test"): phá trace `FR↔TASK` 2 chiều, và không task nào giao được giá trị đo được. Tầng là chiều dọc của MỘT task, không phải ranh giới giữa các task.
- **Cắt để lách gate** (split-attack): mỗi task con BẮT BUỘC tự trace ≥1 FR/US và tự có ≥3 Test Case. Không đạt = cắt sai, gộp lại.

### Trước khi ghi một dependency, thử gỡ nó
1. **contract** chưa có? → contract đã pin version chưa? Pin rồi thì **mock-first** gỡ được: ghi `TASK-X (contract, đã pin vN → chạy bằng mock)` và giữ `Parallel: yes`.
2. **file** đụng chung? → đổi ranh giới task (tách file, thêm file mới) cho hết đụng. Gỡ được thì không còn là dep.
3. **data** (chờ seed/migration)? → tách seed thành task đầu chain.
4. Chỉ khi không gỡ được mới ghi `blocks` — thứ tự cứng, chấp nhận mất song song.

## Grammar header (BẮT BUỘC với task mới hoặc task đang viết lại)

```
# TASK-NNN: <tiêu đề>
**Complexity**: XS|S|M · **Nhóm việc**: {Nền|Luồng AI|Must còn lại|Hoàn thiện|GĐ2|GĐ3} · **Estimate**: ~Nh · **Session**: 1 Claude Code session
**Chain**: none | CH-{NNN}-{slug} ({i}/{n})
**Dependencies**: none | TASK-XXX (blocks|contract|file|data) — <lý do 1 dòng>[ · TASK-YYY (…) — … ]
**Parallel**: yes — <§12 rời hoàn toàn mọi task cùng nhóm việc, đã kiểm bằng lệnh> | no — <file trùng + TASK trùng>
```

- **`Chain`** = chuỗi task anh em có quan hệ, tên theo mã task gốc + slug, kèm thứ tự `(i/n)`: `CH-049-cms-editor (2/3)`. Đây là chỗ thể hiện quan hệ "1.1 / 1.2" — **KHÔNG** đổi mã file thành `TASK-049.1` (vỡ `feat(TASK-NNN)` commitlint rule 06, branch `feat/task-049`, và mọi grep `TASK-\d{3}` đang chạy). Mọi thành viên cùng chain phải tham chiếu chéo nhau, `n` khớp nhau.
- **4 loại quan hệ** trong `Dependencies` — bắt buộc ghi loại, vì mỗi loại gỡ một kiểu: `blocks` (thứ tự cứng) · `contract` (gỡ bằng mock) · `file` (gỡ bằng đổi ranh giới) · `data` (gỡ bằng tách seed). Dep chéo hệ ghi kèm hệ: `TASK-012 (afp-app) (contract) — …`.
- **`Parallel` CẤM để trần `yes`/`no`** — phải kèm mệnh đề chứng minh. `yes` chỉ hợp lệ khi (a) không còn dep `blocks`/`data` chưa xong VÀ (b) §12 giao ∅ với mọi task cùng `Nhóm việc`.
- Task cũ chưa theo grammar này: chỉ nâng cấp header khi đang viết lại chính task đó — KHÔNG sửa dạo hàng loạt.

## Protocol
1. Đọc `docs/specs/tasks/TASK-NNN.md` hiện có. **GIỮ NGUYÊN, KHÔNG đổi**: mọi **Acceptance Criteria (EARS)** và **Test Cases** đã có (giá trị kỳ vọng bất khả xâm phạm — hard rule 3). Chỉ được **BỔ SUNG**, không sửa/xoá giá trị cũ. Header: giữ tiêu đề + mã task; các trường metadata được **nâng cấp theo grammar trên** (thêm `Chain`, thêm loại quan hệ, thêm mệnh đề `Parallel`) — nâng cấp là thêm thông tin, không phải đổi giá trị.
2. **Chạy Bước 0** (ngân sách + tách + gỡ dep). Vượt trần → dừng ở đây, không sang bước 3.
3. Đối chiếu nguồn (CHỈ dùng dữ kiện có thật — không tự chế):
   - `docs/specs/PRD.md` — FR / US / NFR IDs + AC bổ sung + scope in/out.
   - `docs/specs/architecture.md` — ADR liên quan, luồng dữ liệu.
   - `docs/specs/TEST_PLAN.md` — map smoke path (SP-*) + automation layer.
   - `../afp-ecosystem/prd/PRD-GDn.md` — feature chi tiết `F-GDn-xx` + AC; `../Docs-BA/BRD-ai-travel-planner.md` — mã BR/FR/BRULE/AC gốc.
   - `../afp-ecosystem/api-contracts/*.md` + `registry.md` (rule 09) — endpoint/field/error code.
   - **rules** — `.claude/rules/03-structure.md` (ranh giới module, luật lớp) + `04-conventions.md` (envelope/casing/error-code) + `07-ai-project.md` (task có AI).
   - **design của consumer** — từ `consumers:` trong front-matter contract → đọc `../afp-design/app/MASTER.md` + `../afp-design/app/pages/{page}.md` để biết App cần field gì.
4. Điền **Template FRS 12 mục** (bên dưới), giữ đúng thứ tự + header.
5. Guardrails khi soạn:
   - KHÔNG tự chế endpoint/field/error code ngoài contract (rule 09) → thiếu/mâu thuẫn → ghi vào mục **11. Giả định & Câu hỏi mở** (hoặc escalation), tuyệt đối không bịa.
   - **Path API ở mục 5 theo `_conventions.md` §2** (`/api/{surface}/v1/{domain}/{resource}`; segment `{domain}` = module sở hữu theo rule 03); `/internal/**` + `/healthz` là ngoại lệ. Shape response = envelope + casing của `04-conventions.md`.
   - **Task có AI** (rule 07): §10 có ≥1 eval case; §6 ghi rõ phần nào AI đề xuất, phần nào code kiểm.
   - **Field FE cần nhưng contract pin CHƯA có** → KHÔNG tự thêm field vào FRS; ghi ở mục **11. Giả định & Câu hỏi mở** + escalation rule 09 (đổi contract = cascade PR ecosystem). FRS chỉ TRÍCH field đã có trong contract.
   - KHÔNG đổi giá trị kỳ vọng trong AC/Test Cases (rule 03) — chỉ thêm case/AC mới nếu FRS hé lộ khoảng trống.
   - KHÔNG quyết định kiến trúc mới (rule 06) — bám ADR đã có; phát sinh → DỪNG, nêu 2 option.
   - Chuỗi nghiệp vụ viết để BA/PM hiểu; chi tiết kỹ thuật gom ở mục 5/7/12.
6. **Tính đụng độ file — bằng lệnh, không phỏng đoán.** §12 phải ghi đường dẫn ĐẦY ĐỦ từ gốc repo (ghi tắt `env.ts` thay vì đường dẫn đầy đủ từ gốc hệ = collision lọt lưới). Sau khi viết xong §12:
   ```bash
   bash .claude/skills/_shared/task-collision.sh "<giá trị Nhóm việc>" TASK-NNN
   ```
   - Ra "không có" → ghi `Parallel: yes — §12 rời hoàn toàn (đã kiểm bằng task-collision.sh)`.
   - Ra danh sách → hoặc đổi ranh giới task cho hết trùng, hoặc ghi `Parallel: no — đụng <file> với <TASK>`. Cấm ghi `yes` rồi giải thích sau.
7. Đây là **thay đổi SPEC** → theo gate new-spec: draft → CHỜ approve → commit `spec:(TASK-NNN)`. Không ghi đè/không commit khi chưa được duyệt (rule 01: no spec, no code).
8. Chạy `/task-review TASK-NNN` để tự kiểm trước khi trình duyệt — verdict phải **PASS** (không còn gap route/contract/FE/ngân sách/song song) mới đủ điều kiện `/implement-task`.

## Template FRS 12 mục
```
# TASK-NNN: <tiêu đề>            ← giữ mã + tiêu đề; metadata theo §Grammar header
**Complexity** · **Nhóm việc** · **Estimate** · **Session**
**Chain** · **Dependencies** (có loại quan hệ) · **Parallel** (có mệnh đề chứng minh)

## 1. Mục đích & Phạm vi        — giao gì; ranh giới in/out-of-scope ở cấp task
## 2. Truy vết                   — bảng: FR · US+Journey · NFR · ADR · design page(s) · contract CONSUME (pin) · consumer(s) từ cột Consumers · **Chain** (task anh em + vai trò từng cái)
## 3. Yêu cầu chức năng          — đánh số FR-T{NNN}-k (≤6), diễn giải hành vi chi tiết
## 4. Giao diện & Trạng thái     — màn/bước + design page ref + 4 trạng thái chuẩn (loading/empty/error/offline)
## 5. Giao diện tích hợp & Dữ liệu — endpoint (path theo `_conventions.md` §2); task chạm API BẮT BUỘC: REQUEST từng field (tên·kiểu·required|optional·ràng buộc/enum) + RESPONSE interface (tên·kiểu·nullable, bọc envelope {success,data}) — TRÍCH contract (không copy nguyên, không thêm field ngoài)
## 5b. Data model & Migration   — BẮT BUỘC khi task chạm lưu trữ; task không chạm ghi "n/a + lý do"
- **Module sở hữu** (rule 03) — module không đọc thẳng bảng của module khác.
- **Model/bảng** (đề xuất đủ để viết schema ngay): field + kiểu + nullable, khoá, index/unique; enum lưu dạng chuỗi + validate ở biên; dữ liệu ngoài có `source` + thời điểm lấy (FL-31: gắn nhãn ước tính).
- **Diff với schema THẬT** trong mã nguồn — model nào đã có (chỉ thêm cột additive + nullable), model nào mới.
- **Migration**: tên + lệnh theo `05-commands.md`, forward-only; seed idempotent nếu cần.
- ⚠️ File schema dùng chung là file **cả nhóm việc cùng đụng** — ≥2 task cùng sửa ⇒ dep loại `file`: gộp phần schema về task đầu chain, hoặc xếp lượt và ghi `Parallel: no`.
## 6. Quy tắc nghiệp vụ & Biên   — rule + edge case (TTL, idempotency, merge 409, cache-label, emergency-first...)
## 7. Xử lý lỗi                  — bảng error_code (UPPER_SNAKE) → HTTP status · messageVi · messageEn · UX (đúng mã contract)
## 8. NFR liên quan             — chỉ NFR chạm tới + ngưỡng cụ thể
## 9. Acceptance Criteria (EARS) — GIỮ NGUYÊN mục cũ, chỉ thêm (WHEN … THE SYSTEM SHALL …)
## 10. Test Cases               — GIỮ NGUYÊN mục cũ, thêm case + map SP-* TEST_PLAN (≥3 case, task này tự đứng được)
## 11. Giả định & Câu hỏi mở    — carry 🟡A## / 🔴Q## / EB-## liên quan; contract thiếu / field FE thiếu ghi ở đây
## 12. Files to Create/Modify   — đường dẫn ĐẦY ĐỦ từ gốc repo, mỗi dòng `path — tạo mới|sửa`, KHÔNG glob/ghi tắt (đây là dữ liệu tính đụng độ, không phải văn mô tả)
```

## Gates
- **Ngân sách**: ≤8h · ≤24 file · ≤6 FR-T · ≤3 endpoint · ≤2 màn. Vượt ≥1 → phải tách thành chain + chờ approve, KHÔNG viết 1 file FRS.
- **Header theo grammar**: có `Chain` · `Dependencies` ghi loại quan hệ + lý do · `Parallel` có mệnh đề chứng minh (đã chạy `task-collision.sh`).
- Mỗi task con của chain tự trace ≥1 FR/US + tự có ≥3 Test Case (chống cắt-theo-tầng và cắt-để-lách).
- §12 đường dẫn đầy đủ, không ghi tắt (nếu không, gate song song vô hiệu).
- Giữ nguyên AC EARS + Test Cases (chỉ bổ sung) · không field/endpoint/error code ngoài contract (thiếu → Câu hỏi mở).
- **Path API mục 5 theo `_conventions.md` §2**, segment domain = module sở hữu · shape response theo envelope/casing rule 04.
- **Field FE cần mà contract chưa có → escalate (rule 09), KHÔNG tự thêm** — ghi mục 11, không bịa.
- **Task chạm lưu trữ → mục 5b bắt buộc** (module sở hữu + model + diff schema THẬT + migration); task không chạm ghi "n/a + lý do".
- **Task có AI → ≥1 eval case ở mục 10** (rule 07).
- **Task chạm API → mục 5 phải đủ** REQUEST (field·kiểu·required/optional) + RESPONSE interface (field·kiểu·nullable) + mục 7 error_code·HTTP status·messageVi/messageEn — TRÍCH contract, thiếu → Câu hỏi mở.
- Đủ 12 mục (+ 5b khi chạm DB) · mọi FR trong scope task được truy vết · không quyết định kiến trúc mới.
- Spec gate: draft → approve → `spec:(TASK-NNN)` (không code trước spec commit).

## Outputs
- `docs/specs/tasks/TASK-NNN.md` viết lại đủ 12 mục — hoặc (khi vượt ngân sách) **phương án tách + N task con trong 1 chain**, chờ approve.
- Kết quả `task-collision.sh` dán kèm làm bằng chứng cho `Parallel`.
- (sau approve) commit `spec:(TASK-NNN)` · kết quả `/task-review` kèm theo (phải PASS mới cho implement).
