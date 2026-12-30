# TASK-178: RD-36 Xin quyền xem ảnh và lưới ảnh trong app

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-177-quyen-anh (2/2)
**Dependencies**: TASK-177 (blocks) — tấm giải thích quyền, luồng "Chụp ảnh" mà ô đầu của lưới gọi lại · TASK-177 (file) — cùng sửa manifest, `check-android.sh`, tấm chọn ảnh · ADR-AP-03 sửa 30/12/2026, ADR-E10 sửa 30/12/2026 (cùng PR spec này)
**Parallel**: no — `blocks` bởi TASK-177; trùng `pubspec.yaml` với TASK-034, 035, 037, 038, 039, 040, 042, 043, 044, 152; `android/app/src/main/AndroidManifest.xml`, `scripts/ci/check-android.sh` với TASK-035, 044, 152, 177; `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 043, 094, 152, 162, 164; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 087, 094, 107, 162, 164, 165, 177; `test/me_screen_test.dart` với TASK-177; `.claude/rules/02-tech-stack.md` với TASK-034, 035, 040, 044, 152, 177; `docs/tech-stack-deps.md` với TASK-152, 177; sáu file ở `lib/core/shared/media/`, `lib/features/profile/`, `test/` với TASK-177 (đã kiểm bằng `task-collision.sh` 30/12/2026, chỉ kể phiếu chưa có mã ở `main`). File chung chỉ thêm dòng: phiếu vào sau rebase, sinh lại l10n
**Trạng thái**: Sang duyệt mockup, package `photo_manager` và cách tách phiếu 30/12/2026 (journal `travel-connect/docs/progress/journal/2026-12-30-quyen-may-anh-thu-vien.md`). `/task-review` độc lập: ba lượt NEEDS-FIX, mỗi lượt đã sửa; lượt ba (30/12/2026) còn một lỗi về nơi giữ ảnh nhỏ và ba góp ý nhỏ, đã sửa theo cách người chấm ghi là đủ để PASS, không chấm lại. Chưa build, chưa chạy máy thật. Quy trình cỡ L (rule 11): thêm package, manifest, quyền máy, Data safety.

## 1. Mục đích & Phạm vi

"Chọn từ thư viện" hiện mở trình chọn ảnh của Android nên app không xin quyền. Sang chốt app xin quyền xem ảnh rồi hiện lưới ảnh ngay trong app, đúng kiểu design gốc của RD-11, 28, 50, 54. Ai không cho quyền vẫn chọn được ảnh bằng trình chọn ảnh của Android.

**Trong phạm vi**
- Thêm `photo_manager`, khai ba quyền xem ảnh, nới danh sách quyền của `check-android.sh`.
- Tấm "Cho phép xem ảnh", tấm "Chọn ảnh" có lưới, áp cho ảnh đại diện (RD-36h).
- Mức "chỉ một số ảnh" của Android 14 trở lên.

**Ngoài phạm vi**
- Chọn nhiều ảnh, đánh số ảnh (RD-50), chọn theo album.
- Dùng lưới ở RD-11, 28, 50, 54: phiếu của từng màn.
- Video, ảnh động: ảnh động tải lên thành ảnh tĩnh như hiện nay.
- Khai quyền ảnh trên Play Console: việc của Sang khi nộp, ghi ở `RELEASE-GOOGLE-PLAY.md` mục 2.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-68: AC-KP-68.5 · FR-NN-87: AC-NN-87.1 (bỏ GPS), AC-NN-87.2 |
| FEATURE-LIST | F-68 (Should), F-87 |
| NFR | NFR-02, NFR-03, NFR-06, NFR-10, NFR-11 |
| ADR | ADR-AP-03 sửa 30/12/2026 phần (2) · ADR-E10 sửa 30/12/2026. Không có quyết định mới |
| Design | `afp-design/app/pages/rd-36-trang-ca-nhan.md` (RD-36h, Δ 30/12 TASK-178) · export `rd-36-trang-ca-nhan.png` (nền màn) · mockup Sang duyệt `travel-connect/spikes/design/rd-36-quyen-anh.html`, hàng "Chọn từ thư viện" |
| Contract CONSUME | Không gọi thêm endpoint nào |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-42, SP-35 |
| **Chain** | TASK-177 quyền máy ảnh → TASK-178 quyền xem ảnh, lưới ảnh. Google Play từ chối quyền ảnh thì chỉ gỡ phiếu này |

## 3. Yêu cầu chức năng

- **FR-T178-1 — Package và quyền.** Ghim `photo_manager: 3.13.0`, chỉ `lib/core/media/photo_library.dart` import. Manifest thêm `READ_MEDIA_IMAGES`, `READ_MEDIA_VISUAL_USER_SELECTED`; plugin tự khai `READ_EXTERNAL_STORAGE` tới SDK 32. `check-android.sh` cho phép đúng ba quyền này và báo lỗi nếu `READ_EXTERNAL_STORAGE` không có `maxSdkVersion="32"`. Script đang quét từng dòng nên bỏ sót thẻ quyền viết nhiều dòng (quyền có `maxSdkVersion` trong manifest gộp): sửa để gộp dòng trước khi quét.
- **FR-T178-2 — Mức quyền.** Seam trả một trong bốn mức: chưa hỏi, bị từ chối, một số ảnh, tất cả. Đọc mức thì không mở hộp nào. Chỉ xin quyền ảnh, không xin video và vị trí của ảnh.
- **FR-T178-3 — Đường đi khi bấm "Chọn từ thư viện".** Chưa hỏi: hiện tấm "Cho phép xem ảnh". Một số ảnh hoặc tất cả: hiện tấm "Chọn ảnh". Bị từ chối: mở trình chọn ảnh của Android, không hỏi lại. Trong tấm giải thích, "Tiếp tục" mở hộp của Android; "Chọn ảnh mà không cấp quyền" mở trình chọn ảnh và không tính là từ chối.
- **FR-T178-4 — Lưới ảnh.** Ba cột, ô đầu "Chụp ảnh" (đi theo luồng TASK-177), sau đó là ảnh trong máy, mới nhất trước. Sắp theo ngày thêm vào máy, giảm dần. Tải từng trang 60 ảnh khi cuộn, ảnh nhỏ 256 px; hết ảnh khi đã đọc đủ số trang tính từ tổng số ảnh, không dựa vào độ dài một trang vì plugin bỏ ảnh có tệp đã mất. Chạm một ảnh thì đóng tấm và tải lên ngay.
- **FR-T178-5 — Chỉ một số ảnh.** Trên lưới có "Bạn đang cho app xem {n} ảnh." và "Chọn thêm". "Chọn thêm" mở hộp chọn của Android, xong thì đọc lại mức quyền và danh sách. Mức quyền được đọc trước mỗi lần đọc danh sách; không còn quyền thì theo §6 mục 9.
- **FR-T178-6 — Tải ảnh đã chọn.** Lấy đường dẫn ảnh gốc, đưa vào đúng bước làm sạch, xin chữ ký, tải của TASK-151. Lõi thêm lối vào nhận đường dẫn có sẵn; dừng, thử lại, hoàn tác giữ như TASK-169. Lấy seam thư viện ảnh trước khi chờ làm sạch và dọn cache trước khi kiểm lượt còn hiệu lực, để dừng hoặc đóng trang giữa chừng vẫn dọn.

## 4. Giao diện & Trạng thái

Theo mockup đã duyệt. Component: `BottomSheet` (`showAppSheet`), `Button`. Trạng thái rỗng và lỗi dựng trong `photo_grid_sheet.dart` theo mockup (icon `AppIcons.image`, `AppIcons.warning`), vì `StateView` chỉ có một câu và một nút. Tấm lưới đặt ở `lib/core/shared/media/presentation/` để màn khác dùng lại; tấm chỉ trả kết quả, không biết ảnh đại diện.

| Trạng thái | Hiển thị |
|---|---|
| Chưa hỏi quyền | Tấm "Cho phép xem ảnh": câu giải thích, "Tiếp tục", "Chọn ảnh mà không cấp quyền" |
| Đang tải | Ô trống giữ chỗ, ô "Chụp ảnh" bấm được |
| Có ảnh | Lưới ba cột |
| Chỉ một số ảnh | Câu đếm, "Chọn thêm", lưới các ảnh đó |
| Chỉ một số ảnh nhưng còn 0 ảnh | Câu "Bạn đang cho app xem 0 ảnh." và "Chọn thêm", lưới chỉ có ô "Chụp ảnh" |
| Rỗng (cho xem tất cả) | "Chưa có ảnh nào trong máy", "Chụp một tấm để dùng làm ảnh đại diện.", nút "Chụp ảnh" |
| Lỗi đọc | "Không đọc được ảnh trong máy", "Thử lại, hoặc chọn bằng trình chọn ảnh của điện thoại.", nút "Thử lại", "Mở trình chọn ảnh" |
| Lỗi khi tải trang sau | Giữ ảnh đã có, ô cuối là nút "Thử lại" |
| Một ảnh nhỏ không đọc được | Ô nền xám, vẫn chạm được |
| Mất mạng | Lưới vẫn chạy vì ảnh ở trong máy; chọn xong thì báo mất mạng như TASK-169 |

Câu giải thích: "Travel Connect cần quyền xem ảnh để hiện ảnh trong máy ngay tại đây. Chỉ ảnh bạn chọn mới được tải lên."

Câu "Chụp một tấm để dùng làm ảnh đại diện." do màn gọi truyền vào. Mỗi ô ảnh đọc là "Ảnh {i}". Vùng chạm ≥ 48dp, chữ 130% không cắt ô "Chụp ảnh" và nút.

## 5. Giao diện tích hợp & Dữ liệu

n/a: không gọi API mới; tải ảnh đi qua lõi TASK-151, gắn ảnh như TASK-169.

Hàm của `photo_manager` 3.13.0 được dùng (đã đối chiếu mã nguồn bản này):

| Việc | Hàm |
|---|---|
| Đọc mức quyền | `PhotoManager.getPermissionState(requestOption:)` |
| Xin quyền | `PhotoManager.requestPermissionExtend(requestOption:)`, `AndroidPermission(type: RequestType.image, mediaLocation: false)` |
| Chọn thêm | `PhotoManager.presentLimited(type: RequestType.image)` |
| Danh sách | `PhotoManager.getAssetPathList(onlyAll: true, type: RequestType.image, filterOption: PMFilter.defaultValue())`, `getAssetListPaged`, `assetCountAsync`. Bộ lọc này sắp `date_added` giảm dần và không bỏ ảnh nào. Thiếu `filterOption` thì không có thứ tự; `FilterOptionGroup` thì bỏ mất ảnh chưa ghi kích thước |
| Ảnh nhỏ, ảnh gốc | `thumbnailDataWithSize`, `originFile` |
| Dọn tệp tạm | `PhotoManager.clearFileCache()` |

## 5b. Data model & Migration

- Chỉ thêm một cờ không nhạy cảm qua `FlagStore` (`shared_preferences`): khoá `photos.permissionDenied`, giá trị `1`. Ghi khi hộp của Android trả từ chối, hoặc khi đang ở lưới mà quyền không còn (§6 mục 9). Cờ theo máy, không theo tài khoản, không xoá khi đăng xuất.
- Android không cho phân biệt "chưa hỏi" với "đã từ chối", nên cần cờ này. Quyền thật luôn được đọc trước cờ: người dùng bật quyền trong Cài đặt thì lần sau có lưới ngay.
- Không migration. Không lưu danh sách ảnh, mã ảnh hay đường dẫn.

## 6. Quy tắc nghiệp vụ & Biên

1. Chỉ xin quyền khi người dùng bấm "Tiếp tục" hoặc "Chọn thêm".
2. Không mở được kho cờ: coi như chưa hỏi. Người dùng thấy lại tấm giải thích, không bị kẹt.
3. Đóng hộp của Android mà không chọn gì: Android coi là từ chối, app cũng vậy.
4. Tên, mã, đường dẫn ảnh chỉ ở bộ nhớ. Ảnh nhỏ do `photo_manager` ghi tạm trong cache riêng của app, dọn khi tấm đóng (mục 6). Tất cả không log, không đưa vào Crashlytics, không gửi đi. Chỉ ảnh được chạm mới tải lên.
5. Ảnh gốc luôn qua bước làm sạch (bỏ EXIF, GPS) của TASK-151. App không khai `ACCESS_MEDIA_LOCATION`.
6. Trên Android 10, `photo_manager` chép ảnh gốc vào cache của app: gọi `clearFileCache()` ngay khi bước làm sạch xong, dù được hay lỗi, để bản còn vị trí không nằm lại. Ảnh bị bỏ vì đóng tấm (mục 8) cũng dọn. Tấm lưới đóng mà không trả đường dẫn ảnh (đóng, "Chụp ảnh", "Mở trình chọn ảnh", mất quyền) thì cũng gọi, để ảnh nhỏ không nằm lại. Dọn ở mọi bản Android, vì ảnh nhỏ được lưu ở mọi bản. Tấm có trả đường dẫn thì không gọi lúc đóng, vì sẽ xoá mất tệp trước khi làm sạch. Đang có lượt khác làm sạch thì để lượt đó dọn. Bước làm sạch ảnh từ máy ảnh và trình chọn ảnh không gọi.
7. Không lấy được đường dẫn ảnh (ảnh vừa bị xoá, hỏng): ở lại tấm, hiện "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh.".
8. Chạm hai ảnh liền nhau: chỉ ảnh đầu được dùng. Đóng tấm khi đang lấy đường dẫn thì bỏ ảnh đó và dọn cache.
9. Quyền không còn khi tấm đang mở (bị thu, hoặc sau "Chọn thêm"): ghi cờ, đóng lưới, mở trình chọn ảnh của Android. Không hiện "Chưa có ảnh nào trong máy", vì thiếu quyền thì Android trả danh sách rỗng chứ không báo lỗi.
10. Kết quả đọc danh sách của lượt cũ về muộn sau "Chọn thêm" hoặc "Thử lại" thì bỏ.
11. Chạm đúp hoặc đóng màn khi đang đọc hay xin quyền: như TASK-177 §6 mục 5, không mở hai tấm, màn đã đóng thì dừng.

## 7. Xử lý lỗi

Không có mã lỗi mới của Backend. Lỗi tải và gắn ảnh giữ bảng ở TASK-169 §7.

| Nguồn | HTTP | Câu hiện | Nút |
|---|---|---|---|
| Đọc quyền lỗi | — | Coi như bị từ chối, mở trình chọn ảnh của Android | Không |
| Đọc danh sách lỗi | — | "Không đọc được ảnh trong máy" | Thử lại · Mở trình chọn ảnh |
| Không có đường dẫn ảnh | — | "Ảnh này không dùng được ở đây. Hãy chọn lại ảnh." | Chọn ảnh khác ngay trên lưới |
| Trình chọn ảnh của Android lỗi | — | "Không mở được thư viện hoặc máy ảnh." | Chọn ảnh khác |

## 8. NFR liên quan

- NFR-06: xin đúng lúc bấm, có giải thích, từ chối vẫn đổi được ảnh. NFR-02, NFR-03: §6 mục 4, 5.
- NFR-10: đủ trạng thái ở §4. NFR-11: vùng chạm, chữ 130%, trình đọc màn hình.
- Google Play: phải khai lý do dùng `READ_MEDIA_IMAGES` trước khi bản có phiếu này lên bất kỳ track nào; có thể bị từ chối. Data safety vẫn là "Ảnh", tuỳ chọn, như TASK-169: ảnh chỉ xem trong máy không phải dữ liệu thu thập, soát lại định nghĩa của Play khi khai.

## 9. Acceptance Criteria (EARS)

- **AC-T178-1** — WHEN người dùng bấm "Chọn từ thư viện" lần đầu, THE SYSTEM SHALL hiện tấm "Cho phép xem ảnh" trước khi Android hỏi.
- **AC-T178-2** — WHEN người dùng cho xem tất cả hoặc một số ảnh, THE SYSTEM SHALL hiện lưới đúng các ảnh được phép xem, mới nhất trước.
- **AC-T178-3** — IF người dùng từ chối, THEN THE SYSTEM SHALL mở trình chọn ảnh của Android, và những lần sau mở thẳng mà không hỏi lại.
- **AC-T178-4** — WHEN người dùng chọn "Chọn ảnh mà không cấp quyền", THE SYSTEM SHALL mở trình chọn ảnh của Android và không xin quyền.
- **AC-T178-5** — WHILE người dùng chỉ cho xem một số ảnh, THE SYSTEM SHALL hiện số ảnh đó và nút "Chọn thêm".
- **AC-T178-6** — WHEN người dùng chạm một ảnh, THE SYSTEM SHALL bỏ EXIF, GPS rồi tải ảnh đó lên và đặt làm ảnh đại diện như TASK-169.
- **AC-T178-7** — IF không đọc được ảnh trong máy, THEN THE SYSTEM SHALL cho thử lại hoặc mở trình chọn ảnh của Android.
- **AC-T178-8** — THE SYSTEM SHALL không khai quyền video, âm thanh, vị trí của ảnh hay ghi bộ nhớ trong manifest gộp.

## 10. Test Cases

Cỡ L: `test(TASK-178)` đỏ trước `feat(TASK-178)`.

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T178-1 | core/media | Plugin trả từ chối và chưa có cờ; từ chối và có cờ; `limited`; `authorized`; ném lỗi | Chưa hỏi; bị từ chối; một số ảnh; tất cả; bị từ chối |
| TC-T178-2 | core/media | Xin quyền bị từ chối; được phép; có cờ nhưng quyền đã bật trong Cài đặt; không mở được kho cờ | Ghi cờ; không ghi cờ; tất cả; chưa hỏi |
| TC-T178-3 | core/media | Tham số xin quyền; tham số đọc danh sách | Chỉ `RequestType.image`, `mediaLocation: false`; sắp `date_added` giảm dần, không có điều kiện kích thước hay ngày |
| TC-T178-4 | widget (lưới) | Đang tải; 130 ảnh rồi cuộn hết; trang đầu chỉ trả 58 ảnh; máy không có ảnh; một ảnh nhỏ không đọc được | Ô giữ chỗ; tải ba trang 60, 60, 10, không trùng, đúng thứ tự; vẫn tải trang sau; trạng thái rỗng; ô nền xám, chạm được |
| TC-T178-5 | widget (lưới) | Trang đầu lỗi rồi "Thử lại"; trang hai lỗi; "Mở trình chọn ảnh" | Có lưới; ảnh trang đầu còn, ô cuối "Thử lại"; trả kết quả "trình chọn ảnh" |
| TC-T178-6 | widget (lưới) | Một số ảnh: 4 ảnh, "Chọn thêm" thành 6; còn 0 ảnh | "Bạn đang cho app xem 4 ảnh." rồi 6; câu 0 ảnh và nút còn đó |
| TC-T178-7 | widget (lưới) | Chạm ảnh; chạm nhanh hai ảnh; ảnh không có đường dẫn; ô "Chụp ảnh"; đóng tấm không chọn; đóng tấm khi đang lấy đường dẫn | Trả đường dẫn, tấm không gọi dọn cache; chỉ ảnh đầu; ở lại, có câu báo; trả kết quả "chụp ảnh", dọn cache một lần; dọn một lần; không trả ảnh, dọn một lần sau khi có đường dẫn |
| TC-T178-8 | widget (lưới) | Lượt đọc cũ về sau "Chọn thêm"; quyền không còn sau "Chọn thêm"; quyền không còn khi tải trang sau | Danh sách mới không bị ghi đè; hai ca sau trả kết quả "trình chọn ảnh", có ghi cờ, không hiện trạng thái rỗng |
| TC-T178-9 | widget (RD-36) | Chưa hỏi → "Tiếp tục" → cho phép → chạm ảnh | Tấm giải thích, lưới, "Đang tải ảnh lên", đúng đường dẫn vào bước làm sạch |
| TC-T178-10 | widget (RD-36) | "Tiếp tục" → từ chối; bấm lại; "Chọn ảnh mà không cấp quyền" rồi bấm lại | Mở trình chọn ảnh; mở thẳng, không xin quyền; mở trình chọn ảnh, lần sau vẫn có tấm giải thích |
| TC-T178-11 | widget (RD-36) | Ô "Chụp ảnh" khi chưa có quyền máy ảnh; bấm đúp "Chọn từ thư viện" khi đang đọc quyền; đóng màn khi đang đọc quyền | Tấm "Cho phép dùng máy ảnh" của TASK-177; chỉ một tấm; không mở tấm, không ném lỗi |
| TC-T178-12 | state | Tải từ đường dẫn: thành công; dừng; mất mạng rồi thử lại; làm sạch lỗi; đóng Trang cá nhân khi đang làm sạch | Cùng thứ tự bước như TASK-169; không gọi `PUT`; không mở lại lưới; báo lỗi như TASK-169; không tải lên, không ném lỗi. Mọi ca gọi dọn cache đúng một lần, sau bước làm sạch |
| TC-T178-13 | widget | 360 × 780, chữ 130%: tấm giải thích, lưới, lỗi | Không tràn, nút không bị cắt, vùng chạm ≥ 48dp |
| TC-T178-14 | android | Đọc `AndroidManifest.xml` | Có `READ_MEDIA_IMAGES`, `READ_MEDIA_VISUAL_USER_SELECTED`; không có `READ_MEDIA_VIDEO`, `ACCESS_MEDIA_LOCATION` |
| TC-T178-15 | build | Build debug và release, `check-android.sh` cho từng bản; ca âm: chạy script trên manifest thử có `READ_EXTERNAL_STORAGE` viết nhiều dòng thiếu `maxSdkVersion`, và có `READ_MEDIA_VIDEO` viết nhiều dòng | Đạt; `READ_EXTERNAL_STORAGE` có `maxSdkVersion="32"`; R8 không lỗi; hai ca âm đều đỏ và in đúng tên quyền vi phạm (thay tạm manifest gộp của `devDebug`, build lại sau khi thử) |

TC-1 → 3 ở `photo_library_test.dart`; TC-4 → 8, 13 ở `photo_grid_sheet_test.dart`; TC-9 → 11 ở `me_screen_test.dart`; TC-12 ở `avatar_controller_test.dart`; TC-14 ở `media_permissions_test.dart`.

**Test cũ phải chỉnh phần dựng, không đổi kỳ vọng:** `me_screen_test.dart` và `edit_sheet_test.dart` gắn thêm `FakePhotoLibrary`, mặc định là đã bị từ chối quyền, nên bấm "Chọn từ thư viện" vẫn mở trình chọn ảnh như cũ.

SP-42 chạy trên máy thật, staging.

## 11. Giả định & Câu hỏi mở

- **Rủi ro chính:** Google Play chỉ cho giữ `READ_MEDIA_IMAGES` khi trình chọn ảnh của hệ thống không đủ dùng (https://support.google.com/googleplay/android-developer/answer/14115180, đọc 30/12/2026). Ảnh đại diện một mình là lý do yếu. Sang đã biết và chốt làm; bị từ chối thì gỡ phiếu này, app quay về trình chọn ảnh của Android.
- A1: `photo_manager` 3.13.0 phát hành 29/12/2026, còn rất mới. Trước khi ghim: build debug và release, soi manifest gộp, đọc LICENSE trong pub cache, kiểm Glide 4.16.0 và `exifinterface` 1.4.2 mà plugin kéo theo không đụng SDK bản đồ. Không đạt thì dừng, báo Sang; lùi về 3.12.0 (09/08/2026) phải đối chiếu lại bảng hàm ở §5 và sửa số bản trong ADR-AP-03.
- A2: Android có thể ghi "ảnh và video" trong hộp hỏi dù app chỉ xin ảnh. Chữ này app không đổi được.
- A3: Android 13 trở xuống không có mức "một số ảnh"; nút "Chọn thêm" không hiện.
- A4: ảnh chỉ ở trên mây (Google Photos chưa tải về) không có trong lưới. Người dùng muốn lấy các ảnh đó thì dùng trình chọn ảnh; nhưng khi đã cho quyền, tấm "Chọn ảnh" chỉ có nút này ở trạng thái lỗi. Mockup đã duyệt vẽ như vậy; thêm nút thường trực là đổi design, chờ có phản hồi.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa
- `pubspec.lock` — sửa
- `android/app/src/main/AndroidManifest.xml` — sửa
- `scripts/ci/check-android.sh` — sửa
- `lib/core/media/photo_library.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/shared/media/state/photo_grid_controller.dart` — tạo mới
- `lib/core/shared/media/state/media_upload_controller.dart` — sửa
- `lib/core/shared/media/presentation/photo_grid_sheet.dart` — tạo mới
- `lib/core/shared/media/presentation/media_permission_sheet.dart` — sửa
- `lib/features/profile/state/avatar_controller.dart` — sửa
- `lib/features/profile/presentation/sheets/photo_sheet.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/support/fake_photo_library.dart` — tạo mới
- `test/core/media/photo_library_test.dart` — tạo mới
- `test/core/shared/media/photo_grid_sheet_test.dart` — tạo mới
- `test/features/profile/state/avatar_controller_test.dart` — sửa (thêm ca)
- `test/features/profile/presentation/edit_sheet_test.dart` — sửa (phần dựng)
- `test/me_screen_test.dart` — sửa (thêm ca)
- `test/android/media_permissions_test.dart` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `docs/tech-stack-deps.md` — sửa
