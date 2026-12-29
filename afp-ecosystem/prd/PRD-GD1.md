# PRD — AI Travel Planner · Giai đoạn 1 (26 tính năng · 40 feature chi tiết)

Owner: Sang (chủ dự án) · soạn: BA/PM
Pillar: Ecosystem
Status: Review — chủ dự án đã duyệt checkpoint 23/10/2026; hiệu lực khi PR `(ecosystem) spec(PRD-GD1)` merge
Type: Business
Phase: Giai đoạn 1

> **Trạng thái:** v2.2 — 26/10/2026 — đồng bộ BRD v0.9 và quyết định của chủ dự án khi kiểm tài liệu (xem change log). Trước đó v2.1 — 24/10/2026 — bỏ lịch chi tiết theo ngày/sprint, chủ dự án xác nhận 26/10/2026 (xem change log). Trước đó v2.0 — chuyển sang mẫu `PRD-GD-TEMPLATE.md` theo quyết định của chủ dự án 24/10/2026 (`progress/DECISIONS.md`). Không đổi nghiệp vụ: mọi mã, AC, OQ giữ nguyên như v1.7.
>
> **Phạm vi:** Toàn bộ Giai đoạn 1. 26 tính năng SOW (19 Must · 5 Should · 2 Could) tách thành 40 feature chi tiết `F-GD1-01`…`40`, thi công theo các nhóm việc (Nền → Luồng AI → Must còn lại → Hoàn thiện) và nghiệm thu tại Cổng M1. Ứng dụng Android phát hành trên Google Play; 6 điểm đến.
>
> **Nguyên tắc:** SOW thắng khi mâu thuẫn về phạm vi và nghiệm thu. AI đề xuất, người dùng quyết định (BRULE-ATP-01).

---

## 1. Thông tin tài liệu

| **Mục** | **Nội dung** |
| --- | --- |
| Sản phẩm | AI Travel Planner — ứng dụng Android lập lịch trình du lịch trong nước |
| Phạm vi PRD | Giai đoạn 1 — 26 tính năng SOW → 40 feature chi tiết, 4 nhóm việc + UAT |
| Chủ dự án | Sang |
| Version | v2.2 · 26/10/2026 (thay v2.1) |
| Định dạng | Mẫu `afp-ecosystem/prd/PRD-GD-TEMPLATE.md` (PRD giai đoạn); nội dung kế thừa schema DEV-PRD-1.1 của v1.7 |
| Nguồn | Tầng precedence đã áp: **[1] SOW v0.4** (`Docs-BA/SOW-ai-travel-planner.md`, nháp chờ ký — tầng ràng buộc) > **[2] BRD v0.9** (`Docs-BA/BRD-ai-travel-planner.md`) > **[3] Master Plan v1.2** (`Docs-BA/master-plan.md`) > **[4] Feature List v2.2** (`Docs-BA/feature-list.md`, nguồn phạm vi theo quy tắc của chủ dự án 22/10/2026) · Bổ trợ: `afp-ecosystem/prd/ECOSYSTEM-PRD.md` v1.0 (phân bổ hệ) |
| Terminology lock | Đã áp (`.claude/skills/atp-brd-constants/project_constants.md`) |
| Cổng | **M1** |

**Quy ước mã trong file này** (khác template DEV-PRD gốc ở 3 chỗ để không trùng mã BRD và ADR):

| Template | File này | Lý do |
|---|---|---|
| `FR-[NHÓM]-xx` | `F-GD1-NN` — feature chi tiết, nhóm ở tiêu đề mục | `FR-ATP-xx` đã là mã BRD; `F-GDn-NN` là mã chuẩn của SpecFlow ATP (`docs/specflow/TRACEABILITY.md`) |
| `BR-xx` (business rule) | Trích thẳng `BRULE-ATP-xx`; rule mới tầng PRD là `R-NN` | `BR-ATP-xx` trong BRD là *business requirement* |
| `E-xx` (integration) | `INT-NN` | `ADR-Exx` là quyết định xuyên hệ |
| `AC-xx.n` | `AC-Fnn.n` | Không trùng `AC-ATP-xx` của BRD |
| — | `RISK-ATP-xx` (§14) | Mã rủi ro của BRD §15 / SOW §7; không dùng `R-NN` cho rủi ro vì `R-NN` là rule tầng PRD (quyết định 24/10/2026) |

Mỗi FR có thêm dòng **Bề mặt** (App · Backend · Web) — quyết định hệ nào thi công (`ECOSYSTEM-PRD.md` §2).

**Change log**

| **Ngày** | **Version** | **Thay đổi** |
| --- | --- | --- |
| 29/12/2026 | v2.2 (hiệu chỉnh) | CR-019: người dùng thêm được nơi chưa có giờ, nơi tự gõ tên, nơi ghim. Sửa R-01, AC-F28.7; thêm AC-F19.4, AC-F28.10 → F28.13, AC-F30.6, F30.7. AI vẫn chỉ đề xuất nơi có trong dữ liệu. Bình chốt, Sang đồng ý, Bình báo lại 29/12/2026 |
| 29/12/2026 | v2.2 (hiệu chỉnh) | F-GD1-14: AC-F14.7, AC-F14.9 và thuật ngữ phương án hợp lệ thêm luật khung 07:00–22:00, giờ đi chỉ cắt chuyến trong ngày; thêm AC-F14.10 chừa giờ ăn, nghỉ và trải lịch cả ngày (BRULE-ATP-45, 53, CR-016). Chỉ áp dụng khi bật chế độ lịch trải cả ngày, mặc định tắt. Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại) |
| 29/12/2026 | v2.2 (hiệu chỉnh) | F-GD1-15: thêm AC-F15.12, chỉ Khám phá nhiều được vượt ngân sách, tối đa 20% (BRULE-ATP-52, TASK-160). Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026 |
| 28/12/2026 | v2.2 (hiệu chỉnh) | F-GD1-22: nơi lưu trú có giá xếp trước (BRULE-ATP-28, TASK-141). Bình chốt nội dung 28/12/2026, chờ Sang duyệt qua PR travel-spec #171 |
| 27/12/2026 | v2.2 (hiệu chỉnh) | CR-015: F-GD1-15 đổi từ xếp hạng theo ngân sách sang ba nhịp đi, thứ tự cố định (AC-F15.1 → F15.5 thay bằng F15.6 → F15.11); sửa G-04, AC-F16.1, F16.2, F38.4; thêm AC-F30.5. Bình chốt hướng 27/12/2026, chờ Sang duyệt |
| 25/12/2026 | v2.2 (hiệu chỉnh) | CR-012: §5, F-GD1-19 (AC-F19.2, F19.3), AC-F34.5 cho phép mức thời lượng đặt sẵn theo loại địa điểm trong dữ liệu, có nhãn ước tính, không tính vào độ phủ 80%. CR-013: thêm AC-F21.5, F21.6, AC-F34.8 trang chi tiết địa điểm, nơi gần đó, địa chỉ, loại nơi, bài giới thiệu. Bình chốt, Sang đồng ý 25/12/2026 |
| 25/12/2026 | v2.2 (hiệu chỉnh) | F-GD1-23: AC-F23.1, F23.3, F23.4 ba chỗ ăn uống theo bữa; AC-F24.7 tiền ăn theo quán trưa, quán tối, bữa sáng ước tính, không gồm cà phê. Đồng bộ BRD v0.9 (hiệu chỉnh 25/12/2026), `itinerary-api.md` v0.13 (TASK-080, 081) |
| 18/12/2026 | v2.2 (hiệu chỉnh) | AC-F04.5: email Google trùng tài khoản email chưa xác minh ⇒ vẫn vào cùng tài khoản, gỡ mật khẩu cũ, vô hiệu phiên mật khẩu mở trước đó, đặt lại mật khẩu qua "Quên mật khẩu"; thay "yêu cầu đăng nhập bằng mật khẩu trước" (Firebase gộp thẳng, ứng dụng không chặn được trước khi gộp). Chặn chiếm tài khoản bằng cách đăng ký trước email của người khác. Bình chốt 18/12/2026, Sang duyệt ở PR (`progress/DECISIONS.md`, TASK-066) |
| 09/12/2026 | v2.2 (hiệu chỉnh) | Đóng OQ-12: AC-F33.4 so thứ tự theo phương tiện liên tỉnh người dùng chọn, thiếu dữ liệu thì không đề xuất, không thay phương tiện. Bình chốt, Sang duyệt ở PR (`progress/DECISIONS.md` 09/12/2026) |
| 27/10/2026 | v2.2 (hiệu chỉnh) | §18: người đối trọng = Senior PM (P5) theo ROLES v1.5; không đổi nghiệp vụ. Chủ dự án chốt 27/10/2026 (`progress/DECISIONS.md`) |
| 26/10/2026 | v2.2 (hiệu chỉnh) | Bỏ đề xuất che email: AC-F03.2 chỉ còn "không mở phiên"; AC-F05.3 báo không tìm thấy tài khoản; AC-F09.3 thêm trường hợp email không có tài khoản. Chủ dự án xác nhận 26/10/2026 |
| 26/10/2026 | v2.2 (hiệu chỉnh) | Đồng bộ BRD v0.9 (hiệu chỉnh): AC-F24.7 số đêm theo từng điểm đến, giá ăn uống dùng cho 3 bữa; AC-F14.9 và thuật ngữ "Phương án hợp lệ" miễn ngày có khung giờ còn lại dưới 2 giờ. Không đổi F-GD1-23 |
| 26/10/2026 | v2.2 | Chủ dự án chốt khi kiểm tài liệu, đồng bộ BRD v0.9: (1) xoá qua web tối đa 7 ngày sau xác minh, sửa AC-F09.4, NFR-GD1-05; (2) F-GD1-39, 40, AC-F01.5, AC-F03.4 có mã BRD (FR-ATP-111, FR-ATP-29, NFR-ATP-06, 07), thêm vào §15b; (3) §11 dẫn BRULE-ATP-43 → 49 và ánh xạ sang AC; (4) ghi mốc mở closed testing chậm nhất 29/10/2026 (§3, §14); (5) sửa tham chiếu cũ (§0 v1.7, "Mục 4" thành §8, BG-05 OQ-10). Không đổi nghiệp vụ nào đã duyệt |
| 24/10/2026 | v2.1 | Bỏ lịch chi tiết theo ngày/sprint: chỉ còn giai đoạn, cổng M1 và nhóm việc (Nền → Luồng AI → Must còn lại → Hoàn thiện), cột Sprint → Nhóm việc (§7, §13). Bốn AC có hạn ngày đổi sang điều kiện: AC-F34.4, AC-F37.1, AC-F37.3, AC-F38.6 (không đổi nghiệp vụ; chủ dự án xác nhận 26/10/2026). Thêm tiêu chí "xong khi" cho từng nhóm việc (§3). Hạn ngày của cổng M1 vẫn nằm ở SOW §5.1 và Master Plan §4 |
| 24/10/2026 | v2.0 | Chuyển sang mẫu `PRD-GD-TEMPLATE.md`, không đổi nghiệp vụ. Đổi số mục (đối chiếu ở Phụ lục C); FR chuyển thành bảng tổng quan theo nhóm (§7.1–7.6), bảng AC 3 cột (§7.9) và bảng chi tiết bổ sung (§7.10); NFR chia nhóm (§8); thêm §4 chỉ số thành công, §12 luồng người dùng (từ ECOSYSTEM-PRD §4), bảng rủi ro §14 (tái dùng RISK-ATP của SOW §7 và BRD §15); thêm OQ-28 (chỉ số đối nghịch chưa có nguồn). Số mục `§n` trong các dòng change log cũ bên dưới là số mục của bản v1.x |
| 24/10/2026 | v1.7 | áp phần "nên sửa" còn lại của phản biện: AC-F24.9 (gửi xe), AC-F34.7 (nạp dữ liệu), lifecycle Chuyến đi thêm 3 chuyển trạng thái, AC-F13.1 thời điểm nhắc số người, AC-F07.3/4 quan sát được, cách đo NFR-ATP-01/03 + AC-F03.3, F35.2; AC-F03.2, F05.3 đổi nhãn đề xuất bảo mật; F-GD1-09, 36 bề mặt Backend (trang web), giao Bichla; bảng UAT 26 FL ở §8; AC-F08.2 + OQ-27 (lưu dữ liệu ở nhà cung cấp); ghi chú tách chain F-14, 24, 28. Nguồn đồng bộ: BRD v0.8, SOW v0.4. |
| 23/10/2026 | v1.6 | resolve OQ-09 (AC-F02.6, F05.5), OQ-13 (AC-F38.5), OQ-17 (AC-F37.5; DX-04 không làm GĐ1), OQ-23 (AC-F04.5). Còn mở: OQ-12, 15, 16, 20, 22, Q-19. |
| 23/10/2026 | v1.5 | chủ dự án duyệt DX-01, 02, 05 → thêm F-GD1-39 (đồng ý 18+), F-GD1-40 (báo phương án không phù hợp), cả hai Must trong FL-31/34, không đổi SOW; OQ-14 (AC-F01.5, F03.4, NFR-GD1-09); OQ-25 (AC-F28.9, NFR-GD1-06). Theo phản biện: AC-F37.6–8 (App access, target API, đối tượng), NFR-GD1-10 HTTPS. |
| 23/10/2026 | v1.4 | chủ dự án chốt: phương án hợp lệ cần ≥1 hoạt động có giờ mỗi ngày (thuật ngữ + AC-F14.9 — BRD §18 cần cập nhật); OBJ-ATP-02 chạy 3 lần đều đạt (AC-F38.6); ngày đi hôm nay bắt đầu từ giờ tạo tròn 30' (AC-F14.7); sửa tay/đổi ngân sách tính lại chi phí, thêm hoạt động từ dữ liệu (AC-F28.7, F28.8). |
| 23/10/2026 | v1.3 | chủ dự án chốt theo phản biện: công thức chi phí theo phòng/bữa/xe (AC-F24.7, F24.8); OQ-10 form + mã email, xử lý tay ≤7 ngày (AC-F09.3, F09.5, lifecycle); liên kết email mở trang web Backend (AC-F02.7, F05.6), tuyến đường lấy ở Backend (AC-F32.4); §8 đưa phần Backend F-07, 20–23 và F-08 lên nhóm Luồng AI, F-09 lên nhóm Nền, Backend F-17 lên nhóm Must còn lại. |
| 23/10/2026 | v1.2 | resolve OQ-08 (→ AC-F34.5), OQ-24 (→ AC-F07.6, F21.4), OQ-26 (→ AC-F10.8), Q-25 (→ AC-F08.5, NFR-GD1-05). Theo phản biện Senior Project Manager: thêm AC-F14.8, AC-F34.6, R-06; sửa AC-F16.5, AC-F10.7 (bỏ vế "sửa được sau" chưa có FR thi công), Non-goal đồng bộ, entity Địa điểm (nhãn sở thích, món, ngày đóng cửa). |
| 23/10/2026 | v1.1 | resolve OQ-07 (khung 08:00–21:00) → AC-F14.7, §7; OQ-18 (lưu trú/ăn uống tính theo lựa chọn xếp đầu) → AC-F22.4, F23.4; OQ-19 (bằng tổng: ít "chưa gồm" trước; dự phòng tròn lên 1.000 VND) → AC-F15.5, F24.6; OQ-21 (hệ thống tự chia ngày, mỗi điểm đến ≥1 ngày) → AC-F10.7. Thêm OQ-26 (số điểm đến > số ngày). |
| 23/10/2026 | v1.0 | chủ dự án duyệt checkpoint. Resolve OQ-05 (mọi thiết bị thấy chuyến đi đã lưu) → AC-F26.4, mô tả F-GD1-26; OQ-06 (đổi ngày/điểm đến/thứ tự khi đã có lịch trình: giữ lịch trình cũ + cảnh báo lệch) → AC-F27.4, AC-F33.5, lifecycle Chuyến đi; OQ-11 (không khôi phục theo yêu cầu) → AC-F08.5. Thêm OQ-25 (sửa cùng lịch trình từ hai thiết bị) → NFR-GD1-06. |
| 23/10/2026 | v0.1 | khởi tạo từ nguồn [1]–[4]; 38 FR (`F-GD1-01`…`38`); 20 OQ mới (`OQ-05`…`OQ-24`). |

## 2. Bối cảnh và vấn đề

AI Travel Planner là ứng dụng Android phát hành trên Google Play, giúp du khách lập lịch trình du lịch trong nước. Người dùng nhập điểm đến, ngày đi, ngày về và tổng ngân sách; hệ thống tạo tối đa 3 phương án theo ngày, tôn trọng giờ mở cửa và thời lượng tham quan, theo ba nhịp đi (BRULE-ATP-17, 51). Nguyên tắc vận hành: **AI đề xuất, người dùng quyết định** — không đề xuất nào tự thay đổi lịch trình (BRULE-ATP-01). Hệ thống **không đoán khi thiếu dữ liệu**: ghi "chưa xác định", "chưa gồm", "ước tính chưa đủ" hoặc đưa vào "gợi ý chưa xếp giờ". Giai đoạn 1 phủ 6 điểm đến; mục tiêu số một là **AI tạo được lịch trình** (OBJ-ATP-02). Ràng buộc lớn nhất: dữ liệu địa điểm (giờ mở cửa, thời lượng, giá) và closed testing Google Play 14 ngày liên tục.

**Problem.** Người tự lên lịch trình du lịch trong nước phải tra cứu nhiều nguồn riêng lẻ, tự ghép thành kế hoạch theo ngày, dễ vượt ngân sách và nhận lịch trình không hợp với mình (SOW §1; BRD §2).

> **Nguyên tắc vận hành bất biến.** AI đề xuất, người dùng quyết định — không đề xuất nào tự thay đổi lịch trình (BRULE-ATP-01). Hệ thống không đoán khi thiếu dữ liệu: ghi "chưa xác định", "chưa gồm", "ước tính chưa đủ" hoặc đưa vào "gợi ý chưa xếp giờ".

**Vấn đề trung tâm của Giai đoạn 1.** Dữ liệu địa điểm (giờ mở cửa, thời lượng, giá) cho 6 điểm đến và closed testing Google Play 14 ngày liên tục (RISK-ATP-02, RISK-ATP-08, RISK-ATP-09 ở §14).

**Thuật ngữ khoá**

| Thuật ngữ | Nghĩa | Cấm dùng thay |
|---|---|---|
| Chuyến đi | Kế hoạch do người dùng tạo: 1–5 điểm đến, ngày đi, ngày về, tổng ngân sách | — |
| Điểm đến | Địa danh du lịch tại Việt Nam, không theo đơn vị hành chính | "thành phố" |
| Phương án | Một lịch trình do AI đề xuất; tối đa 3, kể cả phương án thay thế | — |
| Phương án hợp lệ | Đúng số ngày lịch, không chồng giờ, không có hoạt động ngoài giờ mở cửa đã biết, **mỗi ngày ≥1 hoạt động có giờ** (trừ ngày di chuyển liên tỉnh, ngày 1 khi tạo sau 20:00 và ngày có khung giờ còn lại dưới 2 giờ do giờ đi, giờ về) — chủ dự án bổ sung 23/10/2026, mở rộng 26/10/2026. Khi bật chế độ lịch trải cả ngày thì ngày được miễn theo vế sau của AC-F14.9 ⟨Δ 29/12 CR-016⟩ | — |
| Phương án thay thế | Phương án gần nhất trả về khi không có phương án hợp lệ, kèm danh sách vi phạm | — |
| Lịch trình | Phương án người dùng đã chọn, gồm các hoạt động theo ngày | — |
| Hoạt động | Một mục trong lịch trình: ngày, giờ, địa điểm | — |
| Hoạt động cố định | Hoạt động người dùng đánh dấu để AI không di chuyển hoặc xoá | — |
| Lịch có giờ | Phần lịch trình có giờ bắt đầu và kết thúc | — |
| Gợi ý chưa xếp giờ | Địa điểm thiếu thời lượng tham quan, nằm ngoài lịch có giờ | — |
| Hồ sơ du lịch | Tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích; mọi trường tuỳ chọn | — |
| Chi phí ước tính | Mọi số tiền hệ thống đưa ra; không phải giá đặt dịch vụ | "giá", "báo giá" |
| Ước tính chưa đủ | Nhãn cho phương án có khoản chưa có giá | — |
| Ngày lịch | Số ngày tính cả ngày đi và ngày về | — |

## 3. Mục tiêu

Mục tiêu số một của Giai đoạn 1: **AI tạo được lịch trình** cho chuyến đi thật trên 6 điểm đến (OBJ-ATP-02). Toàn bộ 26 tính năng GĐ1 qua UAT tại Cổng M1 (SOW §5.1).

| **Nhóm việc / Cổng** | **Trọng tâm** | **Xong khi** | **Bước Master Plan** |
| --- | --- | --- | --- |
| Nền | Đặc tả gọn + bản khung (đăng nhập, tạo chuyến đi), trang xoá tài khoản tối giản, tài khoản Play | ADR cần cho thi công `Accepted` · PRD-GD1 merge · scaffold 2 hệ chạy · bản khung đăng nhập + tạo chuyến đi chạy được | G1 |
| Mở closed testing | Mở closed testing, chạy liên tục cho tới khi nộp production | Đủ ≥12 người thử đã opt-in trên một track closed testing duy nhất · mở chậm nhất 29/10/2026 (M1 − 14 ngày) để kịp nộp production trước M1 | G2 |
| Luồng AI | Luồng AI trước, trên 1 điểm đến | Luồng FL-04 → 07, 13, 14, 15 chạy đầu–cuối trên 1 điểm đến dữ liệu mẫu | G3 |
| Must còn lại | Must còn lại | Mọi Must GĐ1 đạt AC BRD 16b trên môi trường thử | G3 |
| Hoàn thiện | Should, Could, đủ 6 điểm đến, đo NFR; nộp production | Should/Could theo kế hoạch · dữ liệu đủ 6 điểm đến · bộ 20 chuyến (FL-33) chạy đủ 3 lần · đo xong p95 · đã nộp xin production | G4 |
| **M1** | UAT · cổng M1 — 26/26 tính năng · AC BRD 16b GĐ1 | Biên bản UAT 26 feature đạt | G5 |

> **Phân biệt.** "Nền / Luồng AI / Must còn lại / Hoàn thiện" là các nhóm việc nội bộ của Giai đoạn 1, sắp theo thứ tự phụ thuộc, không gắn ngày (`docs/specflow/WORKFLOW.md` §16 ⟨Δ 25/10⟩). "M1/M2/M3" là cổng nghiệm thu cuối mỗi giai đoạn (SOW §5.1). Chi tiết feature theo nhóm việc ở §13.

**Goals** (mốc: cổng M1, trừ G-05)

| Mã | Goal | Success metric (từ nguồn) | Nguồn |
|---|---|---|---|
| G-01 | AI tạo được lịch trình cho chuyến đi thật | 100% chuyến trong bộ 20 chuyến mẫu (6 điểm đến) nhận ≥1 phương án theo ngày do AI tạo | OBJ-ATP-02 · AC-ATP-25 |
| G-02 | Phương án phù hợp với người dùng | ≥ 2/3 phương án hiển thị phù hợp, trung bình trên 20 chuyến mẫu | OBJ-ATP-01 · NFR-ATP-20 |
| G-03 | Có lịch trình nhanh | Tạo lịch trình p95 < 60 giây khi nhà cung cấp AI bình thường | OBJ-ATP-10 · NFR-ATP-11 |
| G-04 | Phương án khác nhau ở nhịp đi và đúng thứ tự ⟨Δ 27/12 CR-015⟩ | 100% lần tạo có mọi phương án đúng BRULE-ATP-17, 51 | OBJ-ATP-20 |
| G-05 | Dùng được bất cứ lúc nào | Máy chủ sẵn sàng 99,5%/tháng, đo từ tháng đầu sau khi công khai (không phải tiêu chí cổng) | OBJ-ATP-30 · NFR-ATP-12 |
| G-06 | Sẵn sàng lên Google Play | Closed testing ≥12 người × 14 ngày liên tục; đã nộp xin production trước M1 | TR-ATP-01, 06 · SOW §5.1 |

## 4. Chỉ số thành công

Chỉ số chính (Primary): 100% chuyến trong bộ 20 chuyến mẫu (6 điểm đến) nhận ≥1 phương án theo ngày do AI tạo — G-01 · OBJ-ATP-02 · AC-ATP-25 (cách đo: AC-F38.6). Chỉ số phụ (Secondary): ≥ 2/3 phương án hiển thị phù hợp (G-02 · NFR-ATP-20); tạo lịch trình p95 < 60 giây (G-03 · NFR-ATP-11); 100% lần tạo có mọi phương án đúng BRULE-ATP-17, 51 (G-04); closed testing ≥12 người × 14 ngày và đã nộp xin production (G-06); máy chủ sẵn sàng ≥99,5%/tháng đo sau khi công khai, không phải tiêu chí cổng (G-05 · NFR-ATP-12). Chỉ số đối nghịch (Counter metric): **chưa có nguồn** — `[chờ xác nhận — OQ-28]`.

KPI kinh doanh (lượt cài, giữ chân, chuyển đổi) đặt sau 1 tháng vận hành (Q-28), không phải điều kiện cổng.

## 5. Phạm vi

> **Trong phạm vi.** 26 tính năng GĐ1 của SOW v0.4 §3–4 (19 Must · 5 Should · 2 Could), tách thành 40 feature chi tiết trong 6 nhóm: A Tài khoản và hồ sơ · B Chuyến đi · C Lập lịch trình AI · D Lưu và chỉnh sửa lịch trình · E Bản đồ và thứ tự điểm đến · F Dữ liệu, phát hành, chất lượng (§7). Phân bổ hệ: `ECOSYSTEM-PRD.md` §2. Danh sách UAT FL → feature: §13.

**Ngoài phạm vi Giai đoạn 1** (hệ thống chủ đích KHÔNG làm — SOW §8, BRD §5)

- Đặt dịch vụ, thanh toán, affiliate, theo dõi lượt bấm.
- Đồng bộ offline hoặc thời gian thực giữa nhiều thiết bị (máy chủ là nguồn dữ liệu — OQ-05).
- Ứng dụng iOS.
- Điểm đến ngoài Việt Nam, và ngoài 6 điểm đến lúc ra mắt.
- Tiền tệ khác VND.
- Tự huấn luyện lại mô hình AI.
- Chat thời gian thực giữa người dùng, video ngắn, livestream, marketplace.
- KPI kinh doanh (lượt cài, giữ chân, chuyển đổi) — đặt sau 1 tháng vận hành (Q-28).
- Tính năng GĐ2, GĐ3 (chatbot, tối ưu, offline, chi tiêu thực tế, nhắc lịch, GPS, thời tiết, cộng đồng, nhóm) — nằm ở PRD-GD2, PRD-GD3.
- Hệ thống tự ước tính thời lượng tham quan hoặc giờ mở cửa lúc tạo lịch trình (BRULE-ATP-19; BRD §17 Q-10). Mức thời lượng theo loại địa điểm do đội dự án ghi sẵn trong dữ liệu, có nhãn ước tính, là hợp lệ (CR-012).

**Giả định và phụ thuộc** (SOW v0.4 §6, phần áp cho GĐ1; theo dõi dưới dạng `[AT-RISK — INT-xx]` ở §7 và §10, coverage ở §15a):

- Có tài khoản nhà phát triển Google Play cá nhân trước khi mở closed testing — OQ-02.
- Nhà cung cấp AI, bản đồ và tuyến đường, dữ liệu địa điểm, gửi email được chọn trước khi dựng tích hợp thật — OQ-01 · INT-01 → 04.
- Có nguồn dữ liệu đủ giờ mở cửa, thời lượng, giá cho 6 điểm đến; dữ liệu mẫu 1 điểm đến trước khi mở closed testing, đủ 6 điểm đến trước khi nộp xin production — OQ-03, OQ-04 · F-GD1-34.
- Mời đủ ít nhất 12 người thử closed testing trước khi mở closed testing, và 2 người đánh giá cho bộ kiểm thử chất lượng — F-GD1-37, 38.
- Chính sách Google Play đối chiếu ngày 22/10/2026 không đổi tới lúc nộp; xem lại trước mỗi lần phát hành.
- Q-19 chốt trước khi nộp xin production.

## 6. Persona và vai trò

| Mã | Role | Mô tả | Quyền mức nghiệp vụ |
|---|---|---|---|
| KH | Khách | Người mở ứng dụng, chưa đăng nhập | Đăng ký, đăng nhập, đặt lại mật khẩu, xem hướng dẫn và chính sách quyền riêng tư. **Không** tạo hay xem chuyến đi |
| ND | Người dùng | Đã đăng nhập (email hoặc Google) | Quản lý hồ sơ du lịch; tạo, xem, sửa, xoá **chuyến đi của chính mình**; tạo và chọn phương án; sửa lịch trình; xoá tài khoản. **Không** xem dữ liệu của người khác |
| CTK | Chủ tài khoản qua web | Người gửi yêu cầu xoá tài khoản từ trang web, không mở ứng dụng | Gửi yêu cầu xoá **tài khoản của chính mình** sau khi xác minh danh tính (OQ-10) |
| HT | Hệ thống | Máy chủ và bộ máy lập lịch | Phân tích yêu cầu, sinh, kiểm, xếp hạng phương án; ước tính chi phí. **Không** tự thay đổi lịch trình đã lưu (BRULE-ATP-01) |
| CDA | Chủ dự án | Sang | Phát hành Google Play; quản lý dữ liệu 6 điểm đến; chấm bộ kiểm thử |
| NC | Người chấm | 2 người đánh giá do chủ dự án mời | Chấm phương án trong bộ kiểm thử 20 chuyến |
| NT | Người thử | ≥12 người dùng closed testing | Như ND, trên bản closed testing |

GĐ1 **không có** vai quản trị viên trong ứng dụng.

Persona canonical (demo): chưa có trong nguồn — không dựng. Bộ 20 chuyến mẫu của F-GD1-38 là dữ liệu chuẩn cho ví dụ và UAT.

## 7. Yêu cầu chức năng

Bảng tổng quan theo nhóm (§7.1–7.6) → tổng hợp đếm (§7.7) → AC mẫu (§7.8) → AC đầy đủ (§7.9) → chi tiết bổ sung (§7.10). Cột **Nhóm việc** lấy từ §13; cột **Bề mặt** ở bảng tổng quan là dạng rút gọn, nguyên văn ở §7.10.

### 7.1 Nhóm A — Tài khoản và hồ sơ (FL-01, FL-02, FL-03)

| **ID** | **Tính năng** | **FL** | **Bề mặt** | **MoSCoW** | **Nhóm việc** |
| --- | --- | --- | --- | --- | --- |
| F-GD1-01 | Đăng ký bằng email | FL-01 | App + Backend | Must | Nền (khung) |
| F-GD1-02 | Xác minh email `[AT-RISK — INT-04]` | FL-01 | Backend + App | Should | Hoàn thiện |
| F-GD1-03 | Đăng nhập bằng email và mật khẩu | FL-01 | App + Backend | Must | Nền (khung) |
| F-GD1-04 | Đăng nhập bằng Google `[AT-RISK — INT-05]` | FL-01 | App + Backend | Should | Hoàn thiện |
| F-GD1-05 | Đặt lại mật khẩu `[AT-RISK — INT-04]` | FL-01 | Backend + App | Must | Must còn lại |
| F-GD1-06 | Đăng xuất | FL-01 | App + Backend | Must | Nền (khung) |
| F-GD1-07 | Hồ sơ du lịch | FL-02 | App + Backend | Must | Luồng AI (Backend) · Must còn lại (App) |
| F-GD1-08 | Xoá tài khoản trong ứng dụng | FL-03 | App + Backend | Must | Luồng AI |
| F-GD1-09 | Xoá tài khoản qua trang web | FL-03 | Backend | Must | Nền |

### 7.2 Nhóm B — Chuyến đi (FL-04, FL-05, FL-06)

| **ID** | **Tính năng** | **FL** | **Bề mặt** | **MoSCoW** | **Nhóm việc** |
| --- | --- | --- | --- | --- | --- |
| F-GD1-10 | Tạo chuyến đi: thông tin bắt buộc | FL-04 | App + Backend | Must | Nền (khung) · Luồng AI |
| F-GD1-11 | Thông tin tuỳ chọn của chuyến đi | FL-05 | App + Backend | Must | Luồng AI |
| F-GD1-12 | Phân tích yêu cầu chuyến đi | FL-06 | Backend | Must | Luồng AI |
| F-GD1-13 | Lập lịch khi thiếu thông tin tuỳ chọn | FL-05 | Backend + App | Must | Luồng AI |

### 7.3 Nhóm C — Lập lịch trình AI (FL-07 → FL-14, FL-30)

| **ID** | **Tính năng** | **FL** | **Bề mặt** | **MoSCoW** | **Nhóm việc** |
| --- | --- | --- | --- | --- | --- |
| F-GD1-14 | Sinh phương án `[AT-RISK — INT-01, INT-02]` | FL-07 | Backend + App | Must | Luồng AI |
| F-GD1-15 | Ba nhịp đi và thứ tự phương án | FL-07 | Backend | Must | Luồng AI |
| F-GD1-16 | So sánh và chọn phương án | FL-07 | App + Backend | Must | Luồng AI |
| F-GD1-17 | Phương án thay thế `[AT-RISK — INT-01]` | FL-08 | Backend + App | Should | Must còn lại (Backend) · Hoàn thiện (App) |
| F-GD1-18 | Ràng buộc giờ mở cửa `[AT-RISK — INT-02]` | FL-14 | Backend + App | Must | Luồng AI |
| F-GD1-19 | Thời lượng tham quan và gợi ý chưa xếp giờ `[AT-RISK — INT-02]` | FL-14 | Backend + App | Must | Luồng AI |
| F-GD1-20 | Phương tiện và chặng di chuyển `[AT-RISK — INT-03]` | FL-09 | Backend + App | Must | Luồng AI (Backend) · Must còn lại (App) |
| F-GD1-21 | Gợi ý điểm tham quan `[AT-RISK — INT-01, INT-02]` | FL-11 | Backend + App | Must | Luồng AI (Backend) · Must còn lại (App) |
| F-GD1-22 | Gợi ý lưu trú `[AT-RISK — INT-01, INT-02]` | FL-10 | Backend + App | Should | Luồng AI (Backend) · Hoàn thiện (App) |
| F-GD1-23 | Gợi ý ăn uống `[AT-RISK — INT-01, INT-02]` | FL-12 | Backend + App | Should | Luồng AI (Backend) · Hoàn thiện (App) |
| F-GD1-24 | Ước tính chi phí `[AT-RISK — INT-02]` | FL-13 | Backend + App | Must | Luồng AI |
| F-GD1-25 | Liên kết nhà cung cấp | FL-30 | App | Could | Hoàn thiện |

### 7.4 Nhóm D — Lưu và chỉnh sửa lịch trình (FL-15, FL-16, FL-20)

| **ID** | **Tính năng** | **FL** | **Bề mặt** | **MoSCoW** | **Nhóm việc** |
| --- | --- | --- | --- | --- | --- |
| F-GD1-26 | Lưu và mở lại lịch trình | FL-15 | App + Backend | Must | Luồng AI |
| F-GD1-27 | Danh sách, sửa và xoá chuyến đi | FL-15 | App + Backend | Must | Must còn lại |
| F-GD1-28 | Chỉnh sửa thủ công | FL-16 | App + Backend | Must | Must còn lại |
| F-GD1-29 | Đánh dấu hoạt động cố định | FL-16 | App + Backend | Could | Hoàn thiện |
| F-GD1-30 | Tạo lại lịch trình `[AT-RISK — INT-01]` | FL-20 | Backend + App | Could | Hoàn thiện |

### 7.5 Nhóm E — Bản đồ và thứ tự điểm đến (FL-17, FL-18)

| **ID** | **Tính năng** | **FL** | **Bề mặt** | **MoSCoW** | **Nhóm việc** |
| --- | --- | --- | --- | --- | --- |
| F-GD1-31 | Bản đồ địa điểm `[AT-RISK — INT-03]` | FL-17 | App | Must | Must còn lại |
| F-GD1-32 | Tuyến đường `[AT-RISK — INT-03]` | FL-17 | Backend + App | Must | Must còn lại |
| F-GD1-33 | Thứ tự điểm đến `[AT-RISK — INT-01, INT-03]` | FL-18 | Backend + App | Should | Hoàn thiện |

### 7.6 Nhóm F — Dữ liệu, phát hành, chất lượng (FL-34, FL-35, FL-36, FL-33)

| **ID** | **Tính năng** | **FL** | **Bề mặt** | **MoSCoW** | **Nhóm việc** |
| --- | --- | --- | --- | --- | --- |
| F-GD1-34 | Dữ liệu 6 điểm đến `[AT-RISK — INT-02]` | FL-35 | Backend | Must | Hoàn thiện (đủ 6 điểm đến) |
| F-GD1-35 | Hướng dẫn người dùng mới | FL-36 | App | Should | Hoàn thiện |
| F-GD1-36 | Chính sách quyền riêng tư | FL-34 | Backend + App | Must | Nền (bản đầu) |
| F-GD1-37 | Phát hành Google Play | FL-34 | App + vận hành | Must | Nền · mở closed testing |
| F-GD1-38 | Bộ kiểm thử chất lượng 20 chuyến | FL-33 | Backend + vận hành | Must | Hoàn thiện |
| F-GD1-39 | Đồng ý điều khoản và xử lý dữ liệu khi đăng ký | FL-01, FL-31 | App + Backend | Must | Nền (khung) |
| F-GD1-40 | Báo phương án không phù hợp `[AT-RISK — INT-01]` | FL-07, FL-34 | App + Backend | Must | Must còn lại |

### 7.7 Tổng hợp đếm — 26 tính năng (baseline SOW) · 40 feature chi tiết · Cổng M1 = 26/26

| **Nhóm** | **Must** | **Should** | **Could** | **Tổng feature** |
| --- | --- | --- | --- | --- |
| Nhóm A — Tài khoản và hồ sơ | 7 | 2 | 0 | 9 |
| Nhóm B — Chuyến đi | 4 | 0 | 0 | 4 |
| Nhóm C — Lập lịch trình AI | 8 | 3 | 1 | 12 |
| Nhóm D — Lưu và chỉnh sửa lịch trình | 3 | 0 | 2 | 5 |
| Nhóm E — Bản đồ và thứ tự điểm đến | 2 | 1 | 0 | 3 |
| Nhóm F — Dữ liệu, phát hành, chất lượng | 6 | 1 | 0 | 7 |
| **Tổng** | **30** | **7** | **3** | **40** |

> Đếm ở cấp feature chi tiết theo Priority của từng F-GD1. Ở cấp tính năng SOW: 26 = 19 Must · 5 Should · 2 Could (SOW §5.2). Cổng M1 đếm theo 26 FL ở danh sách UAT §13. F-GD1-39, 40 là Must thuộc FL-31, FL-34 — không thêm tính năng vào SOW (duyệt 23/10/2026, v1.5).

### 7.8 Bảng mẫu Tiêu chí nghiệm thu (AC)

> Mẫu tham chiếu để phân rã AC cho feature mới: **F-GD1-14** (luồng chính — sinh phương án, mục tiêu số một) và **F-GD1-24** (ràng buộc dữ liệu — ước tính chi phí khi thiếu giá), cả hai ở §7.9 nhóm C. Không chép lại ở đây để mỗi AC chỉ có một chỗ định nghĩa.

### 7.9 Tiêu chí nghiệm thu đầy đủ — 40 feature

> Mỗi AC kiểm chứng được, dạng Given/When/Then. Nguồn mỗi AC: sourced (có mã BRD/SOW/quyết định) · `[derived]` · `[chờ xác nhận — OQ-xx]`. Cột "Mô tả" giữ nguyên câu chữ v1.7 (mô tả hành vi), không viết lại thành câu user story để không đổi nghiệp vụ. Feature có ⚠️ quá 7 AC: khi `/task-write` phải tách chain.

#### Nhóm A — Tài khoản và hồ sơ (FL-01, FL-02, FL-03)

| **ID** | **Mô tả** | **Acceptance Criteria** |
| --- | --- | --- |
| **F-GD1-01**<br>Đăng ký bằng email | Khách tạo tài khoản bằng email và mật khẩu. Email trùng hoặc sai định dạng bị từ chối. Tài khoản mới giữ mọi chuyến đi của người đó. | **AC-F01.1** — Given email hợp lệ chưa đăng ký When khách đăng ký Then tài khoản được tạo.<br>**AC-F01.2** — Given email đã có tài khoản When đăng ký Then bị từ chối, không tạo tài khoản thứ hai.<br>**AC-F01.3** — Given email sai định dạng When đăng ký Then báo lỗi tại trường email.<br>**AC-F01.4** — Given mật khẩu vừa nhập When lưu Then không nơi nào lưu hay ghi nhật ký mật khẩu ở dạng đọc được (NFR-ATP-01).<br>**AC-F01.5** — Given mật khẩu dưới 8 ký tự When đăng ký hoặc đặt lại Then bị từ chối (NFR-ATP-06; Nguồn: chủ dự án xác nhận 23/10/2026, OQ-14).<br>**AC-F01.6** — Given khách bấm đăng ký hai lần liên tiếp cùng email When yêu cầu thứ nhất chưa xong Then chỉ một tài khoản được tạo. `[derived]` |
| **F-GD1-02**<br>Xác minh email `[AT-RISK — INT-04]` | Người đăng ký bằng email nhận email xác minh và xác minh được địa chỉ. Tài khoản Google không cần bước này. Gửi email lỗi thì cho gửi lại. | **AC-F02.1** — Given vừa đăng ký bằng email When đăng ký xong Then người dùng nhận email xác minh.<br>**AC-F02.2** — Given liên kết xác minh hợp lệ When người dùng mở Then tài khoản chuyển "đã xác minh".<br>**AC-F02.7** — Given mở liên kết xác minh trên máy không cài ứng dụng Then vẫn xác minh được trên trang web do Backend phục vụ (Nguồn: chủ dự án xác nhận 23/10/2026, ranh giới hệ).<br>**AC-F02.3** — Given tài khoản đăng nhập bằng Google Then không có bước xác minh email (BRULE-ATP-41).<br>**AC-F02.4** — Given chưa nhận email When người dùng yêu cầu gửi lại Then email xác minh mới được gửi (SOW §9.2).<br>**AC-F02.5** — Given liên kết xác minh hết hạn hoặc đã dùng When mở Then không đổi trạng thái và cho gửi lại. `[derived]` — thời hạn liên kết `[chờ xác nhận — OQ-20]`<br>**AC-F02.6** — Given tài khoản email chưa xác minh When dùng ứng dụng Then dùng đầy đủ tính năng, có lời nhắc xác minh; chưa xác minh thì không đặt lại mật khẩu được (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-09). |
| **F-GD1-03**<br>Đăng nhập bằng email và mật khẩu | Khách đăng nhập bằng email và mật khẩu. Thông tin đúng mở phiên của đúng tài khoản; thông tin sai không mở phiên. Thông tin đăng nhập trên thiết bị được bảo vệ. | **AC-F03.1** — Given email và mật khẩu đúng When đăng nhập Then mở phiên của đúng tài khoản.<br>**AC-F03.2** — Given mật khẩu sai hoặc email chưa đăng ký When đăng nhập Then không mở phiên (FR-ATP-02). Đề xuất che việc email có tồn tại hay không đã bỏ (Nguồn: chủ dự án xác nhận 26/10/2026).<br>**AC-F03.3** — Given đã đăng nhập When kiểm tra bảo mật ứng dụng Android Then không có thông tin đăng nhập lưu ở vùng dùng chung khi chưa được bảo vệ (NFR-ATP-03). Cách đo: quét tĩnh APK và kiểm tra lưu trữ trên máy theo nhóm MASVS-STORAGE.<br>**AC-F03.4** — Given sai mật khẩu 5 lần liên tiếp When đăng nhập Then tài khoản tạm khoá đăng nhập bằng mật khẩu trong 15 phút (NFR-ATP-07; Nguồn: chủ dự án xác nhận 23/10/2026, OQ-14).<br>**AC-F03.5** — Given phiên hết hạn When người dùng thao tác Then được yêu cầu đăng nhập lại, dữ liệu đã lưu không mất. `[derived]` |
| **F-GD1-04**<br>Đăng nhập bằng Google `[AT-RISK — INT-05]` | Khách đăng nhập bằng tài khoản Google. Chỉ mở phiên khi xác minh được danh tính Google. Đăng nhập Google lỗi thì đăng nhập email vẫn dùng được. | **AC-F04.1** — Given danh tính Google xác minh được When đăng nhập Then mở phiên.<br>**AC-F04.2** — Given người dùng huỷ ở bước Google When quay lại Then không mở phiên.<br>**AC-F04.3** — Given lần đầu đăng nhập Google When xác minh xong Then tài khoản mới được tạo, không cần xác minh email (BRULE-ATP-41).<br>**AC-F04.4** — Given dịch vụ Google lỗi When đăng nhập Then báo lỗi và đăng nhập email vẫn dùng được (SOW §9.2).<br>**AC-F04.5** — Given email Google trùng tài khoản email đã xác minh When đăng nhập Google Then vào cùng tài khoản đó, giữ cả hai cách đăng nhập. Given email Google trùng tài khoản email **chưa xác minh** When đăng nhập Google Then vẫn vào cùng tài khoản đó, nhưng hệ thống gỡ mật khẩu cũ và vô hiệu mọi phiên đăng nhập bằng mật khẩu mở trước đó; muốn dùng mật khẩu thì đặt lại qua "Quên mật khẩu" (Nguồn: Bình chốt 18/12/2026, thay câu "yêu cầu đăng nhập bằng mật khẩu trước" của OQ-23 23/10/2026 vì đăng nhập email, Google do ứng dụng gọi thẳng Firebase — `account-api.md` v1.1 §2.3, ADR-E06 sửa 18/12/2026). |
| **F-GD1-05**<br>Đặt lại mật khẩu `[AT-RISK — INT-04]` | Người quên mật khẩu đặt lại qua liên kết gửi tới email đã đăng ký, rồi đăng nhập bằng mật khẩu mới. | **AC-F05.1** — Given email đã đăng ký When yêu cầu đặt lại Then nhận email có liên kết đặt lại.<br>**AC-F05.2** — Given đặt mật khẩu mới qua liên kết When đăng nhập bằng mật khẩu mới Then thành công; mật khẩu cũ không còn dùng được.<br>**AC-F05.6** — Given mở liên kết đặt lại trên máy không cài ứng dụng Then vẫn đặt được mật khẩu mới trên trang web do Backend phục vụ (Nguồn: chủ dự án xác nhận 23/10/2026, ranh giới hệ).<br>**AC-F05.3** — Given email chưa đăng ký When yêu cầu đặt lại Then báo không tìm thấy tài khoản với email này và không gửi thư (Nguồn: chủ dự án xác nhận 26/10/2026 — bỏ đề xuất che email, theo AC-F05.5).<br>**AC-F05.4** — Given liên kết hết hạn hoặc đã dùng When mở Then không đặt được mật khẩu và cho yêu cầu lại. `[derived]` — thời hạn `[chờ xác nhận — OQ-20]`<br>**AC-F05.5** — Given tài khoản chỉ đăng nhập bằng Google, hoặc email chưa xác minh When yêu cầu đặt lại Then được hướng dẫn đăng nhập bằng Google hoặc xác minh email trước (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-09, OQ-23). |
| **F-GD1-06**<br>Đăng xuất | Người dùng đăng xuất. Sau đăng xuất, phiên cũ không còn xem được nội dung cần đăng nhập. | **AC-F06.1** — Given đã đăng nhập When đăng xuất Then không còn xem được nội dung cần đăng nhập bằng phiên cũ.<br>**AC-F06.2** — Given đã đăng xuất When dùng lại thông tin phiên cũ gọi máy chủ Then bị từ chối. `[derived]`<br>**AC-F06.3** — Given đăng xuất rồi đăng nhập lại cùng tài khoản trên cùng thiết bị Then chuyến đi đã lưu vẫn mở được (BRULE-ATP-36). |
| **F-GD1-07**<br>Hồ sơ du lịch | Người dùng lập và cập nhật hồ sơ: tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích. Mọi trường được để trống; hồ sơ trống không chặn việc tạo chuyến đi. Sở thích đã lưu được dùng cho đề xuất kế tiếp. | **AC-F07.1** — Given đã lưu hồ sơ When mở lại Then các trường đã nhập giữ nguyên.<br>**AC-F07.2** — Given hồ sơ trống When tạo chuyến đi Then không bị chặn.<br>**AC-F07.3** — Given đổi sở thích trong hồ sơ When tạo đề xuất kế tiếp Then đầu vào lập lịch (F-GD1-12) có sở thích hiệu lực là sở thích mới, và mức phù hợp tính theo nhãn của sở thích mới (FR-ATP-05).<br>**AC-F07.4** — Given đã lưu sở thích "ẩm thực" When tạo chuyến đi mới không nhập sở thích Then đầu vào lập lịch (F-GD1-12) có sở thích hiệu lực = ẩm thực, và mức phù hợp được tính theo nhãn ẩm thực (AC-ATP-01).<br>**AC-F07.5** — Given chưa khai báo sở thích When yêu cầu đề xuất Then hệ thống không gán sở thích nào cho người dùng (AC-ATP-02).<br>**AC-F07.6** — Given hồ sơ và chuyến đi Then sở thích chọn từ: ẩm thực, thiên nhiên, biển, văn hoá – lịch sử, mua sắm, vui chơi giải trí, chụp ảnh, nghỉ dưỡng; phong cách chọn từ: tiết kiệm, cân bằng, thoải mái; phương tiện theo BRULE-ATP-32 (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-24). |
| **F-GD1-08**<br>Xoá tài khoản trong ứng dụng | Người dùng xoá vĩnh viễn tài khoản cùng hồ sơ, chuyến đi, lịch trình ngay trong ứng dụng sau khi xác nhận. Trước khi xác nhận, ứng dụng nói rõ dữ liệu đang dùng xoá ngay, bản sao lưu và nhật ký xoá theo chu kỳ. | **AC-F08.1** — Given người dùng có 2 chuyến đi đã lưu When xác nhận xoá Then không đăng nhập lại được bằng tài khoản đó và không còn thấy 2 chuyến đi (AC-ATP-03).<br>**AC-F08.2** — Given màn xác nhận xoá Then nêu rõ dữ liệu đang dùng xoá ngay, bản sao lưu và nhật ký xoá trong tối đa 30 ngày (BRULE-ATP-42, Q-25); thời gian dữ liệu còn lưu ở nhà cung cấp AI, email (nếu có) `[chờ xác nhận — OQ-27]`.<br>**AC-F08.3** — Given người dùng chưa xác nhận When huỷ Then không dữ liệu nào bị xoá. `[derived]`<br>**AC-F08.4** — Given đã xoá When đăng ký lại cùng email Then tạo tài khoản mới, không có dữ liệu cũ. `[derived]`<br>**AC-F08.5** — Given tài khoản đã xoá When người dùng hoặc đội vận hành muốn khôi phục Then không có đường khôi phục theo yêu cầu; bản sao lưu còn tới hết chu kỳ chỉ dùng phục hồi sự cố hệ thống (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-11). Bản sao lưu và nhật ký xoá trong tối đa 30 ngày (Nguồn: chủ dự án xác nhận 23/10/2026, Q-25). |
| **F-GD1-09**<br>Xoá tài khoản qua trang web | Chủ tài khoản gửi yêu cầu xoá qua một trang web công khai, không cần mở ứng dụng. Yêu cầu dẫn tới cùng kết quả xoá như F-GD1-08. Trang được liên kết từ trang Google Play. | **AC-F09.1** — Given yêu cầu hợp lệ từ trang web When được xử lý Then kết quả giống F-GD1-08: không đăng nhập được, không còn dữ liệu.<br>**AC-F09.2** — Given trang web Then mở được công khai và liên kết được từ trang Google Play (BG-06).<br>**AC-F09.3** — Given người gửi nhập email tài khoản When gửi yêu cầu Then hệ thống gửi mã xác minh tới email đó; chỉ yêu cầu có mã đúng mới được ghi nhận; áp cho cả tài khoản Google; email không có tài khoản thì báo không tìm thấy tài khoản và không gửi mã (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-10; 26/10/2026).<br>**AC-F09.4** — Given trang web Then nêu rõ dữ liệu đang dùng bị xoá trong tối đa 7 ngày sau khi xác minh, bản sao lưu và nhật ký xoá trong tối đa 30 ngày kể từ lúc xoá (BRULE-ATP-42, 49).<br>**AC-F09.5** — Given yêu cầu đã xác minh Then đội vận hành (Sang hoặc Bichla) xử lý thủ công, hoàn tất xoá trong tối đa 7 ngày và báo kết quả qua email (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-10). |

#### Nhóm B — Chuyến đi (FL-04, FL-05, FL-06)

| **ID** | **Mô tả** | **Acceptance Criteria** |
| --- | --- | --- |
| **F-GD1-10**<br>Tạo chuyến đi: thông tin bắt buộc | Người dùng tạo chuyến đi với 1 đến 5 điểm đến chọn từ 6 điểm đến lúc ra mắt, ngày đi, ngày về và tổng ngân sách. Thiếu hoặc sai trường nào thì báo lỗi tại trường đó và không tạo chuyến đi. | **AC-F10.1** — Given Đà Nẵng và Hội An, ngày đi 01/12, ngày về 03/12, ngân sách hợp lệ When lưu Then chuyến đi có 2 điểm đến và 3 ngày lịch (AC-ATP-10).<br>**AC-F10.2** — Given bỏ trống ngày về When lưu Then báo lỗi tại trường ngày về, không tạo chuyến đi (AC-ATP-11).<br>**AC-F10.3** — Given 01/12 → 15/12 (15 ngày lịch) When lưu Then báo lỗi vượt 14 ngày, không tạo chuyến đi (AC-ATP-13).<br>**AC-F10.4** — Given ngày về trước ngày đi, hoặc ngày đi trước hôm nay When lưu Then báo lỗi tại trường, không tạo chuyến đi (AC-ATP-14, BRULE-ATP-25).<br>**AC-F10.5** — Given ngân sách ≤ 0 hoặc hơn 5 điểm đến When lưu Then báo lỗi tại trường (BRULE-ATP-24, 26).<br>**AC-F10.6** — Given người dùng chọn điểm đến Then chỉ chọn được trong 6 điểm đến lúc ra mắt (R-05).<br>**AC-F10.8** — Given số điểm đến lớn hơn số ngày lịch When lưu Then báo lỗi tại trường điểm đến và không tạo chuyến đi (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-26).<br>**AC-F10.7** — Given chuyến nhiều điểm đến When tạo lịch trình Then hệ thống tự chia số ngày giữa các điểm đến, mỗi điểm đến ít nhất 1 ngày (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-21). |
| **F-GD1-11**<br>Thông tin tuỳ chọn của chuyến đi | Người dùng nhập hoặc bỏ trống giờ đi, giờ về, số người (1–20), sở thích, phương tiện mong muốn. Giá trị đã nhập lưu cùng chuyến đi; bỏ trống không chặn việc tạo. | **AC-F11.1** — Given nhập giá trị tuỳ chọn When lưu Then giá trị lưu cùng chuyến đi.<br>**AC-F11.2** — Given bỏ trống mọi trường tuỳ chọn When lưu Then chuyến đi vẫn được tạo.<br>**AC-F11.3** — Given số người ngoài 1–20 When lưu Then báo lỗi tại trường (BRULE-ATP-26).<br>**AC-F11.4** — Given tuỳ chọn của chuyến đi khác hồ sơ du lịch Then dùng giá trị của chuyến đi (BRULE-ATP-27). |
| **F-GD1-12**<br>Phân tích yêu cầu chuyến đi | Hệ thống gộp thông tin chuyến đi và hồ sơ du lịch thành đầu vào lập lịch. Kết quả gắn đúng chuyến đi và không đổi dữ liệu người dùng đã nhập. | **AC-F12.1** — Given chuyến đi của người dùng A When phân tích Then đầu vào gắn đúng chuyến đi đó và hồ sơ của A (BR-ATP-01).<br>**AC-F12.2** — Given phân tích xong Then dữ liệu người dùng đã nhập trong chuyến đi và hồ sơ không bị thay đổi.<br>**AC-F12.3** — Given tuỳ chọn chuyến đi khác hồ sơ Then đầu vào lấy theo chuyến đi (BRULE-ATP-27). |
| **F-GD1-13**<br>Lập lịch khi thiếu thông tin tuỳ chọn | Chuyến đi bỏ trống thông tin tuỳ chọn vẫn nhận được phương án. Thiếu số người: tạm tính 1 người và nhắc trước khi tính chi phí theo đầu người. Thiếu sở thích: dùng địa điểm phổ biến. Thiếu phương tiện: lấy phương tiện yêu thích trong hồ sơ. | **AC-F13.1** — Given chuyến đi không có số người When tạo lịch trình Then vẫn có phương án, chi phí theo đầu người tạm tính 1 người, người dùng được nhắc nhập số người (AC-ATP-12). Thời điểm nhắc: khi bấm tạo lịch trình, App hỏi số người, có nút bỏ qua; bỏ qua thì mọi khoản theo đầu người ghi "tạm tính 1 người". `[derived]`<br>**AC-F13.2** — Given chuyến đi và hồ sơ đều không có sở thích Then điểm tham quan lấy từ địa điểm phổ biến, xếp theo điểm đánh giá rồi số lượt đánh giá (AC-ATP-02, BRULE-ATP-06, 29).<br>**AC-F13.3** — Given chuyến đi không chỉ định phương tiện và hồ sơ có phương tiện yêu thích Then dùng phương tiện yêu thích (BRULE-ATP-07).<br>**AC-F13.4** — Given chuyến đi và hồ sơ đều không có phương tiện Then hệ thống tự đề xuất phương tiện theo F-GD1-20. `[derived]` |

#### Nhóm C — Lập lịch trình AI (FL-07 → FL-14, FL-30)

| **ID** | **Mô tả** | **Acceptance Criteria** |
| --- | --- | --- |
| **F-GD1-14**<br>Sinh phương án `[AT-RISK — INT-01, INT-02]`<br>⚠️ Vượt 7 AC — khi `/task-write` phải tách thành chain (`CH-NNN-slug`), mỗi task con tự trace ≥1 AC. | Hệ thống tạo tối đa 3 phương án lịch trình theo ngày cho một chuyến đi. Phương án hợp lệ đúng số ngày lịch, không chồng giờ, không có hoạt động ngoài giờ mở cửa đã biết. Có ít hơn 3 phương án hợp lệ thì chỉ trả số thực có, không tạo phương án giả. **Mục tiêu số một của GĐ1.** | **AC-F14.1** — Given chuyến đi hợp lệ When tạo lịch trình Then trả tối đa 3 phương án; có ít hơn 3 thì chỉ trả số đó (AC-ATP-20, BRULE-ATP-10).<br>**AC-F14.2** — Given phương án được trả là hợp lệ Then đúng số ngày lịch, không chồng giờ, không hoạt động ngoài giờ mở cửa đã biết, giờ là giờ địa phương tại điểm đến (FR-ATP-20, BRULE-ATP-03, 04).<br>**AC-F14.3** — Given bộ 20 chuyến mẫu trên 6 điểm đến When tạo lịch trình từng chuyến Then mỗi chuyến nhận ≥1 phương án theo ngày do AI tạo, có hoạt động theo ngày và giờ (AC-ATP-25).<br>**AC-F14.4** — Given dịch vụ AI lỗi When tạo lịch trình Then người dùng được báo lỗi; lịch trình đã lưu của chuyến đi (nếu có) giữ nguyên (SOW §9.1). Ngưỡng dừng chờ `[chờ xác nhận — OQ-22]`<br>**AC-F14.5** — Given AI đề xuất địa điểm không có trong dữ liệu điểm đến của chuyến đi Then địa điểm đó không xuất hiện trong phương án trả về (R-01). `[derived]`<br>**AC-F14.6** — Given người dùng gửi lại cùng yêu cầu tạo khi lượt trước chưa xong Then không sinh thêm một lượt phương án (R-04). `[derived]`<br>**AC-F14.9** — Given phương án hợp lệ Then mỗi ngày lịch có ≥1 hoạt động có giờ; ngày di chuyển liên tỉnh được miễn; ngày có khung giờ còn lại dưới 2 giờ do giờ đi hoặc giờ về cũng được miễn (Nguồn: chủ dự án xác nhận 23/10/2026, phản biện PRD — bổ sung định nghĩa BRD §18; mở rộng ngoại lệ: chủ dự án xác nhận 26/10/2026, BRULE-ATP-45). **Khi bật chế độ lịch trải cả ngày** ⟨Δ 29/12 CR-016⟩: được miễn là ngày di chuyển liên tỉnh và ngày còn dưới 2 giờ trong phần 08:00–21:00 do giờ về, do giờ tạo khi đi hôm nay, hoặc do giờ đi của chuyến trong ngày.<br>**AC-F14.8** — Given đang tạo phương án When người dùng đóng rồi mở lại chuyến đi Then thấy trạng thái "đang tạo" hoặc các phương án chờ chọn đã có; không phải gửi lại yêu cầu. `[derived]`<br>**AC-F14.7** — *Chế độ lịch trải cả ngày tắt (mặc định):* Given giờ đi, giờ về để trống When tạo lịch trình Then hoạt động mỗi ngày nằm trong 08:00–21:00 giờ địa phương; có giờ đi thì ngày đầu bắt đầu từ giờ đi, có giờ về thì ngày cuối kết thúc ở giờ về; ngày đi là hôm nay và không có giờ đi thì bắt đầu từ giờ tạo làm tròn lên mốc 30 phút; tạo sau 20:00 thì ngày 1 chỉ có gợi ý chưa xếp giờ (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-07 và phản biện PRD). **Khi bật chế độ lịch trải cả ngày** ⟨Δ 29/12 CR-016⟩: khung ngày là 07:00–22:00; giờ đi chỉ cắt chuyến trong ngày, chuyến từ 2 ngày thì ngày đầu trải từ sáng dù có nhập giờ đi; ngày đi là hôm nay thì bắt đầu từ giờ tạo làm tròn lên mốc 30 phút, kể cả khi có giờ đi, trừ chuyến trong ngày có giờ đi; tạo sau 21:00 thì ngày đầu chỉ có gợi ý chưa xếp giờ; giờ về không đổi. Nơi tham quan xếp trong 08:00–21:00; từ 21:00 tới 22:00 chỉ xếp nơi giải trí, mua sắm, ẩm thực, biển đã biết chắc còn mở, và không áp cho Thong thả (BRULE-ATP-45).<br>**AC-F14.10** ⟨Δ 29/12 CR-016⟩ — Given bật chế độ lịch trải cả ngày When tạo lịch trình Then mỗi ngày chừa giờ cho bữa ăn, cà phê, nhận và trả phòng khi còn chỗ; nơi tham quan trải tới chiều tối, kể cả phương án Thong thả; số nơi không đổi; hoạt động đã giữ giữ nguyên giờ, bữa ăn dời quanh nó; ngày không xếp đủ thì giữ giờ cũ (BRULE-ATP-53; Bình chốt, Sang xác nhận 29/12/2026 (Bình báo lại)). |
| **F-GD1-15**<br>Ba nhịp đi và thứ tự phương án ⟨Δ 27/12 CR-015⟩ | Ba phương án là ba nhịp đi: Khám phá nhiều, Vừa phải, Thong thả. Code đếm số điểm tham quan có giờ mỗi ngày rồi mới gắn nhịp. Thứ tự hiển thị cố định theo nhịp, dày trước. Ngân sách không đổi thứ tự; mỗi phương án nêu trong ngân sách hay vượt bao nhiêu và khoản nào chưa có giá. Bảng số nơi, ngày ngắn và ngày liên tỉnh: CR-015 §5.1. | ~~AC-F15.1 → AC-F15.5~~ (xếp theo ngân sách) — bỏ theo CR-015, không tái dùng mã.<br>**AC-F15.6** — Given ngày còn từ 8 giờ xếp được Then số điểm tham quan có giờ tối đa là 4 với Khám phá nhiều, 3 với Vừa phải, 2 với Thong thả; ngày ngắn hơn theo CR-015 §5.1 (BRULE-ATP-51). ⏳ Con số chờ Sang xác nhận.<br>**AC-F15.7** — Given phương án không đủ số nơi để đạt một nhịp Then không mang tên nhịp đó (BRULE-ATP-10, 51).<br>**AC-F15.8** — Given nhiều phương án Then hiện theo thứ tự Khám phá nhiều, Vừa phải, Thong thả, kể cả khi phương án đứng trước vượt ngân sách (BRULE-ATP-17).<br>**AC-F15.9** — Given chỉ dựng được 1 hoặc 2 nhịp Then trả đúng số phương án đó, mỗi nhịp một phương án (BRULE-ATP-10). ⏳ chờ Sang (CR-015 S4).<br>**AC-F15.10** — Given ngân sách 10 triệu, phương án ước tính 10,5 triệu Then ghi vượt 0,5 triệu; phương án còn khoản chưa có giá mà chưa vượt Then ghi phần đã tính nằm trong ngân sách và liệt kê khoản thiếu (AC-ATP-21, BRULE-ATP-11, 37).<br>**AC-F15.11** — Given bộ kiểm thử When tạo lịch trình Then 100% lần có mọi phương án đúng nhịp và đúng thứ tự (OBJ-ATP-20).<br>**AC-F15.12** ⟨Δ 29/12 TASK-160, Bình chốt hướng 29/12/2026; Sang đồng ý, Bình báo lại 29/12/2026⟩ — Given còn cách giảm chi phí When tạo lịch trình Then chỉ Khám phá nhiều được vượt ngân sách, tối đa 20%; Vừa phải và Thong thả trong ngân sách. Hết cách giảm thì vẫn trả phương án và nêu số tiền vượt (BRULE-ATP-52). |
| **F-GD1-16**<br>So sánh và chọn phương án | Người dùng xem tới 3 phương án của cùng chuyến đi, so sánh và chọn một. Chỉ phương án được chọn trở thành lịch trình của chuyến đi. | **AC-F16.1** — Given chuyến đi có phương án When người dùng mở Then xem được tới 3 phương án theo thứ tự nhịp đi, mỗi phương án ghi tên nhịp (SR-ATP-20, BRULE-ATP-17, 51) ⟨Δ 27/12 CR-015⟩.<br>**AC-F16.2** — Given mỗi phương án Then hiển thị tổng chi phí ước tính, số tiền vượt nếu có, nhãn "ước tính chưa đủ" và khoản chưa có giá nếu có (BRULE-ATP-11, 37) ⟨Δ 27/12 CR-015⟩.<br>**AC-F16.3** — Given phương án thay thế Then được phân biệt với phương án hợp lệ và hiện danh sách vi phạm (FR-ATP-26).<br>**AC-F16.4** — Given người dùng chọn một phương án Then chỉ phương án đó thành lịch trình (BRULE-ATP-18).<br>**AC-F16.5** — Given người dùng rời đi mà không chọn Then không phương án nào được lưu làm lịch trình; phương án chờ chọn giữ trên máy chủ tới khi người dùng chọn, tạo lại hoặc xoá chuyến đi. `[derived]` |
| **F-GD1-17**<br>Phương án thay thế `[AT-RISK — INT-01]` | Khi không có phương án hợp lệ, hệ thống trả một phương án gần nhất: ít vi phạm giờ mở cửa nhất, nếu bằng nhau thì ít trùng giờ nhất. Giữ đúng số ngày, liệt kê từng vi phạm, tính trong tối đa 3 phương án. | **AC-F17.1** — Given không có phương án hợp lệ When tạo lịch trình Then trả đúng 1 phương án thay thế giữ đúng số ngày (FR-ATP-26).<br>**AC-F17.2** — Given nhiều ứng viên vi phạm Then chọn ứng viên ít vi phạm giờ mở cửa nhất, bằng nhau thì ít trùng giờ nhất (BRULE-ATP-34).<br>**AC-F17.3** — Given phương án thay thế Then liệt kê từng vi phạm (hoạt động, loại vi phạm).<br>**AC-F17.4** — Given có ít nhất 1 phương án hợp lệ Then không trả phương án thay thế. `[derived]` |
| **F-GD1-18**<br>Ràng buộc giờ mở cửa `[AT-RISK — INT-02]` | Hệ thống không xếp hoạt động ngoài giờ mở cửa đã biết. Địa điểm thiếu giờ mở cửa vẫn được xếp, kèm cảnh báo. | **AC-F18.1** — Given điểm tham quan mở 8:00–17:00 When tạo lịch trình Then chỉ được xếp trong 8:00–17:00 (AC-ATP-23).<br>**AC-F18.2** — Given địa điểm thiếu giờ mở cửa Then vẫn được xếp và có cảnh báo (BRULE-ATP-13).<br>**AC-F18.3** — Given lịch trình trả về Then không hoạt động nào nằm ngoài giờ mở cửa đã biết (FR-ATP-55).<br>**AC-F18.4** — Given địa điểm đóng cửa cả ngày theo dữ liệu Then không xếp vào ngày đó. `[derived]` |
| **F-GD1-19**<br>Thời lượng tham quan và gợi ý chưa xếp giờ `[AT-RISK — INT-02]` | Hệ thống chỉ đưa địa điểm vào lịch có giờ khi biết thời lượng tham quan. Địa điểm thiếu thời lượng có cảnh báo và nằm trong danh sách "gợi ý chưa xếp giờ". Hệ thống không tự ước tính thời lượng lúc tạo lịch trình; mức theo loại địa điểm ghi sẵn trong dữ liệu là hợp lệ khi có nhãn ước tính. | **AC-F19.1** — Given điểm không có dữ liệu thời lượng When tạo lịch trình Then có cảnh báo và nằm trong "gợi ý chưa xếp giờ" (AC-ATP-23).<br>**AC-F19.2** — Given lịch có giờ của phương án Then mọi địa điểm trong đó đều có thời lượng từ dữ liệu địa điểm; mức đặt sẵn theo loại thì hiện nhãn ước tính (BRULE-ATP-19).<br>**AC-F19.3** — Given địa điểm thiếu thời lượng Then hệ thống không tự gán thời lượng lúc tạo lịch trình, AI cũng không được đưa ra thời lượng (BRULE-ATP-19; CR-012).<br>**AC-F19.4** — Given người dùng thêm một nơi mà chưa có giờ hoặc chưa biết thời lượng Then nơi đó nằm trong "gợi ý chưa xếp giờ" của ngày đã chọn, mỗi nơi một dòng; người dùng bỏ được từng dòng (CR-019). |
| **F-GD1-20**<br>Phương tiện và chặng di chuyển `[AT-RISK — INT-03]` | Hệ thống đề xuất một phương tiện cho từng chặng. Liên tỉnh: máy bay, tàu hoả, xe khách, ô tô cá nhân. Nội thành: đi bộ, xe máy, taxi hoặc xe công nghệ, ô tô cá nhân. Thời gian, khoảng cách, chi phí thiếu thì ghi "chưa xác định"; chặng thiếu dữ liệu không làm phương án mất hợp lệ. | **AC-F20.1** — Given mỗi chặng của phương án Then có đúng một phương tiện thuộc danh sách BRULE-ATP-32 đúng loại liên tỉnh hoặc nội thành.<br>**AC-F20.2** — Given chặng thiếu thời gian, khoảng cách hoặc chi phí Then trường thiếu ghi "chưa xác định" và phương án vẫn hợp lệ (BRULE-ATP-33).<br>**AC-F20.3** — Given chuyến đi có phương tiện hiệu lực (chuyến đi hoặc hồ sơ) Then chặng ưu tiên phương tiện đó (BRULE-ATP-07).<br>**AC-F20.4** — Given số liệu chặng từ nguồn ngoài Then có nhãn nguồn hoặc ước tính (NFR-ATP-05). |
| **F-GD1-21**<br>Gợi ý điểm tham quan `[AT-RISK — INT-01, INT-02]` | Hệ thống đề xuất điểm tham quan phù hợp với chuyến đi, xếp theo mức phù hợp sở thích rồi theo đánh giá, không cố định số lượng. | **AC-F21.1** — Given chuyến đi có sở thích Then điểm tham quan xếp theo mức phù hợp sở thích, rồi theo đánh giá (BRULE-ATP-28).<br>**AC-F21.2** — Given không có sở thích Then dùng địa điểm phổ biến theo BRULE-ATP-29 (BRULE-ATP-06).<br>**AC-F21.3** — Given điểm tham quan thiếu thời lượng Then áp F-GD1-19.<br>**AC-F21.4** — Given địa điểm có nhãn sở thích Then mức phù hợp = số sở thích hiệu lực của chuyến đi khớp nhãn của địa điểm (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-24).<br>**AC-F21.5** — Given một địa điểm thuộc loại bất kỳ When người dùng mở trang chi tiết Then thấy địa chỉ, loại nơi, giờ mở cửa, giá, thời lượng và bài giới thiệu nếu có; địa chỉ thiếu thì ghi "chưa xác định", chưa có bài giới thiệu thì ẩn phần đó (BRULE-ATP-50, CR-013).<br>**AC-F21.6** — Given địa điểm có toạ độ When mở trang chi tiết Then thấy các nơi trong 15 km, gần trước; khoảng cách tính giữa hai địa điểm, không dùng vị trí thiết bị (BRULE-ATP-50, CR-013). |
| **F-GD1-22**<br>Gợi ý lưu trú `[AT-RISK — INT-01, INT-02]` | Mỗi điểm đến có 3 lựa chọn lưu trú, nơi có giá trước, rồi theo mức phù hợp sở thích, đánh giá. Hiện giá, vị trí, đánh giá, khoảng cách khi có; ghi rõ thông tin thiếu. | **AC-F22.1** — Given mỗi điểm đến của chuyến đi Then có 3 lựa chọn lưu trú (BRULE-ATP-28).<br>**AC-F22.2** — Given lựa chọn thiếu giá, vị trí, đánh giá hoặc khoảng cách Then trường thiếu được ghi rõ là thiếu.<br>**AC-F22.3** — Given dữ liệu lưu trú của điểm đến ít hơn 3 Then chỉ trả số thực có, không tạo lựa chọn giả. `[derived]`<br>**AC-F22.4** — Given 3 lựa chọn lưu trú Then tổng chi phí của phương án tính theo lựa chọn xếp đầu và ghi rõ "tính theo lựa chọn 1" (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-18). |
| **F-GD1-23**<br>Gợi ý ăn uống `[AT-RISK — INT-01, INT-02]` | Mỗi ngày có quán ăn trưa, quán ăn tối và quán cà phê theo món, giá, đánh giá, vị trí, giờ mở cửa. Thông tin thiếu được phân biệt rõ với giá trị bằng không. | **AC-F23.1** — Given mỗi ngày của phương án Then có quán ăn trưa, quán ăn tối (mỗi bữa 1 đang chọn, 1 dự phòng) và quán cà phê (2 đang chọn, 1 dự phòng); bữa nằm ngoài giờ của ngày đầu, ngày cuối thì không có (BRULE-ATP-28).<br>**AC-F23.2** — Given giá không có dữ liệu Then hiển thị là thiếu, không hiển thị 0.<br>**AC-F23.3** — Given dữ liệu ăn uống không đủ Then chỉ trả số thực có, không lặp quán cho đủ. `[derived]`<br>**AC-F23.4** — Given quán đang chọn của từng bữa Then tiền ăn tính theo quán trưa và quán tối đang chọn, không gồm cà phê, và ghi rõ "chưa gồm cà phê" (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-18; sửa theo TASK-080, duyệt khi merge travel-spec #110). |
| **F-GD1-24**<br>Ước tính chi phí `[AT-RISK — INT-02]`<br>⚠️ Vượt 7 AC — khi `/task-write` phải tách thành chain (`CH-NNN-slug`), mỗi task con tự trace ≥1 AC. | Hệ thống ước tính chi phí mỗi phương án theo các nhóm có dữ liệu: di chuyển, lưu trú, ăn uống, vé tham quan, gửi xe, dự phòng. Tính bằng VND; dự phòng bằng 10% tổng các khoản đã biết. Nêu số tiền vượt ngân sách. Thiếu giá thì tổng chỉ cộng khoản có giá, có dòng "chưa gồm" và nhãn "ước tính chưa đủ". Mọi con số là ước tính, ghi nguồn và thời điểm cập nhật khi có. | **AC-F24.1** — Given phương án có vé tham quan chưa có giá When ước tính Then tổng chỉ gồm khoản có giá, có dòng "chưa gồm: vé tham quan" và nhãn "ước tính chưa đủ" (AC-ATP-24).<br>**AC-F24.2** — Given các khoản đã biết tổng X Then dự phòng = 10% của X (BRULE-ATP-38).<br>**AC-F24.3** — Given tổng vượt ngân sách Then nêu rõ số tiền vượt (BRULE-ATP-11, AC-ATP-20).<br>**AC-F24.4** — Given thiếu số người Then khoản theo đầu người tạm tính 1 người và ghi rõ tạm tính (BRULE-ATP-05, 37).<br>**AC-F24.5** — Given mọi số tiền Then là VND số nguyên, có nhãn ước tính và nguồn, có thời điểm cập nhật khi nguồn cung cấp (BRULE-ATP-02, 14; NFR-ATP-05).<br>**AC-F24.7** — Given phương án Then công thức theo nhóm: lưu trú = giá phòng lựa chọn 1 của điểm đến × số đêm của điểm đến × số phòng (số phòng = số người ÷ 2, làm tròn lên; số đêm của điểm đến = số ngày được chia cho điểm đó, điểm đến cuối trừ 1; BRULE-ATP-44, 46); ăn uống = Σ theo từng ngày, số người × (giá quán trưa + giá quán tối + bữa sáng ước tính bằng giá thấp hơn trong hai quán đó), chỉ cộng bữa có giá, không gồm cà phê (BRULE-ATP-46); vé tham quan = giá vé × số người; di chuyển nội thành tính theo xe (Nguồn: chủ dự án xác nhận 23/10/2026, phản biện PRD).<br>**AC-F24.8** — Given 3 người, 3 ngày lịch (2 đêm), phòng 600.000 VND/đêm When ước tính lưu trú Then 2 phòng × 2 đêm × 600.000 = 2.400.000 VND. `[derived]` — số đêm = số ngày lịch − 1<br>**AC-F24.6** — Given dự phòng 10% không chẵn Then làm tròn lên bội 1.000 VND (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-19).<br>**AC-F24.9** — Given phương án không dùng xe máy hoặc ô tô cá nhân Then không có khoản gửi xe và khoản này không tính là "chưa gồm". `[derived]` |
| **F-GD1-25**<br>Liên kết nhà cung cấp | Người dùng mở trang của nhà cung cấp dịch vụ từ một gợi ý. Liên kết tĩnh, đi kèm dữ liệu địa điểm. Ứng dụng không đặt chỗ, không thanh toán, không theo dõi lượt bấm, không affiliate. | **AC-F25.1** — Given gợi ý có đường dẫn nhà cung cấp When chọn liên kết Then mở trang nhà cung cấp.<br>**AC-F25.2** — Given mở liên kết Then ứng dụng không ghi nhận lượt bấm và không gắn tham số affiliate.<br>**AC-F25.3** — Given gợi ý không có đường dẫn Then không hiện liên kết. `[derived]` |

#### Nhóm D — Lưu và chỉnh sửa lịch trình (FL-15, FL-16, FL-20)

| **ID** | **Mô tả** | **Acceptance Criteria** |
| --- | --- | --- |
| **F-GD1-26**<br>Lưu và mở lại lịch trình | Hệ thống lưu chuyến đi và phương án đã chọn vào tài khoản. Phương án không được chọn không được lưu. Người dùng mở lại khi đăng nhập trên bất kỳ thiết bị nào. "Không đồng bộ giữa nhiều thiết bị" (BRULE-ATP-09) nghĩa là không đồng bộ offline hay thời gian thực giữa các thiết bị; máy chủ là nguồn dữ liệu (chủ dự án xác nhận 23/10/2026, OQ-05). | **AC-F26.1** — Given chọn phương án 2 trong 3 When mở lại chuyến đi Then chỉ phương án 2 là lịch trình; phương án 1 và 3 không được lưu (AC-ATP-31).<br>**AC-F26.2** — Given đã lưu When đóng rồi mở lại ứng dụng Then chuyến đi và lịch trình vẫn còn (FR-ATP-34).<br>**AC-F26.3** — Given đăng xuất rồi đăng nhập lại trên cùng thiết bị Then mở được chuyến đi (BRULE-ATP-36).<br>**AC-F26.4** — Given chuyến đi đã lưu trên thiết bị A When đăng nhập cùng tài khoản trên thiết bị B Then thấy chuyến đi và lịch trình đã lưu (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-05).<br>**AC-F26.5** — Given người dùng A Then không xem được chuyến đi của người dùng B (R-03). `[derived]` |
| **F-GD1-27**<br>Danh sách, sửa và xoá chuyến đi | Chuyến đi được lưu tới khi người dùng xoá. Người dùng xem danh sách chuyến đi của mình, sửa và xoá được chuyến đi. | **AC-F27.1** — Given có chuyến đi đã lưu Then danh sách hiện mọi chuyến đi của người dùng tới khi người dùng xoá (BRULE-ATP-36).<br>**AC-F27.2** — Given sửa thông tin chuyến đi hợp lệ When lưu Then thông tin mới được lưu, kiểm theo F-GD1-10, F-GD1-11.<br>**AC-F27.3** — Given xoá chuyến đi sau khi xác nhận Then chuyến đi và lịch trình của nó không còn. `[derived]` (xác nhận trước khi xoá)<br>**AC-F27.4** — Given chuyến đi đã có lịch trình When người dùng đổi ngày hoặc điểm đến Then lịch trình cũ giữ nguyên, gắn cảnh báo không khớp thông tin chuyến đi mới và gợi ý tạo lại; hệ thống không tự sửa lịch trình (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-06; BRULE-ATP-01). |
| **F-GD1-28**<br>Chỉnh sửa thủ công<br>⚠️ Vượt 7 AC — khi `/task-write` phải tách thành chain (`CH-NNN-slug`), mỗi task con tự trace ≥1 AC. | Người dùng thêm, xoá, đổi thứ tự, đổi giờ hoạt động trong lịch trình đã lưu. Thay đổi còn sau khi đóng và mở lại. Chồng giờ hoặc ngoài giờ mở cửa: cảnh báo, không chặn. Giờ bắt đầu sau giờ kết thúc: bị chặn. Người dùng đưa được địa điểm từ "gợi ý chưa xếp giờ" vào lịch có giờ bằng cách nhập thời lượng. | **AC-F28.1** — Given đổi giờ một hoạt động When đóng và mở lại chuyến đi Then giờ mới vẫn còn (AC-ATP-30).<br>**AC-F28.2** — Given đổi giờ sang khung đang có hoạt động khác When lưu Then cảnh báo chồng giờ nhưng vẫn lưu (AC-ATP-32).<br>**AC-F28.3** — Given xếp hoạt động ngoài giờ mở cửa đã biết When lưu Then cảnh báo nhưng vẫn lưu (BRULE-ATP-35).<br>**AC-F28.4** — Given giờ bắt đầu sau giờ kết thúc When lưu Then bị chặn (BRULE-ATP-35).<br>**AC-F28.5** — Given địa điểm trong "gợi ý chưa xếp giờ" When người dùng đưa vào lịch có giờ và nhập thời lượng Then địa điểm thành hoạt động có giờ (BRULE-ATP-39).<br>**AC-F28.7** — Given thêm hoạt động Then địa điểm chọn từ dữ liệu điểm đến, từ "gợi ý chưa xếp giờ", hoặc là nơi người dùng tự thêm vào chính chuyến đó bằng cách gõ tên hay ghim trên bản đồ (Nguồn: chủ dự án xác nhận 23/10/2026, phản biện PRD; mở rộng: CR-019, 29/12/2026).<br>**AC-F28.8** — Given sửa tay xong, hoặc đổi ngân sách hay số người của chuyến đi đã có lịch trình Then hoạt động giữ nguyên, chi phí ước tính và số tiền vượt được tính lại — chỉ là tính hiển thị, không tự đổi lịch trình (BRULE-ATP-01) (Nguồn: chủ dự án xác nhận 23/10/2026).<br>**AC-F28.9** — Given cùng tài khoản sửa một lịch trình từ hai thiết bị gần như đồng thời When thiết bị thứ hai lưu bản dựa trên phiên bản cũ Then hệ thống báo xung đột và yêu cầu tải lại; không ghi đè âm thầm (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-25).<br>**AC-F28.6** — Given sửa tay Then hệ thống không tự thay đổi phần khác của lịch trình (BRULE-ATP-01).<br>**AC-F28.10** — Given nơi tự thêm Then giờ mở cửa, thời lượng, giá ghi "chưa xác định", không tính thành 0, không cảnh báo giờ mở cửa; nơi không có vị trí thì không lên bản đồ (CR-019).<br>**AC-F28.11** — Given nơi tự thêm chuyển sang ngày khác Then nơi đó thuộc điểm đến của ngày mới (CR-019).<br>**AC-F28.12** — Given nơi tự thêm Then tên, địa chỉ, toạ độ không gửi cho nhà cung cấp AI, không hiện trong chuyến chia sẻ và bản người khác chép; nơi ghim chỉ gửi toạ độ tới dịch vụ tuyến đường (CR-019).<br>**AC-F28.13** — Given xoá chuyến đi hoặc tài khoản Then nơi tự thêm và mọi bản lưu tạm có tên, vị trí của nơi đó bị xoá thật (CR-019). |
| **F-GD1-29**<br>Đánh dấu hoạt động cố định | Người dùng đánh dấu một hoạt động là cố định. Hoạt động cố định giữ nguyên ngày, giờ, địa điểm khi tạo lại lịch trình; AI không di chuyển hoặc xoá. | **AC-F29.1** — Given hoạt động đã đánh dấu cố định When tạo lại lịch trình Then giữ nguyên ngày, giờ, địa điểm (FR-ATP-35).<br>**AC-F29.2** — Given bỏ đánh dấu When tạo lại Then hoạt động được tạo lại như phần còn lại. `[derived]`<br>**AC-F29.3** — Given người dùng tự sửa tay hoạt động cố định Then được phép (cố định chỉ ràng buộc AI). `[derived]` |
| **F-GD1-30**<br>Tạo lại lịch trình `[AT-RISK — INT-01]` | Sau khi người dùng đổi thông tin chuyến đi, hệ thống tạo lại toàn bộ phương án. Hoạt động đã sửa tay hoặc cố định giữ nguyên; chỉ phần còn lại được tạo lại. Kết quả chỉ thay lịch trình khi người dùng chọn. | **AC-F30.1** — Given hoạt động đã sửa tay hoặc cố định When tạo lại Then các hoạt động đó giữ nguyên; chỉ phần còn lại được tạo lại (BRULE-ATP-15, FR-ATP-33).<br>**AC-F30.2** — Given kết quả tạo lại Then lịch trình hiện có chỉ bị thay khi người dùng chọn phương án mới (BRULE-ATP-01).<br>**AC-F30.3** — Given tạo lại thất bại Then lịch trình hiện có giữ nguyên và người dùng được báo (SOW §9.1).<br>**AC-F30.4** — Given phương án mới Then tuân thủ F-GD1-14, F-GD1-15. `[derived]`<br>**AC-F30.5** — Given ngày có số nơi giữ lại vượt số nơi tối đa của nhịp Then giữ nguyên mọi nơi đó và không thêm nơi nào vào ngày ấy (BRULE-ATP-15, 51; CR-015).<br>**AC-F30.6** — Given nơi tự thêm trong lịch When tạo lại Then nơi đó giữ nguyên, và không làm lượt tạo lại thất bại vì sai điểm đến (CR-019).<br>**AC-F30.7** — Given người dùng đã thêm nơi vào "gợi ý chưa xếp giờ" When chọn phương án mới Then nơi đó vẫn còn, mỗi nơi chỉ hiện một lần; bỏ nơi thuộc điểm đến không còn trong chuyến. Phương án được tạo trước lần sửa lịch gần nhất thì App cảnh báo trước khi chọn (CR-019). |

#### Nhóm E — Bản đồ và thứ tự điểm đến (FL-17, FL-18)

| **ID** | **Mô tả** | **Acceptance Criteria** |
| --- | --- | --- |
| **F-GD1-31**<br>Bản đồ địa điểm `[AT-RISK — INT-03]` | Người dùng xem lịch trình trên bản đồ: điểm tham quan, lưu trú, ăn uống theo đúng thứ tự lịch trình. Địa điểm thiếu toạ độ được liệt kê riêng với trạng thái không định vị được. | **AC-F31.1** — Given 4 địa điểm có toạ độ và 1 thiếu toạ độ When mở bản đồ Then 4 địa điểm hiện theo đúng thứ tự, địa điểm còn lại liệt kê là không định vị được (AC-ATP-40).<br>**AC-F31.2** — Given mọi địa điểm có toạ độ Then đều hiện trên bản đồ theo đúng thứ tự (BR-ATP-40).<br>**AC-F31.3** — Given dịch vụ bản đồ lỗi Then báo lỗi; lịch trình vẫn xem được dạng danh sách. `[derived]` |
| **F-GD1-32**<br>Tuyến đường `[AT-RISK — INT-03]` | Hệ thống hiển thị tuyến đường giữa các địa điểm theo thứ tự lịch trình. Không lấy được tuyến thì báo không có dữ liệu, không vẽ tuyến giả. | **AC-F32.1** — Given hai địa điểm liên tiếp có tuyến Then hiện tuyến giữa chúng.<br>**AC-F32.2** — Given không lấy được tuyến Then báo không có dữ liệu cho đoạn đó, không vẽ đường thẳng hay tuyến giả (FR-ATP-41).<br>**AC-F32.4** — Given lịch trình Then đường vẽ tuyến và thời gian, khoảng cách của chặng (F-GD1-20) lấy từ cùng một lần gọi INT-03 ở Backend; App không giữ khoá dịch vụ tuyến đường (Nguồn: chủ dự án xác nhận 23/10/2026, ranh giới hệ).<br>**AC-F32.3** — Given một đoạn thiếu tuyến Then các đoạn khác vẫn hiện. `[derived]` |
| **F-GD1-33**<br>Thứ tự điểm đến `[AT-RISK — INT-01, INT-03]` | Với chuyến nhiều điểm đến, hệ thống đề xuất thứ tự các điểm đến. Tổng thời gian di chuyển theo thứ tự đề xuất không dài hơn thứ tự người dùng nhập. Người dùng sửa được thứ tự; lịch trình theo thứ tự mới. | **AC-F33.1** — Given chuyến ≥2 điểm đến When đề xuất thứ tự Then tổng thời gian di chuyển không dài hơn thứ tự người dùng nhập (FR-ATP-45).<br>**AC-F33.2** — Given người dùng đổi thứ tự Then lịch trình theo thứ tự mới.<br>**AC-F33.3** — Given chuyến 1 điểm đến Then không có bước đề xuất thứ tự. `[derived]`<br>**AC-F33.4** — Given thiếu dữ liệu thời gian di chuyển giữa các điểm đến với phương tiện liên tỉnh người dùng chọn Then không đề xuất thứ tự, người dùng giữ thứ tự đã nhập, tổng thời gian hiện "chưa xác định"; hệ thống không lấy thời gian của phương tiện khác để thay (OQ-12, đóng 09/12/2026).<br>**AC-F33.5** — Given chuyến đi đã có lịch trình When người dùng đổi thứ tự điểm đến Then lịch trình cũ giữ nguyên kèm cảnh báo lệch; lịch trình theo thứ tự mới khi người dùng tạo lại (F-GD1-30) (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-06). |

#### Nhóm F — Dữ liệu, phát hành, chất lượng (FL-34, FL-35, FL-36, FL-33)

| **ID** | **Mô tả** | **Acceptance Criteria** |
| --- | --- | --- |
| **F-GD1-34**<br>Dữ liệu 6 điểm đến `[AT-RISK — INT-02]` | Hệ thống có dữ liệu địa điểm cho Hà Nội, Đà Nẵng, Hội An, Đà Lạt, TP.HCM, Vũng Tàu: địa điểm, giờ mở cửa, thời lượng, giá, đánh giá, số lượt đánh giá, toạ độ, đường dẫn nhà cung cấp. Dữ liệu chuẩn bị trước và lưu trên máy chủ. Mỗi điểm đến tạo được ít nhất 1 phương án hợp lệ. | **AC-F34.1** — Given mỗi điểm đến trong 6 điểm đến When tạo lịch trình cho một chuyến hợp lệ Then tạo được ít nhất 1 phương án hợp lệ (TR-ATP-02).<br>**AC-F34.2** — Given Vũng Tàu Then là điểm đến riêng, tách khỏi TP.HCM (BRULE-ATP-08).<br>**AC-F34.3** — Given mỗi số liệu từ nguồn ngoài Then lưu kèm nguồn và thời điểm cập nhật khi nguồn có (NFR-ATP-05).<br>**AC-F34.4** — Given dữ liệu mẫu 1 điểm đến Then có trước khi mở closed testing; đủ 6 điểm đến trước khi nộp xin production (SOW §6).<br>**AC-F34.5** — Given thời lượng tham quan Then lấy từ nhà cung cấp; địa điểm thiếu thì đội dự án nhập tay từ nguồn tham khảo, ghi nguồn "nhập tay" — đây là dữ liệu có nguồn, không phải hệ thống ước tính (BRULE-ATP-19). Nơi không tìm được nguồn và thuộc loại đã duyệt thì dùng mức theo loại, ghi nguồn "ước tính theo loại địa điểm" (CR-012). Trước khi nộp xin production ≥80% điểm tham quan của mỗi điểm đến có thời lượng, không tính nơi dùng mức theo loại (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-08).<br>**AC-F34.6** — Given mỗi địa điểm tham quan và ăn uống Then có ≥1 nhãn thuộc danh mục sở thích (AC-F07.6); thiếu nhãn thì không dùng để tính mức phù hợp. `[derived]`<br>**AC-F34.7** — Given tệp dữ liệu một điểm đến When chạy lệnh nạp Then dữ liệu của điểm đến đó được thay thế, giữ nguồn và thời điểm cập nhật; tệp lỗi định dạng thì không nạp phần nào. `[derived]`<br>**AC-F34.8** — Given bài giới thiệu của một địa điểm Then có đường dẫn nguồn, viết bằng lời của đội dự án và đã có người duyệt trước khi nạp (BRULE-ATP-50, CR-013). |
| **F-GD1-35**<br>Hướng dẫn người dùng mới | Ứng dụng hướng dẫn người dùng ngay lần đầu mở. Người dùng mới tạo được chuyến đi đầu tiên mà không cần tài liệu ngoài. | **AC-F35.1** — Given lần đầu mở ứng dụng Then hướng dẫn hiện ngay.<br>**AC-F35.2** — Given người dùng mới làm theo hướng dẫn Then tạo được chuyến đi đầu tiên mà không cần tài liệu ngoài (TR-ATP-03). Cách đo: ≥3 người thử chưa từng dùng ứng dụng tạo được chuyến đi đầu tiên mà không cần hỏi.<br>**AC-F35.3** — Given đã xem hoặc bỏ qua hướng dẫn When mở lại ứng dụng Then hướng dẫn không tự hiện lại. `[derived]` |
| **F-GD1-36**<br>Chính sách quyền riêng tư | Chính sách quyền riêng tư công bố bằng một đường dẫn công khai, mở được từ trang Google Play và từ trong ứng dụng. | **AC-F36.1** — Given đường dẫn chính sách Then mở được công khai từ trang Google Play và từ trong ứng dụng (TR-ATP-04).<br>**AC-F36.2** — Given nội dung chính sách Then khớp dữ liệu ứng dụng thu thập và cách xoá (TR-ATP-05, BRULE-ATP-42).<br>**AC-F36.3** — Given nội dung chính sách Then đối chiếu nghị định hướng dẫn Luật 91/2025/QH15 `[chờ xác nhận — Q-19]`. |
| **F-GD1-37**<br>Phát hành Google Play | Chủ dự án chạy closed testing với ít nhất 12 người thử trong 14 ngày liên tục, khai báo an toàn dữ liệu đúng với dữ liệu thu thập, nộp xin production trong GĐ1. Ứng dụng công khai sau khi Google duyệt, trước cổng M2. | **AC-F37.1** — Given closed testing đã mở Then có ≥12 người thử tham gia đủ 14 ngày liên tục trước khi xin production (TR-ATP-06).<br>**AC-F37.2** — Given khai báo an toàn dữ liệu Then liệt kê email, hồ sơ du lịch, chuyến đi và cách xoá; không khai thiếu loại dữ liệu nào (TR-ATP-05).<br>**AC-F37.3** — Given cổng M1 Then đã nộp xin production (TR-ATP-01).<br>**AC-F37.4** — Given trước mỗi lần nộp Then chính sách Google Play được xem lại (SOW §6).<br>**AC-F37.6** — Given hồ sơ nộp Then có tài khoản thử cho người duyệt Google (mục App access) vì ứng dụng có đăng nhập. `[derived]`<br>**AC-F37.7** — Given ngày nộp Then bản build đạt mức target API Play yêu cầu tại ngày đó. `[derived]`<br>**AC-F37.8** — Given khai báo Play Console Then đối tượng mục tiêu 18+ và xếp hạng nội dung đã hoàn tất (chủ dự án 23/10/2026).<br>**AC-F37.5** — Given khai báo an toàn dữ liệu Then khai email, hồ sơ du lịch, chuyến đi, dữ liệu gửi cho nhà cung cấp xử lý (AI, bản đồ, email) và nhật ký lỗi; GĐ1 không thu dữ liệu phân tích sử dụng (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-17). |
| **F-GD1-38**<br>Bộ kiểm thử chất lượng 20 chuyến | Chủ dự án và 2 người đánh giá chấm phương án trên bộ 20 chuyến mẫu rải trên 6 điểm đến và nhiều mức ngân sách. Một phương án "phù hợp" khi đúng số ngày lịch, không vi phạm giờ mở cửa đã biết và khớp ít nhất 1 sở thích của chuyến đi. Mỗi phương án lấy kết quả theo đa số 3 người chấm. | **AC-F38.1** — Given bộ 20 chuyến Then rải trên đủ 6 điểm đến và nhiều mức ngân sách.<br>**AC-F38.2** — Given mỗi phương án hiển thị Then kết quả "phù hợp" theo đa số 3 người chấm.<br>**AC-F38.3** — Given chấm xong Then trung bình trên 20 chuyến đạt ≥ 2/3 phương án phù hợp (NFR-ATP-20, OBJ-ATP-01).<br>**AC-F38.4** — Given chạy bộ kiểm thử Then 100% chuyến có ≥1 phương án (AC-ATP-25) và 100% phương án đúng nhịp đi và đúng thứ tự (BRULE-ATP-17, 51; OBJ-ATP-20) ⟨Δ 27/12 CR-015⟩.<br>**AC-F38.6** — Given bộ 20 chuyến đã đóng băng trong `afp-backend/evals/` (ngày tính tương đối so với ngày chạy) When chạy 3 lần trên bản build nghiệm thu Then cả 3 lần đều đạt AC-F38.4. Sang chốt bộ 20 chuyến trước khi chạy đánh giá lần đầu (Nguồn: chủ dự án xác nhận 23/10/2026, phản biện PRD).<br>**AC-F38.5** — Given chuyến có 1–2 phương án Then tỷ lệ phù hợp tính trên số phương án hiển thị; chuyến không có sở thích thì vế "khớp ≥1 sở thích" thay bằng "dùng địa điểm phổ biến theo BRULE-ATP-29"; bộ 20 chuyến có tối đa 4 chuyến không sở thích (Nguồn: chủ dự án xác nhận 23/10/2026, OQ-13). |
| **F-GD1-39**<br>Đồng ý điều khoản và xử lý dữ liệu khi đăng ký | Khi đăng ký (email hoặc Google lần đầu), người dùng xác nhận đủ 18 tuổi và đồng ý điều khoản sử dụng cùng việc xử lý dữ liệu cá nhân. Chưa đồng ý thì không tạo tài khoản. | **AC-F39.1** — Given chưa tick đồng ý When đăng ký Then không tạo tài khoản.<br>**AC-F39.2** — Given đồng ý When tạo tài khoản Then lưu thời điểm và phiên bản điều khoản đã đồng ý.<br>**AC-F39.3** — Given điều khoản và chính sách Then mở được từ màn đăng ký (F-GD1-36).<br>**AC-F39.4** — Given nội dung đồng ý Then đối chiếu nghị định hướng dẫn Luật 91/2025/QH15 `[chờ xác nhận — Q-19]`. |
| **F-GD1-40**<br>Báo phương án không phù hợp `[AT-RISK — INT-01]` | Người dùng báo một phương án do AI tạo là không phù hợp ngay trên màn so sánh phương án. Báo cáo lưu về máy chủ kèm chuyến đi và phương án để đội dự án xem lại. | **AC-F40.1** — Given đang xem phương án When bấm "Báo phương án không phù hợp" Then báo cáo được lưu kèm chuyến đi và phương án.<br>**AC-F40.2** — Given đã báo Then lịch trình và phương án không bị thay đổi (BRULE-ATP-01).<br>**AC-F40.3** — Given báo lại cùng phương án Then không tạo báo cáo trùng. `[derived]` |

### 7.10 Chi tiết bổ sung theo feature

> Các trường DEV-PRD-1.1 của v1.7 mà bảng AC 3 cột không có, giữ nguyên văn. Bề mặt quyết định hệ nào thi công (`ECOSYSTEM-PRD.md` §2).

| **ID** | **Actor · Bề mặt** | **Input → Output** | **Rule áp dụng** | **Phụ thuộc** | **Priority** | **Nguồn** |
| --- | --- | --- | --- | --- | --- | --- |
| F-GD1-01 | KH. **Bề mặt:** App + Backend. | Email, mật khẩu → tài khoản mới (phương thức: email, trạng thái chưa xác minh) hoặc lỗi tại trường. | BRULE-ATP-41. | F-GD1-02 (xác minh email). | Must · GĐ1. | SOW-01 · FL-01 · FR-ATP-01 · NFR-ATP-01. |
| F-GD1-02 | ND (tài khoản email chưa xác minh). **Bề mặt:** Backend (trang web mở từ liên kết) + App. | Tài khoản email chưa xác minh → email chứa liên kết xác minh → trạng thái "đã xác minh". | BRULE-ATP-41. | F-GD1-01; INT-04 (gửi email). | Should · GĐ1. | SOW-01 · FL-01 · FR-ATP-07. |
| F-GD1-03 | KH. **Bề mặt:** App + Backend. | Email, mật khẩu → phiên đăng nhập hoặc lỗi. | — | F-GD1-01. | Must · GĐ1. | SOW-01 · FL-01 · FR-ATP-02 · NFR-ATP-03. |
| F-GD1-04 | KH. **Bề mặt:** App + Backend. | Danh tính Google → phiên đăng nhập (tạo tài khoản nếu lần đầu). | BRULE-ATP-41. | INT-05. | Should · GĐ1. | SOW-01 · FL-01 · FR-ATP-03. |
| F-GD1-05 | KH. **Bề mặt:** Backend (trang đặt mật khẩu mới) + App. | Email đã đăng ký → email chứa liên kết → mật khẩu mới. | — | F-GD1-01; INT-04. | Must · GĐ1. | SOW-01 · FL-01 · FR-ATP-08. |
| F-GD1-06 | ND. **Bề mặt:** App + Backend. | Phiên hiện tại → phiên chấm dứt. | BRULE-ATP-36. | F-GD1-03 hoặc F-GD1-04. | Must · GĐ1. | SOW-01 · FL-01 · FR-ATP-06. |
| F-GD1-07 | ND. **Bề mặt:** App + Backend. | Các trường hồ sơ (tuỳ chọn) → hồ sơ đã lưu. | BRULE-ATP-27. | F-GD1-03 hoặc F-GD1-04. | Must · GĐ1. | SOW-02 · FL-02 · BR-ATP-01 · SR-ATP-01 · FR-ATP-04, 05. |
| F-GD1-08 | ND. **Bề mặt:** App + Backend. | Yêu cầu xoá + xác nhận → tài khoản và dữ liệu đang dùng bị xoá; phiên chấm dứt. | BRULE-ATP-42. | F-GD1-03 hoặc F-GD1-04. | Must · GĐ1. | SOW-03 · FL-03 · FR-ATP-09 · BRD §14 [N2]. |
| F-GD1-09 | CTK. **Bề mặt:** Backend (trang web) — mẫu tối giản, miễn điều kiện 1+2 (design spec, export) của cổng (`docs/specflow/WORKFLOW.md` §5 ⟨Δ 25/10: cổng 3 điều kiện⟩); giao Bichla. | Thông tin nhận diện tài khoản + xác minh danh tính → tài khoản bị xoá như F-GD1-08. | BRULE-ATP-42. | F-GD1-08. | Must · GĐ1. | SOW-03 · FL-03 · FR-ATP-110 · BG-06 · BRD §14 [N2]. |
| F-GD1-10 | ND. **Bề mặt:** App + Backend. | Điểm đến (1–5), ngày đi, ngày về, ngân sách VND → chuyến đi mới hoặc lỗi tại trường. | BRULE-ATP-03, 08, 24, 25, 26 · R-05. | F-GD1-34 (danh mục điểm đến). | Must · GĐ1. | SOW-10 · FL-04 · BR-ATP-10 · FR-ATP-10 · SOW §8 (ngoài 6 điểm đến). |
| F-GD1-11 | ND. **Bề mặt:** App + Backend. | Trường tuỳ chọn → lưu cùng chuyến đi. | BRULE-ATP-26, 27. | F-GD1-10. | Must · GĐ1. | SOW-11 · FL-05 · FR-ATP-11. |
| F-GD1-12 | HT. **Bề mặt:** Backend. | Chuyến đi + hồ sơ → đầu vào lập lịch (điểm đến, số ngày lịch, ngân sách, số người hoặc tạm tính, sở thích hiệu lực, phương tiện hiệu lực). | BRULE-ATP-27. | F-GD1-07, F-GD1-11. | Must · GĐ1. | SOW-12 · FL-06 · FR-ATP-12. |
| F-GD1-13 | HT. **Bề mặt:** Backend (+ App hiển thị lời nhắc số người). | Đầu vào lập lịch có trường trống → phương án theo quy tắc dữ liệu thiếu. | BRULE-ATP-05, 06, 07, 29, 37. | F-GD1-12. | Must · GĐ1. | SOW-11 · FL-05 · FR-ATP-13. |
| F-GD1-14 | ND (yêu cầu) · HT (thực hiện). **Bề mặt:** Backend (+ App gửi yêu cầu, chờ kết quả). | Đầu vào lập lịch (F-GD1-12) + dữ liệu điểm đến → 0–3 phương án, mỗi phương án gồm các ngày, hoạt động có giờ, gợi ý chưa xếp giờ, chặng, chi phí ước tính. | BRULE-ATP-01, 03, 04, 10, 13, 19 · R-01, R-02, R-04, R-06. | F-GD1-12, F-GD1-18, F-GD1-19, F-GD1-34; INT-01, INT-02. | Must · GĐ1. | SOW-20 · FL-07 · BR-ATP-20 · FR-ATP-20 · OBJ-ATP-02. |
| F-GD1-15 | HT. **Bề mặt:** Backend. | Các phương án đã xếp giờ + khung giờ từng ngày → nhịp đi và thứ tự hiển thị. | BRULE-ATP-10, 11, 15, 17, 37, 51. | F-GD1-24. | Must · GĐ1. | SOW-20 · FL-07 · BRULE-ATP-17 · OBJ-ATP-20. |
| F-GD1-16 | ND. **Bề mặt:** App + Backend. | Danh sách phương án theo nhịp đi → phương án được chọn. | BRULE-ATP-01, 11, 18, 37. | F-GD1-14, F-GD1-15. | Must · GĐ1. | SOW-20 · FL-07 · SR-ATP-20. |
| F-GD1-17 | HT. **Bề mặt:** Backend (+ App hiển thị vi phạm). | Không có phương án hợp lệ → 1 phương án thay thế + danh sách vi phạm. | BRULE-ATP-10, 34. | F-GD1-14. | Should · GĐ1. | SOW-21 · FL-08 · FR-ATP-26. |
| F-GD1-18 | HT. **Bề mặt:** Backend (+ App hiển thị cảnh báo). | Giờ mở cửa của địa điểm → ràng buộc khi xếp; cảnh báo khi thiếu. | BRULE-ATP-13 · R-02. | F-GD1-34; INT-02. | Must · GĐ1. | SOW-27 · FL-14 · FR-ATP-55. |
| F-GD1-19 | HT. **Bề mặt:** Backend (+ App hiển thị danh sách). | Thời lượng của địa điểm → xếp vào lịch có giờ hoặc vào "gợi ý chưa xếp giờ". | BRULE-ATP-19, 39. | F-GD1-34 (độ phủ thời lượng ≥80%, OQ-08); INT-02. | Must · GĐ1. | SOW-24, SOW-27 · FL-11, FL-14 · FR-ATP-28. |
| F-GD1-20 | HT. **Bề mặt:** Backend (+ App hiển thị). | Cặp địa điểm liên tiếp → chặng (phương tiện, thời gian, khoảng cách, chi phí hoặc "chưa xác định"). | BRULE-ATP-07, 32, 33. | F-GD1-14; INT-03. | Must · GĐ1. | SOW-22 · FL-09 · FR-ATP-21. |
| F-GD1-21 | HT. **Bề mặt:** Backend (+ App hiển thị). | Sở thích hiệu lực + dữ liệu địa điểm → danh sách điểm tham quan đã xếp. | BRULE-ATP-06, 19, 28, 29, 50. | F-GD1-34; INT-01, INT-02. | Must · GĐ1. | SOW-24 · FL-11 · FR-ATP-23. |
| F-GD1-22 | HT. **Bề mặt:** Backend (+ App hiển thị). | Điểm đến + sở thích → 3 lựa chọn lưu trú. | BRULE-ATP-28. | F-GD1-34; INT-01, INT-02. | Should · GĐ1. | SOW-23 · FL-10 · FR-ATP-22. |
| F-GD1-23 | HT. **Bề mặt:** Backend (+ App hiển thị). | Ngày của lịch trình + sở thích → 3 lựa chọn ăn uống. | BRULE-ATP-28. | F-GD1-34; INT-01, INT-02. | Should · GĐ1. | SOW-25 · FL-12 · FR-ATP-24. |
| F-GD1-24 | HT. **Bề mặt:** Backend (+ App hiển thị). | Các khoản của phương án + số người → tổng, từng nhóm, dự phòng, phần vượt, danh sách "chưa gồm", nhãn. | BRULE-ATP-02, 05, 11, 14, 37, 38. | F-GD1-20, F-GD1-22, F-GD1-23; INT-02. | Must · GĐ1. | SOW-26 · FL-13 · BR-ATP-20 · FR-ATP-25. |
| F-GD1-25 | ND. **Bề mặt:** App. | Gợi ý có đường dẫn → mở trang nhà cung cấp bên ngoài. | — | F-GD1-34. | Could · GĐ1. | SOW-28 · FL-30 · FR-ATP-27. |
| F-GD1-26 | ND. **Bề mặt:** App + Backend. | Phương án được chọn → lịch trình đã lưu của chuyến đi. | BRULE-ATP-09, 18, 36 · R-03. | F-GD1-16. | Must · GĐ1. | SOW-30 · FL-15 · BR-ATP-30 · FR-ATP-34. |
| F-GD1-27 | ND. **Bề mặt:** App + Backend. | Chuyến đi → danh sách / thông tin đã sửa / chuyến đi đã xoá. | BRULE-ATP-01, 36 · R-03. | F-GD1-10, F-GD1-26. | Must · GĐ1. | SOW-30 · FL-15 · BRULE-ATP-36. |
| F-GD1-28 | ND. **Bề mặt:** App + Backend. | Thao tác sửa → lịch trình đã cập nhật (+ cảnh báo nếu có). | BRULE-ATP-01, 35, 39 · R-03. | F-GD1-26. | Must · GĐ1. | SOW-31 · FL-16 · BR-ATP-30 · FR-ATP-30. |
| F-GD1-29 | ND. **Bề mặt:** App + Backend. | Hoạt động → cờ cố định bật/tắt. | BRULE-ATP-12. | F-GD1-28; dùng bởi F-GD1-30. | Could · GĐ1. | SOW-31 · FL-16 · FR-ATP-35. |
| F-GD1-30 | ND (yêu cầu) · HT. **Bề mặt:** Backend + App. | Chuyến đi đã đổi + lịch trình hiện có → tối đa 3 phương án mới. | BRULE-ATP-01, 12, 15. | F-GD1-14, F-GD1-28, F-GD1-29; INT-01. | Could · GĐ1. | SOW-32 · FL-20 · FR-ATP-33. |
| F-GD1-31 | ND. **Bề mặt:** App. | Lịch trình → bản đồ các địa điểm theo thứ tự + danh sách địa điểm không định vị được. | — | F-GD1-26; INT-03. | Must · GĐ1. | SOW-40 · FL-17 · BR-ATP-40 · FR-ATP-40. |
| F-GD1-32 | ND. **Bề mặt:** Backend (lấy tuyến cùng lúc với chặng, trả đường vẽ trong contract) + App (chỉ hiển thị). | Cặp địa điểm liên tiếp → tuyến hoặc "không có dữ liệu". | — | F-GD1-31; INT-03. | Must · GĐ1. | SOW-40 · FL-17 · FR-ATP-41. |
| F-GD1-33 | ND · HT. **Bề mặt:** Backend + App. | Danh sách điểm đến → thứ tự đề xuất; thứ tự người dùng chọn → lịch trình theo thứ tự đó. | BRULE-ATP-01. | F-GD1-10, F-GD1-14; INT-03. | Should · GĐ1. | SOW-41 · FL-18 · FR-ATP-45. |
| F-GD1-34 | CDA (chuẩn bị) · HT (dùng). **Bề mặt:** Backend. | Nguồn dữ liệu địa điểm → dữ liệu 6 điểm đến trên máy chủ, có nguồn và thời điểm cập nhật. | BRULE-ATP-08, 14, 50 · R-05. | INT-02. | Must · GĐ1. | SOW-51 · FL-35 · TR-ATP-02. |
| F-GD1-35 | KH · ND. **Bề mặt:** App. | Lần mở đầu tiên → hướng dẫn. | — | F-GD1-10. | Should · GĐ1. | SOW-52 · FL-36 · TR-ATP-03. |
| F-GD1-36 | KH · ND. **Bề mặt:** Backend (trang web) + App (liên kết) — trang mẫu tối giản, miễn điều kiện 1+2 của cổng ⟨Δ 25/10⟩; giao Bichla. | — → trang chính sách công khai. | BRULE-ATP-42. | F-GD1-09 (cùng trang web). | Must · GĐ1. | SOW-50 · FL-34 · TR-ATP-04 · BG-06. |
| F-GD1-37 | CDA · NT. **Bề mặt:** App (bản phát hành) + vận hành. | Bản build + khai báo → closed testing → đơn xin production. | — | F-GD1-08, F-GD1-09, F-GD1-36; INT-06. | Must · GĐ1. | SOW-50 · FL-34 · TR-ATP-01, 05, 06 · BRD §14 [N1, N2]. |
| F-GD1-38 | CDA · NC. **Bề mặt:** Backend (`afp-backend/evals/`) + vận hành. | 20 chuyến mẫu → phương án → phiếu chấm → tỷ lệ phù hợp, tỷ lệ chuyến có phương án, tỷ lệ đúng BRULE-ATP-17, 51. | BRULE-ATP-17, 51. | F-GD1-14, F-GD1-15, F-GD1-34. | Must · GĐ1. | SOW-62 · FL-33 · NFR-ATP-20 · BRD §16. |
| F-GD1-39 | KH. **Bề mặt:** App + Backend (lưu thời điểm và phiên bản điều khoản đã đồng ý). | Xác nhận 18+ và đồng ý → tài khoản kèm bản ghi đồng ý. | — | F-GD1-01, F-GD1-04, F-GD1-36. | Must · GĐ1 (thuộc FL-31, FL-34 — không thêm tính năng vào SOW). | Nguồn: chủ dự án xác nhận 23/10/2026 (DX-01, DX-05) · BRD §14 [N3] · FR-ATP-111 · NFR-GD1-01. |
| F-GD1-40 | ND. **Bề mặt:** App + Backend. | Phương án + lý do (tuỳ chọn) → bản ghi báo cáo. | BRULE-ATP-01. | F-GD1-16. | Must · GĐ1 (thuộc FL-34 — điều kiện xét duyệt Google Play; kiểm lại chính sách nội dung AI tại ngày nộp). | Nguồn: chủ dự án xác nhận 23/10/2026 (DX-02) · FR-ATP-29 · TR-ATP-01. |

## 8. Yêu cầu phi chức năng

### 8.1 Hiệu năng và độ sẵn sàng

| NFR | Nhóm | Yêu cầu đo được | Áp cho | Nguồn |
|---|---|---|---|---|
| NFR-ATP-10 | Performance | Thao tác thông thường p95 < 2 giây, không tính xử lý AI và dịch vụ ngoài; đo 100 lần trên môi trường demo, loại lần dịch vụ ngoài báo lỗi. Bộ thao tác đo + cấu hình môi trường demo `[chờ xác nhận — OQ-15]` | Mọi F có thao tác người dùng | SOW-61 · SOW §5.2 |
| NFR-ATP-11 | Performance | Tạo lịch trình p95 < 60 giây khi nhà cung cấp AI bình thường; đo 100 lần trên môi trường demo, loại lần dịch vụ ngoài báo lỗi. Cỡ chuyến đi đo + định nghĩa "bình thường" `[chờ xác nhận — OQ-15]` | F-GD1-14, 30 | SOW-61 · SOW §5.2 |
| NFR-ATP-12 | Availability | Máy chủ sẵn sàng ≥99,5%/tháng, không tính bảo trì đã báo; đo từ tháng đầu sau khi công khai (không phải tiêu chí cổng) | Backend | SOW-61 · SOW §5.2 |

### 8.2 Bảo mật và quyền riêng tư

| NFR | Nhóm | Yêu cầu đo được | Áp cho | Nguồn |
|---|---|---|---|---|
| NFR-ATP-01 | Security | Kiểm tra kho dữ liệu và nhật ký không tìm thấy mật khẩu dạng đọc được. Cách đo: đăng ký bằng một mật khẩu thử, tìm chuỗi đó trong bản dump CSDL, log máy chủ và công cụ báo lỗi — không có kết quả | F-GD1-01, 03, 05 | SOW-60 · FL-31 |
| NFR-ATP-03 | Security | Kiểm tra bảo mật ứng dụng Android không phát hiện thông tin đăng nhập hay dữ liệu nhạy cảm lưu không bảo vệ ở vùng dùng chung. Cách đo: quét tĩnh APK + kiểm tra lưu trữ trên máy theo MASVS-STORAGE | App | SOW-60 · FL-31 |
| NFR-ATP-05 | Compliance (minh bạch dữ liệu) | Mọi giá, đánh giá, thời gian di chuyển từ nguồn ngoài có nhãn nguồn hoặc ước tính; có thời điểm cập nhật khi nguồn cung cấp | F-GD1-20, 22, 23, 24, 34 | SOW-60 · FL-31 |
| NFR-GD1-03 | Security (authz) | Người dùng chỉ đọc, sửa, xoá chuyến đi và lịch trình của chính mình `[derived]` | F-GD1-26 → 30 | R-03 |
| NFR-GD1-10 | Security (truyền dữ liệu) | Mọi kết nối App – Backend và trang web dùng HTTPS `[derived]` — phục vụ câu "mã hoá khi truyền" của khai báo an toàn dữ liệu | Toàn hệ thống | TR-ATP-05 |

### 8.3 Kiến trúc tích hợp và nền tảng

- Nền tảng client: ứng dụng Android; phiên bản tối thiểu và target API chốt ở ADR-E01 (NFR-GD1-09). Phát hành Google Play: F-GD1-36, 37.
- Dịch vụ ngoài chỉ được gọi từ Backend, trừ đăng nhập Google và bản đồ hiển thị phía App — chốt ở ADR-E (`ECOSYSTEM-PRD.md` §1). Điểm tích hợp: §10.
- Tính hợp lệ của phương án do bộ kiểm tất định của Backend xác định (R-06, §11).

| NFR | Nhóm | Yêu cầu đo được | Áp cho | Nguồn |
|---|---|---|---|---|
| NFR-GD1-09 | i18n / nền tảng | Giao diện tiếng Việt ở GĐ1 (chủ dự án 23/10/2026, OQ-14); phiên bản Android tối thiểu và target API chốt ở ADR-E01 | App | Checklist NFR |

### 8.4 Chất lượng AI, tuân thủ, dữ liệu, đồng thời, khôi phục

| NFR | Nhóm | Yêu cầu đo được | Áp cho | Nguồn |
|---|---|---|---|---|
| NFR-ATP-20 | Chất lượng AI | ≥2/3 phương án hiển thị phù hợp, trung bình trên 20 chuyến mẫu | F-GD1-14, 38 | SOW-62 |
| NFR-GD1-01 | Compliance (dữ liệu cá nhân) | Xử lý dữ liệu tài khoản và hồ sơ tuân Luật 91/2025/QH15 và nghị định hướng dẫn `[chờ xác nhận — Q-19]` | Toàn hệ thống | BRD §14 [N3] |
| NFR-GD1-02 | Compliance (Google Play) | Xoá tài khoản có trong ứng dụng **và** qua đường dẫn web, xoá kèm dữ liệu liên quan; khai báo an toàn dữ liệu có phần xoá dữ liệu | F-GD1-08, 09, 37 | BRD §14 [N2] |
| NFR-GD1-04 | Audit trail | Thao tác nào ghi dấu (xoá tài khoản, đặt lại mật khẩu, yêu cầu xoá qua web) `[chờ xác nhận — OQ-16]` | cắt ngang | Checklist NFR |
| NFR-GD1-05 | Data retention | Xoá trong ứng dụng: dữ liệu đang dùng xoá ngay; xoá qua web: tối đa 7 ngày sau xác minh; bản sao lưu và nhật ký xoá trong tối đa 30 ngày kể từ lúc dữ liệu đang dùng bị xoá (chủ dự án 23/10/2026, Q-25; 26/10/2026) | F-GD1-08, 09 | BRULE-ATP-42 |
| NFR-GD1-06 | Concurrency | Gửi lại không tạo bản trùng (đăng ký, tạo chuyến đi, tạo phương án) `[derived]`; cùng tài khoản sửa từ hai thiết bị: báo xung đột, tải lại, không ghi đè (chủ dự án 23/10/2026, OQ-25) | F-GD1-01, 10, 14, 27, 28 | R-04 · OQ-05 |
| NFR-GD1-07 | Backup / recovery | RPO, RTO `[chờ xác nhận — OQ-16]` | Backend | Checklist NFR |
| NFR-GD1-08 | Giới hạn tải | Giới hạn số lần tạo phương án mỗi người; chống lạm dụng đăng ký, đặt lại mật khẩu, trang web xoá tài khoản `[chờ xác nhận — OQ-16]` | F-GD1-01, 05, 09, 14 | Checklist NFR |

## 9. Data entities và lifecycle (mức nghiệp vụ)

| Entity | Thuộc tính chính | Quan hệ | PII / nhạy cảm | Nguồn |
|---|---|---|---|---|
| Tài khoản | email, phương thức đăng nhập (email/Google), trạng thái xác minh, mật khẩu (chỉ dạng không đọc được) | 1-1 Hồ sơ du lịch · 1-n Chuyến đi | **email: PII** · **mật khẩu: nhạy cảm** | FR-ATP-01 → 09 |
| Phiên đăng nhập | tài khoản, thiết bị, thời điểm | n-1 Tài khoản | **nhạy cảm** (NFR-ATP-03) | FR-ATP-02, 06 |
| Hồ sơ du lịch | tuổi, sở thích, phong cách, ngân sách thường dùng, phương tiện yêu thích (đều tuỳ chọn) | 1-1 Tài khoản | **tuổi: PII** · sở thích: dữ liệu cá nhân | FR-ATP-04 |
| Chuyến đi | điểm đến (1–5, có thứ tự), ngày đi, ngày về, tổng ngân sách (VND); giờ đi, giờ về, số người (1–20), sở thích, phương tiện (tuỳ chọn) | n-1 Tài khoản · 0-1 Lịch trình | dữ liệu cá nhân (kế hoạch đi lại) | FR-ATP-10, 11 |
| Điểm đến | tên, thuộc 6 điểm đến | 1-n Địa điểm | — | TR-ATP-02 |
| Địa điểm | loại (tham quan / lưu trú / ăn uống), **nhãn sở thích**, **món** (ăn uống), toạ độ, giờ mở cửa, **ngày đóng cửa**, thời lượng tham quan, giá, đánh giá, số lượt đánh giá, đường dẫn nhà cung cấp, nguồn, thời điểm cập nhật | n-1 Điểm đến | — | SOW-51 · NFR-ATP-05 |
| Phương án | nhịp đi, thứ tự, loại (hợp lệ / thay thế), danh sách vi phạm, chi phí ước tính, các ngày | n-1 Chuyến đi (tạm, không lưu nếu không được chọn) | — | FR-ATP-20, 26 |
| Lịch trình | = phương án đã chọn: các ngày, hoạt động, gợi ý chưa xếp giờ, chặng, chi phí ước tính | 1-1 Chuyến đi | dữ liệu cá nhân | FR-ATP-34 |
| Hoạt động | ngày, giờ bắt đầu, giờ kết thúc, địa điểm, cờ cố định, cờ đã sửa tay, cảnh báo (chồng giờ / ngoài giờ mở cửa / thiếu giờ mở cửa) | n-1 Lịch trình | — | FR-ATP-30, 35 |
| Chặng | địa điểm đi, địa điểm đến, phương tiện, thời gian, khoảng cách, chi phí (giá trị hoặc "chưa xác định"), nguồn | n-1 Phương án / Lịch trình | — | FR-ATP-21 |
| Ước tính chi phí | tổng đã biết, từng nhóm, dự phòng 10%, phần vượt, danh sách "chưa gồm", nhãn "ước tính chưa đủ", cờ tạm tính số người | 1-1 Phương án | — | FR-ATP-25 |
| Yêu cầu xoá qua web | thông tin nhận diện tài khoản, thời điểm, trạng thái | n-1 Tài khoản | **PII** | FR-ATP-110 |

### Lifecycle

**Tài khoản**

| Từ → tới | Kích hoạt | Tầng |
|---|---|---|
| — → Chưa xác minh | KH đăng ký bằng email | sourced |
| — → Hoạt động | KH đăng nhập Google lần đầu | sourced (BRULE-ATP-41) |
| Chưa xác minh → Hoạt động | Mở liên kết xác minh hợp lệ | sourced |
| Chưa xác minh / Hoạt động → Đã xoá | ND xác nhận xoá, hoặc yêu cầu web hợp lệ được xử lý | sourced |

Không có đường từ "Đã xoá" về trạng thái khác.

**Chuyến đi**

| Từ → tới | Kích hoạt | Tầng |
|---|---|---|
| — → Chưa có lịch trình | ND tạo chuyến đi hợp lệ | sourced |
| Chưa có lịch trình → Đang tạo phương án | ND yêu cầu tạo lịch trình | `[derived]` |
| Đang tạo phương án → Có phương án chờ chọn | HT trả ≥1 phương án | sourced |
| Đang tạo phương án → Chưa có lịch trình | HT lỗi hoặc không có phương án nào | `[derived]` |
| Có phương án chờ chọn → Có lịch trình | ND chọn 1 phương án | sourced (BRULE-ATP-18) |
| Có lịch trình → Có phương án chờ chọn | ND tạo lại (F-GD1-30); lịch trình cũ giữ tới khi chọn | sourced (BRULE-ATP-01) |
| Có lịch trình → Có lịch trình **lệch thông tin** | ND đổi ngày, điểm đến hoặc thứ tự điểm đến; lịch trình cũ giữ nguyên + cảnh báo | sourced (chủ dự án 23/10/2026, OQ-06) |
| Có lịch trình lệch thông tin → Có phương án chờ chọn | ND tạo lại | sourced (OQ-06) |
| Đang tạo phương án / Có phương án chờ chọn → Chưa có lịch trình | ND sửa ngày, điểm đến, ngân sách hoặc số người trước khi chọn; lượt tạo đang chạy bị huỷ, phương án chờ chọn bị bỏ | `[derived]` |
| Có phương án chờ chọn → Có lịch trình (từ phương án thay thế) | ND chọn phương án thay thế; mọi hoạt động vi phạm giữ cảnh báo vi phạm | `[derived]` — FR-ATP-26 |
| Có lịch trình → Có lịch trình | ND đổi ngân sách hoặc số người; hoạt động giữ nguyên, chi phí và số tiền vượt tính lại | sourced (chủ dự án 23/10/2026, v1.4) |
| Bất kỳ → Đã xoá | ND xoá chuyến đi (kể cả khi đang tạo phương án) hoặc xoá tài khoản | sourced |

**Yêu cầu xoá qua web**: Đã nhận → Đã xác minh (mã email đúng) → Đã xoá (xử lý thủ công ≤7 ngày); Đã nhận → Hết hạn (không nhập mã). Nguồn: chủ dự án 23/10/2026, OQ-10.

## 10. Integration points

| INT | Hệ thống ngoài | Chiều | Dữ liệu trao đổi | Sẵn sàng | Fallback (nguồn) | ADR | Nguồn |
|---|---|---|---|---|---|---|---|
| INT-01 | Dịch vụ AI | Hai chiều | Đầu vào lập lịch + danh sách địa điểm → ứng viên phương án | **chưa rõ** — chọn trước khi dựng tích hợp thật | Lỗi: báo người dùng, giữ lịch trình đã lưu (SOW §9.1) | ADR-E03 | SOW §9.1 |
| INT-02 | Dữ liệu địa điểm, giờ mở cửa, thời lượng, giá, đánh giá | Nhận vào | Dữ liệu 6 điểm đến | **chưa rõ** — chọn trước khi dựng tích hợp thật | Chuẩn bị trước, lưu trên máy chủ; thiếu thì cảnh báo, không đoán (SOW §9.1) | ADR-E04 | SOW §9.1 |
| INT-03 | Bản đồ và tuyến đường | Nhận vào | Toạ độ, tuyến, thời gian, khoảng cách | **chưa rõ** — chọn trước khi dựng tích hợp thật | Không có tuyến thì báo không có dữ liệu; chặng thiếu ghi "chưa xác định" (SOW §9.1) | ADR-E05 | SOW §9.1 |
| INT-04 | Gửi email | Gửi ra | Email xác minh, email đặt lại mật khẩu | **chưa rõ** — chọn trước khi dựng tích hợp thật | Đăng nhập Google vẫn dùng được; cho gửi lại (SOW §9.2) | ADR-E06 | SOW §9.2 |
| INT-05 | Đăng nhập Google | Hai chiều | Xác minh danh tính | có (Google Sign-In) | Đăng nhập email vẫn dùng được (SOW §9.2) | ADR-E06 | SOW §9.2 |
| INT-06 | Google Play | Gửi ra | Bản phát hành, chính sách, khai báo an toàn dữ liệu | có (Play Console, thủ công) — đã đối chiếu chính sách 22/10 | Closed testing sớm, mời dư người (SOW §9.1) | ADR-E08 | SOW §9.1 · BRD §10 |

## 11. Business rules và edge cases

**Rule từ BRD (sourced)** — áp nguyên văn BRD §9: BRULE-ATP-01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 17, 18, 19, 24, 25, 26, 27, 28, 29, 32, 33, 34, 35, 36, 37, 38, 39, 41, 42, 43, 44, 45, 46, 47, 48, 49. (BRULE-ATP-16, 20 → 23, 30, 31, 60 → 83 thuộc GĐ2, GĐ3.)

Ánh xạ BRULE-ATP-43 → 49 sang AC: 43 → AC-F10.8 · 44 → AC-F10.7 · 45 → AC-F14.7, F14.9 · 46 → AC-F24.7, F24.8 · 47 → AC-F24.6 (vế thứ tự bỏ theo CR-015) · 51 → AC-F15.6 → F15.11, F30.5 · 52 → AC-F15.12 · 48 → AC-F27.4, F33.5, F28.8 · 49 → AC-F09.3, F09.5.

**Rule tầng PRD**

| Mã | Rule | Áp cho | Tầng · Nguồn |
|---|---|---|---|
| R-01 | Hệ thống và AI chỉ đề xuất địa điểm có trong dữ liệu điểm đến của chuyến đi; địa điểm AI đề xuất ngoài dữ liệu bị loại. Ngoại lệ duy nhất là nơi người dùng tự thêm vào chuyến của mình, được giữ khi tạo lại (CR-019) | F-GD1-14, 21 → 23, 30 | `[derived]` — hệ quả của SOW §4 "không đoán khi thiếu dữ liệu" + FR-ATP-55 (cần giờ mở cửa đã biết) |
| R-02 | Phương án không đạt định nghĩa "phương án hợp lệ" không được trả về như phương án hợp lệ; chỉ trả được dưới dạng phương án thay thế kèm vi phạm | F-GD1-14, 17, 18 | `[derived]` — BRD §18 định nghĩa + BRULE-ATP-10 |
| R-03 | Người dùng chỉ đọc, sửa, xoá dữ liệu của chính mình | F-GD1-07, 26 → 30 | `[derived]` — BR-ATP-01 "tài khoản và hồ sơ riêng" |
| R-04 | Gửi lại cùng yêu cầu (đăng ký, tạo chuyến đi, tạo phương án) không tạo bản trùng | F-GD1-01, 10, 14 | `[derived]` |
| R-05 | Chỉ chọn được điểm đến trong 6 điểm đến lúc ra mắt | F-GD1-10, 34 | sourced — SOW §8 · TR-ATP-02 |
| R-06 | Tính hợp lệ của phương án do bộ kiểm tất định của Backend xác định, không dựa vào AI tự báo | F-GD1-14, 17, 18, 19 | `[derived]` — phản biện PRD 23/10 · ECOSYSTEM-PRD §2 FL-14 |

**Edge case:** chuyến đi về trong ngày (1 ngày lịch) dùng khung 08:00–21:00, cắt theo giờ đi, giờ về nếu có (OQ-07, đã chốt); khi bật chế độ lịch trải cả ngày thì khung là 07:00–22:00, vẫn cắt theo giờ đi, giờ về (CR-016). Số điểm đến lớn hơn số ngày lịch bị chặn khi tạo (OQ-26).

## 12. Sơ đồ luồng (Core User Journeys) và UX

Design theo màn: `afp-design/` (cổng 3 điều kiện, `docs/specflow/WORKFLOW.md` §5 ⟨Δ 25/10⟩). Wireframe từng màn: *[CẦN BỔ SUNG — trang design của luồng AI trước, `progress/SYSTEM-STATUS.md`]*. Không chép token giao diện vào PRD.

**Luồng 1: Tạo chuyến đi → AI tạo phương án → chọn và lưu (walking skeleton, mục tiêu số một)** — nguồn: `ECOSYSTEM-PRD.md` §4, lifecycle Chuyến đi §9.

1. Du khách nhập chuyến đi trên App (F-GD1-10, 11).
2. Backend tạo chuyến đi, phân tích yêu cầu (F-GD1-12).
3. Backend lấy địa điểm, giờ mở cửa, thời lượng, giá của điểm đến (F-GD1-18, 19, 34).
4. Backend gọi dịch vụ AI sinh ứng viên phương án (F-GD1-14).
5. Backend kiểm ràng buộc tất định, gắn nhịp đi, ước tính chi phí, đặt thứ tự (F-GD1-15, 18, 24 · R-06).
6. App hiện tối đa 3 phương án; du khách so sánh, chọn và lưu (F-GD1-16, 26).

```mermaid
sequenceDiagram
    actor U as Du khách
    participant A as App
    participant B as Backend
    participant AI as Dịch vụ AI
    participant D as Dữ liệu địa điểm
    U->>A: Nhập chuyến đi (FL-04, 05)
    A->>B: Tạo chuyến đi
    B->>B: Phân tích yêu cầu (FL-06)
    B->>D: Lấy địa điểm, giờ mở cửa, thời lượng, giá (FL-14, 35)
    B->>AI: Sinh ứng viên phương án (FL-07)
    B->>B: Kiểm ràng buộc tất định + nhịp đi + ước tính chi phí + thứ tự (FL-13, 14)
    B-->>A: ≤3 phương án
    U->>A: Chọn và lưu (FL-15)
    A->>B: Lưu phương án đã chọn
```

**Trạng thái ngoại lệ trong luồng** (đã có trong AC, không thêm mới): không có phương án hợp lệ → phương án thay thế kèm vi phạm (F-GD1-17); thiếu thời lượng → "gợi ý chưa xếp giờ" (F-GD1-19); thiếu giá → "ước tính chưa đủ" (F-GD1-24); lỗi hoặc không có phương án → chuyến đi trở về "Chưa có lịch trình" (lifecycle §9); ngưỡng dừng chờ AI `[chờ xác nhận — OQ-22]`.

Luồng khác (đăng ký, sửa tay, bản đồ, xoá tài khoản) không có sơ đồ riêng trong nguồn; hành vi đầy đủ ở AC §7.9 và lifecycle §9.

## 13. Release plan

Nguồn: Master Plan v1.2 §4 (G1 → G5) và SOW §3; điều chỉnh theo phản biện, chủ dự án duyệt 23/10/2026 (phần Backend đưa lên nhóm Luồng AI để hết phụ thuộc ngược). Nhóm việc là cách tổ chức công việc trong giai đoạn, không gắn ngày (`docs/specflow/WORKFLOW.md` §16 ⟨Δ 25/10⟩).

| Bước Master Plan | Nhóm việc | F-GD1 |
|---|---|---|
| G1 Đặc tả gọn + bản khung | Nền | Khung F-GD1-01, 03, 06, 10, **39** · F-GD1-36 bản đầu · **F-GD1-09 trang xoá tối giản (cần URL cho Play Console)** · F-GD1-37 (tài khoản Play, mời người thử) |
| G2 Mở closed testing | — | F-GD1-37 (mở closed testing, chạy liên tục cho tới khi nộp production) |
| G3 Luồng AI trước, trên 1 điểm đến | Luồng AI | F-GD1-10, 11, 12, 13, 14, 15, 16, 18, 19, 24, 26 (FL-04 → 07, 13, 14, 15) · **phần Backend của F-GD1-07, 20, 21, 22, 23** (để chi phí và xếp hạng đúng ngay từ nhóm Luồng AI) · **F-GD1-08** (bản closed testing đã cho tạo tài khoản) |
| G3 Must còn lại | Must còn lại | F-GD1-05, 27, 28, 31, 32, **40** · phần App của F-GD1-07, 20, 21 · phần Backend của F-GD1-17 (lưới an toàn cho OBJ-ATP-02) |
| G4 Should, Could, 6 điểm đến, đo | Hoàn thiện | F-GD1-02, 04, 25, 29, 30, 33, 35 · phần App của F-GD1-17, 22, 23 · F-GD1-34 đủ 6 điểm đến · F-GD1-38 · đo NFR-ATP-10, 11 · nộp production |
| G5 Nghiệm thu | UAT | 26/26 tính năng · AC BRD 16b GĐ1 · cổng M1 |

**Danh sách UAT — 26 FL → feature chi tiết** (cổng M1 đếm theo bảng này):

| FL | Tính năng | F-GD1 / NFR |
|---|---|---|
| FL-01 | Tài khoản và đăng nhập | F-GD1-01, 02, 03, 04, 05, 06, 39 |
| FL-02 | Hồ sơ du lịch | F-GD1-07 |
| FL-03 | Xoá tài khoản | F-GD1-08, 09 |
| FL-04 | Thông tin chuyến đi bắt buộc | F-GD1-10 |
| FL-05 | Thông tin tuỳ chọn, dữ liệu thiếu | F-GD1-11, 13 |
| FL-06 | Phân tích yêu cầu | F-GD1-12 |
| FL-07 | Sinh và so sánh phương án | F-GD1-14, 15, 16, 40 |
| FL-08 | Phương án thay thế | F-GD1-17 |
| FL-09 | Phương tiện và chặng | F-GD1-20 |
| FL-10 | Gợi ý lưu trú | F-GD1-22 |
| FL-11 | Gợi ý điểm tham quan | F-GD1-21 |
| FL-12 | Gợi ý ăn uống | F-GD1-23 |
| FL-13 | Ước tính chi phí | F-GD1-24 |
| FL-14 | Giờ mở cửa, thời lượng | F-GD1-18, 19 |
| FL-15 | Lưu, mở lại, chọn | F-GD1-26, 27 |
| FL-16 | Chỉnh sửa thủ công | F-GD1-28, 29 |
| FL-17 | Bản đồ và tuyến | F-GD1-31, 32 |
| FL-18 | Thứ tự điểm đến | F-GD1-33 |
| FL-20 | Tạo lại lịch trình | F-GD1-30 |
| FL-30 | Liên kết nhà cung cấp | F-GD1-25 |
| FL-31 | Bảo mật, quyền riêng tư | NFR-ATP-01, 03, 05 · NFR-GD1-01, 03, 10 · F-GD1-39 |
| FL-32 | Hiệu năng, sẵn sàng | NFR-ATP-10, 11, 12 |
| FL-33 | Đánh giá chất lượng | F-GD1-38 · NFR-ATP-20 |
| FL-34 | Phát hành Google Play | F-GD1-36, 37, 40 |
| FL-35 | Dữ liệu 6 điểm đến | F-GD1-34 |
| FL-36 | Hướng dẫn người dùng mới | F-GD1-35 |

**Khi trễ** (SOW §10; ngưỡng và thứ tự theo `progress/DECISIONS.md` 25/10/2026): chuyển Could (F-GD1-25, 29, 30), rồi Should (F-GD1-17, 33, 35) sang GĐ2, mỗi đợt một Change Request; giữ F-GD1-02, 04, 22, 23; không chuyển Must. F-GD1-29 là phần của SOW-31 (Must) nên SOW-31 vẫn ở GĐ1 và số đếm cổng M1 không đổi.

## 14. Rủi ro và câu hỏi mở

Rủi ro áp cho GĐ1, tái dùng mã và nội dung của SOW v0.4 §7 (RISK-ATP-07 lấy từ BRD v0.9 §15 vì SOW không liệt kê). RISK-ATP-05, 10, 11 thuộc GĐ3, không đưa vào đây.

| **Mã** | **Rủi ro** | **Khả năng** | **Tác động** | **Giảm thiểu** |
| --- | --- | --- | --- | --- |
| RISK-ATP-02 | Dữ liệu ngoài thiếu hoặc sai (giờ mở cửa, thời lượng, giá) làm lịch trình không dùng được | Cao | Cao | Chọn nguồn dữ liệu sớm, thử trước với 1 điểm đến; cảnh báo, "gợi ý chưa xếp giờ", "ước tính chưa đủ" thay vì đoán. |
| RISK-ATP-06 | 26 tính năng ở GĐ1, 6 tính năng ở GĐ2, 5 tính năng ở GĐ3, dễ không kịp cổng | Cao | Cao | Làm luồng AI tạo lịch trình trước, rồi các Must còn lại; chuyển Could, rồi Should sang giai đoạn sau bằng Change Request (SOW §10). |
| RISK-ATP-08 | Google duyệt đơn xin production chậm, không công khai được trước cổng M2 | Trung | Cao | Mở closed testing sớm bằng bản khung và cập nhật dần; nộp xin production ngay khi đủ điều kiện; chuẩn bị chính sách quyền riêng tư và khai báo an toàn dữ liệu ngay từ nhóm việc Nền. Closed testing mở chậm nhất 29/10/2026 (M1 − 14 ngày); trễ hơn thì xử lý theo SOW §5.3. |
| RISK-ATP-09 | Không đủ 12 người thử tham gia đủ 14 ngày | Trung | Cao | Mời nhiều hơn 12 người; nhắc người thử mở ứng dụng. |
| RISK-ATP-01 | Chất lượng gợi ý không đạt 2/3 | Trung | Cao | Chạy bộ kiểm thử ngay khi luồng AI tạo lịch trình chạy được. |
| RISK-ATP-03 | Chọn nhà cung cấp muộn làm chậm thiết kế | Trung | Cao | Chốt trước khi dựng tích hợp thật. |
| RISK-ATP-12 | Giai đoạn trước không đạt cổng, kéo lùi giai đoạn sau | Trung | Cao | Khắc phục trong 3 ngày làm việc (SOW §5.3); giai đoạn sau dời tương ứng. |
| RISK-ATP-07 | Không xoá "ngay" được ở bản sao lưu, nhật ký hoặc dữ liệu do nhà cung cấp nắm | Trung | Trung | BRULE-ATP-42; chu kỳ lưu trữ 30 ngày (Q-25 đã đóng 23/10/2026); dữ liệu nhà cung cấp lưu: OQ-27. |
| RISK-ATP-04 | Không khảo sát người dùng cuối nên nhu cầu có thể lệch | Trung | Trung | Chấp nhận; thu phản hồi từ người thử closed testing. |

**Câu hỏi mở**

Mã `OQ-NN` dùng chung với `afp-ecosystem/OPEN-QUESTIONS-TRACKER.md` (OQ-01 → 04 đã có). Mã `Q-NN` là câu hỏi nghiệp vụ của BRD §17. **Agent không tự trả lời OQ — task chạm OQ mở thì dừng và hỏi.**

| OQ | Câu hỏi | Block | Nguồn gây mơ hồ | Trạng thái |
|---|---|---|---|---|
| OQ-05 | Đăng nhập cùng tài khoản trên thiết bị khác có thấy chuyến đi đã lưu không? "Lưu vào tài khoản" (FR-ATP-34) vs "không đồng bộ nhiều thiết bị" (BRULE-ATP-09) và "cùng thiết bị" (BRULE-ATP-36) | F-GD1-26 · NFR-GD1-06 | FR-ATP-34 ↔ BRULE-ATP-09, 36 — **mâu thuẫn cùng tầng** | **user đã chọn 23/10/2026:** có, mọi thiết bị; "không đồng bộ" = không đồng bộ offline/thời gian thực |
| OQ-06 | Sửa ngày hoặc điểm đến (hoặc đổi thứ tự điểm đến) khi chuyến đi đã có lịch trình: giữ lịch trình cũ có cảnh báo, xoá lịch trình, hay bắt buộc tạo lại? Tạo lại (FR-ATP-33) chỉ là Could | F-GD1-27, 30, 33 | BRULE-ATP-36 ↔ FR-ATP-33 (Could) | **user đã chọn 23/10/2026:** giữ lịch trình cũ + cảnh báo lệch, gợi ý tạo lại |
| OQ-07 | Khung giờ hoạt động mỗi ngày khi giờ đi, giờ về để trống; xử lý ngày đi là hôm nay khi giờ đã qua | F-GD1-14 | FR-ATP-11 cho bỏ trống, nguồn không nêu mặc định | **user đã chọn 23/10/2026:** 08:00–21:00 giờ địa phương; cắt theo giờ đi/giờ về nếu có; hôm nay thì từ giờ tạo làm tròn lên mốc 30 phút (BRULE-ATP-45); tạo sau 20:00 thì ngày 1 chỉ có gợi ý chưa xếp giờ. **29/12/2026:** CR-016 thêm luật khung 07:00–22:00 khi bật chế độ lịch trải cả ngày |
| OQ-08 | Nguồn nào có thời lượng tham quan cho 6 điểm đến? Nếu nhà cung cấp không có, ai nhập, nhập tới mức phủ nào? Ngưỡng độ phủ tối thiểu | F-GD1-19, 34, 38 | BRULE-ATP-19 cấm ước tính; RISK-ATP-02 | **user đã chọn 23/10/2026:** NCC + nhập tay bổ sung có ghi nguồn; ≥80% điểm tham quan mỗi điểm đến trước khi nộp production |
| OQ-09 | Tài khoản email chưa xác minh dùng được ứng dụng tới đâu? | F-GD1-02, 03 | FR-ATP-07 không nêu | **user đã chọn 23/10/2026:** dùng đầy đủ, nhắc xác minh; chưa xác minh không đặt lại mật khẩu được |
| OQ-10 | Xoá qua web: xác minh danh tính thế nào (kể cả tài khoản Google không có mật khẩu); xử lý tự động hay thủ công; thời hạn hoàn tất | F-GD1-09 | FR-ATP-110 · BG-05 | **user đã chọn 23/10/2026:** form + mã xác minh email, xử lý thủ công ≤7 ngày |
| OQ-11 | AC FR-ATP-09 "không có cách khôi phục" trong khi bản sao lưu còn theo chu kỳ (BRULE-ATP-42): hiểu là "không khôi phục theo yêu cầu người dùng"? | F-GD1-08 | FR-ATP-09 ↔ BRULE-ATP-42 — **mâu thuẫn câu chữ** | **user đã chọn 23/10/2026:** không khôi phục theo yêu cầu; sao lưu chỉ để phục hồi sự cố |
| OQ-12 | Thứ tự điểm đến khi thiếu dữ liệu thời gian di chuyển liên tỉnh | F-GD1-33 | FR-ATP-45 cần so sánh thời gian | đóng 09/12/2026 — AC-F33.4 |
| OQ-13 | Tỷ lệ "phù hợp" khi chuyến có 1–2 phương án; tiêu chí "khớp ≥1 sở thích" khi chuyến không có sở thích | F-GD1-38 | BRD §16 | **user đã chọn 23/10/2026:** tỷ lệ trên số hiển thị; không sở thích xét địa điểm phổ biến; ≤4 chuyến không sở thích |
| OQ-14 | Chính sách mật khẩu, chống dò sai mật khẩu; ngôn ngữ giao diện; phiên bản Android tối thiểu | F-GD1-01, 03 · NFR-GD1-09 | Checklist NFR — nguồn im lặng | **user đã chọn 23/10/2026:** ≥8 ký tự, khoá 15' sau 5 lần sai; giao diện tiếng Việt; Android tối thiểu ở ADR-E01 |
| OQ-15 | Bộ thao tác và cỡ chuyến đi dùng để đo p95; cấu hình môi trường demo; định nghĩa "nhà cung cấp AI bình thường" | NFR-ATP-10, 11 | SOW §5.2 | mở |
| OQ-16 | Audit trail (thao tác nào ghi dấu); RPO/RTO; giới hạn tải và chống lạm dụng (tạo phương án, đăng ký, đặt lại mật khẩu, trang xoá) | NFR-GD1-04, 07, 08 — cắt ngang mọi F có ghi dữ liệu | Checklist NFR — nguồn im lặng | mở |
| OQ-17 | Khai báo an toàn dữ liệu có gồm việc gửi dữ liệu chuyến đi tới nhà cung cấp AI, bản đồ, email và dữ liệu chẩn đoán lỗi không? TR-ATP-05 chỉ liệt kê email, hồ sơ, chuyến đi | F-GD1-37 | TR-ATP-05 | **user đã chọn 23/10/2026:** khai đủ (AI, bản đồ, email, nhật ký lỗi); GĐ1 không analytics |
| OQ-18 | Chi phí lưu trú và ăn uống trong tổng ước tính lấy theo lựa chọn nào trong 3 (rẻ nhất, xếp đầu, hay người dùng chọn)? Nếu bỏ F-GD1-22, 23 (Should) thì tổng gồm gì? | F-GD1-22, 23, 24 | FR-ATP-25 ↔ BRULE-ATP-28 | **user đã chọn 23/10/2026:** tính theo lựa chọn xếp đầu, ghi "tính theo lựa chọn 1" |
| OQ-19 | Thứ tự hai phương án cùng tổng; cách làm tròn VND khi tính dự phòng 10% | F-GD1-15, 24 | BRULE-ATP-17, 38 | **user đã chọn 23/10/2026:** bằng tổng: ít "chưa gồm" trước, rồi thứ tự sinh; dự phòng tròn lên 1.000 VND |
| OQ-20 | Thời hạn liên kết xác minh email và liên kết đặt lại mật khẩu | F-GD1-02, 05 | Nguồn im lặng | mở |
| OQ-21 | Chuyến nhiều điểm đến: số ngày ở mỗi điểm đến do người dùng nhập hay hệ thống chia? | F-GD1-10, 14 | FR-ATP-10 | **user đã chọn 23/10/2026:** hệ thống tự chia, mỗi điểm đến ≥1 ngày, người dùng sửa sau |
| OQ-22 | Ngưỡng dừng chờ khi AI không trả kết quả; số lần thử lại | F-GD1-14, 30 | NFR-ATP-11 chỉ nêu p95 | mở |
| OQ-23 | Email Google trùng email của tài khoản email đã có: gộp, từ chối hay tạo tài khoản riêng? Tài khoản chỉ có Google yêu cầu đặt lại mật khẩu thì sao? | F-GD1-04, 05 | FR-ATP-01, 03 | **user đã chọn 23/10/2026:** gộp nếu email đã xác minh; chưa xác minh thì đăng nhập mật khẩu trước |
| OQ-24 | Danh mục giá trị của sở thích, phong cách, phương tiện yêu thích; cách đo "mức phù hợp sở thích" | F-GD1-07, 11, 21, 22, 23 | BRULE-ATP-28 | **user đã chọn 23/10/2026:** 8 sở thích + 3 phong cách; mức phù hợp = số sở thích khớp nhãn địa điểm |
| OQ-26 | Chuyến có số điểm đến lớn hơn số ngày lịch (vd 5 điểm đến, 3 ngày): chặn khi tạo, hay cho phép điểm đến chung ngày? | F-GD1-10, 14 | Phát sinh từ OQ-21 (v1.1) | **user đã chọn 23/10/2026:** chặn khi tạo, báo lỗi tại trường điểm đến |
| OQ-25 | Cùng tài khoản sửa một lịch trình từ hai thiết bị gần như đồng thời: bản sau ghi đè, hay báo xung đột? | F-GD1-27, 28 · NFR-GD1-06 | Phát sinh từ OQ-05 (v1.0) | **user đã chọn 23/10/2026:** báo xung đột, tải lại, không ghi đè |
| OQ-27 | Dữ liệu đã gửi cho nhà cung cấp AI, email được họ lưu bao lâu; màn xác nhận xoá và chính sách quyền riêng tư nêu thế nào? | F-GD1-08, 36 | Phản biện PRD · RISK-ATP-07 | mở — gắn ADR-E03, E06 |
| OQ-28 | Chỉ số đối nghịch (counter metric) của GĐ1 là gì, ngưỡng và cách đo? Mẫu PRD giai đoạn yêu cầu mục này; SOW, BRD, Feature List chưa nêu | §4 (không chặn feature nào) | Nguồn im lặng — phát sinh khi chuyển sang mẫu PRD giai đoạn (v2.0) | mở |
| Q-19 | Nghị định hướng dẫn Luật 91/2025/QH15 | F-GD1-36 · NFR-GD1-01 | BRD §17 | mở — hạn trước khi nộp production |
| Q-25 | Chu kỳ xoá bản sao lưu và nhật ký | F-GD1-08, 09 · NFR-GD1-05 | BRD §17 | **user đã chọn 23/10/2026:** tối đa 30 ngày |

## 15. Coverage nguồn ràng buộc (chiều ngược)

### 15a. SOW v0.4 — mục GĐ1

| Mã SOW | Nội dung | Được cover bởi | Trạng thái |
|---|---|---|---|
| §1 Mục tiêu | OBJ-ATP-02, 01, 10, 20, 30 | G-01 → G-05 · F-GD1-14, 15, 38 · NFR-ATP-11, 12, 20 | Đã cover |
| §1 Nguyên tắc | AI đề xuất, người dùng quyết định | BRULE-ATP-01 · F-GD1-16, 28, 30 | Đã cover |
| §4 Khung | Không đoán khi thiếu dữ liệu | F-GD1-19, 20, 24 · R-01 | Đã cover |
| SOW-01 | Tài khoản và đăng nhập | F-GD1-01 → 06 | Đã cover · Chờ OQ-20 |
| SOW-02 | Hồ sơ du lịch | F-GD1-07 | Đã cover |
| SOW-03 | Xoá tài khoản | F-GD1-08, 09 | Đã cover |
| SOW-10 | Tạo chuyến đi | F-GD1-10 | Đã cover |
| SOW-11 | Thông tin tuỳ chọn, dữ liệu thiếu | F-GD1-11, 13 | Đã cover |
| SOW-12 | Phân tích yêu cầu | F-GD1-12 | Đã cover |
| SOW-20 | Sinh và so sánh phương án | F-GD1-14, 15, 16 | Đã cover · Chờ OQ-22 |
| SOW-21 | Phương án thay thế | F-GD1-17 | Đã cover |
| SOW-22 | Phương tiện và chặng | F-GD1-20 | Đã cover |
| SOW-23 | Gợi ý lưu trú | F-GD1-22 | Đã cover |
| SOW-24 | Gợi ý điểm tham quan | F-GD1-21, 19 | Đã cover |
| SOW-25 | Gợi ý ăn uống | F-GD1-23 | Đã cover |
| SOW-26 | Ước tính chi phí | F-GD1-24 | Đã cover |
| SOW-27 | Giờ mở cửa và thời lượng | F-GD1-18, 19 | Đã cover |
| SOW-28 | Liên kết nhà cung cấp | F-GD1-25 | Đã cover |
| SOW-30 | Lưu, mở lại, chọn | F-GD1-26, 27 | Đã cover |
| SOW-31 | Chỉnh sửa thủ công | F-GD1-28, 29 | Đã cover |
| SOW-32 | Tạo lại lịch trình | F-GD1-30 | Đã cover |
| SOW-40 | Bản đồ và tuyến | F-GD1-31, 32 | Đã cover |
| SOW-41 | Thứ tự điểm đến | F-GD1-33 | Đã cover |
| SOW-50 | Phát hành Google Play | F-GD1-36, 37 | Đã cover · Chờ Q-19 |
| SOW-51 | Dữ liệu 6 điểm đến | F-GD1-34 | Đã cover |
| SOW-52 | Hướng dẫn người dùng mới | F-GD1-35 | Đã cover |
| SOW-60 | Bảo mật và quyền riêng tư | NFR-ATP-01, 03, 05 · NFR-GD1-01, 03 | Đã cover |
| SOW-61 | Hiệu năng và sẵn sàng | NFR-ATP-10, 11, 12 | Đã cover · Chờ OQ-15 |
| SOW-62 | Đánh giá chất lượng | F-GD1-38 · NFR-ATP-20 | Đã cover |
| BG-01 | App trên Google Play production | F-GD1-37 | Đã cover (công khai thuộc cổng M2) |
| BG-02 | Mã nguồn build lại được | — | Không cover — sản phẩm bàn giao của thi công, không phải hành vi hệ thống; kiểm ở Definition of Done SpecFlow |
| BG-03 | BRD, PRD, Design Spec, Technical Spec | — | Không cover — hồ sơ; chính file này là một phần |
| BG-04 | Biên bản kiểm thử, UAT, kết quả đo | F-GD1-38 · NFR-ATP-10, 11 | Một phần — biên bản UAT là đầu ra của QA (`TEST_PLAN.md`) |
| BG-05 | Tài liệu vận hành (gồm xử lý yêu cầu xoá) | F-GD1-09 | Một phần — tài liệu vận hành ngoài PRD; quy trình xử lý yêu cầu xoá theo OQ-10 (đã chốt) |
| BG-06 | Chính sách + trang xoá tài khoản | F-GD1-09, 36 | Đã cover |
| §5.1 M1 | Tiêu chí cổng M1 | G-01 → G-04, G-06 · F-GD1-37, 38 | Đã cover |
| §6 | Giả định (tài khoản Play, nhà cung cấp, dữ liệu, người thử) | INT-01 → 06 · F-GD1-34, 37 | Đã cover dưới dạng AT-RISK |
| §8 | Ngoài phạm vi | §5 Ngoài phạm vi · R-05 | Đã cover |

**Mục chưa cover đầy đủ:** BG-02, BG-03 (không phải hành vi hệ thống); BG-04, BG-05 một phần.

### 15b. BRD v0.9 — mã GĐ1

| Mã BRD | Cover |
|---|---|
| BR-ATP-01 · SR-ATP-01 | F-GD1-07, 12 |
| FR-ATP-01, 02, 03, 06, 07, 08 | F-GD1-01, 03, 04, 06, 02, 05 |
| FR-ATP-04, 05 | F-GD1-07 |
| FR-ATP-09 · FR-ATP-110 | F-GD1-08 · F-GD1-09 |
| BR-ATP-10 · FR-ATP-10, 11, 12, 13 | F-GD1-10, 11, 12, 13 |
| BR-ATP-20 · SR-ATP-20 · FR-ATP-20 | F-GD1-14, 15, 16 |
| FR-ATP-21, 22, 23, 24, 25, 26, 27, 28 | F-GD1-20, 22, 21, 23, 24, 17, 25, 19 |
| FR-ATP-29 | F-GD1-40 |
| FR-ATP-111 | F-GD1-39 |
| NFR-ATP-06, 07 | F-GD1-01 (AC-F01.5) · F-GD1-03 (AC-F03.4) |
| FR-ATP-55 | F-GD1-18 |
| BR-ATP-30 · FR-ATP-30, 33, 34, 35 | F-GD1-26, 28, 30, 26, 29 |
| BR-ATP-40 · FR-ATP-40, 41, 45 | F-GD1-31, 32, 33 |
| NFR-ATP-01, 03, 05, 10, 11, 12, 20 | §8 |
| TR-ATP-01, 02, 03, 04, 05, 06 | F-GD1-37, 34, 35, 36, 37, 37 |
| OBJ-ATP-01, 02, 10, 20, 30 | G-02, G-01, G-03, G-04, G-05 |
| AC-ATP-01, 02, 03, 10, 11, 12, 13, 14, 20, 21, 22, 23, 24, 25, 30, 31, 32, 40 | AC-F07.4, F07.5/F13.2, F08.1, F10.1, F10.2, F13.1, F10.3, F10.4, F14.1/F24.3, F15.1, F15.2, F18.1/F19.1, F24.1, F14.3, F28.1, F26.1, F28.2, F31.1 |

Không mã GĐ1 nào của BRD bị bỏ sót.

## 16. Mục điều kiện

**Ngoài scope nguồn ràng buộc — chờ xác nhận:** không có (Master Plan và Feature List không mở rộng SOW cho GĐ1).

**Đề xuất bổ sung — chờ xác nhận** (không có nguồn; không thành FR cho tới khi chủ dự án duyệt):

| Mã | Đề xuất | Lý do |
|---|---|---|
| DX-01 | ~~Màn đồng ý xử lý dữ liệu~~ → **F-GD1-39** (duyệt 23/10/2026) | — |
| DX-02 | ~~Báo phương án AI sai~~ → **F-GD1-40** (duyệt 23/10/2026) | — |
| DX-03 | ~~Huỷ lượt tạo phương án đang chạy~~ — **không làm ở GĐ1** (Bình chốt 18/12/2026, chờ Sang duyệt; DECISIONS) | Tạo lịch trình có thể tới 60 giây; job tự dừng ở 55 giây, sửa hoặc xoá chuyến đi tự huỷ |
| DX-04 | ~~Thu thập sự kiện sử dụng~~ — **không làm ở GĐ1** (chủ dự án 23/10/2026, OQ-17) | Q-28 cần số liệu sau 1 tháng; phải khai Data safety |
| DX-05 | ~~Giới hạn tuổi~~ → **18+**, F-GD1-39 (duyệt 23/10/2026) | — |

**Giả định:** không chạy escape hatch — không có giả định ngầm.

## 17. Ghi chú chuyển đổi

> Bản v2.0 thay v1.7 về **cấu trúc**, không đổi nghiệp vụ (quyết định của chủ dự án 24/10/2026): (1) Thứ tự và tên mục theo mẫu `PRD-GD-TEMPLATE.md`; đối chiếu số mục cũ → mới ở Phụ lục C. (2) Mỗi khối feature `### F-GD1-NN` của v1.7 tách thành ba chỗ: dòng ở bảng tổng quan nhóm (§7.1–7.6), dòng ở bảng AC (§7.9: Mô tả + mọi AC), dòng ở bảng chi tiết (§7.10: Actor · Bề mặt, Input/Output, rule, phụ thuộc, Priority, nguồn) — câu chữ giữ nguyên. (3) Mục mới chỉ dựng từ nội dung đã có: §3 bảng nhóm việc (từ §8 v1.7), §4 chỉ số (từ Goals), §5 giả định (SOW §6), §12 luồng (ECOSYSTEM-PRD §4), §14 rủi ro (SOW §7, BRD §15). (4) Phần nguồn chưa có: chỉ số đối nghịch → OQ-28; persona demo → không dựng. (5) PRD hệ (afp-app, afp-backend) vẫn theo DEV-PRD-1.1.

## 18. Phản biện và ký

| | |
|---|---|
| Người soạn | Claude (skill `gen-dev-prd`) theo yêu cầu của chủ dự án |
| Người đối trọng | Senior PM (P5) · `<tên · @handle — chờ Sang điền>` — phản biện độc lập trước khi Sang ký; Thanh Bình đọc phần backend, Yến Nhi đọc phần app (`docs/specflow/ROLES-AND-AGENTS.md` §2). Khi P5 chưa có tên: agent `Senior Project Manager` + `⚖️ kiêm vai` |
| Kết luận phản biện | Checkpoint gen-dev-prd 23/10/2026: chủ dự án chọn OQ-05, 06, 11; duyệt chốt v1.0. Chưa có phản biện của người thứ hai |
| Chủ dự án duyệt checkpoint | Sang · 23/10/2026 — **hiệu lực khi PR `(ecosystem) spec(PRD-GD1)` merge** |
| Chuyển mẫu v2.0 | Agent `Senior Project Manager` 24/10/2026, theo quyết định chủ dự án 24/10/2026 (`progress/DECISIONS.md`); chỉ đổi cấu trúc — chủ dự án duyệt khi PR `(ecosystem)` merge |

---

## Phụ lục A — Delta

Chưa có delta sau merge. Thay đổi trước merge ghi ở change log §1.

## Phụ lục C — Đối chiếu số mục v1.7 → v2.0

Phụ lục B (tra nhanh cho team) của mẫu là tuỳ chọn, chưa dùng.

| **v1.7** | **v2.0** | **Ghi chú** |
| --- | --- | --- |
| Header (Schema, Version, Nguồn, Cổng, change log) | §1 Thông tin tài liệu | Change log thành bảng |
| Quy ước mã + dòng "Bề mặt" | §1 | Thêm dòng `RISK-ATP-xx` |
| §0 Context cho agent | §2 Bối cảnh và vấn đề | Thuật ngữ khoá nằm ở §2 |
| §1 Problem | §2 |  |
| §1 Goals | §3 Mục tiêu (+ §4 Chỉ số thành công) |  |
| §1 Non-goals | §5 Phạm vi — Ngoài phạm vi |  |
| §2 Personas & Roles | §6 Persona và vai trò |  |
| §3 Functional Requirements (khối F-GD1-NN) | §7.1–7.6 · §7.9 · §7.10 | Nhóm A → F = §7.1 → §7.6 |
| §4 Non-Functional Requirements | §8 (8.1–8.4) | Chia nhóm, dòng giữ nguyên |
| §5 Data entities + Lifecycle | §9 |  |
| §6 Integration points | §10 |  |
| §7 Business rules & edge cases | §11 |  |
| — | §12 Sơ đồ luồng và UX | Mới, từ ECOSYSTEM-PRD §4 |
| §8 Scope & Phasing | §13 Release plan |  |
| — | §14 Rủi ro (bảng) | Mới, từ SOW §7 / BRD §15 |
| §10 Open Questions | §14 Câu hỏi mở | Thêm OQ-28 |
| §9 Coverage (9a, 9b) | §15 (15a, 15b) |  |
| §11 Mục điều kiện | §16 |  |
| — | §17 Ghi chú chuyển đổi | Mới |
| §12 Phản biện và ký | §18 |  |
