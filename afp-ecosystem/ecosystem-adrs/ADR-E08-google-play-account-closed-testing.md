# ADR-E08: Loại tài khoản Google Play và kế hoạch closed testing

**Status**: Accepted (Sang duyệt 26/10/2026) · **Scope**: phát hành (F-GD1-37) · afp-app (`RELEASE-GOOGLE-PLAY.md`) · afp-backend (URL chính sách, trang xoá tài khoản) · Data safety
**Người quyết**: Sang (P1) · **Đối trọng**: Nhi (P3) + agent `Mobile Release Engineer` · **Chặn**: F-GD1-37 · TR-ATP-01, 06 · INT-06 · OQ-02 · mở closed testing

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Nguồn L0 đã ghi **tài khoản nhà phát triển cá nhân** (Feature List v2.2 FL-34; SOW v0.4 §6; PRD-GD1 §5) — ADR này xác nhận và ghi hệ quả. Liên quan: ADR-E10 (ký app, kênh phát hành). Ghi chú 26/10/2026: ngoài Play, người thử còn nhận APK bản staging (và TestFlight cho iOS ở giai đoạn sau) theo ADR-E10 mục 7; closed testing trên Play không đổi.

## Context

- TR-ATP-06: closed testing **≥12 người thử trong 14 ngày liên tục** trước khi xin production; TR-ATP-01: nộp xin production trong GĐ1, công khai trước cổng M2. Đã đối chiếu Play Console Help ngày 22/10/2026 (BRD TR-ATP-01, 06).
- Closed testing mở **sớm** bằng bản khung, cập nhật dần (PRD-GD1 §13 G2; RISK-ATP-08, 09). SOW §9 lưu ý 2: bước 14 ngày không rút ngắn được.
- AC-F37.2, 37.5: Data safety khai email, hồ sơ, chuyến đi, dữ liệu gửi nhà cung cấp AI/bản đồ/email, nhật ký lỗi; GĐ1 không analytics (OQ-17). AC-F37.6: tài khoản cho người duyệt (App access). AC-F37.8: đối tượng 18+, xếp hạng nội dung. AC-F37.4: xem lại chính sách Play trước mỗi lần nộp.
- F-GD1-36, 09: URL chính sách quyền riêng tư và trang xoá tài khoản qua web phải công khai trước khi khai Play Console (bản đầu nhóm Nền).
- Vai: nộp production do Nhi (P3), Sang duyệt checklist (`ROLES-AND-AGENTS.md`).

## Options

| Tiêu chí | A. Tài khoản cá nhân (đứng tên Sang) | B. Tài khoản tổ chức |
|---|---|---|
| Đáp ứng FL/NFR | Đúng nguồn L0. Tài khoản cá nhân tạo sau 13/11/2023 bị Google **bắt buộc** closed testing 12 người × 14 ngày trước khi xin production — trùng TR-ATP-06 | Tổ chức không bị bắt buộc bước này, nhưng TR-ATP-06 vẫn yêu cầu closed testing |
| Kịp lịch GĐ1 | Kịp nếu tạo + xác minh danh tính xong trước khi mở closed testing | Cần mã D-U-N-S và xác minh tổ chức — thời gian không kiểm soát được, không kịp mở closed testing sớm |
| Team đã quen | — | — |
| Rủi ro khoá nhà cung cấp | Như nhau (Google Play bắt buộc) | Như nhau |
| Quyền riêng tư / Data safety | Tên nhà phát triển hiển thị công khai theo quy định Play cho tài khoản cá nhân — Sang kiểm khi tạo | Hiển thị thông tin tổ chức |
| Cách thử nhanh | Đăng nhập Play Console, kiểm trạng thái xác minh và loại tài khoản | — |

## Decision

Chọn **A — tài khoản nhà phát triển cá nhân đứng tên Sang**, và closed testing như sau:

1. **Tài khoản (xong trước khi mở closed testing, Sang):** hoàn tất xác minh danh tính và các bước Play Console yêu cầu tại ngày tạo (kiểm lại trang chính sách, ghi ngày kiểm vào `RELEASE-GOOGLE-PLAY.md`); bật xác thực 2 bước; mời Nhi (P3) với quyền phát hành ở kênh thử, Bình (P2) quyền xem; không chia sẻ mật khẩu chủ tài khoản. Nếu tài khoản đã có từ trước 13/11/2023, vẫn chạy closed testing vì TR-ATP-06.
2. **Tạo app:** tên gói bản phát hành chốt trước khi tạo (không đổi được sau đó — Câu hỏi mở); bật Play App Signing (ADR-E10); khai URL chính sách và trang xoá tài khoản (bản đầu do Backend phục vụ, ADR-E02, E06).
3. **Kênh:** internal testing cho đội dự án (bản sớm, không tính vào 14 ngày); **một** track closed testing duy nhất cho người thử, giữ nguyên từ lúc mở cho tới khi nộp production; mọi bản vá lên cùng track, `versionCode` tăng (ADR-E10). Người thử cài APK bản staging ngoài Play (ADR-E10 mục 7) **không** nằm trong track này và không tính vào 12 người × 14 ngày.
4. **Người thử:** mời **16–20 người** (dư so với 12), mỗi người một tài khoản Google, có máy Android thật ≥ Android 8 (minSdk 26, ADR-E01); opt-in **ngay trong ngày mở closed testing**. Kiểm số người đang tham gia hằng ngày; mốc kiểm ở ngày thứ 2 và thứ 8; dưới 14 người ⇒ mời bổ sung ngay.
5. **Cách đếm:** ngày 1 = ngày người thử opt-in, ngày 14 là ngày thứ 14 liên tục; nộp xin production sớm nhất ngay sau ngày 14, **không có ngày đệm**. Bộ đếm đứt (dưới 12 người) ⇒ báo chủ dự án ngay: ngày nộp trượt tương ứng (RISK-ATP-08, 09).
6. **Hồ sơ trước khi nộp production:** Data safety theo AC-F37.2, 37.5 và bảng hệ quả của ADR-E03, E05, E06, E09; nội dung AI (F-GD1-40 có trong app); App access: tài khoản email + mật khẩu đã xác minh sẵn, kèm tài khoản thứ hai để người duyệt thử xoá (AC-F37.6); đối tượng 18+, xếp hạng nội dung (AC-F37.8); không quảng cáo; target API theo ADR-E01 (AC-F37.7); câu trả lời đơn xin production dựa trên nhật ký phản hồi người thử.

## Consequences

- Tốt: khớp nguồn L0, mở được closed testing sớm; không phụ thuộc thủ tục pháp nhân.
- Phải chấp nhận: lịch nộp không có ngày đệm; cổng M2 phụ thuộc thời gian Google xét đơn (RISK-ATP-08).
- Phải chấp nhận: tài khoản gắn với cá nhân Sang — chuyển sang tổ chức sau này là thủ tục chuyển app riêng.

| Hệ / mục | Hệ quả |
|---|---|
| App | Bản prod lên closed testing ngay khi có khung ( đăng nhập + tạo chuyến đi); `RELEASE-GOOGLE-PLAY.md` §1 điền ngày kiểm chính sách |
| Backend | URL chính sách + trang xoá tài khoản công khai trước khi mở closed testing (F-GD1-36, 09 bản đầu); backend prod sống 24/7 trong thời gian Google xét đơn |
| Contract | Không đổi |
| Data safety | Khai lần đầu trước khi mở closed testing theo bản khung; cập nhật **trước** mỗi bản thêm SDK hoặc dữ liệu mới; rà toàn bộ ngay sau ngày thứ 14 của closed testing |

- Việc phát sinh: OQ-02 cập nhật trạng thái khi tài khoản xác minh xong; danh sách người thử + người giữ liên lạc (P1); DECISIONS một dòng khi Accepted.

## Câu hỏi mở

- OQ-02 (mở trong tracker): tài khoản Play + ≥12 người thử đã mời — ADR này đặt kế hoạch, Sang đóng khi xong.
- **Cần OQ mới:** tên gói (`applicationId`) và tên hiển thị trên Play — chốt trước khi tạo app, chủ P1.
- Q-19 (mở): nội dung chính sách quyền riêng tư đối chiếu nghị định — hạn trước khi nộp production.

## Revisit khi

- Google đổi yêu cầu closed testing cho tài khoản cá nhân trước khi nộp production.
- Bộ đếm 14 ngày đứt hoặc đơn xin production bị từ chối.
- Chủ dự án thành lập pháp nhân và muốn chuyển app sang tài khoản tổ chức.
