# TEST_PLAN — afp-backend · v0.16 · 31/12/2026 (thêm SP-16, 17 cho CR-027; v0.15: thêm SP-14, 15 cho CR-026; v0.14: thêm SP-13, TASK-193, 194; v0.13: thêm SP-12, TASK-187, 188; v0.12: thêm phần Gemini thật của EVAL-05, TASK-178; v0.11: thêm SP-10, TASK-174; v0.10: thêm SP-11, CR-019; v0.9: thêm dòng EVAL-06, TASK-139; v0.8: SP-01 thêm nhịp đi, CR-015; v0.7: quán, chỗ ở có giá, TASK-141)

> Backend TL (Thanh Bình) sở hữu; không có QA riêng — người viết tự test, Sang duyệt PR, testcase sinh bằng `bmad-agent-qa` (`docs/specflow/ROLES-AND-AGENTS.md` §1). Test case sinh **cùng lúc** với task, không chờ code xong.
> Nguồn nghiệm thu: BRD §16 (AC-ATP-xx) + PRD-GD1 + PRD hệ.

## (a) Smoke — đường chính

| SP | Kịch bản | F-GD1 / FL | AC BRD | Môi trường |
|---|---|---|---|---|
| SP-01 | Tạo chuyến đi 1 điểm đến → nhận ≤3 phương án hợp lệ, mỗi phương án một nhịp đi, đúng số nơi mỗi ngày và đúng thứ tự (BRULE-ATP-17, 51) → chỗ ở có giá đứng trước; quán trưa, tối không lặp giữa các ngày khi quanh đó còn quán mới phù hợp; bữa trưa, tối không có quán cà phê, tráng miệng, bar (TASK-141) | FL-04, 07, 13, 14 | <!-- --> | staging + mock AI |
| SP-02 | Chọn và lưu phương án → mở lại được | FL-15 | | |
| SP-03 | Xoá tài khoản qua web → dữ liệu đang dùng mất ngay | FL-03 | | |
| SP-04 | Đặt hồ sơ, tên người dùng, ảnh đại diện → người khác theo dõi, thấy ảnh → đổi ảnh rồi hoàn tác (TASK-176, 177) → chặn: hai bên mất theo dõi, không thấy hồ sơ, chuyến, bình luận của nhau | FL-25 · FR-KP-68, 69, 71 | | staging + mock |
| SP-05 | Chia sẻ chuyến `link` → người khác mở link, thích, bình luận, lưu, chép thành chuyến mới → chủ đổi link: người kia mất quyền | FL-25 · FR-CD-48, FR-KP-59, 63, 64 | | staging + mock |
| SP-06 | Chấm sao địa điểm → điểm trung bình đổi, `Place.rating` giữ nguyên → xoá tài khoản: đánh giá, dữ liệu cộng đồng mất | FL-25 · FR-KP-60 · §3.13 | | staging + mock |
| SP-07 | Lịch đã lưu → xem trước tối ưu → lịch và `version` chưa đổi → áp dụng qua `PUT …/activities` → giờ mới được lưu (TASK-071) → hoàn tác: giờ và cờ sửa tay như trước (TASK-072) | FL-37, FL-19 (một phần) · FR-ATP-42, 32 | | staging + mock tuyến |
| SP-08 | Nhờ La Cà sửa lịch → đề xuất cũ → mới, lịch và `version` chưa đổi → áp dụng qua `PUT …/activities` → việc không làm được thì lịch giữ nguyên, lượt được hoàn → hoàn tác một lần xoá → đề xuất đã quá giờ thì không áp dụng → đổi quán, đổi chỗ ở: tiền xem trước bằng tiền sau khi áp dụng (TASK-073, 074, 075, 078, 079) | FL-21 · FR-ATP-31 | AC-ATP-33 | staging + Gemini |
| SP-09 | Mở chi tiết một địa điểm → thấy địa chỉ, loại nơi, bài giới thiệu nếu có → có ảnh thì thấy ảnh kèm tác giả, giấy phép, không có thì `photos` rỗng → nơi gần trong 15 km, gần trước, thẻ có `coverPhoto` nếu có ảnh → mở một nơi trong danh sách đó → nơi đã ngừng dùng trả `404` (TASK-106, 115) | FL-10, 11, 12 · FR-BE-58 | | staging + mock |
| SP-10 | Lấy danh mục điểm đến → mỗi nơi có 2 đến 4 ảnh ngang, ảnh đầu là ảnh đại diện → ảnh mở được, có tác giả và giấy phép → chưa nạp ảnh thì `photos` rỗng, `coverPhoto` là `null` (TASK-174) | F-GD1-10, 34 · FR-BE-62 | | staging + mock |
| SP-11 | Thêm một nơi có sẵn, một nơi tự gõ tên, một nơi ghim vào lịch → chưa có giờ thì ở "Chưa xếp giờ" → gửi lại không thêm lần hai → tạo lại lịch, chọn phương án: nơi đã thêm còn nguyên → chia sẻ, hỏi La Cà: không lộ tên, vị trí nơi tự thêm → bỏ rồi hoàn tác → xoá chuyến: dữ liệu nơi đó mất hẳn (TASK-169 → 172, 179; SP-10 dành cho TASK-174) | FL-14, 16, 20 · F-GD1-19, 28, 30 | | staging + mock |
| SP-12 | Tải ảnh → đăng check-in cạnh nơi (đã xác thực) → người theo dõi thấy ở bảng tin, thích, bình luận, lưu → tác giả nhận thông báo → đổi sang `private`: người kia không thấy → xoá bài (TASK-187, 188) | FL-25 · FR-KP-62 | | staging + mock |
| SP-13 | Hai tài khoản nhắn riêng: gửi chữ, ảnh, nơi, bài → người kia thấy ở danh sách, số chưa đọc đúng → trả lời, thả tim, thu hồi → tìm "da nang" ra tin "Đà Nẵng" → chặn thì cuộc mất, bỏ chặn thì hiện lại (TASK-193, 194) | FR-KP-72, 73 | | staging + mock |
| SP-14 | Hai thành viên và người ngoài thực hiện vé, kết nối và gửi tin; thử replay, hết phiên, chặn, rollback và reconnect; bỏ khung cuối, giữ heartbeat; thử vé hết hạn trước `101` và phiên hết hạn sau `101` | FR-NN-89, FR-KP-73 (TASK-202) | Chỉ phiên hợp lệ có quyền nhận; nhận sau commit; REST bù đủ; `resync` hoặc `1011` buộc lấy bù, không chờ khung mới; HTTP `401` trước `101`, `4401` sau `101` | mock + WebSocket cục bộ |
| SP-15 | Đổi công tắc Tin nhắn, gửi nhiều tin trong một cuộc, kiểm gộp, payload, đích mở, mute/tắt trước dispatch và đối chiếu loại cũ; đọc hết nhóm rồi ra nền, gửi tiếp trong 5 phút; ép rollback và kiểm trần giữ riêng | FR-TK-12, FR-KP-77 (TASK-203, 204) | Chỉ đẩy đủ điều kiện, không lộ nội dung, giữ hành vi loại cũ; nhóm mới được đẩy; rollback không có tin, hộp, outbox, khung hay FCM; giữ riêng 200 dòng mỗi tập trong 90 ngày | MockPushSender |
| SP-16 | Trưởng nhóm mời một người bằng tên người dùng, một người bằng mã; hai người vào, Người sửa đổi giờ, Người xem thử sửa; hai người cùng lưu; đổi vai, đưa ra, chuyển quyền, rời | FL-27, FR-CD-45 (TASK-212, 213) | Chưa nhận lời `404`; đúng bảng quyền; một bên `409`; ra khỏi chuyến là mất quyền | staging + mock |
| SP-17 | Ba thành viên nhắn trong nhóm chuyến; một người vào sau; hai người chặn nhau; một người rời | FR-KP-72 (TASK-214) | Tin tới đủ người; người vào sau không thấy tin cũ; tin bị che; người rời `404` | staging + mock |

## (b) Automation

| Lớp | Phạm vi | Chạy khi |
|---|---|---|
| Unit | Hàm thuần: kiểm ràng buộc, chi phí, nhịp đi và thứ tự phương án | Mỗi commit |
| Integration | Module + lưu trữ + adapter mock | Mỗi PR |
| Contract | Response khớp `api-contracts/*` | Mỗi PR |
| Eval tất định | Schema đầu ra AI, ràng buộc, chi phí trên chuyến mẫu | Mỗi PR chạm planner/prompts |
| Eval AI thật | EVAL-06, 30 tình huống × 2 lần: câu trả lời thô của AI; và lịch cuối cùng sau pipeline, điều kiện ở TASK-139 §10 | Đổi prompt hoặc mô hình (AC-AI-04.6); chạy tay, không vào CI |
| Eval AI thật | EVAL-05 phần Gemini thật, 11 tình huống × 5 lần: giờ La Cà đề xuất theo luật giờ đi, không tự đoán giờ đến nơi, ngưỡng ở TASK-178 §10 | Đổi prompt hoặc mô hình của La Cà; chạy tay, không vào CI |
| Eval người chấm | EVAL-01 bộ 20 chuyến (NFR-ATP-20) | Cuối nhóm Luồng AI, nhóm Hoàn thiện, trước cổng M1 |
| Hiệu năng | p95 tạo lịch trình, thao tác thường | Nhóm Hoàn thiện |

## (c) Bảo mật và quyền riêng tư
- [ ] Mật khẩu băm; không có trong log
- [ ] Người dùng A không đọc được chuyến đi của B
- [ ] Cộng đồng: chặn hai chiều, hồ sơ riêng tư, chuyến `link` chỉ mở bằng link hiện tại; người khác không nhận ghi chú, thành viên, từng khoản chi, `version` (NFR-BE-17)
- [ ] Prompt gửi AI không chứa email, họ tên
- [ ] Xoá tài khoản xoá dữ liệu đang dùng; ghi nhận chu kỳ sao lưu (Q-25)

## (d) Regression
<!-- Bổ sung khi có bug Type A/B/C trên luồng chính -->
