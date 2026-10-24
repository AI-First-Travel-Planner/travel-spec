---
name: design-to-screen-spec
description: >-
  Viết prompt cho Claude Code build sản phẩm từ DESIGN ĐÃ CÓ (file/folder export
  từ Claude Design hoặc design HTML bất kỳ) — phân rã ra spec kỹ thuật từng màn
  hình + export mỗi màn một file chạy được (web/portal/website → một file .html
  mỗi màn; app/kiosk Flutter → một file .dart mỗi màn). Skill enforce quy trình:
  AUDIT input trước khi viết prompt, Phase 0 discovery checkpoint với sanity
  gate số màn, TODO taxonomy cấm bịa, animation trích giá trị nguyên bản, assets
  tự chứa, guards brand/persona/PII. Trigger khi người dùng nói "viết prompt
  build from design", "prompt cho Claude Code từ file design", "phân rã design
  ra từng màn", "spec từ export Claude Design", "export từng screen", "build
  app/kiosk/portal/website từ design", hoặc upload file design HTML kèm yêu cầu
  tạo prompt/spec cho Claude Code. KHÁC sdd-orchestrator-lite/full (đi từ ý
  tưởng thô chưa có design) — skill này đi từ design đã tồn tại. KHÔNG dùng để
  tự build sản phẩm trong hội thoại; output của skill là FILE PROMPT.
---

# Design-to-Screen-Spec — viết prompt cho Claude Code từ design có sẵn

> Skill này sản xuất **file prompt Markdown** để người dùng đưa cho Claude Code
> chạy. Không build sản phẩm trong hội thoại hiện tại. Đi từ **design đã có**;
> nếu người dùng mới chỉ có ý tưởng thô → chuyển hướng sang
> `sdd-orchestrator-lite/full`.

## Quy trình khi skill được nạp

1. **Xác định surface + tham số** (survey tap-to-select nếu có công cụ; không
   hỏi lại điều đã có trong context): surface nào (app Flutter / kiosk Flutter /
   portal-console web / website public / khác) · input là file đơn hay folder
   export · số màn hình người dùng đang nắm (làm sanity gate) · guards dự án
   (brand hex, font, icon set, persona canonical, giá trị cấm) · thiết bị đích
   nếu là kiosk (model, panel, hướng lắp).
2. **AUDIT input trước — bắt buộc nếu file design đã được upload.** Đọc
   `references/input-audit-checklist.md` và chạy script census. Không có file
   trong tay thì ghi rõ trong prompt phần audit này thành Phase 0 để Claude Code
   tự làm. Lý do tồn tại của bước này: prompt viết trên giả định sai về input
   (folder không tồn tại, token nằm ở file ngoài, số màn lệch) sẽ chết ngay khi
   chạy — audit 10 phút rẻ hơn một vòng viết lại.
3. **Viết prompt** theo khung 6 phase ở dưới + module surface tương ứng trong
   `references/` (đọc đúng file surface trước khi viết):
   - Kiosk Flutter → `references/surface-kiosk.md`
   - App mobile Flutter → `references/surface-app.md`
   - Portal / console web nội bộ → `references/surface-web-portal.md`
   - Website public → `references/surface-website.md`
   Khung đầy đủ có placeholder: `references/prompt-template.md`.
4. **Giao prompt** dưới dạng một file `.md` + hướng dẫn chạy ngắn (setup folder,
   thứ tự, checkpoint nào cần người dùng ngồi kèm). Nêu rõ các quyết định đã
   nhúng vào prompt để người dùng review trước khi bấm chạy.

## Nguyên tắc bất biến — nhúng vào MỌI prompt sinh ra

Các nguyên tắc này đúc từ lỗi thực tế đã gặp; prompt thiếu bất kỳ mục nào coi
như chưa đạt.

1. **Input reality — không giả định cấu trúc.** Prompt khai báo tường minh input
   kỳ vọng (file đơn hay folder, tên pattern), và lệnh Claude Code DỪNG +
   báo `MISSING-INPUT` nếu thiếu — đặc biệt dependency ngoài file chính
   (folder `_ds/`, tokens CSS, icon font, `support.js`). File design export
   thường KHÔNG tự chứa.
2. **Phase 0 discovery + CHECKPOINT.** Parse cấu trúc trước, in báo cáo (selector
   artboard, danh sách màn, tài nguyên nhúng), DỪNG chờ xác nhận rồi mới build.
   Kèm **sanity gate số màn**: "kỳ vọng của PM: N màn — đếm ra khác thì dừng
   báo chênh lệch chi tiết, không tự thêm/bớt". Nếu file có bảng
   inventory/mục lục thì đối soát 3 nguồn: bảng vs con số bảng tự khai vs số
   frame thật trong DOM.
3. **Source of truth.** File design là nguồn sự thật duy nhất; spec/bundle cũ
   nếu có chỉ để tham chiếu chéo, lệch thì theo design và ghi lại khác biệt.
4. **Fidelity + TODO taxonomy — cấm bịa.** Mọi giá trị trích từ artboard/DOM
   thật. Không xác minh được → marker đúng loại, KHÔNG đoán:
   `TODO-API` (nhu cầu dữ liệu, cấm tự đặt endpoint/schema) · `TODO-NAV` (đích
   điều hướng) · `TODO-STATE` (state chưa vẽ, cấm tự vẽ) · `TODO-MOTION`
   (chuyển động không có trong code nguồn) · `TODO-DEVICE` (tích hợp phần cứng
   chờ SDK) · `TODO-LAYOUT` (breakpoint/min-width chưa định nghĩa). Toàn bộ gom
   về `OPEN-QUESTIONS.md` dạng bảng kèm phương án đề xuất — PM quyết, prompt
   không tự quyết.
5. **Guards parametric.** Mỗi prompt có mục "Hằng số kiểm chứng" điền theo dự
   án: brand hex đúng + hex cấm, font hệ, icon set, persona canonical (kèm fix
   được chỉ định nếu biết trước artboard sai), `PII-EXPOSED` cho dữ liệu demo lộ
   nguyên vẹn, tên vendor không được xuất hiện. Guard = flag, không tự sửa —
   trừ fix có địa chỉ cụ thể được prompt chỉ định.
6. **Token single-source.** Một file token duy nhất (`DESIGN-TOKENS` + bản dùng
   được ngay: `tokens.css` cho web / `tokens.dart` cho Flutter); mọi nơi khác
   tham chiếu theo TÊN, không lặp giá trị. Có ≥2 nguồn token trong input → bảng
   `TOKEN-DRIFT`, MD thắng.
7. **Animation fidelity.** Trích từ code nguồn (`@keyframes`, `transition`),
   KHÔNG tả bằng mắt: giá trị nguyên bản property/from→to/duration/delay/easing
   (cubic-bezier đủ 4 hệ số)/iteration/stagger → `MOTION-SPEC.md` + bảng mapping
   sang target (Flutter: `Cubic(x1,y1,x2,y2)` giữ đúng hệ số, implicit widget vs
   `AnimationController`+`Tween`, stagger = `Interval`; web: CSS chuẩn). No
   bounce/overshoot nếu design system quy định; tôn trọng reduce-motion (tắt
   trang trí, giữ chức năng). Design tối giản motion là chủ đích → CẤM bổ sung.
8. **Assets tự chứa.** Extract ảnh nhúng (base64/SVG, ×2 trở lên); thiếu →
   placeholder trung tính + `MISSING-ASSET`, không tự vẽ thay. Fonts tải nguồn
   chuẩn (npm `@fontsource/*`, kèm license) + **check cmap tiếng Việt đầy đủ
   dấu bằng fontTools** → thiếu ký tự = `FONT-GAP`. Icon: census tên dùng thực
   tế → bảng mapping sang package target; không có trong bộ → extract SVG từ
   artboard (`CUSTOM-SVG`), cấm thay bừa bộ khác. Manifest đối chiếu 2 chiều
   spec↔assets + khối khai báo mẫu (`pubspec.yaml` / `@font-face`) copy nguyên
   khối.
9. **Framework boundary.** Spec và scaffold KHÔNG chọn state management /
   framework / routing library — đó là tầng Architect. Mô tả state ở mức logic.
10. **Audit tự động + definition of complete.** Prompt luôn kết bằng
    `scripts/audit_bundle.py` (idempotent, assert-replace khi sửa file, save
    trước assert/exit) → `AUDIT-REPORT.md` pass/fail có số liệu; và một câu
    "tiêu chí hoàn tất" đo được: *phiên sau nhận đúng package này là build được
    toàn bộ màn không phải xin thêm resource; điểm chưa quyết nằm gọn trong
    OPEN-QUESTIONS*.

## Khung prompt chuẩn — 6 phase

Mọi prompt sinh ra theo khung này (chi tiết placeholder trong
`references/prompt-template.md`; surface module bổ sung/ghi đè từng mục):

- **Bối cảnh cố định**: sản phẩm, thiết bị/nền tảng, canvas, ergonomics, nguyên
  tắc bất biến của dự án.
- **Hằng số kiểm chứng (guards)**.
- **Phase 0 — Discovery + CHECKPOINT** (nguyên tắc 1–3).
- **Phase 1 — Nền tảng dùng chung**: `SCREEN-INDEX` (danh sách màn + navigation
  graph + quy tắc canvas/scale) · `DESIGN-TOKENS` + token file dùng được ngay ·
  `MOTION-SPEC` · `GLOBAL-BEHAVIORS` (shell, bộ state chuẩn, hành vi toàn cục
  spec MỘT lần).
- **Phase 2 — Tech spec từng màn**: mỗi màn một file, template cố định (meta +
  route · phân vùng layout · thành phần + token theo tên · copy nguyên văn ·
  cấu trúc widget/markup · data requirements & state mức logic · states ·
  animation · điều hướng · accessibility & i18n · checklist nghiệm thu màn).
- **Phase 3 — Assets tự chứa** (nguyên tắc 8).
- **Phase 4 — OPEN-QUESTIONS + audit script** (nguyên tắc 4, 10).
- **Phase 5 — Per-screen export** (bắt buộc, xem mục dưới).
- **Đóng gói** (cây thư mục + zip đặt tên version) + **Tiêu chí hoàn tất**.

## Phase 5 — Per-screen export (mỗi màn một file chạy được)

Mục đích: mỗi màn hình thành một artifact độc lập mở/compile được ngay — để
verify visual sớm và làm nguyên liệu trực tiếp cho tầng Code.

**Web (portal / website): mỗi màn một file `.html`** trong `screens/`:
- Tự render khi mở trực tiếp bằng browser: link `../tokens.css` + assets đường
  dẫn tương đối; markup semantic đúng tech spec của màn; copy nguyên văn; data
  demo từ persona canonical.
- Trạng thái mặc định của màn; các state khác (empty/error/RBAC…) render được
  qua query `?state=` hoặc block comment hướng dẫn bật — theo cái design có.
- KHÔNG JavaScript nghiệp vụ; chỉ JS tối thiểu cho render state demo nếu cần.
- `screens/index.html` — gallery liệt kê + link mọi màn, có ghi chú màn
  `NO-MOCKUP`.

**Flutter (app / kiosk): mỗi màn một file `.dart`** trong `lib/screens/`:
- Một screen widget mỗi file (`class <Ma>Screen extends StatelessWidget`), dựng
  đúng tech spec: layout, token qua `tokens.dart`, widget chung qua
  `widgets/` — KHÔNG logic nghiệp vụ, KHÔNG gọi API; data demo hardcode từ
  persona canonical; `TODO-*` giữ nguyên trong comment ngay vị trí liên quan.
- Phải qua `flutter analyze` sạch (prompt yêu cầu chạy nếu môi trường có
  Flutter SDK; không có SDK → ghi rõ "chưa analyze" trong AUDIT-REPORT, không
  im lặng).
- `lib/screens/screens.dart` — barrel export; `lib/main_preview.dart` — gallery
  app tối giản (ListView tên màn → mở màn) chỉ để xem, không phải app thật.
- Animation trong màn implement theo `MOTION-SPEC` đúng giá trị; màn nặng
  animation lặp ghi `RepaintBoundary`/dừng khi không hiển thị (kiosk 24/7).

**Audit Phase 5** (thêm vào audit script): số file screens = số màn index; HTML
mở được không lỗi console (nếu kiểm được bằng parser); Dart analyze pass; mọi
file screen không chứa hex ngoài token file; grep `TODO-*` trong screens khớp
OPEN-QUESTIONS.

## Điều KHÔNG làm

- Không tự build sản phẩm trong hội thoại — output là prompt.
- Không đoán tech stack ngoài canonical dự án; không chọn framework trong spec.
- Không viết prompt khi chưa xác định surface + input reality — hỏi trước.
- Không nhét surface module này vào surface khác (ergonomics kiosk ≠ app;
  RBAC portal ≠ website public).
