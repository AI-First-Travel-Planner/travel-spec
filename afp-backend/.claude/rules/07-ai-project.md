# 07 — AI project rules · afp-backend

> Bật vì AI tạo lịch trình là mục tiêu số một GĐ1 (FL-07, OBJ-ATP-02). Theo Handbook SpecFlow §5.7.

## Ranh giới AI ↔ code
- AI **đề xuất ứng viên**; code **quyết hợp lệ**. Ràng buộc cứng (số ngày, không chồng giờ, không ngoài giờ mở cửa đã biết — FR-ATP-20, 55) kiểm bằng hàm thuần, không hỏi lại AI.
- AI chỉ được chọn địa điểm từ danh sách đã cấp trong prompt; ID lạ ⇒ loại ứng viên, ghi lý do.
- Chi phí, nhịp đi và thứ tự phương án (BRULE-ATP-17, 51) tính bằng code, không để AI tính.
- Đầu ra AI có schema; parse lỗi ⇒ thử lại có giới hạn ⇒ trả lỗi rõ cho người dùng, không trả lịch rỗng giả là hợp lệ.

## prompts/
- Mỗi prompt một file, có version trong tên hoặc front-matter. Đổi prompt = commit `spec(prompt): …` + chạy lại eval liên quan.
- Không nhúng dữ liệu cá nhân (email, họ tên) vào prompt.

## evals/
- `evals/` chứa bộ đánh giá chạy được bằng một lệnh (`05-commands.md`).
- `EVAL-01` = **bộ 20 chuyến mẫu FL-33** (NFR-ATP-20: ≥2/3 phương án phù hợp). Dữ liệu chuyến mẫu + phiếu chấm của 2 người đánh giá.
- Eval tất định chạy trong CI (ràng buộc, schema, chi phí); eval cần người chấm chạy theo mốc (cuối nhóm Luồng AI, nhóm Hoàn thiện, trước cổng).
- **TDD-RED cho AI**: task có AI ⇒ Test Cases gồm ≥1 eval case; eval FAIL trước khi prompt/pipeline được viết.

## PRD bắt buộc có
- FR-AI-xx: nhà cung cấp + phương án dự phòng · schema vào/ra · hành vi khi AI lỗi, chậm, bịa
- NFR-AI-quality (ngưỡng eval) · NFR-AI-latency (p95, gắn NFR-ATP-11 < 60s) · NFR-AI-privacy (dữ liệu gửi đi)

## Bug Type C
Code đúng + spec đúng + đầu ra AI kém ⇒ Type C: sửa prompt / ghim phiên bản model / đổi tham số / đổi nhà cung cấp ⇒ chạy lại eval ⇒ ghi `bugs/BUG-NNN.md` kèm kết quả eval trước/sau.
