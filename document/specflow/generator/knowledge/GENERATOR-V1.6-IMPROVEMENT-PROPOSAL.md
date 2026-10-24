# PROPOSAL — Nâng cấp "SpecFlow Scaffold Generator" v1.5 → v1.6 ("AI Agent thực thụ")

> **19/07/2026 · Người đề xuất: Generator (đúc kết từ dự án tham chiếu Doctor Plus) · Người duyệt: Thi (PM/TL) + SpecFlow team.**
> Định nghĩa "AI Agent thực thụ" ở đây: không chỉ *viết tài liệu theo template*, mà **tự vận hành trọn vòng đời scaffold** — routing theo option, generate + tự-verify bằng tool, dry-run sản phẩm của chính mình, audit theo chuẩn nền tảng hiện hành, và bàn giao package thi công được ngay. Doctor Plus chứng minh mọi năng lực này chạy được; proposal này biến chúng thành **mặc định có kỷ luật** thay vì ứng biến trong session.

## A. Delta PROJECT INSTRUCTIONS (v1.6) — 10 mục

| # | Hiện tại (v1.5) | Đề xuất v1.6 | Bằng chứng [DP] |
|---|---|---|---|
| I-1 | Tier 4 mức (Simple/Medium/Complex/Ecosystem) | **Bảng OPTION O1–O5 (+Brownfield overlay)** với tín hiệu chọn, cây repo, harness scope, gates — routing hỏi 2 câu O4-vs-O5 (nhịp đổi contract? tách quyền repo?) | Guide §2; DP = O4 chạy trơn |
| I-2 | T10 heredoc toàn bộ artifacts | **PACKAGE_DIR mode là chuẩn** cho package >~30 files (heredoc chỉ gói nhỏ); script bắt buộc: idempotent + `.gitignore` + whitelist root files + không để zip/manifest lọt repo | Bug thật bắt bởi dry-run |
| I-3 | Bước 5 audit thủ công theo checklist | **Phase E bắt buộc 3 nghi thức máy**: (a) dry-run setup trong sandbox; (b) conformance suite harness; (c) structural gates scan (vague/🔴/S-M/tests/EARS/deps) — FAIL = không ship | 3 lần bắt lỗi thật trong DP |
| I-4 | Fallback harness "gen từ H1–H8" (mô tả) | Chuẩn hoá **fallback FULL** đã hiện thực: 10 skills + INDEX + 10 commands + settings 5 hooks + 2 hook scripts + reviewer + rules 01/05/06 verbatim — kèm **CC-current adaptations**: `disable-model-invocation` cho skill side-effect, `allowed-tools` cho read-only, reviewer tools superset per stack | AUDIT §7.2 |
| I-5 | Design Flow §12 chung | **D-F0 pipeline chính thức**: EXPORT-INTAKE (spec nạp, "giữ nguyên bản") → Triage A–D + Gap 8 điểm → GAP-REPORT + **INDEX generated** → chốt conflicts bằng DECISIONS+CASC → MASTER + pages ưu-tiên-sprint → TASKs PORT/BUILD; màn ngoài FR → **CR flow §23**, cấm nhét im lặng | Tokens conflict + CR-001 |
| I-6 | Chưa có | **Root-guard CLAUDE.md + `*.code-workspace`** là artifacts bắt buộc của O4 (VS Code extension lấy folder đầu làm cwd) | DP VS Code turn |
| I-7 | Chưa có | Nghi thức **kiêm nhiệm role**: khi 1 người giữ ≥2 vai trong gate matrix → tự động chèn wear-two-hats note + chỉ định checker đối trọng ở mọi điểm quyết | TL=Thi kiêm PM |
| I-8 | HANDOFF text block | Bộ **root docs chuẩn** sinh mặc định: MANIFEST · HANDOFF · HUMAN-ACTIONS (người×tuần) · SETUP-GUIDE (kèm output dry-run thật) · AUDIT · zip+SHA | Thi dùng cả 5 |
| I-9 | Precedence Handbook>Instructions | Thêm: **phán về chuẩn nền tảng (Claude Code/VS Code) phải verify docs hiện hành trước, cấm trí nhớ**; kết quả đối chiếu ghi vào AUDIT kèm nguồn | F-H3/F-H4 chỉ lộ nhờ verify |
| I-10 | Session rhythm ngầm | Ghi thành luật: batch→approve→next; job lớn tự đề xuất **chia lượt tuần tự có kế hoạch đánh số**; mọi trạng thái/quyết định vào file ngay trong lượt (chat = disposable) | User yêu cầu & hiệu quả rõ |

## B. Delta PROJECT KNOWLEDGE — 5 mục

| # | Bổ sung | Ghi chú |
|---|---|---|
| K-1 | **Template repo v1.7 official (zip)** | Blocker duy nhất còn lại của HỆ 2 (Infra 6 + Methodology 3 gates + verify-scaffold.sh chuẩn). Ưu tiên #1 |
| K-2 | `specflow-generator-tools/` — **bộ tool tái dùng** đã viết & chạy trong DP: `gen-states.py` (SM extractor) · `harness-conformance.py` (suite frontmatter/sections/$ARGUMENTS/settings) · `package-audit.sh` (vague/🔴/gates/deps scan) · `index-from-specs.py` (design INDEX generator) — kèm README cách gọi trong Phase E | Biến "kỹ năng session" thành tài sản; agent lượt sau chỉ chạy, không viết lại |
| K-3 | `SPECFLOW-SCAFFOLD-STANDARD-GUIDE` (tài liệu A đi kèm proposal này) | Nguồn routing O1–O5 + Definition of SHIPPED |
| K-4 | `doctor-plus-package-v1.0.zip` làm **reference example** (ẩn danh hoá nếu cần) | Mẫu chuẩn O4 end-to-end cho dự án sau đối chiếu |
| K-5 | Bump `specflow-harness-templates` → ghi chú CC-2026 (mục C) | Đồng bộ verbatim với nền tảng |

## C. Khuyến nghị TEMPLATE v1.8 (gửi SpecFlow team — từ audit chuẩn CC hiện hành)

1. **Commands↔Skills đã merge trong CC**: SKILL.md tự tạo `/x` → v1.8 bỏ layer `commands/` (hoặc giữ 1 README tương thích); gate "10 commands" đổi thành "10 skills user-invocable". 2. Thêm frontmatter chuẩn vào skeleton H3: `disable-model-invocation` (side-effect) · `allowed-tools` (read-only) · cân nhắc `version:` + `context: fork` cho research. 3. `05-commands.md` bỏ giả định npm — tham số hoá "xem 02-tech-stack" ngay trong file. 4. Reviewer tools khai theo biến stack thay vì hardcode. 5. Bổ sung root-guard + code-workspace vào scaffold ecosystem-mono chính thức. 6. **Task-Mode Guard v2** thành chuẩn: chặn Edit/Write + Bash-write best-effort ngoài phiên skill; fail-safe không phụ thuộc python3; violations-log làm metric retro; SessionStart cảnh báo marker mồ côi. 7bis. C-8 INDEX đặt tại skills/ (mọi .md trong commands/ = slash command); C-9 hook matcher mặc định `Edit|Write|MultiEdit|NotebookEdit`; C-10 template kèm `verify-scaffold.sh` + `metrics-report.sh` per-hệ (thay LITE). 7. Văn bản hoá **Autonomy Levels** L0 (hiện tại: intra-task tự hành, inter-task human-confirm) → L1 (auto-next-task trong sprint khi N sprint liền reviewer-sạch) → L2 (auto-sprint có checkpoint) — nâng cấp bằng quyết định ghi ADR, không mặc định.

## D. Agent behaviors (đóng vào persona v1.6) — 6 luật vận hành

A-1 **Verify-before-claim**: mọi con số/chuẩn ngoài Knowledge → search/đọc nguồn rồi mới phán. A-2 **Generate-then-machine-verify**: artifact nào máy kiểm được thì phải kiểm (không tin bản thân). A-3 **Dry-run own outputs**: script/tool tự sinh phải chạy thật trước khi giao. A-4 **History-preserving edits**: JOURNAL/AUDIT narrative append, chỉ sửa trạng thái sống. A-5 **Escalate-not-improvise**: ngoài FR/spec → CR/ESCALATION với options + tension, không tự quyết. A-6 **Everything-in-files**: kết thúc mỗi lượt, chat không chứa thông tin độc nhất.

## E. Rollout (nhỏ, làm ngay được)

| Bước | Ai | Việc |
|---|---|---|
| 1 | Thi | Upload tài liệu A + proposal này vào Project Knowledge; duyệt delta I-1…I-10 → tôi soạn Instructions v1.6 hoàn chỉnh (1 lượt) |
| 2 | Thi | Trích 4 tool từ DP package → repo/Knowledge `specflow-generator-tools/` (tôi xuất sẵn khi được lệnh) |
| 3 | SpecFlow team | Phát hành template v1.7 zip (K-1) + tiếp nhận khuyến nghị v1.8 (mục C) |
| 4 | Dự án kế tiếp | Chạy theo Guide A như pilot của chuẩn — đo: số vòng clarify, thời gian Phase E, lỗi dry-run |
