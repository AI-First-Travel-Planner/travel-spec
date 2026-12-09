# BLOCKERS — afp-backend

> Hook SessionStart in 30 dòng đầu file này mỗi phiên — giữ mục **đang mở** ở trên. Một dòng ≤ 200 ký tự.
> Nhãn: **A** code · **B** spec sai/thiếu · **C** đầu ra AI · **EXT** chờ bên ngoài · **DEC** chờ quyết định.

| ID | Nhãn | Ngày | Vấn đề | Chặn | Chủ | Trạng thái |
|---|---|---|---|---|---|---|
| B-01 | DEC | 23/10 | Stack máy chủ chưa chốt (ADR-E02) — chưa được thêm package, chưa dựng framework | Mọi task code | Backend TL | Đóng 26/10 · ADR-E02 `Accepted` |
| B-02 | DEC | 23/10 | Nhà cung cấp AI + dữ liệu địa điểm chưa chốt (ADR-E03, E04) | FL-07, 11, 13, 14, 35 | Chủ dự án + Backend TL | Đóng 03/12 · ADR-E03 `Accepted` 02/12, ADR-E04 `Accepted` 03/12 |
| B-03 | EXT | 23/10 | Chưa có dữ liệu mẫu 1 điểm đến cho walking skeleton | Nhóm Luồng AI | P4 | Đóng 09/12 · đã nạp dữ liệu 6 điểm đến (travel-backend #55) |
| B-04 | DEC | 23/10 | Rule 02/03/05 còn `<điền>`; cây thư mục mã nguồn chờ ADR-E02 | Audit harness | Backend TL | Đóng · rule 02, 05 đã điền theo ADR; `<điền>` còn lại là chỗ chưa có công cụ |
