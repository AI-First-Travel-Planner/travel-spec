# Surface module — WEBSITE PUBLIC

## Bối cảnh cố định
- Site công khai, SEO quan trọng: mỗi trang spec kèm meta (title, description, og:*), heading hierarchy đúng, semantic markup, alt text ảnh bắt buộc trong assets manifest.
- **Responsive nhiều breakpoint** (khác portal cố định 1 canvas): trích breakpoints từ design; design chỉ có desktop → `TODO-LAYOUT: mobile/tablet chưa định nghĩa` cho từng section thay đổi cấu trúc — không tự chế responsive.
- Ngôn ngữ/song ngữ theo artboard; URL structure per ngôn ngữ nếu design/inventory định nghĩa.
- Nếu canonical dự án đã chốt stack (ví dụ Next.js SSR) → ghi ở bối cảnh làm định hướng, nhưng spec vẫn ở mức semantic HTML + tokens, không viết code framework.

## Mục riêng trong tech spec từng trang
- Meta SEO + structured data nếu design/nội dung gợi ý (bài viết, dịch vụ, tổ chức) — không bịa schema, đánh `TODO-SEO` nếu thiếu dữ kiện.
- Form public (liên hệ, đặt lịch, ứng tuyển): field + validate + trạng thái gửi; đích dữ liệu là `TODO-API`.
- Nội dung từ CMS: đánh dấu block nào là CMS-driven vs tĩnh.
- Performance ghi chú mức spec: ảnh lazy, kích thước ảnh theo breakpoint, font display swap.

## Phase 5 riêng website
- Mỗi trang 1 file `.html` render đủ nội dung demo + meta trong `<head>`; ảnh đường dẫn tương đối; responsive hoạt động ở các breakpoint đã trích (resize browser xem được).
- `screens/index.html` gallery = sitemap tạm.
