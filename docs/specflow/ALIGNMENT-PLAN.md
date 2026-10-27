# Kế hoạch căn chỉnh — dựng nền và mở cổng (ATP)

> Căn chỉnh = đưa hồ sơ, harness, mã và quy trình của ATP về cùng một sự thật trước khi mở cổng nhóm Luồng AI và đạt M1.
> Người lập: PM (phiên 25/10/2026) · Cập nhật 27/10/2026 · Người duyệt: Sang (chủ dự án) · Đối trọng: Bình
> Quy trình: [`WORKFLOW.md`](./WORKFLOW.md) v3.0 · Theo DECISIONS 24/10: kế hoạch chia theo **đợt và điều kiện xong**, không gắn ngày.
> v2.0 · 27/10/2026 · thay bản 25/10: bỏ bảng đối chiếu với chuẩn ngoài, viết lại hiện trạng theo `DECISIONS.md`, `ESCALATION.md`, `SYSTEM-STATUS.md`; giữ mã đợt P0–P3 và §4 checklist (được `ROLES-AND-AGENTS.md`, `SKILLS.md`, `NEW-FEATURE-WORKFLOW.md` trích dẫn)

---

## 1. Kết luận nhanh

Repo `travel-spec` đã dựng SpecFlow từ 23/10 nên **khung đã đúng**: ecosystem + 2 hệ chung cấu trúc, contract governance, CR, đóng băng phiếu, ADR-E. Việc còn lại để mở được cổng nhóm Luồng AI và đạt M1:

1. **Cổng chưa mở cho nhóm feature nào:** chưa có design export (điều kiện 2), PRD-GD1 chưa merge (điều kiện 3). Đây là việc của design + chủ dự án, không sửa được bằng tài liệu.
2. **Governance GitHub mới làm một phần (ESC-003):** `CODEOWNERS` + PR template đã có ở 3 repo; bảo vệ nhánh `main` và CI `contracts.yml` chưa.
3. **Harness chưa audit:** hook là stub; rule 02/03/04/05 còn ô `<điền>` vì ADR-E03, E04, E06, E07 chưa `Accepted`.
4. **Nối repo code với harness mới chốt (ESC-002):** harness đã chép sang repo code, chưa gắn submodule `specs/`.
5. **Mã đi trước hồ sơ (ESC-001):** đã chốt hướng 25/10 (giữ Spring Boot, gỡ phần chưa cần, ADR-E02 `Accepted` 26/10); còn thi công trong task khung backend.

Hồ sơ quy trình đã viết lại thành một bộ độc lập, nhất quán vào 27/10 (`docs/specflow/` v3.0).

---

## 2. Yêu cầu ↔ hiện trạng

| # | Yêu cầu (nguồn trong quy trình) | Hiện trạng đến 27/10 | Mức | Việc → đợt |
|---|---|---|---|---|
| G1 | Bộ quy trình đủ file, tham chiếu liền mạch (`WORKFLOW.md`) | Dựng lại 25/10; viết lại độc lập v3.0 ngày 27/10 | ✅ | — |
| G2 | Cổng **3 điều kiện**: design spec · export vào repo · PRD cột mốc (§5) | Đã áp; D2 cổng theo nhóm feature — Sang xác nhận 26/10 | ✅ | — |
| G3 | Thang **L1–L4** (§8) | Đã áp (L0 gộp vào L1) | ✅ | — |
| G4 | Design export 2 dạng (screen board + từng màn) vào repo (§5 điều kiện 2) | Có `afp-design/{app,web}/exports/{board,screens}/` + quy ước; mọi dòng `Export` vẫn "chưa có" | 🔴 | Vẽ + export màn nhóm Luồng AI → **P2** |
| G5 | PRD cột mốc = 1 tài liệu, đã gồm feature list chi tiết (§15 luật 1) | `PRD-GD1.md` v2.2 đúng dạng (40 feature F-GD1-xx) nhưng **chưa merge** | 🟠 | PR `(ecosystem) spec(PRD-GD1)` → **P0.3** |
| G6 | Mức Complex: đủ 6 sổ progress + `sprints/` (§10) | Đủ; `docs/progress/journal/` một file một entry ở 2 hệ | ✅ | — |
| G7 | Không push `main`, CODEOWNERS enforce, CI `contracts.yml` xanh (§11) | `CODEOWNERS` handle thật + PR template (PR #1 mỗi repo, 25/10); bảo vệ nhánh chờ nâng GitHub Team; chưa có CI | 🟠 | **P1.3**, **P1.4** (ESC-003) |
| G8 | Branch `{hệ}/{loại}/{slug}`, cascade `cascade/{hệ}/…`, PR `(hệ)` (`TRACEABILITY.md` §4) | Đã có dạng `cascade/` | ✅ | — |
| G9 | «Hồ sơ đổi trước — mã đổi sau» (nguyên tắc gốc) | ESC-001 chốt 25/10: giữ Spring Boot, gỡ WebSocket, pgvector/embedding/đọc PDF, Google Maps khỏi khung; ADR-E02 `Accepted` 26/10; chờ thi công task khung và spike E03 | 🟠 | **P1.1**, **P1.8** |
| G10 | Init Claude Code tại thư mục hệ; nối repo code với harness (§11) | ESC-002 chốt 25/10, ADR-E10 `Accepted` 26/10; harness đã chép vào repo code; chưa gắn submodule `specs/` | 🟠 | **P1.2** |
| G11 | Audit harness trước khi để agent chạy (`HARNESS-GUIDE.md` §3) | Bản nháp 25/10 ở `harness-audit-{backend,app}.md`, nhiều mục ⬜; hook là stub; rule 02/03/04/05 còn `<điền>` | 🟠 | **P1.5**, **P1.6** |
| G12 | Contract đổi ⇒ hệ ảnh hưởng ACK ≤24h (§11) | CASC-E-001 → 008: cột ACK còn trống; CASC-E-008 là breaking (ACK trước merge) | 🟠 | **P0.4** |
| G13 | Cập nhật spec Lối A/B bằng công cụ chạy được (§9) | `/new-spec` còn rút gọn, chưa thử với một delta thật | 🟡 | **P1.7** |
| G14 | Hook `.sh` giữ LF trên máy Windows | `.gitattributes` đã có `*.sh text eol=lf` | 🟡 | Chạy `git add --renormalize .` trong PR 1 (§5) |
| G15 | Thực thể xuyên hệ có một nơi riêng | Thực thể nằm ở PRD-GD1 §9 + ADR | 🟢 | Tách `afp-ecosystem/domain-model.md` (PR `cascade`) → **P3** |
| G16 | Harness đạt các điểm kỹ thuật bổ sung | Lượt kiểm 25/10 ghi: 9 skill thiếu `## Gates`/`## Outputs`; frontmatter skill chưa có `disable-model-invocation`/`allowed-tools`; `commands/INDEX.md` thiếu `$ARGUMENTS`; chưa có hook `PreCompact` (chưa kiểm lại 27/10) | 🟠 | Gộp vào **P1.6**; sửa một đợt chung cho 2 hệ (vùng 🔒, `HARNESS-GUIDE.md` §2) |

---

## 3. Kế hoạch theo đợt

Mỗi đợt xong khi **mọi dòng đạt "Xong khi"**. Đợt sau không bắt đầu phần thi công khi đợt trước còn dòng 🔴.

### P0 — Chốt hồ sơ quy trình (việc của chủ dự án + PM)

| # | Việc | Chủ | Đối trọng | Xong khi |
|---|---|---|---|---|
| P0.1 | Duyệt `WORKFLOW.md` và 6 quy định riêng của ATP (§14, đặc biệt D2 cổng theo nhóm feature); duyệt bộ `docs/specflow/` v3.0 viết lại 27/10 | Sang | Bình | Luật: Sang xác nhận 26/10 (DECISIONS 26/10). Bản v3.0: PR 1 (§5) merged |
| P0.2 | Đưa thay đổi đang nằm ở working tree vào `main` theo §5 | PM | TL hệ liên quan | Các PR merged; `git status` sạch |
| P0.3 | Merge PRD-GD1 v2.2 ⇒ **điều kiện 3 của cổng M1 đạt** | Sang | Bình + Nhi | PR `(ecosystem) spec(PRD-GD1)` merged |
| P0.4 | ACK CASC-E-001 → 008 theo cột "Hệ phải ACK" (app, backend module `web`, design); CASC-E-008 breaking ⇒ ACK trước merge | Nhi (app, design) · Bình (backend) | Bình ↔ Nhi chéo | Cột ACK có tên + ngày |

### P1 — Dựng nền để agent chạy được (nhóm việc Nền)

| # | Việc | Chủ | Đối trọng | Xong khi |
|---|---|---|---|---|
| P1.1 | **ESC-001**: chạy spike ADR-E03 (nhà cung cấp AI chưa ghi cứng, Spring AI chỉ gọi trong adapter `PlannerModel`); gỡ phần chưa cần khỏi khung `travel-backend` (WebSocket, pgvector/embedding/đọc PDF, Google Maps; giữ `firebase-admin` cho danh tính, FCM chưa dùng tới GĐ2) | Bình + Sang | Agent `Backend Architect` | E03 `Accepted` (E02 đã `Accepted` 26/10); `build.gradle` chỉ chứa thư viện có trong ADR |
| P1.2 | **ESC-002**: gắn `travel-spec` làm submodule `specs/` chỉ đọc trong repo code, ghim commit (sau khi `travel-spec` push); chạy thử `/implement-task` ở `travel-backend` | Bình + Nhi | Sang | `/implement-task` chạy được ở repo code (ADR-E10 đã `Accepted` 26/10) |
| P1.3 | **ESC-003**: bật ruleset bảo vệ `main` cho 3 repo (cần PR + review + CODEOWNERS, không ai được miễn; nâng GitHub Team) | Sang | Bình | Push thẳng `main` bị GitHub từ chối |
| P1.4 | CI `.github/workflows/contracts.yml`: mỗi file `api-contracts/*.md` có version + Changelog + dòng `registry.md`; PR chạm `api-contracts/` phải có dòng mới trong `CASCADE-ALERTS.md` | Bình | Nhi | CI chạy xanh trên PR thử, đỏ khi cố ý bỏ `CASC-E` |
| P1.5 | Chốt ADR còn `Proposed` (E03, E04, E06, E07); điền các ô `<điền>` của rule 02/03/04/05 ở 2 hệ theo ADR | Bình · Nhi | Sang | 10 ADR-E `Accepted`; không còn `<điền>` trong rule |
| P1.6 | Audit harness theo `HARNESS-GUIDE.md` §3 cho 2 hệ (sau P1.2) + sửa các điểm G16 trong **một** PR governance chung | Bình · Nhi | Agent `reviewer` | `afp-ecosystem/progress/harness-audit-{backend,app}.md` có checklist đã tick, mục ⬜ có người thử tay |
| P1.7 | BA chạy thử `/new-spec` + `ba-impact-analysis` với một delta nhỏ | Sang (BA) | Bình | Đầu ra đủ delta PRD · TASK mới · dòng TEST_PLAN · dòng `CASC-E` nếu chạm contract |
| P1.8 | Task `foundation` (scaffold, khung đăng nhập + tạo chuyến đi, CI build + JaCoCo, `/healthz`) và `spike` (dữ liệu 1 điểm đến, AI) — được chạy trước cổng | Bình · Bích Là · Nhi | TL hệ kia | TASK `PASS` `/task-review`, nhãn đúng; có 1 task trọn vòng `WORKFLOW.md` §7 |

### P2 — Mở cổng nhóm Luồng AI

| # | Việc | Chủ | Đối trọng | Xong khi |
|---|---|---|---|---|
| P2.1 | Chốt giá trị token màu/brand (`afp-design/app/MASTER.md` §3) | Nhi + Sang | — | MASTER v0.3; `CASC-E` nếu đổi giá trị |
| P2.2 | Vẽ + **export** màn nhóm Luồng AI (`trip-form`, `plan-generating`, `plan-compare`, `plan-detail`, `cost-breakdown`, `itinerary`…) — board + từng màn | Nhi (design) | Sang | File trong `exports/`; dòng `Export` của page spec có đường dẫn ⇒ **điều kiện 2 đạt** |
| P2.3 | Kiểm cổng theo §4 | PM (P5) | Bình | 3/3 điều kiện ✓ ghi ở `SYSTEM-STATUS.md` |
| P2.4 | Mở cổng ⇒ **Làn A** (contract v0.1 → bản pin) ‖ **Làn B** (FR-AP/FR-BE + TASK + test case cùng lúc) | Bình (A) · Bình, Nhi (B) | Agent `reviewer` | TASK `PASS` + SP/test case trong TEST_PLAN cho mọi F-GD1 của nhóm |

### P3 — Vận hành liên tục (lặp mỗi nhóm việc)

| Nhịp | Việc | Chủ |
|---|---|---|
| Đầu ngày | Đọc `SYSTEM-STATUS` + `CASCADE-ALERTS` + `ESCALATION` + BLOCKERS hệ mình | Mọi người |
| Mỗi yêu cầu mới | Phân lối A/B/C (WORKFLOW §9); chọn nấc L1–L4 (§8); không nhét im lặng | PM/BA |
| Mỗi Done Feature | Gọi QC ngay cho feature đó (backend + giao diện đúng hệ) | TL hệ → người chạy e2e (Bình / Bích Là luân phiên) |
| Đóng nhóm việc | `/sprint-close` → dòng hệ trong `SYSTEM-STATUS`; mở cổng nhóm kế (§4) | TL hệ |
| Trước cổng M1 | UAT theo AC BRD 16b + bộ 20 chuyến; Lối C dùng >1 lần ⇒ họp lại quy trình | Sang + Bích Là |
| Nợ nhỏ | Tách `afp-ecosystem/domain-model.md` từ PRD-GD1 §9 (PR `cascade`) | Bình |

---

## 4. Checklist cổng (dùng cho mỗi nhóm feature)

```
Nhóm: __________   Feature: F-GD1-__ … F-GD1-__   Người kiểm: PM   Đối trọng: TL
[ ] 1 Design spec   — mọi màn của nhóm có pages/<slug>.md, dòng Feature trỏ đúng F-GD1-xx
[ ] 2 Export        — exports/board/<nhóm>.png + exports/screens/<slug>.png cho mọi màn; dòng Export đã điền
[ ] 3 PRD cột mốc   — PRD-GD1 đã merge main; mọi F-GD1 của nhóm có AC
--- điều kiện kỹ thuật trước TASK (không phải cổng) ---
[ ] ADR-E liên quan Accepted        [ ] contract đã có version + dòng registry.md
Kết luận: MỞ / CHƯA MỞ (thiếu: ______)  → ghi SYSTEM-STATUS.md cột "Cổng"
```

Trạng thái theo `SYSTEM-STATUS.md` (27/10): nhóm Luồng AI **1/3** (spec ✓ · export ✗ · PRD-GD1 chưa merge). Nhóm Nền dùng task `foundation`/`spike`, không cần cổng. F-GD1-09, 36 miễn điều kiện 1+2.

---

## 5. Đưa thay đổi đang có vào `main`

Working tree `travel-spec` đang chứa nhiều thay đổi chưa commit (bỏ lịch theo ngày, bộ quy trình v3.0, hồ sơ PRD/ADR/design). Chia thành các PR theo chủ đề, mỗi PR một chủ duyệt theo `CODEOWNERS`. Bảng lập 25/10 — **trước khi mở PR, kiểm lại bằng `git status` và `git branch -r`**, vì một số nhánh đã có trên remote (`ecosystem/spec/docs-ba-sync`, `ecosystem/spec/adr-prd-progress`, `app/chore/harness-sync`, `backend/chore/harness-sync`, `design/app-web-pages-sync`).

| PR | Branch | Tiêu đề | Gồm |
|---|---|---|---|
| 1 | `ecosystem/chore/specflow-v3` | `(ecosystem) chore: quy trình SpecFlow ATP v3.0` | `docs/**`, `README.md`, `CLAUDE.md`, `.gitattributes`, `afp-ecosystem/{cr,progress}/`, `ONBOARDING-GUIDE.md` — chạy `git add --renormalize .` |
| 2 | `ba/docs/bo-lich-theo-ngay` | `(ba) docs: bỏ lịch theo ngày, giữ 3 cổng` | `Docs-BA/**` |
| 3 | `ecosystem/spec/prd-gd1-v2-2` | `(ecosystem) spec(PRD-GD1): v2.2` | `afp-ecosystem/prd/**`, `ecosystem-adrs/**`, `OPEN-QUESTIONS-TRACKER.md`, `api-contracts/registry.md` |
| 4a / 4b | `backend/chore/harness-gd1` · `app/chore/harness-gd1` | `(backend) chore: …` · `(app) chore: …` | `afp-backend/**` · `afp-app/**` (rule, skill, specs, sprints, `journal/`) |
| 5 | `design/app-exports-skeleton` | `(design) design: spec v0.2 + khung exports` | `afp-design/**` |

Chưa quyết, cần chủ dự án: thư mục `.scratch/` — `AGENTS.md` ghi "không dùng", nhưng `afp-design/app/MASTER.md` và `.claude/skills/gen-prd-feature-list/project_configs/atp.md` còn tham khảo `.scratch/sprint-plan/*`, trong khi `.gitignore` đang loại nó khỏi repo: chuyển nội dung cần giữ vào `Docs-BA/` hoặc `afp-ecosystem/`, hay bỏ tham chiếu.
