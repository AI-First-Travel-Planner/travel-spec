# RD-74 · Xoá tài khoản

| | |
|---|---|
| Loại | Màn, kèm hộp thoại xác nhận |
| Tính năng | FL-03, FL-34 · OnDetour: OFL-04 |
| Giai đoạn | FL-03: GĐ1 · FL-34: GĐ3 |
| Mã BRD | FR-ATP-09, 110; BRULE-ATP-42, 49 · TR-ATP-01, 05 |
| Backend | Có. `DELETE /api/app/v1/account/me` (`account-api.md` v1.2.1, §2.9) |
| Export | [`rd-74-xoa-tai-khoan.png`](../exports/screens/rd-74-xoa-tai-khoan.png) · [`rd-74-xoa-tai-khoan@states.png`](../exports/screens/rd-74-xoa-tai-khoan@states.png) |
| Bản chạy thử | [`prototype/index.html?man=74`](../prototype/index.html?man=74) · mã `../prototype/man-74.js` |

## Đi vào và đi ra
- Vào: Cài đặt (RD-39), mục Tài khoản, dòng "Xoá tài khoản" chữ đỏ. Quyền riêng tư (RD-47), mục Văn bản và tài khoản, dòng "Xoá tài khoản".
- Ra: nút quay lại hoặc "Giữ tài khoản" về màn vừa mở. Xoá xong thì đóng phiên, về màn chào (RD-71), không giữ màn nào phía sau.

## Bố cục
Từ trên xuống:
- Thanh trên nền sáng: nút quay lại, tiêu đề "Xoá tài khoản". Không có thanh điều hướng đáy.
- Dòng mở đầu: "Xoá vĩnh viễn tài khoản {email}", email in đậm.
- Mục "Dữ liệu bị xoá ngay", một khung ba dòng, mỗi dòng có icon, tên đậm và câu phụ:
  - "Tài khoản và Hồ sơ du lịch" · "Đăng xuất khỏi mọi thiết bị".
  - "{n} chuyến đi" (không đếm được thì "Mọi chuyến đi") · "Cả lịch trình và phương án chờ chọn". Người dùng là trưởng nhóm của chuyến có người khác đã tham gia thì nối thêm ". Người đi cùng cũng mất chuyến đó".
  - "Bài viết và ảnh" · "Những gì bạn đã đăng".
- Mục "Dữ liệu xoá theo chu kỳ", một đoạn: "Bản sao lưu và nhật ký hệ thống được xoá trong tối đa 30 ngày. Bản sao lưu chỉ dùng để phục hồi khi hệ thống gặp sự cố, không dùng để khôi phục tài khoản."
- Khung cảnh báo có icon: "Không thể khôi phục tài khoản sau khi xoá. Đăng ký lại cùng email sẽ là tài khoản mới, không có dữ liệu cũ."
- Chân màn cố định, hai nút xếp dọc, rộng hết màn: nút đỏ "Xoá tài khoản", nút chữ "Giữ tài khoản".

Hộp thoại xác nhận lần hai:
- Tiêu đề "Xoá vĩnh viễn tài khoản?"
- Nội dung "Mọi chuyến đi và lịch trình sẽ bị xoá ngay và không khôi phục được."
- Hai nút: "Huỷ" (chữ) và "Xoá vĩnh viễn" (đỏ).

Không hỏi lại mật khẩu, không bắt gõ chữ xác nhận.

## Component
`AppBar`, `ListRow` (dạng chỉ đọc, không bấm), `Banner` (khung cảnh báo), `Button` (đỏ và chữ), `Dialog`, `Snackbar`. Định nghĩa ở `MASTER.md` §4.

## Trạng thái
| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Mở màn | Danh sách dữ liệu bị xoá, chưa gửi yêu cầu xoá. Số chuyến đọc ngầm, không có vòng xoay hay câu lỗi riêng | "Xoá tài khoản" mở hộp thoại · "Giữ tài khoản" quay lại |
| Hỏi lần hai | Hộp thoại "Xoá vĩnh viễn tài khoản?" | "Huỷ" đóng hộp, không gọi máy chủ · "Xoá vĩnh viễn" gọi xoá |
| Đang xoá | Nút phải đổi thành "Đang xoá…", cả hai nút khoá. Chạm nền ngoài hộp không đóng hộp | Không có |
| Đã xoá | Máy chủ trả `200`. Xoá phiên trên máy, về màn chào, snackbar "Tài khoản của bạn đã được xoá." | Đăng ký hoặc đăng nhập tài khoản khác |
| Gọi lại nhận `401 AUTH_TOKEN_*` sau lỗi máy chủ hoặc mất mạng | Coi như đã xoá xong (nhiều khả năng danh tính đã bị xoá ở lần trước) | Như Đã xoá |
| Lần gọi đầu nhận `401`, hoặc nhận `401 AUTH_SESSION_REVOKED` ở bất kỳ lần nào | Không báo đã xoá. Phiên không còn hiệu lực thì về màn đăng nhập với câu báo phiên đã hết hạn | Đăng nhập lại rồi xoá |
| Lỗi `503` | Đóng hộp thoại, giữ màn. Câu lỗi theo MASTER §6, kèm mã tham chiếu | Thử lại gửi lại đúng yêu cầu cũ |
| Mất mạng | Đóng hộp thoại, giữ màn. Câu mất mạng theo MASTER §6 | Thử lại |

Mockup chỉ vẽ bốn trạng thái đầu. Lỗi và mất mạng theo MASTER §6.

## Dữ liệu hiển thị
| Vùng | Lấy từ đâu | Khi thiếu |
|---|---|---|
| Email ở dòng mở đầu | `GET /api/app/v1/account/me` → `email` (đã có từ lúc khởi động) | Không có email thì bỏ đoạn "tài khoản {email}", chỉ ghi "Xoá vĩnh viễn tài khoản" |
| Số chuyến đi | `GET /api/app/v1/trip/trips`, đọc hết các trang, chỉ đếm chuyến có `myRole = owner` ⟨Δ 31/12 TASK-230⟩ | Đang đọc, không đếm được hoặc bằng 0 thì ghi "Mọi chuyến đi" |
| Câu "Người đi cùng cũng mất chuyến đó" | Chưa có trong contract (chuyến đi nhóm, FL-27) | Ẩn câu này |
| Dòng "Bài viết và ảnh" | Chưa có trong contract (bài đăng, FL-25) | Chữ cố định, không cần dữ liệu |
| Kết quả xoá | `DELETE /api/app/v1/account/me` → `deletedAt` | App không hiện `deletedAt` |

## Tiêu chí hiển thị
- Người dùng mở màn Xoá tài khoản → thấy rõ phần xoá ngay và phần xoá trong tối đa 30 ngày trước khi có nút xoá nào.
- Người dùng bấm "Xoá tài khoản" → chỉ mở hộp thoại, chưa xoá gì.
- Người dùng bấm "Huỷ" ở hộp thoại → không có lời gọi máy chủ nào được gửi.
- Người dùng bấm "Xoá vĩnh viễn" → hộp thoại khoá tới khi máy chủ trả kết quả, không bấm được lần hai.
- Máy chủ trả `200` → người dùng ở màn chào, không quay lại được màn trước bằng nút quay lại.
- Người dùng đăng ký lại cùng email → là tài khoản mới, không thấy chuyến đi cũ.

## Mã khung trong mockup
| Mã | Khung |
|---|---|
| RD-74 | Dữ liệu nào bị xoá |
| RD-74b | Xác nhận lần hai |
| RD-74c | Đang xoá |
| RD-74d | Đã xoá |

## Ghi chú
- Không xác thực lại trước khi xoá theo quyết định tạm của contract (CQ-AC-04, đường 1). Nếu chốt đường 2, cần thêm trạng thái đăng nhập lại cho mã `AUTH_RECENT_LOGIN_REQUIRED`.
- Dòng "Bài viết và ảnh" và câu về người đi cùng thuộc phần FL-25, FL-27 (GĐ3). Ở GĐ1 chưa có bài đăng hay chuyến nhóm, cần chốt có hiện dòng này ở GĐ1 hay không.
- Dữ liệu đã gửi nhà cung cấp AI và dịch vụ email được giữ bao lâu còn chờ quyết (OQ-27). Có kết quả thì thêm vào mục "Dữ liệu xoá theo chu kỳ".
- OnDetour chỉ có lối vào xoá tài khoản (OFL-04), không mở được. Nội dung và hai bước xác nhận theo FL-03 và yêu cầu của Google Play.
