# Công việc nền GĐ1 — afp-backend

> Tên file `SPRINT-0.md` giữ lại để không gãy tham chiếu. Nội dung là danh sách việc của nhóm "Nền" trong GĐ1, không gắn ngày.

**Mục tiêu đo được:** ADR stack/AI/dữ liệu `Accepted` · rule 02/03/05 điền xong · harness audit PASS · dữ liệu mẫu 1 điểm đến sẵn sàng · evals seed.

| Việc | Loại | Chủ | Đầu ra | Xong trước |
|---|---|---|---|---|
| ADR-E02 stack máy chủ | spike + ADR | Backend TL | ADR Accepted | Dựng scaffold |
| ADR-E03 AI · ADR-E04 dữ liệu địa điểm (spike ≤4h mỗi phương án) | spike + ADR | Backend TL + P4 | ADR Accepted + số đo độ phủ dữ liệu | Nhóm Luồng AI |
| ADR-E06 xác thực + email · ADR-E07 mock-first | ADR | Backend TL | ADR Accepted | Dựng scaffold |
| Điền rule 02/03/05; audit harness theo `docs/HARNESS-GUIDE.md` §3 | chore | Backend TL | Checklist audit | Nhóm Luồng AI |
| Dữ liệu mẫu 1 điểm đến | data | P4 | File dữ liệu + báo cáo trường thiếu | Mở closed testing |
| Seed `evals/trips/` (≥5 chuyến đầu) + `rubric.md` | eval | P4 | EVAL-01 khung | Nhóm Luồng AI |
| Task khung backend — chạy thử trọn vòng WORKFLOW §7: sửa thư viện theo ADR-E02 Decision 8 (gỡ WebSocket, pgvector/embedding/đọc PDF, Google Maps; giữ `firebase-admin` cho E06) · migration thay tự sinh schema · `/healthz` · chép harness + submodule `specs/` · CI build + JaCoCo | foundation | Backend TL | PR merge qua đủ vòng §7 | Nhóm Luồng AI |
| Viết TASK đầu cho nhóm Luồng AI (walking skeleton) bằng `/task-write` | spec | Backend TL | TASK PASS `/task-review` | Nhóm Luồng AI |

**Thứ tự:** ADR-E02 → rule 02/03/05 → task khung backend (chạy thử) → TASK nhóm Luồng AI. Spike dữ liệu chạy song song.
