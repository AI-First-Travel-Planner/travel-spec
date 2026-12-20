# TASK-015 — Đăng xuất và dọn phiên thật từ Cài đặt

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h cho Flutter staging · **Session**: 1 phiên triển khai
**Chain**: none
**Dependencies**: TASK-012 (file) — lấy nền đồng bộ tài khoản và vòng đời phiên từ commit app xác định ở §2; TASK-004 (file) — giữ luồng chuyến đi hiện có khi đổi phiên; account-api v1.2 (contract) — dùng repository giả để kiểm thử.
**Parallel**: no — chung app.dart với TASK-004 và TASK-012, chung settings_screen.dart và repository Auth với TASK-012.
**Trạng thái**: Đã duyệt phạm vi Flutter staging · task-review PASS.

## 1. Mục đích & Phạm vi

Sang chốt “ok duyệt implement đi” sau bản đề xuất đăng xuất và dọn phiên. Người dùng xác nhận đăng xuất ở Cài đặt. App thu hồi token đang dùng trên staging khi liên lạc được với backend, đóng phiên Firebase trên máy, dọn trạng thái tài khoản cũ và trở về màn chào. Khi đăng nhập bằng tài khoản khác, app không hiển thị chuyến, hồ sơ hay yêu cầu còn chạy của tài khoản trước. Trường hợp phiên bị backend từ chối dùng cùng bước dọn phiên cục bộ và mở thông báo đăng nhập lại hiện có.

TASK-015 trong master plan còn ghi đồng bộ tuỳ chọn Cài đặt. Phạm vi đã duyệt của phiếu này là đăng xuất và dọn phiên. Đồng bộ tiền tệ, giao diện tối và thông báo (FR-TK-11/12), xoá tài khoản (TASK-013), dựng hàng đợi đồng bộ, đăng xuất mọi thiết bị và khôi phục chính xác màn đang sửa sau đăng nhập lại nằm ngoài phạm vi. Xem §11 cho phần PRD còn thiếu.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| docs/rd-spec/PRD.md v0.8 | F-09 / FR-TK-09, AC-TK-09.1–09.3; FR-TK-05, phần dẫn về RD-71f khi phiên hết hạn trong AC-TK-05.3 |
| docs/rd-spec/USERFLOW.md | UF-13, R-13.3; UF-00/R-00.2 cho phiên hết hạn |
| Design | specs/afp-design/app/pages/rd-39-cai-dat.md (RD-39o/p) và rd-71-dang-ky-dang-nhap.md (màn chào/RD-71f); đối chiếu export thường và @states trong exports/screens |
| Contract Flutter staging | specs/afp-ecosystem/api-contracts/account-api.md v1.2 §2.6 và registry.md tại spec 1bcd61468220797f6c16614ff236805491b4fabf; backend đã đối chiếu ở 1f362a7 |
| Contract RD tham chiếu | docs/rd-spec/api-contracts/account.md §2.9, §2.16. Kiểm tra phụ thuộc đăng ký/gỡ thiết bị theo §11 |
| Nền app | TASK-011 ở cd6f94f644853456ea441529410b071f8d3ff0fb; TASK-012 ở 10f627859981c1faa03fc64f039fc2ff5e6ceec9 trên nhánh app/feat/task-012-email-recovery |
| Kiến trúc | Giữ AuthRepository, IdentityClient, AccountScope, LaunchStore và LaunchPersistence. Kết thúc phiên qua seam Auth; không đưa SDK Firebase vào widget |

## 3. Yêu cầu chức năng

1. **FR-T015-1 · Xác nhận đăng xuất.** Nút Đăng xuất mở RD-39o. Huỷ giữ phiên. Xác nhận chỉ mở một thao tác. Nếu biết có thay đổi chưa gửi, báo trước và giữ dữ liệu; chưa gọi endpoint cho tới khi người dùng giải quyết thay đổi theo hành vi ở §11.
2. **FR-T015-2 · Đóng phiên thật.** Gọi AuthRepository.signOut() ở bản live khi người dùng xác nhận. Backend 200 hoặc 401 cho phép tiếp tục dọn phiên. Khi lỗi mạng hoặc backend trả lỗi khác, vẫn đóng phiên Firebase trên máy theo design RD-39. Phân biệt lỗi thu hồi từ xa với lỗi đóng phiên cục bộ. Chỉ báo đã đăng xuất khi dọn phiên trên máy thành công.
3. **FR-T015-3 · Dọn trạng thái phiên.** Ngăn thao tác Auth mới ghi vào phiên đang đóng. Vô hiệu kết quả bất đồng bộ của phiên cũ, đóng route riêng tư, xoá AccountScope và cờ/email của phiên trên LaunchStore, dọn dữ liệu đã tải và bộ nhớ thuộc tài khoản cũ. Không gửi yêu cầu xoá chuyến hoặc xoá tài khoản lên máy chủ. Giữ tuỳ chọn theo thiết bị và không thay đổi luồng dữ liệu giả của main_dev.dart.
4. **FR-T015-4 · Phiên đã hết hiệu lực.** Khi repository xác nhận 401 cuối cùng ở đường đọc tài khoản hoặc gửi lại thư đã có trong TASK-012, đóng phiên local và mở RD-71f. Với 403 ACCOUNT_NOT_REGISTERED và đổi ID tài khoản bất ngờ, phân biệt với token hết hạn và giữ đường điều hướng tài khoản đã có. Không gọi lại sign-out qua mạng chỉ để xử lý phiên đã invalid.

## 4. Giao diện & Trạng thái

| Trạng thái | Cài đặt RD-39o/p | Màn chào / RD-71f |
|---|---|---|
| Ban đầu | Hiện xác nhận với nội dung chuyến đã lưu vẫn còn sau khi đăng nhập lại. Có Huỷ và Đăng xuất | Màn chào khi chủ động đăng xuất, RD-71f khi phiên hết hiệu lực |
| Đang xử lý | Khoá gửi lặp và hiển thị tiến trình trong điểm xác nhận, giữ phản hồi rõ bằng chữ | Không mở màn riêng tư của phiên đang đóng |
| Có thay đổi chờ | Hiện cảnh báo theo design, cho quay lại xử lý dữ liệu | Giữ phiên và dữ liệu trong lúc người dùng xử lý |
| Mất mạng / lỗi | Nếu đã đóng phiên local, chuyển màn chào và phân biệt trạng thái thu hồi từ xa nếu cần thông báo. Nếu đóng Firebase thất bại, báo rõ và cho thử lại | Không báo hoàn tất khi chưa xác nhận việc đóng phiên local |
| Hoàn tất | RD-39p xác nhận đã đăng xuất theo design hiện có | Bấm Back không trở về Cài đặt hay màn dữ liệu cũ |

## 5. Giao diện tích hợp & Dữ liệu

| Endpoint | Request | Response |
|---|---|---|
| POST /api/app/v1/account/sign-out | Bearer ID token của phiên hiện tại. Không gửi body hoặc Idempotency-Key. Tái sử dụng AuthApi.signOut() | HTTP 200, envelope success/data, data.signedOutAt là chuỗi ISO UTC bắt buộc. HTTP 401 được coi là token không còn sử dụng được cho thao tác đăng xuất |

Firebase sign-out là thao tác local qua IdentityClient. Khi backend chấp nhận, phạm vi thu hồi là ID token được gửi, theo §2.6. Xử lý lỗi nội bộ theo Result/Failure đang dùng và phân biệt kết quả local với kết quả backend. Không lưu token để thử lại sau khi đã đóng phiên Firebase, không phát sinh endpoint khác.

## 5b. Data model & Migration

Không thêm schema hay package. App chỉ cập nhật trường phiên trong LaunchStore: signedIn, expired, email, verified, google. Cờ chủ động đăng xuất và phiên không hợp lệ phải có trạng thái có thể khôi phục đúng khi mở lại app, kể cả khi nhánh đóng phiên gặp lỗi. Xác minh theo LaunchPersistence hiện có và trên Android. Dọn dữ liệu tài khoản trong AppState/nguồn chuyến hiện có sau khi kiểm tra dữ liệu chưa gửi, giữ tuỳ chọn cấp thiết bị. Không thêm lưu trữ nháp hoặc hàng đợi trong phiếu này.

## 6. Quy tắc nghiệp vụ & Biên

- Chỉ gửi POST sau xác nhận. Không retry vòng lặp sau 401. Nếu phải thử lại do đóng local lỗi, thao tác không gây xóa dữ liệu người dùng trên server.
- Giới hạn thời gian chờ theo ApiClient hiện có. Nếu mất mạng, đóng phiên local sau khi nhận Failure. Trường hợp máy chủ chưa xác nhận thu hồi phải được thể hiện đúng trong test/nhật ký.
- Vô hiệu kết quả GET /me, gửi lại thư và dữ liệu account cũ khi bắt đầu đóng phiên. Tài khoản mới chỉ nhận state từ phiên mới. Nếu việc dọn local thất bại, xử lý rõ trạng thái thử lại và không giao nhầm dữ liệu cho tài khoản khác.
- Người dùng khác trên máy này không thấy dữ liệu phiên trước. Các chuyến đã lưu trên backend và phiên ở máy khác không bị ảnh hưởng. Bản dev giả giữ kịch bản và dữ liệu fixture hiện tại.
- Không nâng quyền, không log token, email, nội dung nháp hoặc body lỗi. Mọi chuỗi hiển thị qua tài nguyên l10n hiện có.

## 7. Xử lý lỗi

| Tình huống | Kết quả ứng dụng |
|---|---|
| 200, signedOutAt hợp lệ | Tiếp tục đóng phiên local và mở RD-39p khi hoàn tất |
| 401 ở endpoint sign-out, chẳng hạn AUTH_TOKEN_EXPIRED, AUTH_SESSION_REVOKED, AUTH_TOKEN_INVALID | Coi bước server đã hoàn tất cho phía app, tiếp tục đóng phiên local |
| Mất mạng/timeout, lỗi server, response sai shape/ngày | Vẫn thử đóng phiên local. Nếu thành công thì vào màn chào; không khẳng định backend đã thu hồi token |
| Firebase sign-out lỗi | Quy về Failure có thể thử lại, thoát trạng thái đang xử lý. Không báo RD-39p thành công; không mở phiên mới khi local sign-out chưa hoàn tất |
| GET /me hoặc gửi lại thư báo 401 cuối cùng | Xoá phiên local và mở RD-71f. Lỗi mạng ở hai API này giữ trạng thái đã biết của phiên hiện tại |

## 8. NFR liên quan

Chạm ≥48 dp, kiểm tra cỡ chữ 130% trong hộp xác nhận và thông báo, nút và tiến trình có nhãn phù hợp cho trình đọc màn hình. Token do SDK quản lý, không ghi vào LaunchStore, log hay bằng chứng test. Giữ kết quả bất đồng bộ thuộc đúng phiên. Dùng chuỗi tiếng Việt của app.

## 9. Acceptance Criteria (EARS)

- **AC-01.** WHEN người dùng Huỷ hộp xác nhận hoặc còn thay đổi chưa gửi đã nhận diện, THE SYSTEM SHALL giữ phiên và dữ liệu, không gửi POST. Với thay đổi chưa gửi, hiển thị cảnh báo đã duyệt.
- **AC-02.** WHEN người dùng xác nhận ở bản live và không còn thay đổi chờ, THE SYSTEM SHALL gửi đúng một POST sign-out cho mỗi thao tác, xử lý 200 và 401 theo contract, đóng phiên SDK và đi từ RD-39p về màn chào.
- **AC-03.** WHEN backend không liên lạc được, THE SYSTEM SHALL vẫn đóng phiên trên thiết bị nếu SDK thành công và không báo đã thu hồi từ xa. WHEN SDK không đóng được phiên, THE SYSTEM SHALL báo lỗi có thể thử lại và không báo thành công.
- **AC-04.** WHEN người dùng mở lại app hoặc đăng nhập tài khoản B sau khi A đã đăng xuất, THE SYSTEM SHALL giữ trạng thái đăng xuất qua mở lại và không hiển thị dữ liệu phiên A cho B, kể cả kết quả từ yêu cầu A đến muộn. Back không mở được route riêng tư cũ.
- **AC-05.** WHEN phiên đã mất hiệu lực qua đường Auth hiện có, THE SYSTEM SHALL mở RD-71f và dọn phiên local. WHEN dùng main_dev.dart, THE SYSTEM SHALL giữ hành vi đăng xuất giả hiện có.

## 10. Test Cases

| Case | Kiểm thử |
|---|---|
| TC-01 · AC-01/02 | Widget RD-39o: Huỷ và có dữ liệu chờ đều không gọi repository; xác nhận hợp lệ chỉ gọi một lần dù bấm lặp. Kiểm tra trạng thái chờ, RD-39p/màn chào và Back |
| TC-02 · AC-02/03 | Repository giả Dio/IdentityClient: POST đúng path, Bearer và không Idempotency-Key; 200 và 401 đều đóng SDK một lần. Timeout/5xx và malformed response vẫn thử đóng local. SDK lỗi thành Failure và thử lại được |
| TC-03 · AC-04 | Integration: đặt dữ liệu cho Account A, mở Settings và đăng xuất. Trả muộn GET /me hoặc email result của A sau khi đã đổi phiên. Mở lại với LaunchPersistence, đăng nhập B, kiểm tra route, AccountScope và bộ nhớ chuyến/hồ sơ của A không xuất hiện |
| TC-04 · AC-05 | Phiên hết hiệu lực qua 401, so với mất mạng khi resume. Dọn local ở trường hợp đầu, giữ phiên ở trường hợp sau. Chạy lại email recovery của TASK-012 và test mock Cài đặt |
| TC-05 · staging | Máy A đăng nhập rồi đăng xuất, đóng hẳn app và mở lại, thử Back và đăng nhập tài khoản B. Kiểm tra thiết bị B đang cùng tài khoản A vẫn đăng nhập nếu có thiết bị thứ hai. Kiểm tra mất mạng với dữ liệu thử. Chụp ảnh RD-39o/p và RD-71f đã che dữ liệu riêng, đối chiếu design |

Smoke này mở rộng SP-01 quanh vòng đời phiên, chưa có mã SP riêng trong TEST_PLAN. Chạy test đỏ trước code, sau đó flutter analyze, toàn bộ flutter test, build APK dev debug và check-android.

## 11. Giả định & Câu hỏi mở

- **Q1 · Dữ liệu chỉ có trên máy.** AppState hiện chứa chuyến và nháp trong bộ nhớ, gồm nội dung người dùng có thể đã tạo; chưa có nguồn đáng tin cậy phân biệt mọi bản sửa đã gửi với thay đổi chưa gửi, cũng chưa có chức năng gửi chuyến thật. RD-39 yêu cầu cho người dùng gửi trước khi đăng xuất. Sang duyệt giữ phiên và cho quay lại khi nhận diện thay đổi chưa gửi. Dùng trạng thái hiện có và đánh dấu các thao tác chỉnh sửa đã biết trong AppState. Không hiện nút gửi nếu chưa có API gửi chuyến. Nghiệm thu đăng xuất staging với tài khoản không có thay đổi đang chờ. Bỏ nháp chủ động và lưu nháp theo tài khoản qua lần mở app khác cần phiếu riêng.
- **Q2 · Thiết bị nhận thông báo.** RD account §2.9 gọi gỡ thiết bị §2.16 trước khi sign-out. Chưa thấy luồng đăng ký/gỡ thiết bị thông báo trong nền staging đang dùng. Phạm vi staging dùng endpoint sign-out đã pin, chưa gọi API gỡ thiết bị ngoài contract đang tiêu thụ. Cần nhiệm vụ tích hợp riêng khi có push thật.
- **Q3 · Phạm vi master plan.** Sang duyệt TASK-015 cho lát cắt đăng xuất/dọn phiên. GET/PATCH me/settings của bản RD, tuỳ chọn hiển thị/thông báo và khôi phục đúng màn chỉnh sửa sau hết hạn cần phiếu tiếp nối; không đánh dấu hoàn tất trọn FR-TK-05, FR-TK-11 hoặc FR-TK-12.
- Nhánh TASK-012 phải nằm trong lịch sử triển khai hoặc được tích hợp trước khi bắt đầu. Ghi commit app và spec được chọn vào nhật ký; chưa thay đổi gitlink khi viết nháp.

## 12. Files to Create/Modify

- lib/app/app.dart — sửa
- lib/app/app_state.dart — sửa
- lib/app/launch_store.dart — sửa
- lib/app/launch_persistence.dart — sửa nếu cần cho kiểm thử khôi phục phiên
- lib/core/l10n/strings.dart — sửa
- lib/core/firebase/firebase_identity_client.dart — sửa
- lib/features/auth/domain/auth_repository.dart — sửa
- lib/features/auth/data/auth_api.dart — bỏ đối số body rỗng ở POST sign-out để khớp contract staging
- lib/features/auth/data/remote_auth_repository.dart — sửa
- lib/features/auth/data/fake_auth_repository.dart — sửa
- lib/features/profile/presentation/settings_screen.dart — sửa
- test/features/auth/remote_auth_repository_test.dart — sửa
- test/features/auth/email_recovery_live_test.dart — sửa
- test/features/auth/session_sign_out_live_test.dart — tạo mới
- test/settings_screen_test.dart — sửa
- docs/progress/journal/2026-12-20-task-015-sign-out.md — tạo khi triển khai, dùng ngày thực tế

### Kết quả task-review

Bốn yêu cầu chức năng, một endpoint, hai màn đã có và 16 đường dẫn. PASS cho Flutter staging theo phạm vi đã duyệt. Q1 và Q3 đã chốt. Q2 và giới hạn khôi phục màn ghi rõ theo dõi tiếp.

Đã chạy task-collision.sh cho nhóm Must còn lại. lib/app/app.dart trùng với TASK-004 và TASK-012. Tám tệp khác trong Cài đặt, Auth, l10n và test trùng TASK-012. Thực hiện sau khi đã lấy nền TASK-012.
