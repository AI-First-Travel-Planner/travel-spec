# Template Audit Report

```
## Audit Result: [tên artifact] · Tier: [PRD-1.0 / FL-1.0 / DS-1.0] vs [chuỗi nguồn]
### Vòng: [1 — full / N — delta re-audit]
### Version chain: [artifact vX.Y ← nguồn vX.Y — khớp/lệch]
### Phủ chunk: [N/N workspace hoặc trụ cột — liệt kê đã soát]

### Score
| WS / Trụ cột | Số element | P0 | P1 | P2 | Score | Verdict |
|---|---|---|---|---|---|---|
| … | … | … | … | … | X.Y | PASS / PASS-đk / FAIL |
| **Tổng (trọng số theo số element)** | … | … | … | … | **X.Y** | **…** |

### Traceability
- Xuôi: __/__ = __%  · Ngược: __/__ = __%
- Đơn vị đếm: [PRD: dòng/outcome · FL: màn/mã · DS: màn+flow+component / màn FL]

### P0 — Chặn (bịa nguồn / sai logic / thiếu / sập cấu trúc)
1. [Nhãn] [Lỗi] — WS: [..] — Nguồn: [mã/tài liệu] — Fix: [cụ thể]
### P1 — Sửa trước khi giao
### P2 — Ghi chú vòng sau

### [Delta] Verify findings vòng trước
| ID cũ | Trạng thái | Ghi chú |
|---|---|---|
| … | Fixed / Not fixed / Fixed sai | … |
### [Delta] Ngoài phạm vi — cho vòng full sau
- …

### Mâu thuẫn tài liệu (cần người quyết)
| # | Vênh ở đâu | Bên A | Bên B | Đề xuất (precedence) | Impact chọn A | Impact chọn B |
|---|---|---|---|---|---|---|
| … | … | … | … | ⚠️ chờ xác nhận | … | … |

### Release plan
- Đạt PASS, không phụ thuộc: [danh sách] → dùng làm input tầng sau / giao design
- Bị giữ: [danh sách + phụ thuộc]

### 3 fix ưu tiên (impact/effort)
1. …
```
