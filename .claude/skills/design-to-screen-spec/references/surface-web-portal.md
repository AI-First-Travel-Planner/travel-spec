# Surface module — PORTAL / CONSOLE WEB NỘI BỘ

## Input reality — kiểm tra ĐẦU TIÊN
Export console từ Claude Design thường là **folder**, không phải file: HTML chính + `_ds/<design-system>/tokens/*.css` (fonts, colors, typography, spacing, themes, base) + icon font + `_ds_bundle.js` + `support.js`. Token và icon nằm NGOÀI file HTML — thiếu `_ds/` là mù token. Prompt bắt buộc: Phase 0 verify folder `_ds/` tồn tại, thiếu → DỪNG `MISSING-INPUT`.

## Danh sách màn
File design console hay có các section `data-screen-label` là **cluster tài liệu**, không phải màn hình; nguồn sự thật là **bảng Screen inventory** trong file (mã · tên · module · vai trò RBAC · chính/phụ · delta). Phase 0 đối soát 3 con số: hàng inventory vs con số header bảng tự khai vs số frame canvas thật trong DOM. Màn có trong inventory không có mockup → `NO-MOCKUP`, spec dựng từ mô tả + pattern global, PM quyết bổ sung design hay chấp nhận.

## Bối cảnh cố định
- Web desktop nội bộ (thường sau VPN), canvas ngang cố định (ví dụ 1440px); min-width hỗ trợ không định nghĩa → `TODO-LAYOUT`.
- **RBAC là thuộc tính bậc nhất của mọi màn**: vai trò truy cập + hành vi khi sai vai (ẩn menu / màn chặn chuẩn).
- Nguyên tắc HITL nếu là console vận hành: con người quyết định, provenance ghi dấu, hành vi khi mất kết nối hệ thống nguồn.

## Mục riêng trong tech spec từng màn
- Cấu trúc HTML semantic (landmark, heading hierarchy, focus-trap cho drawer/modal).
- **Bảng dữ liệu** (mục riêng cho màn danh sách/hàng đợi): cột (kiểu · sort · PII che) · filter · phân trang · bulk action + gate quyền · hành vi hàng.
- Bộ state chuẩn toàn cục (empty/skeleton/lỗi tải/RBAC chặn/banner mất kết nối) spec MỘT lần ở GLOBAL-BEHAVIORS, màn tham chiếu.
- Khóa concurrency (item bị người khác giữ) nếu design có.
- Accessibility: thao tác hoàn toàn bằng bàn phím là tiêu chí nghiệm thu (console dùng phím nhiều).

## Motion
Console tối giản motion là CHỦ ĐÍCH (thường chỉ shimmer skeleton + hover/focus) — cấm bổ sung animation ngoài design.

## Icon
Console có thể dùng bộ icon khác chuẩn dự án (đã gặp: HugeIcons `hgi-*` trong khi hệ dùng Lucide) — census + đưa câu "giữ hay đồng bộ" vào OPEN-QUESTIONS, spec tạm theo hiện trạng.

## Phase 5 riêng portal
- Mỗi màn 1 file `.html` + `tokens.css` link tương đối; state biến thể qua `?state=`; bàn phím tab đi được luồng chính ngay trong file export.
