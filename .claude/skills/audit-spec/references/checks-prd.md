# Checks — PRD-1.0 (PRD vs nguồn plan / SOW / mục tiêu)

Đơn vị đếm traceability: **dòng PRD** (ngược) · **outcome nguồn** (xuôi).

## B1 — Cây truy vết
Tách nguồn thành outcome nghiệp vụ rời rạc (mỗi outcome kiểm chứng được, không vụn câu chữ; nguồn mơ hồ → liệt kê cách hiểu, flag). Map: outcome → mã PRD.

## B2 — Xuôi (coverage)
- Mỗi outcome nguồn có ≥1 mã PRD *hoặc* lý do loại rõ ràng (ngoài scope, giai đoạn sau…). Thiếu không lý do → P0 "thiếu tính năng nguồn".
- Bắt thu hẹp scope: tính năng 2 vế (gửi↔nhận, đặt↔duyệt), đa kênh, self-service — nửa vế bị nuốt ở PRD thì downstream không cứu được.
- Scope phình: mã PRD vượt ranh giới nguồn/master plan → flag, đề xuất đưa vào "Đề xuất bổ sung — chờ xác nhận".

## B3 — Ngược (hallucination guard)
- Mỗi dòng PRD: cột **Nguồn** trỏ được về mục cụ thể trong tài liệu gốc → hợp lệ. Không trỏ được / nguồn ghi chung chung không kiểm được ("theo SOW") → **[NGHI BỊA]** P0.
- Trỏ được nhưng Mô tả/Input-Output vênh ý nguồn → **[LỆCH NGUỒN]** P1.
- Miễn trừ: dòng trong mục "Đề xuất bổ sung — chờ xác nhận" và ô đánh `[chờ xác nhận]` — hợp lệ khi nằm đúng mục/nhãn. Dòng bảng chính mượn nhãn để né truy vết → **[NGHI BỊA]** P0.

## B4 — Logic & chặt chẽ
- Mã trùng / tái sử dụng mã đã bỏ; Tên trùng cho 2 tính năng khác nhau.
- Input/Output mâu thuẫn giữa các mã liên quan (output mã A là input mã B nhưng format/điều kiện vênh).
- Priority mâu thuẫn nguồn (nguồn ghi bắt buộc hợp đồng nhưng PRD đánh Could) → P1.
- Priority không suy được từ nguồn và không có ghi chú "user cung cấp" → **[NGHI BỊA]** P1. Hệ không phải MoSCoW (hoặc thiếu cột hệ dự án khi Config digest quy định) → **[SAI CẤU TRÚC]** P2.
- Mô tả chứa giải pháp kỹ thuật thay hành vi nghiệp vụ → P2 (P1 nếu khóa cứng giải pháp ngoài thẩm quyền PRD).

## B4b — Cấu trúc & bề mặt
- Header đủ: Schema PRD-1.0 · Version · Nguồn links · Config + digest · Change log. Thiếu → **[SAI CẤU TRÚC]** P1 (thiếu Schema/Version → P0 vì gãy chain downstream).
- Đủ cột bắt buộc: Mã · Tên · Mô tả · Pain point · Input/Output · Priority · Nguồn. Thiếu cột → **[SAI CẤU TRÚC]** P0 nếu chặn tầng sau (thiếu Nguồn/Priority), P1 nếu vá được.
- Terminology lock theo Config digest; chính tả; format Notion; mã định dạng nhất quán.

## B7 — Stress-test tầng PRD
1. Mọi dòng PRD trả lời được "ở đâu ra?" bằng 1 mục nguồn không?
2. Có outcome nguồn nào bị nuốt hoặc nuốt nửa vế không?
3. Có mã nào phình ra ngoài scope nguồn mà không nằm ở mục chờ xác nhận không?
4. Priority có căn cứ không?
5. PRD này đưa cho gen Feature List chạy — có chỗ nào buộc phải quay lại hỏi không? → chỗ đó là finding.
