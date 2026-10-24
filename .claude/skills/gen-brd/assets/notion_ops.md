# Notion render qua MCP — gotchas bắt buộc (đọc khi output BRD lên Notion)

Đúc từ thực chiến dựng BRD trên Notion. Bỏ qua là dính lỗi wipe-cell / callout mồ côi / mermaid vỡ.

- **Fetch trước khi edit.** Luôn `notion-fetch` trước; dựng `old_str` từ nội dung fetched, KHÔNG từ trí nhớ. `old_str` khớp chính xác kể cả `\n`, **leading tab `\t` bên trong callout**, em-dash, `<br>`. Lệch nhỏ → fail. Fetch escape `<`→`\<`; thẻ đóng callout mồ côi hiện dạng `\</callout\>`.
- **Batch 5–8 ops/call** với `update_content` (mảng `old_str`/`new_str`); cả lô atomic — một old_str lệch là rớt cả lô. Lớn hơn dễ timeout.
- **Đổi colgroup của bảng → thay CẢ colgroup + toàn bộ hàng trong MỘT `old_str→new_str`** (full-table replace). Đổi riêng colgroup khi hàng có số cột khác → lệch hoặc wipe cell. Thêm/bớt cột = rebuild cả bảng.
- **Table KHÔNG lồng table.** `<table>` trong `<td>` không render — tách thành bảng sibling (template mục 0 Change log đã tách).
- **Callout KHÔNG lồng block.** Đừng thay riêng text-trong-callout bằng nội dung chứa heading/bảng/callout con — Notion không lồng được, đẩy thẻ `</callout>` gốc thành text mồ côi. Chèn khối như **sibling** (kèm ranh giới callout đầy đủ trong old_str).
- **Mermaid:** fenced ```mermaid; nhãn node tránh dấu ngoặc đơn `()` và `&` (dùng em-dash/gạch/slash được).
- **Bảng:** `<table fit-page-width="true" header-row="true"><colgroup><col width="N">…</colgroup><tr color="gray_bg"><td>**H**</td>…</tr>…</table>`. `STATUS` property không nhận inline options → dùng SELECT. `<td color="X_bg">` chạy; `<columns>` KHÔNG hỗ trợ color (đặt color trên callout trong column).
- **Icon path đã verify an toàn:** `document_gray`, `warning_orange`, `info-alternate_gray`, `checklist_green`, `question-mark_yellow`. Icon lạ có thể không render — verify trước khi dùng bộ khác.
- **Verify sau mỗi batch lớn / mọi thao tác đổi colgroup** bằng `notion-fetch`; soát thẻ callout mồ côi và ký tự lạ (gõ tiếng Việt cẩn thận, tránh Cyrillic nhìn giống Latin).
- Không tạo được page ngoài workspace user (404) → dùng đúng parent id user cấp.
