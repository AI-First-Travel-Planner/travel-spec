# Schemas — PRD-1.0 · FL-1.0

Định nghĩa schema là **contract** giữa các skill trong chuỗi. Artifact tự khai schema ở header; gen-design-spec và audit-spec đọc header để biết chấm/tiêu thụ theo bộ nào. Đổi schema → bump (PRD-1.1…) và cập nhật đồng bộ checks tương ứng bên audit-spec.

## PRD-1.0

Header bắt buộc:
```
> Schema: PRD-1.0 · Version: vX.Y · Ngày: YYYY-MM-DD · Nguồn: [links tài liệu gốc]
> Config: [tên config] · Config digest: [terminology lock / priority mapping đã áp]
> Change log: vX.Y — [mã thêm/bớt/sửa + lý do]
```

Bảng chính — cột bắt buộc:

| Cột | Quy tắc |
|---|---|
| Mã | `F-NN` hoặc theo convention config (vd `FR-CN-01`). Duy nhất, không tái sử dụng mã đã bỏ |
| Tên | Danh từ ngắn, không động từ |
| Mô tả | 2–4 câu, hành vi quan sát được, không giải pháp kỹ thuật |
| Pain point | Vấn đề nghiệp vụ mà tính năng giải — trỏ được về nguồn |
| Input/Output | Dữ liệu vào / kết quả ra ở mức nghiệp vụ |
| Priority | MoSCoW (+ cột hệ dự án nếu config quy định, vd cột mốc) |
| Nguồn | Mục cụ thể trong tài liệu gốc (số mục SOW / tên hạng mục plan / câu mục tiêu). **Không trỏ được → không được là dòng PRD** |

Mục phụ bắt buộc:
- **Đề xuất bổ sung — chờ xác nhận:** ý tưởng không có nguồn nhưng đáng cân nhắc; user duyệt mới được nhập vào bảng chính (kèm ghi "Nguồn: user confirm ngày …").
- **Giả định** (nếu chạy với escape hatch).

### Ví dụ dòng PRD đạt chuẩn

| Mã | Tên | Mô tả | Pain point | Input/Output | Priority | Nguồn |
|---|---|---|---|---|---|---|
| F-12 | Mã QR check-in | Khách hiển thị QR gắn lịch hẹn để check-in tại điểm tự phục vụ; token có TTL, refresh được. | Xếp hàng quầy thủ công giờ cao điểm | Lịch hẹn active → QR token (TTL) | Must | SOW mục 4.2.3 "check-in tự phục vụ" |

## FL-1.0

Header bắt buộc:
```
> Schema: FL-1.0 · Version: vX.Y · PRD nguồn: [link] vX.Y
> Config digest: [role→WS mapping · platform per role · cặp cross-ref bắt buộc · PII rules · terminology]
> Chunk: N workspace (nếu chunk)
```

Cấu trúc 4 mục, đúng thứ tự:

**1. Roles & Workspaces** — bảng: Role thực tế · Mã WS · Platform · Ghi chú. Kèm naming convention màn hình.

**2. Sitemap & Navigation** — cây per WS; mỗi màn: `SCR-[WS]-[NN] — Tên màn (loại)`; entry points; màn `[HỆ THỐNG]` nằm trong cây, ghi nhãn thay mã PRD.

**3. Feature Inventory** — bảng: SCR-ID · Tên màn · Mã PRD liên quan (hoặc `[HỆ THỐNG]`).

**4. Coverage Matrix** — bảng: Mã PRD · SCR-ID(s) · Trạng thái (`Đủ / Thiếu / Thiếu một phần / N/A — non-UI` + lý do / `[ĐỀ XUẤT]` chờ confirm) · Priority.

Quy tắc bất biến:
- SCR-ID sinh DUY NHẤT ở tầng FL. Downstream (design spec) không được đẻ SCR-ID mới — cần màn mới → quay về FL qua vòng `[ĐỀ XUẤT]`.
- `[HỆ THỐNG]` không vào Coverage Matrix; sinh đủ bộ tối thiểu theo platform (mobile: splash · onboarding/permission · auth · settings · notification; kiosk: idle/attract · timeout-warning · session-reset).
- `N/A — non-UI` không có màn là ĐÚNG.
