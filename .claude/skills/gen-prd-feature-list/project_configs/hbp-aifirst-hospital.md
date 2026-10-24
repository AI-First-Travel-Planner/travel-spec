# Project Config — HBP (AI-First Hospital · HIU Hospital)

> Bản DUY NHẤT, sống ở gen-prd-feature-list. Downstream đọc qua Config digest trong artifact. Nguồn cấp trên: PROJECT INSTRUCTIONS + SOW `3812c7d6a9038174bd05d822a97fbb83` + PRD GĐ1 `3952c7d6a9038199832fc496ca277ba0`.

## 1. Role → Workspace mapping

| Role thực tế | Mã WS | Platform | Ghi chú |
|---|---|---|---|
| Bệnh nhân (HIU Connect) | EU | mobile app (Flutter iOS+Android) + web | Self-service |
| Bệnh nhân tại kiosk (Intelligent Kiosk) | KI | kiosk (Flutter) | Fallback quầy manual luôn phải có; kiosk chưa có hardware → vital signs nhập tay qua Operation Portal, flow liên quan phải có nhánh fallback |
| Nhân viên CS (Operation Portal — hàng đợi HITL) | OP | web desktop | Khối B ngoài 44 tính năng SOW — vẫn spec, ghi "Khối B — OPS" thay mã FR |
| Bác sĩ (Doctor MD+) | DR | web/app public (`/api/doctor/**`, JWT + MFA) | GĐ1: chỉ CM2–CM3, KHÔNG dính CM1 |
| Admin hệ thống | AD | web desktop | Khối B |
| Marketing/CMS editor | CM | web desktop | Website đã build sẵn — CHỈ tích hợp CMS, không spec màn build mới |

## 2. Terminology lock

- "Giai đoạn 1/2/3" (GĐ) + "Cột mốc 1/2/3" (CM); Cổng nghiệm thu M1/M2/M3. CẤM "Phase/Pha".
- Sản phẩm: HIU Connect · Intelligent Kiosk · Doctor MD+ · HIU MedLLM · IDP · Ambient AI Scribe · Operation System. CẤM HBH-prefix.
- HITL viết "con người trong vòng lặp (HITL)" hoặc "vận hành bán tự động có người kiểm soát" — không trần trong văn bản đối ngoại.
- Viết tắt giữ chuẩn ngành: BHYT, CCCD, CLS, ICD, HL7, FHIR, PACS, LIS, DICOM, QR, KYC, OTP, STT, CDSS, RBAC. CẤM tự chế: BB, BN (đối ngoại), BS, KCB, NCC.

## 3. Hệ Priority

- MoSCoW + cột CM: Must ⊇ CM1 · Should ⊇ CM2 · Could ⊇ CM3 (trong GĐ1). Coverage Matrix ghi 2 cột.
- Mã PRD convention: FR-CN / FR-WEB / FR-CMS / FR-KIO / FR-INT / FR-IDP / FR-HIS / FR-MD theo PRD GĐ1. Nguồn priority: PRD GĐ1 — không tự gán.

## 4. Cặp cross-ref bắt buộc (Paired SCR)

| Cặp | Vế A | Vế B | Phải thống nhất |
|---|---|---|---|
| Pre-visit Brief | HIU Connect (App S06) | Infographic bác sĩ S04 | Tên feature, nội dung brief |
| QR lịch hẹn | HIU Connect (App S05) | Kiosk S04 | Format token, TTL, thông điệp lỗi |
| Live visit status | HIU Connect (App S07) | Kiosk S06 | Trạng thái, thứ tự cập nhật |

## 5. PII / độ nhạy dữ liệu

| Field | Quy tắc che | Role thấy đầy đủ |
|---|---|---|
| SĐT | 090•••678 | Chủ tài khoản; CS staff khi xử lý ticket |
| Mã BHYT | GD4••••678 | Chủ tài khoản; bác sĩ trong phiên khám; CS staff HITL |
| CCCD | Che giữa | Chủ tài khoản; quầy xác minh |
| Thông tin lâm sàng (chẩn đoán, ICD, thuốc) | Không hiển thị màn public/QMS | Bệnh nhân (hồ sơ mình); bác sĩ điều trị |
| Giới tính | KHÔNG hiển thị màn public QMS (rule 2026-07-17) | — |

## 6. Input substitutes & tài liệu chuỗi

- Vision/BRD: không có → **SOW canonical đóng thế** (`3812c7d6a9038174bd05d822a97fbb83`).
- Master plan: Kế hoạch chi tiết CM1 (`3962c7d6a90381eb999bd64805e8e816`).
- Architecture & Flows: `3892c7d6a9038113a782df5b9a2e054d` — user flows tầng design spec PHẢI đối chiếu.

## 7. Ràng buộc khác

- Persona canon: cô Nguyễn Thị Lan (bệnh nhân) · BS Nguyễn Văn A (bác sĩ) · Trần Quốc Hùng (walk-in). CẤM: Rosuvastatin, bộ XN VPC, "BS Minh", mọi reference Vạn Phúc.
- Palette: primary `#0052D7` ("Soft Clinical · Calm Care" v4). CẤM `#0B57D0`, CẤM cam Nexlab Sunrise.
- Write path GĐ1: HSoft chỉ read API → mọi thao tác ghi qua Operation Portal queue (con người trong vòng lặp) — flow ghi phải thể hiện HITL, không vẽ flow ghi thẳng HIS.
