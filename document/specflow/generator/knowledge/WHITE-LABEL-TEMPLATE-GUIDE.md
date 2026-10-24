# SpecFlow Scaffold Template (WHITE-LABEL) — Hướng dẫn sử dụng

> **v1.0-draft** ({{DATE}} build 19/07/2026) · Chưng cất từ dự án tham chiếu Doctor Plus (452 files, 4 vòng audit) · Người dùng: **Generator (HỆ 1)** là engine điền chính; PM/TL đọc để hiểu cấu trúc.

## 1. Triết lý phân lớp (kết quả phân tích tái-sử-dụng)

| Lớp | Thư mục | Bản chất | Cách dùng |
|---|---|---|---|
| **A — CORE** (35 files) | `core/` | Project-agnostic, **đã verified** (conformance + dry-run): harness 12 skills + INDEX + 12 commands + INDEX (gồm task-write, task-review) + reviewer + settings 5 hooks + 3 hook scripts (shebang-fixed) + verify/metrics + rules 01/05/06 (01 có rule No-direct-push) · setup script · gen-states.py · gitignore | **Copy nguyên, 0 sửa nội dung.** Sửa lớp này = sửa cho MỌI dự án → chỉ qua governance (template team) |
| **B — TEMPLATES** (32 files) | `templates/` | Sườn cấu trúc đã ổn định qua audit + `{{PLACEHOLDER}}` + `<!-- GEN: hướng dẫn điền -->` | Generator điền ruột theo intake từng dự án |
| **C — không kèm** | — | PRD/TASKs/arch content, states/, prototype của dự án cũ | Tham khảo tại reference package (Doctor Plus zip); `states/` luôn GENERATED bằng `core/gen-states.py`, **không bao giờ là template** |

## 2. Quy ước placeholder (máy đọc được — chuẩn bị cho tool hoá)

- Biến: `{{UPPER_SNAKE}}` · Lặp: `<!-- GEN:REPEAT X --> … <!-- /GEN:REPEAT -->` · Điều kiện: `<!-- GEN:IF UI -->…<!-- /IF -->` · Chỉ dẫn tự do cho Generator: `<!-- GEN: … -->` (xóa khi render).
- **Bảng biến chuẩn (28)**: PROJECT_NAME · PROJECT_SLUG · CLIENT_NAME · CLIENT_SIGNOFF_NAME · PM_NAME · TL_NAME · QA_NAME · GIT_ORG · DATE · PKG_VERSION · VER · TIMELINE_WEEKS · CLOUD_REGION · DOMAIN (healthcare/fintech/…) · COMPLIANCE_LIST · TIER/OPTION (O1–O5) · SYS_LIST + per-hệ {SYS_NAME, SYS_DIR, SYS_CODE, SYS_ROLE, SYS_ICON} · STACK_PREREQS · STACK_PINS · PROJECT_COMMANDS · BANNED · ROLE_LIST · SM_COUNT · FIRST_TASK_ID · MODULE/CONSUMERS (per contract) · FILE_COUNT.

## 3. Quy trình GEN dự án mới (3 bước — Generator thực thi)

1. **Intake → chọn Option O1–O5** (Guide chuẩn §2) → xác định SYS_LIST, danh sách file cần render (O1/O2 bỏ tầng specs/ ecosystem; không UI → bỏ 08/PAGE/design-tokens; không AI → bỏ 07).
2. **Render**: copy `core/` nguyên trạng (gitignore→`.gitignore`; setup script giữ nguyên — đã env-driven) → render `templates/` theo bảng biến + clarify content (mỗi `<!-- GEN -->` = một nghĩa vụ điền, **không được để sót placeholder** trong bản final) → chạy `gen-states.py` từ domain-model → pre-populate harness từ `core/harness` vào từng hệ (scaffold tĩnh init-là-chạy).
3. **Nghi thức Phase E bắt buộc** (không bỏ): dry-run setup sandbox · conformance suite harness · structural gates scan · zip + SHA-256 · MANIFEST/AUDIT stamp.

## 3b. File-set theo option (render đúng, không thừa)

| Option | specs/ layer | rules 09 + root-guard + workspace | Cấu trúc |
|---|---|---|---|
| O1–O3 single-repo | ✗ bỏ | ✗ bỏ (không có `../specs`) | **Repo phẳng**: CLAUDE.md + .claude/ + docs/ ở root; harness copy thẳng vào root; KHÔNG cần setup script (zero-setup thuần) |
| O4 mono | ✓ | ✓ | Như Doctor Plus |
| O5 multi-repo | ✓ (specs-repo riêng) | ✓ per system-repo | rule 09 trỏ specs-repo qua pin version |

## 4. Những gì CỐ TÌNH không template hoá (đừng "cải tiến" ngược)

`states/` (generated-only, chống drift) · nội dung Hard Rules/skills/settings (verbatim-governed lớp A) · số liệu NFR/AC (phải trace từ intake thật, template chỉ chừa chỗ) · AUDIT-REPORT (sinh từ audit thật, không có sườn giả).

## 5. Versioning & đồng bộ

- Template này version độc lập (`v1.0-draft`). Nguồn lớp A = harness đã đóng băng của DP; khi **template repo official v1.7/v1.8** phát hành → thay `core/harness` bằng official, bump v1.1.
- Sửa lỗi phát hiện ở dự án nào → vá tại đây trước (1 nguồn), rồi sync xuống dự án qua cơ chế 3 tầng (SETUP-GUIDE 7b của mỗi dự án).

## 6. Definition-of-Done của MỘT LẦN GEN (checklist nghiệm thu)

☐ 0 chuỗi `{{` còn sót trong output ☐ 0 `<!-- GEN` còn sót ☐ Option đúng tier + file-set đúng option ☐ states 0-drift ☐ conformance harness 0 lỗi ☐ dry-run PASS ☐ Definition-of-SHIPPED 11 ô (Guide chuẩn §6) ☐ zip + SHA.
