# Surface module — KIOSK (Flutter, thiết bị cố định)

Đọc file này trước khi viết prompt cho kiosk. Bổ sung/ghi đè các mục sau vào khung chuẩn.

## Bối cảnh cố định — bắt buộc hỏi/điền
- Model thiết bị + panel + hướng lắp → suy ra canvas ĐÚNG. Ví dụ đã gặp: iMin Crane 1 — bản 16" panel 1920×1200 (dựng dọc = canvas 1200×1920, 10:16, ~141 PPI); bản 21.5"/27"/32" panel 1920×1080 (dựng dọc = 1080×1920, 9:16). **Canvas phải khớp panel thật** — lệch là letterbox/crop toàn hệ. Không chắc model → hỏi PM, không đoán.
- Touch target theo mm vật lý rồi quy ra px theo PPI: giữ ≥15mm (ví dụ ~84px @141 PPI, ~64px @82 PPI). Người dùng đứng, nhiều người lớn tuổi: không phần tử chạm ở 1/3 trên màn dựng dọc cao; CTA nửa dưới.
- Hardware anchoring: vị trí vật lý module (scanner/máy in/NFC/status light/thiết bị đo) — visual cue trong UI phải trỏ đúng; copy hướng dẫn được phép sửa DUY NHẤT khi mô tả sai vị trí module.
- Chế độ vận hành: fullscreen kiosk mode, phiên tự reset sau N giây + xóa dữ liệu, PII che một phần, ngôn ngữ đúng theo artboard.

## Mục riêng trong tech spec từng màn
- **Tích hợp thiết bị**: sự kiện vào-ra mức logic ("nhận chuỗi từ scanner", "lệnh in phiếu", "kết quả đo") + `TODO-DEVICE: chờ xác nhận SDK <vendor> (output mode scanner, printer SDK, GMS/AOSP)`. Cấm viết code tích hợp khi chưa có đáp án SDK.
- **Hardware cue** trong checklist nghiệm thu màn.
- `GLOBAL-BEHAVIORS`: timeout phiên, banner khẩn cấp, quy tắc che PII — spec một lần.

## Phase 5 riêng kiosk
- Mỗi màn 1 file `.dart` như khung chuẩn; thêm: animation lặp vô hạn (idle/orb/laser) bắt buộc `RepaintBoundary` + dừng khi màn không hiển thị — kiosk chạy 24/7.
- Gallery preview set đúng kích thước canvas cố định (không responsive như app).

## Bẫy đã gặp — nhắc trong prompt
- Đổi size màn/model = đổi canvas + PPI + touch target px — sửa đồng bộ mọi chỗ, không chỉ một dòng.
- Persona sai từ artboard lan vào spec (tên bác sĩ tự mâu thuẫn giữa 2 màn) — guard persona + fix có địa chỉ.
- Bundle spec tự khai "complete" nhưng thiếu toàn bộ assets — Phase 3 + manifest 2 chiều là bắt buộc.
