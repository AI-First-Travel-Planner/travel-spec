# Khung prompt đầy đủ — placeholder `{...}` điền theo dự án + surface module

```markdown
# PROMPT CLAUDE CODE — Build TỪ ĐẦU package spec {TARGET: Flutter|WEB} cho {SẢN PHẨM} từ {file|folder} design

## Nhiệm vụ
Input trong thư mục làm việc: {mô tả input thật — file design / folder export + dependency}. Từ đây, **build từ đầu** package spec + per-screen export hoàn chỉnh để phiên sau dựng UI {target} mà không cần hỏi thêm resource. {Nếu có bundle cũ: chỉ tham chiếu chéo, design thắng, ghi lại khác biệt.}
Quy tắc bất biến: KHÔNG thiết kế mới, KHÔNG thêm/bớt màn, KHÔNG đổi copy ngoài fix được chỉ định; mọi giá trị trích từ DOM thật, không xác minh được → marker TODO đúng loại, không đoán; script sửa file dùng assert-replace (đếm match, assert, save trước assert/exit), idempotent, để trong scripts/.

## Bối cảnh cố định
{Theo surface module: thiết bị/panel/canvas/PPI + ergonomics | canvas dp + persona | canvas web + RBAC | breakpoints + SEO. Nguyên tắc bất biến dự án.}

## Hằng số kiểm chứng (guard — flag, không tự sửa trừ fix có địa chỉ)
- Brand primary {HEX}; gặp {HEX cấm / tông cấm} → BRAND-VIOLATION.
- Font: {fonts}. Icon: {bộ icon}.
- Persona canonical: {danh sách}. {Fix được chỉ định nếu biết artboard sai: "X" → "Y" trong output spec, KHÔNG sửa file design gốc, ghi changelog.}
- {PII-EXPOSED / tên vendor / thuật ngữ cấm.}

## Phase 0 — Discovery (CHECKPOINT: báo cáo và DỪNG chờ xác nhận)
1. Verify input đủ: {file + dependency}. Thiếu → DỪNG, MISSING-INPUT.
2. Parse cấu trúc: selector artboard, {cluster tài liệu vs màn thật, bảng inventory nếu có}.
3. Sanity gate: kỳ vọng PM **{N} màn** — {đối soát 2–3 nguồn}; lệch → báo chi tiết, chờ xác nhận, không tự thêm/bớt.
4. Kiểm kê tài nguyên nhúng: ảnh, font, keyframes/transition, css variables.
5. In báo cáo, DỪNG chờ xác nhận.

## Phase 1 — Nền tảng dùng chung
1. `00_SCREEN-INDEX.md`: bảng màn (mã · tên · nhóm {· RBAC}) + navigation graph (không rõ → TODO-NAV) + quy tắc canvas/scale {+ deep link nếu app}.
2. `01_DESIGN-TOKENS.md` + `{tokens.css|tokens.dart}`: nguồn token duy nhất, tham chiếu theo TÊN {+ tách theo vùng nếu có; ≥2 nguồn input → bảng TOKEN-DRIFT, MD thắng}.
3. `02_MOTION-SPEC.md`: grep toàn bộ @keyframes/transition/animation → giá trị nguyên bản (property, from→to, duration, delay, cubic-bezier đủ 4 hệ số, iteration, stagger) + bảng mapping {Flutter: Cubic(x1,y1,x2,y2) đúng hệ số, implicit vs AnimationController+Tween/TweenSequence, stagger=Interval | web: CSS chuẩn} + {page transition nếu app} + reduce-motion + {no bounce/overshoot nếu hệ quy định}. Motion tối giản là chủ đích → cấm bổ sung.
4. `05_GLOBAL-BEHAVIORS.md`: shell, bộ state chuẩn, {timeout/PII/banner | đăng nhập/offline | RBAC chặn/mất kết nối/concurrency} — spec MỘT lần.

## Phase 2 — Tech spec từng màn (`tech-spec/<mã>_<ten>.md`)
Mỗi màn một file (kể cả NO-MOCKUP nếu có — dựng từ mô tả + pattern, đánh dấu rõ): meta + route + {điều kiện truy cập/RBAC} · phân vùng layout (kích thước theo canvas) · thành phần chi tiết (token theo TÊN, icon theo tên) · {bảng dữ liệu nếu console} · copy nguyên văn · {widget tree Flutter | cấu trúc HTML semantic} · data requirements & state mức logic (KHÔNG chọn framework; KHÔNG bịa endpoint → TODO-API) · {tích hợp thiết bị + TODO-DEVICE nếu kiosk} · states (thiếu → TODO-STATE) · animation (tham chiếu MOTION-SPEC; thiếu → TODO-MOTION) · điều hướng · accessibility & i18n ({64–84px kiosk|48dp app|bàn phím console|SEO website}) · checklist nghiệm thu màn.

## Phase 3 — Assets tự chứa
`assets/` extract từ DOM (thiếu → placeholder + MISSING-ASSET) · `assets/fonts/` {@fontsource + license + fontTools cmap tiếng Việt → FONT-GAP} · `assets/icons/` + `04_ICON-MAP.md` (mapping {lucide_icons | bộ thực tế}; không có → CUSTOM-SVG từ artboard) · `03_ASSETS-MANIFEST.md` đối chiếu 2 chiều + khối khai báo mẫu ({pubspec.yaml | @font-face}).

## Phase 4 — Open questions & Audit
`06_OPEN-QUESTIONS.md`: mọi TODO-* thành bảng (màn · loại · câu hỏi · phương án đề xuất — PM quyết) + {các câu scope biết trước}. `scripts/audit_bundle.py` → `07_AUDIT-REPORT.md` pass/fail + số liệu: đối soát số màn 3 nguồn; không hex ngoài token file; guards sạch; manifest 2 chiều; đếm TODO khớp; spot-check copy ≥6 màn vs DOM.

## Phase 5 — Per-screen export
{WEB: `screens/<mã>.html` mỗi màn — tự render, link ../tokens.css + assets tương đối, semantic đúng tech spec, copy nguyên văn, data demo persona canonical, state biến thể ?state=, không JS nghiệp vụ; screens/index.html gallery.
| FLUTTER: `lib/screens/<ma>_screen.dart` mỗi màn — 1 screen widget/file, tokens.dart + widgets/ chung, không logic nghiệp vụ/API, data demo persona canonical, TODO-* trong comment đúng chỗ; flutter analyze sạch (không có SDK → ghi rõ trong AUDIT-REPORT); screens.dart barrel + main_preview.dart gallery; {kiosk: RepaintBoundary + dừng animation khi ẩn}.}
Audit bổ sung: số file screens = số màn index · không hex ngoài token · TODO trong screens khớp OPEN-QUESTIONS.

## Đóng gói
{cây thư mục chuẩn} → zip `{TÊN}_spec_v1.zip`. Commit theo phase; Phase 2/5 commit theo nhóm màn.

## Tiêu chí hoàn tất
Phiên sau nhận đúng zip này {+ Flutter SDK nếu Flutter} là dựng được toàn bộ màn {với animation bám sát giá trị gốc}, không xin thêm resource; điểm chưa quyết nằm gọn trong 06_OPEN-QUESTIONS; 07_AUDIT-REPORT toàn pass, mục fail có giải thích, không im lặng bỏ qua.
```
