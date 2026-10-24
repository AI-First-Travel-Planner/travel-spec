# Template IN-06 / OUT-05 — `project_constants.md`

Đặt tại `Docs-BA/BRD/project_constants.md`. Theo schema `constants_schema.md` của `gen-brd`, bổ sung key `technical_keep` cho việc áp CR. Tạo mới → BA xác nhận ở P5. Mỗi CR đổi thuật ngữ → cập nhật file này ở P7 và ghi dòng vào "Lịch sử".

```markdown
# Project constants — [Tên dự án]

| Key | Giá trị |
|:--|:--|
| project | [Tên dự án] · [document_id BRD] |
| client | [Tên khách] |
| doc_language | vi |

## modules

| Mã | Tên | Ghi chú |
|:--|:--|:--|
| [CUS] | [Tên module] | |

## terminology_locked — thuật ngữ bắt buộc dùng đúng

| Thuật ngữ | Ghi chú | Nguồn |
|:--|:--|:--|
| Hồ sơ tư vấn | Thay "Lead" trong nhãn và mô tả | [Mã CR] · [Mã quyết định] |

## terminology_banned — từ cấm trong thân BRD

| Từ | Phân biệt hoa thường | Ngoại lệ | Nguồn |
|:--|:--:|:--|:--|
| Lead | Không | Định nghĩa "Lead = đầu mối thô, ngoài MVP" trong Thuật ngữ | [Mã CR] |

## technical_keep — mã kỹ thuật giữ nguyên

| Mẫu | Ví dụ | Nguồn |
|:--|:--|:--|
| Tiền tố mã bản ghi | `LED-xxxxx` | [Mã CR]-BR-03 |
| Route / biến / action code | `lead-detail`, `leadId`, `CREATE_LEAD` | [Mã CR]-BR-03 |

## signers

| Vai | Họ tên | Chức vụ |
|:--|:--|:--|
| Business owner | [CHƯA RÕ] | |

## Lịch sử

| Ngày | Thay đổi | CR |
|:--|:--|:--|
| YYYY-MM-DD | Tạo file | [Mã CR] |
```
