# Kế hoạch đưa ATP về đúng SpecFlow Nexlab (bản 25/10/2026)

> Người lập: PM (phiên 25/10/2026) · Người duyệt: Sang (chủ dự án) · Đối trọng: Bình (Ecosystem TL)
> Chuẩn: [`nexlab-reference/specflow-nexlab-quy-trinh.md`](../../../nexlab-reference/specflow-nexlab-quy-trinh.md) · Bản áp ATP: [`WORKFLOW.md`](./WORKFLOW.md) v2.0
> Theo DECISIONS 24/10: kế hoạch chia theo **đợt và điều kiện xong**, không gắn ngày.

---

## 1. Kết luận nhanh

Repo `travel-spec` đã dựng SpecFlow từ 23/10 nên **khung đã đúng chuẩn** (ecosystem + 2 hệ chung scaffold, contract governance, CR, đóng băng phiếu, 6 ADR-E…). Lệch nằm ở 4 chỗ:

1. **Hồ sơ quy trình bị gãy** sau khi đồng bộ bản chuẩn: `WORKFLOW.md`, `TRACEABILITY.md`, `ROLES-AND-AGENTS.md`, `NEXLAB-SKILLS.md` bị xoá, `document/` chuyển sang `docs/` ⇒ ~38 tham chiếu trỏ vào file không còn. **Đã sửa 25/10.**
2. **Luật cổng và thang thay đổi lệch chuẩn**: ATP dùng cổng 4 điều kiện (có ADR) và thang 5 nấc L0–L4; chuẩn là cổng 3 điều kiện và L1–L4. **Đã sửa 25/10** (chờ Sang xác nhận — DECISIONS 25/10).
3. **Cổng M1 chưa mở được cho feature nào**: chưa có design export (điều kiện 2), PRD-GD1 chưa merge (điều kiện 3). Đây là việc của design + chủ dự án, không sửa được bằng tài liệu.
4. **Mã đi trước hồ sơ**: `travel-backend` đã có Spring Boot + Gemini + pgvector + WebSocket + FCM trong khi ADR-E02/E03 còn `Proposed` và ghi khác ⇒ trái nguyên tắc gốc «hồ sơ đổi trước — mã đổi sau» (ESC-001).

---

## 2. Đối chiếu chuẩn ↔ hiện trạng

| # | Chuẩn yêu cầu (§ trong chuẩn) | Hiện trạng trước 25/10 | Mức | Đã làm 25/10 | Còn lại → đợt |
|---|---|---|---|---|---|
| G1 | Quy trình 3 chặng, luồng end-to-end (§2) | `WORKFLOW.md` bị xoá; README, CLAUDE.md, 2 hệ, ADR, PRD trỏ vào file không còn | 🔴 | Viết lại `WORKFLOW.md` v2.0 theo chuẩn; khôi phục `TRACEABILITY`, `ROLES-AND-AGENTS`, `NEXLAB-SKILLS`; thêm `docs/specflow/README.md`; sửa `document/` → `docs/` | — |
| G2 | Cổng **3 điều kiện**: design spec · export vào repo · PRD cột mốc (§2) | 4 điều kiện (thêm ADR `Accepted`), đánh số khác | 🟠 | Cổng 3 điều kiện; ADR thành "điều kiện kỹ thuật trước TASK"; đổi "miễn điều kiện 3+4" → "1+2" ở PRD-GD1, MASTER, page web | Sang xác nhận D2 (cổng theo nhóm feature) → P0 |
| G3 | Thang **L1–L4** (§6) | L0–L4 | 🟠 | Gộp L0 vào L1; sửa `CR-TEMPLATE`, ADR-E01/E04, ECOSYSTEM-PRD, README | — |
| G4 | Design export 2 dạng (screen board + từng màn) vào repo (§2, §4) | Chỉ có spec; mọi dòng `Export` "chưa có"; không có thư mục `exports/` | 🔴 | Tạo `afp-design/{app,web}/exports/{board,screens}/` + quy ước | Vẽ + export màn nhóm Luồng AI → **P2** |
| G5 | PRD cột mốc = 1 tài liệu, đã gồm feature list chi tiết (§12 luật 1) | `PRD-GD1.md` v2.1 đúng dạng (40 feature F-GD1-xx) nhưng **chưa merge** | 🟠 | — | PR `(ecosystem) spec(PRD-GD1)` → **P0** |
| G6 | Mức Complex: đủ 6 sổ progress + `sprints/` (§8) | Thiếu JOURNAL ở hệ | 🟡 | Tạo `docs/progress/journal/` (một file một entry) ở 2 hệ; ghi bảng vị trí 6 sổ ở WORKFLOW §10 | — |
| G7 | Không push `main`, CODEOWNERS enforce, CI `contracts.yml` xanh (§4, §5 bước 5) | CODEOWNERS dùng handle giả; chưa bảo vệ `main`; không có CI | 🔴 | Ghi ESC-003 | **P1** |
| G8 | Branch `{hệ}/{loại}/{slug}`, cascade `cascade/{hệ}/…`, PR `(hệ)` (§4) | Thiếu dạng `cascade/` | 🟡 | Sửa `TRACEABILITY.md` §4 | — |
| G9 | «Hồ sơ đổi trước — mã đổi sau» (§1) | `travel-backend` có stack + tính năng GĐ2 chưa có ADR/TASK | 🔴 | Ghi ESC-001 | **P1** |
| G10 | Init Claude Code tại thư mục hệ, chạy `/implement-task` (§4) | Harness ở `travel-spec/afp-*`, mã ở repo khác — chưa nối | 🔴 | Ghi ESC-002 | **P1** |
| G11 | Harness audit trước khi để agent chạy (`HARNESS-GUIDE`) | Chưa audit; hook là stub; rule 02/03/05 chờ ADR | 🟠 | Banner áp-ATP cho `HARNESS-GUIDE.md` (nơi nộp, hạn) | **P1** |
| G12 | Contract đổi ⇒ hệ ảnh hưởng ACK ≤24h (§4) | CASC-E-001 → 006 (24/10) chưa ACK | 🟠 | — | Nhi ACK → **P0** |
| G13 | Generator M3 cho mọi thay đổi requirement (§7) | Claude Project chưa dựng | 🟡 | — | BA dựng theo `nexlab-reference/specflow-generator/SETUP-STEPS.md` → **P1** |
| G14 | Checksum gói scaffold (§10, §11) | `sha256sum -c` báo FAILED dù hash đúng — file `.sha256` bị đổi CRLF; `core.autocrlf=true` sẽ làm hook `.sh` hỏng trên máy Windows | 🟡 | Thêm `.gitattributes` (`*.sh`, `*.sha256` giữ LF) | Chạy `git add --renormalize .` trong PR P0 |
| G15 | `hiu-ecosystem` có `domain-model.md` (§4) | Thực thể nằm ở PRD-GD1 §9 + ADR | 🟢 | — | Tách `afp-ecosystem/domain-model.md` (PR `cascade`) → **P3** |
| G16 | Harness đạt `generator-tools/harness-conformance.py` (§2 trụ cột 2) | Chạy 25/10: **FAIL 23 mục mỗi hệ** — 9 skill thiếu `## Gates`/`## Outputs`, `disable-model-invocation` 0/8, `allowed-tools` 0/2, `commands/INDEX.md` sai chỗ + thiếu `$ARGUMENTS`, thiếu hook `PreCompact`, 12 skill (chuẩn 10) | 🟠 | Không sửa — vùng 🔒 governance (`HARNESS-GUIDE` §2) | Gộp vào audit P1.6; một đợt sửa chung cho 2 hệ, hoặc thay bằng gói scaffold v1.1 đã verify |
| G17 | Bản gốc HIU dùng nguyên văn | `NEW-FEATURE-WORKFLOW.md`, `HARNESS-GUIDE.md` ghi `hiu-ecosystem`, "anh Ánh", hạn 07/2026 | 🟢 | Thêm banner ánh xạ ATP ở đầu file (không sửa thân) | — |

---

## 3. Kế hoạch theo đợt

Mỗi đợt xong khi **mọi dòng đạt "Xong khi"**. Đợt sau không bắt đầu phần thi công khi đợt trước còn dòng 🔴.

### P0 — Chốt hồ sơ quy trình (việc của chủ dự án + PM)

| # | Việc | Chủ | Đối trọng | Xong khi |
|---|---|---|---|---|
| P0.1 | Duyệt `WORKFLOW.md` v2.0 + 6 điểm áp khác chuẩn (§14, đặc biệt D2 cổng theo nhóm feature) | Sang | Bình | Dòng DECISIONS 25/10 đổi "Chờ Sang xác nhận" → "Sang" |
| P0.2 | Đưa thay đổi đang nằm ở working tree vào `main` theo §5 (5 PR) | PM | TL hệ liên quan | 5 PR merged; `git status` sạch |
| P0.3 | Merge PRD-GD1 v2.1 ⇒ **điều kiện 3 của cổng M1 đạt** | Sang | Bình + Nhi | PR `(ecosystem) spec(PRD-GD1)` merged |
| P0.4 | App ACK CASC-E-001 → 006 | Nhi | Bình | Cột ACK có tên + ngày |

### P1 — Dựng nền để agent chạy được (nhóm việc Nền)

| # | Việc | Chủ | Đối trọng | Xong khi |
|---|---|---|---|---|
| P1.1 | **ESC-001**: sửa ADR-E02 sang Java/Spring Boot (hoặc ADR-BE-01), chạy spike ADR-E03 (Gemini là ứng viên), quyết WebSocket/FCM: gỡ khỏi `travel-backend` hoặc chuyển vào `spikes/` có nhãn đến GĐ2 | Bình + Sang | Agent `Backend Architect` | E02, E03 `Accepted`; `build.gradle` chỉ chứa thư viện có trong ADR |
| P1.2 | **ESC-002**: chốt cách nối repo code ↔ harness ở ADR-E10 (đề xuất: `travel-spec` làm submodule `specs/` chỉ đọc trong repo code; `CLAUDE.md` + `.claude/` của hệ chép sang gốc repo code, đường dẫn spec đổi thành `specs/afp-{hệ}/docs/specs/…`) | Bình + Nhi | Sang | E10 `Accepted`; `/implement-task` chạy thử được trong `travel-backend` |
| P1.3 | **ESC-003**: điền GitHub handle thật vào `CODEOWNERS`; bật branch protection `main` (cần PR + 1 review + CODEOWNERS) cho 3 repo | Sang | Bình | Push thẳng `main` bị GitHub từ chối |
| P1.4 | CI `.github/workflows/contracts.yml`: mỗi file `api-contracts/*.md` có version + Changelog + dòng `registry.md`; PR chạm `api-contracts/` phải có dòng mới trong `CASCADE-ALERTS.md` | Bình | Nhi | CI chạy xanh trên PR thử, đỏ khi cố ý bỏ CASC-E |
| P1.5 | Chốt các ADR còn lại (E01, E04 → E10); điền rule 02/03/05 của 2 hệ theo ADR | Bình · Nhi | Sang | 10 ADR-E `Accepted`; không còn `<điền>` trong rule |
| P1.6 | Audit harness theo `HARNESS-GUIDE.md` §3 cho 2 hệ (sau P1.2) + sửa 23 mục G16 trong **một** PR governance chung. Chạy lại: `python -X utf8 ../nexlab-reference/specflow-generator/knowledge/generator-tools/harness-conformance.py afp-backend/.claude afp-app/.claude` | Bình · Nhi | Agent `reviewer` | Công cụ in `PASS ✓` cho 2 hệ; `afp-ecosystem/progress/harness-audit-{backend,app}.md` có checklist đã tick |
| P1.7 | BA dựng Claude Project "SpecFlow Scaffold Generator" theo `nexlab-reference/specflow-generator/SETUP-STEPS.md`; thử M3 với một delta nhỏ | Sang (BA) | Bình | Generator nêu mode ngay câu đầu; delta M3 đúng mẫu |
| P1.8 | Task `foundation` (scaffold, khung đăng nhập + tạo chuyến đi) và `spike` (dữ liệu 1 điểm đến, AI) — được chạy trước cổng | Bình · Bichla · Nhi | TL hệ kia | TASK `PASS` `/task-review`, nhãn đúng |

### P2 — Mở cổng nhóm Luồng AI

| # | Việc | Chủ | Đối trọng | Xong khi |
|---|---|---|---|---|
| P2.1 | Chốt giá trị token màu/brand (MASTER §3) | Nhi + Sang | — | MASTER v0.3; `CASC-E` nếu đổi giá trị |
| P2.2 | Vẽ + **export** màn nhóm Luồng AI (`trip-form`, `plan-generating`, `plan-compare`, `plan-detail`, `cost-breakdown`, `itinerary`…) — board + từng màn | Nhi (design) | Sang | File trong `exports/`; dòng `Export` của page spec có đường dẫn ⇒ **điều kiện 2 đạt** |
| P2.3 | Kiểm cổng theo §4 | PM | Bình | 3/3 điều kiện ✓ ghi ở `SYSTEM-STATUS.md` |
| P2.4 | Mở cổng ⇒ **Làn A** (contract v0.1 → bản pin) ‖ **Làn B** (FR-AP/FR-BE + TASK + test case cùng lúc) | Bình (A) · Bình, Nhi (B) · Bichla (test case) | Agent `reviewer` | TASK `PASS` + SP/test case trong TEST_PLAN cho mọi F-GD1 của nhóm |

### P3 — Vận hành liên tục (lặp mỗi nhóm việc)

| Nhịp | Việc | Chủ |
|---|---|---|
| Đầu ngày | Đọc `SYSTEM-STATUS` + `CASCADE-ALERTS` + `ESCALATION` + BLOCKERS hệ mình | Mọi người |
| Mỗi yêu cầu mới | Phân lối A/B/C (WORKFLOW §9); chọn nấc L1–L4 (§8); không nhét im lặng | PM/BA |
| Mỗi Done Feature | Gọi QC ngay cho feature đó (backend + giao diện đúng hệ) | TL hệ → Bichla |
| Đóng nhóm việc | `/sprint-close` → dòng hệ trong `SYSTEM-STATUS`; mở cổng nhóm kế (§4) | TL hệ |
| Trước cổng M1 | UAT theo AC BRD 16b + bộ 20 chuyến; Lối C dùng >1 lần ⇒ họp lại quy trình | Sang + Bichla |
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

Trạng thái 25/10: nhóm Luồng AI **1/3** (spec ✓ · export ✗ · PRD-GD1 chưa merge). Nhóm Nền dùng task `foundation`/`spike`, không cần cổng. F-GD1-09, 36 miễn điều kiện 1+2.

---

## 5. Đưa thay đổi đang có vào `main`

Working tree đang chứa 2 đợt sửa chưa commit: đợt 24/10 (bỏ lịch theo ngày) và đợt 25/10 (áp chuẩn). Tách thành 5 PR, mỗi PR một chủ duyệt theo `CODEOWNERS`:

| PR | Branch | Tiêu đề | Gồm |
|---|---|---|---|
| 1 | `chore/specflow-nexlab-2510` | `(ecosystem) chore: áp chuẩn SpecFlow Nexlab 25/10` | `docs/**` (cả việc chuyển `document/` → `docs/`), `README.md`, `CLAUDE.md`, `.gitattributes`, `afp-ecosystem/{cr,progress}/`, `ONBOARDING-GUIDE.md` — chạy `git add --renormalize .` |
| 2 | `ba/docs/bo-lich-theo-ngay` | `(ba) docs: bỏ lịch theo ngày, giữ 3 cổng` | `Docs-BA/**` |
| 3 | `ecosystem/spec/prd-gd1-v2.1` | `(ecosystem) spec(PRD-GD1): v2.1` | `afp-ecosystem/prd/**`, `ecosystem-adrs/**`, `OPEN-QUESTIONS-TRACKER.md`, `api-contracts/registry.md` |
| 4a / 4b | `backend/chore/harness-gd1` · `app/chore/harness-gd1` | `(backend) chore: …` · `(app) chore: …` | `afp-backend/**` · `afp-app/**` (rule, skill, specs, sprints, `journal/`) |
| 5 | `design/app-exports-skeleton` | `(design) design: spec v0.2 + khung exports` | `afp-design/**` |

Chưa quyết, cần chủ dự án: thư mục `.agent/` (bộ skill khác, chưa track) và `.scratch/` (AGENTS.md ghi "không dùng", nhưng MASTER.md tham khảo `03-ux-flows.md`) — commit, chuyển chỗ, hay thêm vào `.gitignore`. `docs/specflow/ANALYSIS-HIU-SPECS.md` (bị xoá, không còn ai tham chiếu) — khôi phục bằng `git show HEAD:docs/specflow/ANALYSIS-HIU-SPECS.md` nếu cần.
