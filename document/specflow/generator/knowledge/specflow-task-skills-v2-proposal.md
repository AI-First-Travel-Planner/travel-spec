# Đề xuất merge vào KNOWLEDGE: `task-write` / `task-review` v2 — task nhỏ, song song được

> **Trạng thái**: đề xuất từ dự án HIU (`hiu-specs`), 2026-08-10. **CHƯA thuộc knowledge v1.7.**
> Bản đang chạy thật: `<hệ>/.claude/skills/{task-write,task-review}/SKILL.md` ×5 hệ + `_shared/task-collision.sh`.
> Bản dưới đây là phần **generic** (đã bóc mọi thứ riêng của HIU: ADR-B08 route, mục 5b Prisma, render-first của operation, flutter-spec của connect).

## 1. Vì sao

`task-write`/`task-review` được thêm ở chuẩn v1.1 nhưng **knowledge chưa bao giờ định nghĩa thân skill** (chỉ liệt kê tên ở `specflow-harness-templates.md:174`, `SPECFLOW-SCAFFOLD-STANDARD-GUIDE-v1.0-draft.md:66`, `WHITE-LABEL-TEMPLATE-GUIDE.md:9`). Mỗi dự án tự viết ⇒ trôi.

Quan trọng hơn: `specflow-templates-bundle.md:148` đã có luật đúng —

> `Parallel: yes` CHỈ khi không dependency VÀ không đụng chung file với TASK nào cùng sprint

— nhưng **không skill nào cưỡng chế nó**, và trường `Parallel` **không tồn tại** trong template TASK của Handbook (`nexlab-specflow-handbook-v1_2.md:241-242`) lẫn bảng Plan của SPRINT (`specflow-templates-bundle.md:314`) lẫn danh sách trường của audit (`audit-checklists.md:78`). Kết quả đo được trên 313 task thật của HIU:

| Triệu chứng | Số đo |
|---|---|
| `Parallel` để trần `yes`/`no`, không lý do | **175/300 ≈ 58%** |
| Task khai `Parallel: yes` nhưng đụng chung file với task cùng sprint | `app_en.arb` ×5 task · `src/config/env.ts` ×3 · `prisma/schema.prisma` ×4 |
| Task vượt xa cỡ S/M đã khai | 1 task = 45 file / 14 endpoint mà header ghi `Complexity: S`; 1 task = 28 endpoint tự nhận "verify per-domain độc lập" |
| `Dependencies` không có loại quan hệ | 100% — không suy được cái nào gỡ được bằng mock |

Nói gọn: luật có, dữ liệu để kiểm luật (§Files to Create/Modify) cũng có, **thiếu đúng một bước nối hai thứ đó lại**.

## 2. Ba thay đổi đề xuất

### 2.1. Thêm trường `Chain` vào template TASK (T4)

```
# TASK-NNN: <tiêu đề>
**Complexity**: XS|S|M · **Sprint**: {N} · **Estimate**: ~Nh · **Session**: 1 Claude Code session
**Chain**: none | CH-{NNN}-{slug} ({i}/{n})
**Dependencies**: none | TASK-XXX (blocks|contract|file|data) — <lý do 1 dòng>[ · … ]
**Parallel**: yes — <chứng minh §Files rời hoàn toàn> | no — <file trùng + TASK trùng>
```

**Vì sao `Chain` chứ không phải sub-ID `TASK-049.1`**: cả corpus không có tiền lệ sub-ID, trong khi `TASK-NNN` là token của `feat(TASK-NNN)` commit grammar (`specflow-harness-templates.md:185`), branch `feature/TASK-012` (`handbook:1118`), tmux window (`handbook:1106`), ledger prefix (`handbook:1205`). Đổi mã = vỡ cả 5 chỗ để đổi lấy một thứ mà một trường text giải quyết được. `Chain` cho người đọc thấy ngay "3 task này là một chuỗi, đây là cái thứ 2" mà không đụng gì.

**Vì sao `Dependencies` cần LOẠI quan hệ**: knowledge đã có sẵn cách gỡ dep — mock-first (`SPECFLOW-SCAFFOLD-STANDARD-GUIDE-v1.0-draft.md:76` "Mock-first mở khóa song song tuyệt đối"; `specflow-ecosystem-guide.md:177`) — nhưng nếu dep chỉ là `TASK-003` trần thì không ai biết nó thuộc loại gỡ được hay không.

| Loại | Nghĩa | Gỡ bằng |
|---|---|---|
| `blocks` | thứ tự cứng | không gỡ được |
| `contract` | chờ contract/endpoint | mock-first khi contract đã pin |
| `file` | chỉ đụng chung file | đổi ranh giới task |
| `data` | chờ seed/migration | tách seed thành task đầu chain |

### 2.2. `task-write` — Bước 0 "Ngân sách & Tách"

Ngân sách siết dưới trần `M ≤16h` của `templates-bundle.md:148` (dự án chỉnh theo mình):

> **≤8h · ≤8 file · ≤6 FR-T · ≤3 endpoint · ≤2 màn**. Vượt ≥1 → KHÔNG viết FRS một file; trình phương án tách, chờ approve.

Thứ tự cắt: (1) **vertical slice theo endpoint/màn** — mặc định, vì nó làm §Files rời nhau *by construction*; (2) theo ranh giới file; (3) nền dùng chung thành task đầu chain.

Hai kiểu cắt **SAI**, phải từ chối:
- **Cắt theo tầng** ("task chỉ repository", "task chỉ DTO") — phá `FR↔TASK↔US trace 2 chiều` (`SPECFLOW-SCAFFOLD-STANDARD-GUIDE-v1.0-draft.md:72`, `audit-checklists.md:131`); không task con nào giao được giá trị đo được.
- **Cắt để lách gate** — chính là **AP-6 split-attack** (`handbook:378`). Chốt chặn: mỗi task con phải tự trace ≥1 FR/US và tự có ≥3 Test Case.

⚠️ Lưu ý tension đã biết: ngân sách chặt hơn ⇒ nhiều task hơn, đụng trần "Medium/Complex 10-30 TASK" (`templates-bundle.md:148`). Đề xuất coi 10–30 là **mềm** ở tier Complex, hoặc gỡ hẳn — vì count không phải thứ cần khống chế, kích thước mới là.

### 2.3. `task-review` — 3 mục checklist mới + một script

- **L. Ngân sách & tách** ⛔ — đếm THẬT từ §Files/§FR/§endpoint, không tin `Complexity` khai trong header. Vượt = BLOCKER **kèm điểm cắt cụ thể**, không chỉ "nên tách".
- **M. An toàn song song** ⛔ — chạy `task-collision.sh` và dán output. `Parallel: yes` mà có file trùng = BLOCKER. **Suy đoán "chắc không đụng" = FAIL mục M.**
- **N. Chain & dependency DAG** — dep có loại + lý do; mã dep tồn tại thật; **không vòng** (khớp DoD `deps DAG`); thành viên chain tham chiếu chéo, `(i/n)` khớp.

Verdict mở rộng thành `PASS | NEEDS-FIX | BLOCKED` (Handbook reviewer dùng `APPROVE / REQUEST CHANGES / BLOCK` — cùng hình dạng 3 bậc).

**Chế độ legacy bắt buộc có**: task viết trước khi grammar này tồn tại → L/M/N in **INFO**, không hạ verdict. Không có nó thì ngày áp chuẩn là ngày cả kho task chuyển đỏ, và đội sẽ tắt gate thay vì sửa task.

## 3. Script kèm theo — `_shared/task-collision.sh`

Đây là mảnh làm cho luật `Parallel` **kiểm được**: đọc §"Files to Create/Modify" của mọi task cùng `Sprint`, in ma trận đường dẫn bị ≥2 task khai; tách riêng nhóm sổ append-only (`docs/progress/**`) vì chúng luôn trùng theo thiết kế.

```
bash .claude/skills/_shared/task-collision.sh <SPRINT>            # ma trận cả sprint
bash .claude/skills/_shared/task-collision.sh <SPRINT> TASK-NNN   # task này đụng ai
```

Hệ quả kéo theo, phải nói rõ trong template: **§Files to Create/Modify từ nay là DỮ LIỆU, không phải văn mô tả** — ghi đường dẫn đầy đủ từ gốc repo, không glob, không ghi tắt. Nó vốn đã là dữ liệu ở một chỗ khác rồi: gate của `implement-task` là *"không sửa file ngoài Files to Create/Modify"* (`specflow-harness-templates.md:98`) và mục 8 của reviewer là *"Scope discipline"* (`:161`). Đề xuất này chỉ dùng lại đúng trường đó cho việc thứ hai.

## 4. Chỗ cần sửa nếu knowledge nhận đề xuất

| File | Sửa |
|---|---|
| `specflow-templates-bundle.md:125-148` (T4) | thêm `Chain`; grammar `Dependencies` có loại; `Parallel` bắt buộc mệnh đề |
| `nexlab-specflow-handbook-v1_2.md:238-252` | template TASK đang **thiếu hẳn `Parallel`** — đồng bộ với T4 |
| `specflow-templates-bundle.md:309-318` (T8 SPRINT) | bảng Plan thêm cột `Parallel` / `Chain` |
| `audit-checklists.md:78` | danh sách trường đang dùng từ vựng cũ (`Depends on`, `Files to Touch`) — thống nhất theo T4 |
| `specflow-harness-templates.md` | bổ sung thân skill `task-write`/`task-review` (hiện chỉ có tên) |

## 5. Điều đề xuất này **không** giải quyết

- Không có artefact nào ghi **ai sở hữu file nào** ở cấp sprint; script suy ra từ §Files mỗi lần chạy. Nếu §Files sai thì gate sai theo — rác vào, rác ra.
- So khớp đường dẫn theo **chuỗi nguyên văn**: `app_en.arb` và `lib/core/l10n/arb/app_en.arb` bị coi là 2 file. Đây là lý do luật "ghi đường dẫn đầy đủ" phải nằm trong template chứ không phải trong lời khuyên.
- Chưa có **sàn** kích thước task (chống băm vụn). Trần thì rõ, sàn thì chỉ có AP-6 và luật "≥1 FR + ≥3 test mỗi task con" gánh.
