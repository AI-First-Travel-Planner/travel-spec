# constants_schema — hợp đồng giữa engine (gen-brd / gen-prd-feature-list / gen-design-spec) và skill dự án

Skill dự án đặt file `project_constants.md` ở gốc thư mục skill. Engine đọc theo key dưới đây, **không đọc tự do**. Key thiếu → engine hỏi user 1 câu hoặc dùng mặc định ghi ở cột "Nếu thiếu".

## Key bắt buộc

| Key | Dạng | Ý nghĩa | Nếu thiếu |
|---|---|---|---|
| `project` | chuỗi | Tên dự án + mã hợp đồng để engine khớp khi user nêu tên | Không nạp được — hỏi user |
| `client` | chuỗi | Tên khách (đặt vào callout, mục 20) | Hỏi user |
| `modules` | bảng Mã · Tên · Module page | MODULE code 3–4 chữ dùng trong mọi mã `[LOẠI]-[MOD]-[số]` | Hỏi user, không tự đặt |
| `terminology_locked` | bảng Thuật ngữ · Ghi chú | Term bắt buộc dùng đúng | Chạy generic, không chế term |
| `terminology_banned` | danh sách | Từ/khái niệm cấm xuất hiện | Bỏ qua |
| `signers` | bảng Vai · Họ tên · Chức vụ | 4 vai ký mục 20 | Để trống ô, đánh ❓ |

## Key tuỳ chọn

| Key | Dạng | Ý nghĩa | Mặc định |
|---|---|---|---|
| `emoji_in_docs` | yes / no | Cho phép 🔴🟡🟢 trong tài liệu khách | yes |
| `status_spec_values` | 3 giá trị | Thay cho 🔴/🟡/🟢 ở cột Trạng thái spec khi `emoji_in_docs: no` | Chưa có / Chờ / Có |
| `pending_marker` | chuỗi | Ký hiệu chưa chốt | `<span color="red">❓</span>` |
| `notion_icons` | bảng vai → path | Icon đã verify render trong workspace này | Bộ trong notion_ops.md |
| `brd_parent_page` | Notion id/url | Parent tạo BRD | Trang con module page / hỏi |
| `sow_ref` | chuỗi | Cách ghi tham chiếu SOW (ví dụ "SOW I.x dòng n") | "SOW mục x" |
| `session_ref` | chuỗi | Cách ghi tham chiếu buổi (ví dụ "W3-1 câu 07") | "buổi dd/mm câu n" |
| `date_format` | chuỗi | Định dạng ngày | dd/MM/yyyy |
| `ui_language` / `doc_language` | chuỗi | Ngôn ngữ UI / tài liệu | vi |
| `table_header_rules` | đoạn | Quy tắc header cột (ngôn ngữ, giá trị cho phép) | Theo template |
| `voice` | danh sách | Rule giọng riêng (không citation inline, không note nội bộ…) | Rule chung trong SKILL.md |
| `integrations` | bảng Hệ thống · Cơ chế · Ghi chú | Tên hệ thống ngoài viết đúng | Lấy từ nguồn |

## Ưu tiên
Constants > template engine ở: voice · thuật ngữ · emoji · icon · header bảng · cách ghi tham chiếu.
Engine > constants ở: số mục (23) · tiêu chí audit (37) · quy tắc đánh mã theo dải · quy tắc vênh nguồn · elicitation tối thiểu.
