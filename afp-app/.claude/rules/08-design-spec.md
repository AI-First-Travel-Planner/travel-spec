# 08 — Design spec · afp-app

> Bật vì app có UI (Handbook SpecFlow §12). Design spec nằm ở `../afp-design/app/`.

## 🔴 Luật cứng UI
1. **Không dựng màn chưa có design page spec** (`../afp-design/app/pages/<page>.md`) — trừ khi chủ dự án chốt tại chỗ (`00-authority`), có ghi vết.
2. **Tra component → token → icon có sẵn trong `MASTER.md` trước khi tự chế.** Màu, cỡ chữ, khoảng cách lấy từ token; không chép mã màu từ ảnh export.
3. Đọc **page spec + export gốc**, không đọc bản tóm tắt.
4. Verify bằng **ảnh chụp máy thật**, đặt cạnh export trong PR. Lệch có chủ ý ⇒ ghi PR + journal.

## Màn ngoài phạm vi
Màn không trace về F-GDn-xx ⇒ **không build**, đưa về phiếu CR (kể cả khi design đã vẽ đẹp).

## Đổi design
Đổi màn, luồng, bố cục ⇒ sửa design spec trước (`design({page})` commit), rồi mới task. Đổi chữ, màu nhỏ ⇒ đi thẳng task (L4).

## Nhãn dữ liệu thiếu (BRD)
"chưa xác định" · "chưa gồm" · "ước tính chưa đủ" · "gợi ý chưa xếp giờ" — dùng đúng chữ trong design spec, không tự diễn đạt lại.
