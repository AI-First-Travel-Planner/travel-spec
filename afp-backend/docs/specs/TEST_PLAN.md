# TEST_PLAN — afp-backend · v0.1 (khung) · 23/10/2026

> Backend TL (Thanh Bình) sở hữu; không có QA riêng — người viết tự test, người kia trong cặp review, testcase sinh bằng `bmad-agent-qa` (`docs/specflow/ROLES-AND-AGENTS.md` §1). Test case sinh **cùng lúc** với task, không chờ code xong.
> Nguồn nghiệm thu: BRD §16 (AC-ATP-xx) + PRD-GD1 + PRD hệ.

## (a) Smoke — đường chính

| SP | Kịch bản | F-GD1 / FL | AC BRD | Môi trường |
|---|---|---|---|---|
| SP-01 | Tạo chuyến đi 1 điểm đến → nhận ≤3 phương án hợp lệ, xếp đúng BRULE-ATP-17 | FL-04, 07, 13, 14 | <!-- --> | staging + mock AI |
| SP-02 | Chọn và lưu phương án → mở lại được | FL-15 | | |
| SP-03 | Xoá tài khoản qua web → dữ liệu đang dùng mất ngay | FL-03 | | |

## (b) Automation

| Lớp | Phạm vi | Chạy khi |
|---|---|---|
| Unit | Hàm thuần: kiểm ràng buộc, chi phí, xếp hạng | Mỗi commit |
| Integration | Module + lưu trữ + adapter mock | Mỗi PR |
| Contract | Response khớp `api-contracts/*` | Mỗi PR |
| Eval tất định | Schema đầu ra AI, ràng buộc, chi phí trên chuyến mẫu | Mỗi PR chạm planner/prompts |
| Eval người chấm | EVAL-01 bộ 20 chuyến (NFR-ATP-20) | Cuối nhóm Luồng AI, nhóm Hoàn thiện, trước cổng M1 |
| Hiệu năng | p95 tạo lịch trình, thao tác thường | Nhóm Hoàn thiện |

## (c) Bảo mật và quyền riêng tư
- [ ] Mật khẩu băm; không có trong log
- [ ] Người dùng A không đọc được chuyến đi của B
- [ ] Prompt gửi AI không chứa email, họ tên
- [ ] Xoá tài khoản xoá dữ liệu đang dùng; ghi nhận chu kỳ sao lưu (Q-25)

## (d) Regression
<!-- Bổ sung khi có bug Type A/B/C trên luồng chính -->
