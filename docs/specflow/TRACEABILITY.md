# Truy vết, mã định danh và quy ước git — ATP

> Mọi dòng code phải lần ngược được về một mã BRD. Mọi mã BRD trong phạm vi phải lần xuôi được tới test.
> v1.1 · 27/10/2026 · thay v1.0 (23/10): bỏ nhắc chuẩn ngoài; ví dụ branch và cascade lấy từ nhánh và `CASC-E` thật của repo

## 1. Chuỗi truy vết

```mermaid
flowchart LR
    BRD["BR/FR/NFR/TR/BRULE-ATP-xx<br/>AC-ATP-xx · OBJ-ATP-xx"] --> FL["FL-xx<br/>(Feature List)"]
    FL --> F["F-GDn-xx<br/>(PRD giai đoạn)"]
    F --> SF["FR-AP-xx / FR-BE-xx<br/>(PRD hệ)"]
    SF --> T["TASK-NNN<br/>FR-TNNN-k"]
    T --> TC["Test case + SP-xx<br/>(TEST_PLAN)"]
    T --> C["commit test( / feat(TASK-NNN)"]
```

Chiều ngược kiểm bằng `/spec-check` (code → spec) và `/task-review` mục B, C (task → PRD).

## 2. Bảng mã

| Mã | Ở đâu | Định dạng | Ví dụ | Ghi chú |
|---|---|---|---|---|
| BR / FR / NFR / TR / BRULE / OBJ / RISK | BRD | `{LOẠI}-ATP-NN` | `BRULE-ATP-17` | Không tái dùng mã đã Withdrawn |
| AC | BRD §16 | `AC-ATP-NN` | `AC-ATP-23` | Tiêu chí nghiệm thu nghiệp vụ |
| Q | BRD §17 | `Q-NN` | `Q-12` | Câu hỏi mở cấp nghiệp vụ |
| FL | Feature List | `FL-NN` | `FL-07` | Không đánh lại số; feature mới tiếp từ số lớn nhất |
| F | PRD giai đoạn | `F-GD{n}-NN` | `F-GD1-05` | Feature chi tiết, 1 bề mặt + 1 người dùng |
| FR-AP / FR-BE | PRD hệ app / backend | `FR-AP-NN` · `FR-BE-NN` | `FR-BE-12` | Yêu cầu tầng hệ |
| NFR-AP / NFR-BE / NFR-AI | PRD hệ | như trên | `NFR-AI-02` | NFR-AI: chất lượng, độ trễ, quyền riêng tư |
| US | PRD hệ | `US-AP-NN` | `US-AP-03` | User story, trace ≥1 FR |
| ADR-E / ADR-AP / ADR-BE | ADR xuyên hệ / theo hệ | `ADR-E01` · `ADR-AP01` · `ADR-BE01` | `ADR-E02` | Đảo quyết định = ADR mới, ADR cũ `Superseded` |
| TASK | `{hệ}/docs/specs/tasks/` | `TASK-NNN` (3 số, **đánh riêng từng hệ**) | `TASK-014` | Không dùng `TASK-014.1`; quan hệ cha con ghi ở trường `Chain` |
| FR-T | trong TASK | `FR-T{NNN}-k` (k ≤ 6) | `FR-T014-2` | |
| CH | trong TASK | `CH-{NNN}-{slug} (i/n)` | `CH-020-ai-gen (2/3)` | Chuỗi task anh em |
| SP | TEST_PLAN hệ | `SP-NN` | `SP-03` | Kịch bản smoke/E2E |
| EVAL | `afp-backend/evals/` | `EVAL-NN` | `EVAL-01` | Bộ đánh giá AI (gồm bộ 20 chuyến FL-33) |
| BUG | `{hệ}/docs/progress/bugs/` | `BUG-NNN` | `BUG-007` | Một file một bug |
| B | `{hệ}/docs/progress/BLOCKERS.md` | `B-NN` | `B-03` | Nhãn A/B/C khi là lỗi spec |
| CR | `afp-ecosystem/cr/` | `CR-NNN` | `CR-001` | |
| CASC-E | `afp-ecosystem/progress/CASCADE-ALERTS.md` | `CASC-E-NNN` | `CASC-E-004` | Mỗi lần đổi contract/design-tokens |
| ESC | `afp-ecosystem/progress/ESCALATION.md` | `ESC-NNN` | `ESC-002` | Việc cần người quyết, xuyên hệ |
| OQ | `afp-ecosystem/OPEN-QUESTIONS-TRACKER.md` | `OQ-NN` | `OQ-05` | Câu hỏi kỹ thuật/vận hành; câu nghiệp vụ dùng Q-NN của BRD |
| AC (PRD) | PRD giai đoạn | `AC-Fnn.k` | `AC-F14.3` | AC của feature chi tiết F-GDn-nn |
| R | PRD giai đoạn §11 | `R-NN` | `R-01` | Rule tầng PRD (BRULE-ATP là rule của BRD) |
| INT | PRD giai đoạn §10 | `INT-NN` | `INT-02` | Điểm tích hợp ngoài; FR phụ thuộc INT "chưa rõ" gắn `[AT-RISK — INT-xx]` |
| DX | PRD giai đoạn §16 | `DX-NN` | `DX-01` | Đề xuất bổ sung chưa có nguồn — chờ chủ dự án duyệt |

**Cấp mã mới:** trước khi dùng một số, `git fetch` rồi `git grep` mã đó trên mọi ref — hai người cùng cấp một số là lỗi thường gặp nhất khi làm song song.

## 3. Ký hiệu trạng thái trong tài liệu

| Ký hiệu | Nghĩa |
|---|---|
| 🔴 `[CẦN LÀM RÕ — Q-NN]` | Chặn — chưa được viết task |
| 🟡 `[ASSUMPTION A-NN]` | Giả định chạy tạm; im lặng tới hạn = chốt mặc định |
| ⏳ `quyết-định-tạm` | Đã chọn tạm 1 trong 2 đường, ghi cả hai |
| `⟨Δ dd/mm⟩` | Sửa tại chỗ tài liệu sống, kèm nguồn quyết định |

## 4. Git

**Branch** — `{hệ}/{loại}/{mô tả}`; `{hệ}` ∈ `app · backend · ecosystem · design`; `{loại}` ∈ `spec · feat · fix · design · chore · esc`. Đổi contract/PRD chạm hệ khác: `cascade/{hệ provider}/{mô tả}`. Không dùng dạng ngược `spec/{hệ}/…`. Nhánh thật trong repo để làm mẫu: `ecosystem/spec/adr-prd-progress` · `app/chore/harness-sync` · `backend/chore/harness-sync` · `design/app-web-pages-sync` · `chore/pr-template-codeowners`.

| Việc | Ví dụ |
|---|---|
| Spec task | `backend/spec/task-014-ai-generate` |
| Thi công | `app/feat/task-021-trip-form` |
| Sửa bug | `app/fix/bug-007-budget-format` |
| Đổi contract (cascade) | `cascade/backend/casc-e-008-account-api-v0.2` — PR nhãn `cascade` (CASC-E-008: `account-api` v0.1 → v0.2) |
| Design | `design/app-trip-create` |
| Việc nền | `chore/<slug>` |

**Commit — 9 tiền tố** (`.claude/rules/06-commit-style.md`):
`feat(TASK-NNN)` · `fix(BUG-NNN)` · `test(TASK|BUG-NNN)` · `spec(TASK-NNN|CR-NNN)` · `design({page})` · `refactor({area})` · `tweak({scope})` · `docs({scope})` · `chore({scope})`.
`test(` trước `feat(` trong cùng task. `spec(` commit riêng, không trộn code.

**PR** — tiêu đề **bắt đầu bằng tiền tố hệ**: `(app)` · `(backend)` · `(ecosystem)` · `(design)` · `(ba)`.
Ví dụ: `(backend) spec(TASK-014): AI sinh 3 phương án cho 1 điểm đến`. Thân PR: link TASK/CR · file spec đổi · hệ bị cascade · mục **"Cần anh/chị nhìn"** đúng một câu.
**Không push thẳng `main`.** Merge = spec có hiệu lực.

## 5. Phiên bản tài liệu

| Tài liệu | Quy tắc |
|---|---|
| BRD, Feature List, SOW, Master Plan | `vX.Y — dd/mm/yyyy · thay vX.Y-1`; ghi lý do ở dòng đầu |
| PRD giai đoạn, PRD hệ | `vX.Y`; sửa tại chỗ ghi `⟨Δ dd/mm⟩` + nguồn; thay đổi sau merge thêm khối "Delta" ở Phụ lục A (mẫu: `afp-ecosystem/prd/PRD-GD-TEMPLATE.md`) |
| API contract | `vX.Y` trong front-matter + §Changelog; mỗi bump có `CASC-E` |
| ADR | `Status: Proposed → Accepted → Superseded by ADR-xx` |
| TASK | Không version — đóng băng sau ship |
