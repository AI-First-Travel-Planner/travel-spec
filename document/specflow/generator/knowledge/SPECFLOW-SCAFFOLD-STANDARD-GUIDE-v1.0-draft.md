# SpecFlow Scaffold — Hướng dẫn Sử dụng & Setup TIÊU CHUẨN

> **v1.0-draft** (19/07/2026) · Đúc kết từ dự án tham chiếu **Doctor Plus** (ecosystem 2 hệ, 355 files, harness FULL, dry-run verified). Đối tượng: PM/BA vận hành HỆ 1 (Generator) + Tech Lead setup HỆ 2 (Claude Code). Tài liệu này **generic** — thay `{project}` bằng tên dự án. Đề xuất đưa vào Project Knowledge của Generator.

## 1. Vòng đời chuẩn (2 hệ)

```
HỆ 1 (Claude Chat — Generator)                    HỆ 2 (Claude Code — thi công)
Intake → Draft → Tier → [Ecosystem] → Per-system   setup-specflow.sh → repo populate
→ [Design D-F0] → Phase E → Audit → PACKAGE  ───►  → verify gates → /implement-task …
        (mọi quyết định nằm trong FILES — chat có thể biến mất)      (SPEC TRONG REPO = chân lý; đổi requirements → quay lại HỆ 1 Mode M3)
```

## 2. OPTIONS quy mô & cấu trúc (chọn 1 — bảng quyết định)

| # | Option | Tín hiệu chọn | Cấu trúc repo | Artifacts tối thiểu | Harness/Setup | Gates |
|---|---|---|---|---|---|---|
| O1 | **Simple / single-repo** | ≤5 features · 1 dev · ≤1 tuần | 1 repo: `CLAUDE.md + .claude/ + docs/{specs,progress}` | PRD rút gọn · 3–8 TASK S · seeds tối thiểu | **10 skills chuẩn** (copy nguyên core — thực dùng Core-4; skill thừa vô hại nhờ `disable-model-invocation`) · zero-setup | 24 (bỏ design) |
| O2 | **Medium / single-repo** | 6–15 features · 1–3 dev · 2–8 tuần | Như O1 + `docs/design` nếu UI | PRD 7§ đủ · 10–30 TASK S/M · TEST_PLAN · sprints | **10 skills chuẩn** (thực dùng Core-4 + Operational-4) | 24/27 |
| O3 | **Complex / single-repo** | >15 features · 4+ dev · >2 tháng · compliance | O2 + ADRs nhiều + sprint plan đủ | Đủ bộ như Doctor Plus per-hệ | **10 skills FULL** | 27 (UI) |
| O4 | **Ecosystem-MONO** ⭐ (Doctor Plus) | 2–3 hệ · **1 team/2–3 lane** · contracts đổi nhanh giai đoạn đầu | 1 repo: `specs/ + {sys1}/ + {sys2}/ + root guard CLAUDE.md + *.code-workspace` | `specs/` layer đầy đủ (mục 4) + mỗi hệ = 1 bộ O3 | 10 skills/hệ · hook AP-E1 chặn `../specs` · 1 lệnh setup cả cụm | 27/24 per hệ + 7 ecosystem gates |
| O5 | **Ecosystem-MULTI-repo** | ≥3 hệ · nhiều team độc lập · release lệch nhịp · phân quyền repo | 1 **specs-repo** ("hiến pháp") + N system-repos (mỗi repo pin version specs qua git tag/submodule/registry) | specs-repo = mục 4; mỗi system-repo = O3 + rule 09 trỏ specs-repo | Setup per repo; cascade qua release specs-repo (CASC-E + version bump bắt buộc) | Như O4 + release discipline |
| +B | **Brownfield overlay** (cộng vào O1–O5) | Có codebase đang chạy | Thêm `docs/specs/retro/` (reverse-PRD 🟡 verify với code) | Specs cho new-work + retro cho hot modules · TASK migration tách riêng | Gradual — không rewrite | như base |

**Chọn nhanh**: nghi ngờ giữa O4/O5 → hỏi 2 câu: *(a) contracts còn đổi hàng tuần không? (b) các hệ có cần quyền truy cập repo tách biệt không?* — (a)=yes & (b)=no → **O4** (Doctor Plus đã chứng minh: cascade tức thời, 1 lệnh setup, guard root chống nhầm lane).

## 2b. Ánh xạ mô hình dự án (software portfolio) → option + điều chỉnh

| Mô hình dự án | Option | Điều chỉnh so với chuẩn |
|---|---|---|
| Web app greenfield (client) | O2/O3 | Chuẩn nguyên bản |
| Ecosystem đa app (kiểu DP) | O4/O5 | Chuẩn nguyên bản |
| **Mobile app** (RN/Flutter/native) | O2, hoặc 1 hệ trong O4 | rules 02/05 lệnh build mobile; DEPLOYS thêm cột build#/store; gate release = store review (CONFIRM PROD giữ) |
| **AI-là-lõi** (RAG/pipeline/ML) | O2/O3 + rule 07 bật | PRD nặng FR-AI/NFR-AI; evals-first: TASK đầu = dựng evals harness; fix-bug Type C chủ đạo |
| API/integration platform, ít UI | O2/O3 no-UI | Bỏ 08/PAGE/tokens; contract-first càng chặt |
| Landing/website nhỏ | O1 + design flow | TASK S; TEST_PLAN tối giản; vẫn TDD |
| **PoC/MVP 1–2 tuần** | O1 + nhãn `spike` | Được throwaway NHƯNG không hạ Hard Rules; spike ghi DECISIONS; nếu PoC "lên đời" → M5 mini retro-spec trước khi build tiếp |
| **Maintenance/retainer** (đã live) | Steady-state mode | Không sprint dày: vòng CR §23 + /tweak + /fix-bug; sprint thưa theo tháng; metrics-report làm báo cáo retainer |
| **Product nội bộ Nexlab** (SaaS) | O2–O4 | Vai "client sign-off" → PO nội bộ; gates PH-x giữ nguyên, đổi người ký |
| Kế thừa mid-flight từ agency khác | M5 + M4 | Audit artifacts cũ (M4) trước, rồi Brownfield overlay |
| Legacy takeover lớn | M5 Brownfield | Xem mục nâng cấp dưới |
| Embedded/desktop đặc thù | Ngoài phạm vi tối ưu | Dùng O2 + tự điều chỉnh 02/05; harness vẫn chạy (agnostic) |

**Brownfield nâng cấp (M5)**: bước reverse-engineering nên giao cho **HỆ 2**: Claude Code chạy `/research` + `/spec-check` trực tiếp trên codebase để sinh retro-PRD/arch draft (🟡 verify), thay vì đoán từ mô tả; chọn hot-modules theo tần suất bug + tần suất thay đổi (git log); TASK migration luôn tách riêng, ước tính thận trọng ×1.5.

## 3. Quy trình chuẩn 8 bước (HỆ 1) — mỗi bước có gate

| Bước | Output bắt buộc | Gate / bài học [DP] |
|---|---|---|
| 1 Intake | Bảng completeness 6 buckets + mode M1–M5 | Không finalize khi Problem/Scope 🔴 |
| 2 Annotated Draft | Skeleton PRD với 🔴/🟡 tại chỗ + Q-batch | ≤3 vòng; còn lại → OQ/BLOCKERS [DP: OPEN-QUESTIONS-CONSOLIDATED là tracker sống suốt dự án] |
| 3 Tier routing | Option O1–O5 confirmed | User quyết, không tự chọn |
| 4 Ecosystem layer (O4/O5) | `specs/`: ECOSYSTEM-PRD → domain-model (SM+enums+INV) → **api-contracts + openapi** → ADR-E → design-tokens → permissions seed → progress ×5 | openapi = biên giới duy nhất giữa lanes; **states/ = GENERATED từ domain-model §4 bằng generator, cấm chép tay** [DP: 0-drift] |
| 5 Per-system | PRD 7§ → architecture+ADR → CLAUDE.md<30 + rules → TASKs S/M (README inventory + trace FR) → TEST_PLAN T11 → seeds 6 ledger + sprints | AC = WHO·ACTION·RESULT / EARS; **mock-first**: Wave-1 không chờ backend lẫn design [DP: 2 lane chạy song song từ W1] |
| 6 Design D-F0 (UI + có prototype) | **EXPORT-INTAKE** (spec nạp) → Triage A–D + Gap Audit 8 điểm → **DESIGN-GAP-REPORT + INDEX generated** → chốt tokens/PA → MASTER + pages/*.md (nhóm ưu tiên trước) → TASKs PORT/BUILD | Nguyên tắc #1: **giữ nguyên bản export**; deadline design = trước sprint UI đầu, kèm fallback BUILD-from-PRD [DP: tokens conflict phải chốt bằng quyết định ghi DECISIONS + CASC; màn ngoài FR → **CR**, không lặng lẽ nhét P0] |
| 7 Phase E | permissions.yaml seed · setup-specflow.sh (mục 5) · **dry-run trong sandbox BẮT BUỘC** · zip + SHA-256 | Dry-run đã bắt 3 bug thật [DP] — không ship script chưa chạy |
| 8 Audit + Handoff | AUDIT (per-artifact + cross + compliance + deep-dive) · MANIFEST · HANDOFF · **HUMAN-ACTIONS (người × tuần)** · SETUP-GUIDE | Verdict + điều kiện human-gate liệt kê bằng file |

## 4. Package chuẩn (root docs bắt buộc — mọi option)

`PACKAGE-MANIFEST` · `HANDOFF` · `HUMAN-ACTIONS` · `SETUP-GUIDE` · `AUDIT-REPORT` · `setup-specflow.sh` · `OPEN-QUESTIONS` · (+O4: root `CLAUDE.md` guard + `*.code-workspace` per lane) · `*.zip + .sha256`. Ecosystem `specs/` = PRD·domain-model·contracts/openapi·ADR-E·design-tokens(+css nếu có)·states/(generated+generator)·permissions.yaml·cr/·progress×5.

## 5. Setup & Harness (HỆ 2)

- **Script chuẩn = PACKAGE_DIR mode** (artifacts là file thật; heredoc chỉ cho gói nhỏ <~30 files): template-first → `specflow-reset` → populate idempotent (rsync -ac --backup) → `.gitignore` (bak/zip/.env) → commit `spec: initial…` → verify. **Idempotent + không để zip/manifest lọt repo** [DP bug thật].
- **🔒 Harness**: ưu tiên template repo official; không có → **fallback FULL H1–H8**: rules 01-hard-rules/05-commands/06-commit-style verbatim · settings 5 hook events + deny + 2 hook scripts (guard `../specs` AP-E1, cascade-check) · reviewer 9 mục · **12 skills + INDEX** · 12 commands wrapper + INDEX (gồm task-write, task-review). Mọi file header GENERATED + nghĩa vụ merge official.
- **Chuẩn Claude Code hiện hành phải áp** [DP audit]: skill side-effect → `disable-model-invocation: true` (8/10); skill read-only → `allowed-tools: Read, Grep, Glob` (spec-check, research); reviewer tools superset per stack (`npm/pnpm/pytest/make test`); lưu ý CC đã **merge commands↔skills** — wrapper giữ cho tương thích, không chứa logic.
- **Vận hành**: mỗi lane `cd {sys} && claude` (KHÔNG chạy ở root — guard chặn); VS Code → mở `*.code-workspace` (folder đầu = hệ vì extension lấy folder đầu làm cwd) hoặc integrated terminal; `/add-dir ../specs` khi cần; 1 session = 1 task.

## 6. Definition of SHIPPED (checklist nghiệm thu package — Doctor Plus đạt 100%)

☐ 0 vague terms · ☐ mọi 🔴 đều tracked (Q-id/BLK/RISK) · ☐ TASK 100% S/M + ≥3 tests + EARS + deps DAG · ☐ CLAUDE.md <30 ×N hệ · ☐ FR↔TASK↔US↔contract trace 2 chiều · ☐ generated files 0-drift (regen idempotent) · ☐ TEST_PLAN owner có tên + NFR đo được (🔴=0) · ☐ conformance suite harness 0 lỗi · ☐ dry-run setup PASS + repo sạch · ☐ HUMAN-ACTIONS đủ người×tuần · ☐ zip + SHA.

## 7. 12 bài học Doctor Plus (đã hấp thụ vào chuẩn trên)

1 Mock-first mở khóa song song tuyệt đối. 2 States/tokens/permissions = generate, đừng chép. 3 Design export: giữ nguyên bản, port = tái tạo theo layout/copy/behavior, không copy class. 4 Màn không có FR → CR, kèm tension timeline nói thẳng. 5 Maker-checker thể hiện bằng **UI-absence** + test "nút không tồn tại". 6 Kiêm nhiệm role → ghi wear-two-hats + checker đối trọng. 7 Deadline design gắn sprint + fallback rõ. 8 Dry-run script trong sandbox trước khi ship. 9 Audit narrative giữ lịch sử, chỉ sửa trạng thái sống. 10 Mọi số trong AC phải trace nguồn hoặc 🟡. 11 Root guard + code-workspace cứu người dùng khỏi sai lane. 12 Chuẩn nền tảng (CC) đổi nhanh — audit harness phải đối chiếu docs hiện hành, không trí nhớ.
