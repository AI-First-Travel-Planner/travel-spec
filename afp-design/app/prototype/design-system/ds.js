/* Trang design system: danh mục component và dữ liệu hiển thị. Số tiền, giờ, quán là dữ liệu minh hoạ. */
/* Danh mục: [tên, nhóm, mốc, html, ghi chú dùng] */
const C = [
  ['Button', 'act', 'M1', `<div class="rowx">${btn('Chọn phương án này')}${btn('Tạo lại', 'tonal')}${btn('Quay lại so sánh', 'secondary')}${btn('Bỏ qua', 'text')}${btn('Xoá chuyến', 'destructive')}</div><div class="rowx">${btn('Nhấn giữ', 'primary is-pressed')}${btn('Đang focus', 'primary is-focus')}${btn('<span class="spin"></span>Đang lưu…', 'primary busy', 'aria-busy="true"')}${btn('Không bấm được', 'primary', 'disabled')}</div>`, 'Mỗi màn một nút chính. Nút đỏ chỉ dùng cho việc xoá.'],
  ['IconButton', 'act', 'M1', `<div class="rowx"><button type="button" class="iconbtn" aria-label="Thêm thao tác">${I('more')}</button><button type="button" class="iconbtn is-focus" aria-label="Lưu địa điểm">${I('bookmark')}</button><span style="${ph('vungtau')};background-size:cover;border-radius:12px;padding:12px;line-height:0"><button type="button" class="iconbtn on-photo" aria-label="Quay lại">${I('back')}</button></span></div>`, 'Trên ảnh luôn có nền trắng.'],
  ['TextField', 'inp', 'M1', `<div class="g2">${tf('Tên khoản chi', 'Ăn tối', '', '', '', 'f1')}${tf('Email', 'ban@vidu.vn', 'focus', '', '', 'f2')}${tf('Email', 'ban@vidu', 'error', 'Email không đúng định dạng.', '', 'f3')}${tf('Email đăng nhập', 'ban@vidu.vn', 'disabled', 'Không đổi được email.', '', 'f4')}</div>`, 'Thường, đang nhập, lỗi, khoá. Lỗi nằm ngay dưới trường, kèm icon.'],
  ['MoneyField', 'inp', 'M1', tf('Ngân sách cả chuyến', '5.000.000', '', '', 'đ', 'f5'), 'Tự chèn dấu chấm khi gõ.'],
  ['OtpField', 'inp', 'M1', `<div class="otp" role="group" aria-label="Mã OTP 6 số">${[4, 1, 9, '', '', ''].map((x, i) => `<input inputmode="numeric" maxlength="1" value="${x}" aria-label="Số thứ ${i + 1}">`).join('')}</div><p class="help">Gửi lại mã sau 0:42</p>`, 'Chỉ dùng cho trang web xoá tài khoản. App đăng nhập bằng email, không có OTP.'],
  ['DateRangePicker', 'inp', 'M1', `<div data-dates></div>`, 'Bấm thử. Chọn ngày đi xong, lịch chuyển sang ngày về. Trong app, lịch mở từ dưới lên. Ngày đã qua không chọn được; đi về trong ngày thì bấm cùng một ngày hai lần. Tối đa 14 ngày.'],
  ['TimeField', 'inp', 'M1', `<div class="gap">${[['Giờ đi ngày đầu', '07:00', 'f6'], ['Giờ về ngày cuối', '18:00', 'f7']].map(x => `<div class="field"><label for="${x[2]}">${x[0]}</label><div class="fbox">${I('schedule')}<input id="${x[2]}" value="${x[1]}"></div></div>`).join('')}</div>`, 'Bấm mở bảng chọn giờ của Material.'],
  ['NumberStepper', 'inp', 'M1', `<div class="stepper"><span class="t-label">Số người</span><div><button type="button" class="iconbtn" data-step="-1" aria-label="Bớt một người">${I('remove')}</button><output>2</output><button type="button" class="iconbtn" data-step="1" aria-label="Thêm một người">${I('add')}</button></div></div>`, 'Từ 1 đến 20. Không điền sẵn khi tạo chuyến mới; để trống thì chi phí ghi "Tạm tính 1 người".'],
  ['ChipGroup', 'inp', 'M1', `<div class="chips" data-toggle>${['Biển', 'Ẩm thực', 'Văn hoá và lịch sử', 'Thiên nhiên'].map((x, i) => `<button type="button" class="chip" aria-pressed="${i < 2}">${i < 2 ? I('check', 's') : ''}${x}</button>`).join('')}</div>`, 'Đang chọn có cả viền đậm và dấu tích.'],
  ['DestinationCard', 'inp', 'M1', `<div class="dest" data-radio>${[['danang', 'Đà Nẵng'], ['hoian', 'Hội An'], ['vungtau', 'Vũng Tàu']].map((x, i) => `<button type="button" aria-pressed="${!i}" style="${ph(x[0])}"><span>${x[1]}</span></button>`).join('')}</div>`, 'Điểm đến bất kỳ ở Việt Nam. Nơi chưa có ảnh thì nền xanh và nhân vật. Biểu mẫu cho chọn 1 đến 5 nơi, thẻ đã chọn có số thứ tự.'],
  ['Checkbox', 'inp', 'M1', `<label class="check"><input type="checkbox" checked><span>Tôi đủ 18 tuổi, đồng ý Điều khoản sử dụng và việc xử lý dữ liệu cá nhân theo Chính sách quyền riêng tư.</span></label>`, 'Trong app, ô đồng ý không bao giờ tích sẵn.'],
  ['Switch', 'inp', 'M3', `<label class="switchrow"><span>Nhắc lịch trước 30 phút</span><input type="checkbox" class="switch" role="switch" checked></label><label class="switchrow"><span>Theo dõi vị trí khi đang mở app</span><input type="checkbox" class="switch" role="switch"></label>`, 'Mặc định tắt. Bật lần đầu mới xin quyền.'],
  ['SearchField', 'inp', 'M1', `<div class="fbox">${I('search')}<input aria-label="Tìm địa điểm" placeholder="Tìm trong Vũng Tàu"></div>`, 'Dùng ở Tìm nơi đến, Chọn địa điểm và trang quản trị.'],
  ['RatingInput', 'inp', 'M3', `<div class="stars" data-stars role="group" aria-label="Chấm sao">${[1, 2, 3, 4, 5].map(i => `<button type="button" class="iconbtn ${i < 5 ? 'on' : ''}" aria-label="${i} sao">${I('star')}</button>`).join('')}</div>`, 'Chỉ mình người dùng thấy. Chờ backend.'],
  ['AppBar', 'nav', 'M1', `<div class="bars">${[['Màn cấp đầu', TOP.head('Sắp đi Vũng Tàu rồi!', 'Chào buổi sáng', 'Minh Anh')], ['Màn con', appbar('Chọn một phương án', 'Vũng Tàu, 3 ngày, 2 người')], ['Màn của chuyến đi', photobar('vungtau', 'Vũng Tàu', 'T6, 18/12/2026 đến CN, 20/12/2026', moreBtn)]].map(([n, x], i) => `<div><div class="scr" tabindex="0" role="region" aria-label="${n}, cuộn thử">${x}<div class="${i === 2 ? 'over ' : ''}fill"><i></i><i></i><i></i><i></i></div></div><b>${n}</b></div>`).join('')}</div>`, 'Cuộn thử từng khung. Thanh hoà vào nền, khi cuộn mới có nền trắng và tên màn. Màu xanh để dành cho nút bấm. Ảnh là ảnh điểm đến có sẵn trong app.'],
  ['BottomNav', 'nav', 'M1', `<div style="padding-top:34px">${nav()}</div>`, 'Năm mục từ M1, AI ở giữa. Nền xanh nhạt trượt theo mục đang chọn. Khe quanh nút AI đều 7. Nút AI mở biểu mẫu chuyến đi; mở phần trò chuyện khi backend có.'],
  ['DayTabs', 'nav', 'M1', dayTabs, 'Trượt ngang khi chuyến dài hơn màn.'],
  ['Tabs', 'nav', 'M1', tabs, 'M3 thêm tab Chi tiêu.'],
  ['ListRow', 'nav', 'M1', `<button type="button" class="listrow">${I('info')}<span>Thông tin ứng dụng</span>${I('arrowRight')}</button><button type="button" class="listrow">${I('hotel')}<span>Trang đặt chỗ của khách sạn</span>${I('openInNew', 's')}</button>`, 'Mở ra ngoài app thì có icon mũi tên ra.'],
  ['Banner', 'fb', 'M1', `<div class="gap"><div class="banner">${I('info')}<div>Dữ liệu địa điểm cập nhật hằng tháng.</div></div><div class="banner warning">${I('warning')}<div>Lịch trình chưa khớp với ngày đi mới.<br><button type="button" class="linkbtn">Tạo lại lịch trình</button></div></div><div class="banner error">${I('error')}<div>Không tạo được lịch trình vì mất mạng. Thông tin bạn nhập vẫn còn.</div></div><div class="banner success">${I('check')}<div>Đã liên kết tài khoản Google.</div></div></div>`, 'Cảnh báo không chặn người dùng.'],
  ['Snackbar', 'fb', 'M1', `<div class="snackbar"><span>Chưa lưu được thay đổi.</span><button type="button">Thử lại</button></div>`, 'Nằm trên thanh điều hướng.'],
  ['Dialog', 'fb', 'M1', `<div class="dialog"><h3 class="t-title-lg">Xoá chuyến Vũng Tàu?</h3><p class="t-body">Lịch trình của chuyến sẽ mất. Không lấy lại được.</p><div class="acts">${btn('Giữ lại', 'text')}${btn('Xoá chuyến', 'destructive')}</div></div>`, 'Nút nói đúng việc sẽ xảy ra.'],
  ['BottomSheet', 'fb', 'M1', `<div class="sheet"><h3 class="t-title-lg">Đến Công viên Bãi Trước</h3>${[['car', 'Taxi hoặc xe công nghệ', '9 phút'], ['pin', 'Quãng đường', '2,1 km']].map(x => `<div class="listrow">${I(x[0])}<span>${x[1]}</span><span class="sec t-body-sm" style="flex:none">${x[2]}</span></div>`).join('')}</div>`, 'Cho panel và việc sửa nhanh.'],
  ['StateView', 'fb', 'M1', `<div class="states">${['loading', 'empty', 'error', 'offline'].map(k => `<div>${state(k)}</div>`).join('')}</div>`, 'Màn nào lấy dữ liệu từ máy chủ cũng có đủ bốn trạng thái.'],
  ['TripCard', 'tr', 'M1', `<div class="g2"><div>${TOP.hero(TOP.first)}</div><div class="gap" style="align-content:start">${TOP.row('danang', 'Đà Nẵng, Hội An', 'Có phương án, chưa chọn', 'data-x')}${TOP.row('dalat', 'Đà Lạt', 'T7, 12/09/2026 đến CN, 13/09/2026')}</div></div>`, 'Tên chuyến là các điểm đến theo thứ tự, ảnh là ảnh điểm đến. Thẻ lớn cho chuyến gần nhất, dòng nhỏ cho bản nháp và chuyến đã qua.'],
  ['PlaceTile', 'tr', 'M1', `<div class="rowx">${[1, 3, 5].map(TOP.tile).join('')}</div>`, 'Khung theo loại địa điểm và tên. Backend chưa có ảnh địa điểm, không mượn ảnh nơi khác. Chưa có điểm đánh giá thì ẩn.'],
  ['Avatar', 'nav', 'M1', `<div class="rowx">${TOP.avatar('lg')}${TOP.avatar()}<span class="avatar">MA</span></div>`, 'Hình vẽ mặc định cho mọi tài khoản vì backend chưa có ảnh đại diện và tên. Chữ cái đầu tên chỉ dùng trong danh sách nhóm, chờ backend.'],
  ['TripStatus', 'tr', 'M1', `<div class="rowx">${Object.keys(st).map(status).join('')}</div>`, 'Bốn trạng thái của chuyến, thêm hai trạng thái của lần tạo.'],
  ['ActivityRow', 'tr', 'M1', dayList(), 'Nét liền vì đây là lịch đã chọn. Cảnh báo nằm ngay trong dòng. Thứ tự theo giờ bắt đầu.'],
  ['LegRow', 'tr', 'M1', `<div>${leg('car', '9 phút, 2,1 km')}${leg('walk', '12 phút ' + est)}${leg('car', 'chưa xác định')}</div>`, 'Số tính gần đúng thì gắn "ước tính". Thiếu thời gian thì ghi "chưa xác định". Không có tuyến thì không vẽ đường trên bản đồ. Chỉ xem, không đổi được phương tiện từng chặng.'],
  ['PlaceRow', 'tr', 'M1', `<div class="gap"><div class="place">${thi('landscape')}<div><h4 class="t-title-md">Công viên Bãi Trước</h4><p class="t-body-sm sec">Tham quan, giá chưa xác định</p></div>${btn('Thêm', 'tonal', 'aria-label="Thêm Công viên Bãi Trước vào lịch"')}</div><div class="place">${thi('restaurant')}<div><h4 class="t-title-md">Quán bánh khọt</h4><p class="t-body-sm sec">Ăn uống, 60.000 đ mỗi người ${est}</p></div></div></div>`, 'Icon theo loại địa điểm. Thiếu giá thì ghi "chưa xác định".'],
  ['PlaceDetail', 'tr', 'M1', `<div class="sheet"><div style="height:96px;border-radius:16px;background:var(--color-primary-container);display:grid;place-items:center">${thi('landscape')}</div><h3 class="t-title-lg" style="margin-top:12px">Công viên Bãi Trước</h3><p class="t-body sec" style="margin:4px 0 12px">Tham quan, Biển</p><div class="cost"><div class="r"><span>${I('schedule', 's')}Giờ mở cửa</span><span>chưa xác định</span></div><div class="r"><span>${I('ticket', 's')}Vé</span><span>chưa xác định</span></div></div>${warn('Chưa rõ giờ mở cửa, kiểm trước khi đi')}<p class="src" style="margin:8px 0 12px">Nguồn: OpenStreetMap, cập nhật 01/12/2026</p>${btn('Mở trang của nơi này ' + I('openInNew', 's'), 'secondary block')}</div>`, 'Luôn ghi nguồn và ngày cập nhật. 0 đ chỉ khi nguồn xác nhận miễn phí. Ảnh, mô tả, địa chỉ chờ backend.'],
  ['CostSummary', 'tr', 'M1', cost, 'Sáu nhóm: di chuyển, nơi ở, ăn uống, vé tham quan, gửi xe, dự phòng. Nhóm thiếu giá ghi "chưa đủ" hoặc "chưa xác định" và có trong khối "Chưa gồm".'],
  ['MapView', 'tr', 'M1', map(260), 'Ghim đánh số, màu theo ngày, từ ngày 8 màu lặp lại. Chặng không có tuyến thì không vẽ đường.'],
  ['WeatherDay', 'tr', 'M3', `<div class="rowx"><span class="weather">${I('sun')}T6, nắng, 29°</span><span class="weather">${I('cloud')}T7, mưa, 26°</span></div><div class="proposal" style="margin-top:12px">${aimark()}<p style="margin:8px 0">Chiều T7 có mưa. Đổi Công viên Bãi Trước sang một hoạt động trong nhà?</p><div class="rowx">${btn('Xem hoạt động thay thế', 'tonal')}${btn('Giữ nguyên', 'text')}</div></div>`, 'App chỉ gợi ý, không tự đổi lịch. Chờ backend.'],
  ['ExpenseRow', 'tr', 'M3', `<div class="cost"><div class="r"><span><span class="avatar">MA</span>Ăn tối, Minh Anh trả</span><b>480.000 đ</b></div><div class="r"><span><span class="avatar">TH</span>Vé, Thu Hà trả</span><b>100.000 đ</b></div></div><div class="budget" style="margin-top:12px"><i style="width:42%"></i></div><p class="t-body-sm sec" style="margin-top:6px">Đã chi 2.100.000 đ trên 5.000.000 đ</p>`, 'Vượt ngân sách thì thanh đổi màu kèm dòng cảnh báo.'],
  ['Members', 'tr', 'M3', `<div class="rowx" style="justify-content:space-between"><div class="avatars"><span class="avatar">MA</span><span class="avatar">TH</span><span class="avatar">QB</span></div>${btn(I('share', 's') + 'Gửi lời mời', 'tonal')}</div>`, 'Thành viên là tài khoản đã tham gia chuyến.'],
  ['PostCard', 'tr', 'M3', `<article class="trip"><div class="ph" style="${ph('mykhe')}"></div><div class="bd"><h3 class="t-title-md">3 ngày ở Đà Nẵng cùng gia đình</h3><p class="t-body-sm sec">Thu Hà, 3 ngày</p><div class="rowx" style="justify-content:space-between">${btn('Xem lịch trình', 'tonal')}<button type="button" class="iconbtn" aria-label="Báo cáo bài đăng">${I('flag')}</button></div></div></article>`, 'Bài của người dùng không mang dấu AI.'],
  ['AskBar', 'ai', 'M1', TOP.ask, 'Chưa màn nào dùng: Trang chủ dùng thanh Trợ lý AI màu xanh. Giữ lại cho phần trò chuyện với AI khi backend có.'],
  ['AiMark', 'ai', 'M1', `<div class="rowx">${aimark()}<span class="aidisc" style="margin:0">${HAT}</span></div>`, 'Chỉ gắn cho đề xuất đang chờ bạn quyết.'],
  ['Mascot', 'ai', 'M1', `<div class="moods">${[['hi', 'Chào'], ['think', 'Đang nghĩ'], ['happy', 'Xong việc'], ['oops', 'Có lỗi'], ['sleep', 'Mất mạng']].map(x => `<button type="button" data-mood>${mascot(x[0])}${x[1]}</button>`).join('')}</div>`, 'Bấm để xem lại. Chỉ lặp khi đang chờ AI, còn lại chạy một lần rồi đứng yên.'],
  ['PlanCard', 'ai', 'M1', `<div data-plans class="gap">${P.map((p, i) => plan(...p, i === 1)).join('')}</div>`, 'Một đến ba thẻ theo thứ hạng trả về. Nét đứt là đề xuất, nét liền là đã chọn. Mỗi thẻ có ba nơi tham quan đầu tiên, tổng tiền, nơi ở và nhãn thiếu dữ liệu. Không có tên mức, không có lý do. Bấm thử một thẻ.'],
  ['PlanOverBudget', 'ai', 'M1', plan('Phương án 1', '5.350.000', 'Chưa có phương án đạt mọi điều kiện. Đây là phương án gần nhất.', 107, 0, 1), 'Khi vượt ngân sách hoặc chỉ có phương án thay thế. Vẫn chọn được.'],
  ['GeneratingProgress', 'ai', 'M1', gen, 'Nhân vật nhún nhảy đi dọc tuyến đường. Máy tắt hiệu ứng thì đứng yên.'],
  ['DecisionBar', 'ai', 'M1', `<div class="delta"><span>So sánh</span><span class="sec">Hiện tại</span><b>Lịch mới</b><span>Chi phí</span><span class="sec">3.960.000 đ</span><b>3.420.000 đ</b><span>Di chuyển</span><span class="sec">2 giờ 10</span><b>1 giờ 35</b></div><div class="decidebar" style="margin:12px -16px -16px">${btn('Giữ lịch hiện tại', 'secondary')}${btn('Dùng lịch mới')}</div>`, 'Hai nút ngang cỡ: giữ lịch cũ là lựa chọn bình thường.'],
  ['OptimizeOptions', 'ai', 'M2', `<div class="chips" data-radio><button type="button" class="chip" aria-pressed="false">${I('wallet', 's')}Rẻ hơn</button><button type="button" class="chip" aria-pressed="true">${I('pin', 's')}Gần hơn</button></div>`, 'Hai hướng tối ưu theo FL2-44. Chờ backend.'],
  ['ReportContent', 'ai', 'M2', `<div class="field"><label for="rp">Phương án này có gì chưa phù hợp?</label><div class="fbox"><textarea id="rp" rows="3" maxlength="1000" style="flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;resize:none;padding:12px 0"></textarea></div><p class="help">Không bắt buộc, tối đa 1.000 ký tự</p></div><div class="chips" style="margin-top:8px">${['Có nơi đã đóng cửa', 'Lịch quá dày', 'Giờ hoặc giá sai'].map(x => `<button type="button" class="chip" data-fill="rp">${x}</button>`).join('')}</div>`, 'Một ô chữ không bắt buộc. Ba gợi ý bấm để điền vào ô. Báo theo từng phương án.'],
  ['ChatMessage', 'ai', 'M3', msgs, 'AI hỏi lại khi thiếu thông tin, không tự đoán. Chờ backend.'],
  ['Composer', 'ai', 'M3', composer, 'Ô nhập giãn theo nội dung, tối đa bốn dòng.'],
  ['AdminTable', 'qt', 'M1', `<div class="clip"><div class="qt"><aside><b style="padding:0 12px 12px">Quản trị</b>${['Địa điểm', 'Phường, xã', 'Giá trị mặc định', 'Báo cáo phương án'].map((x, i) => `<a href="#cmp-AdminTable" ${i ? '' : 'aria-current="page"'}>${x}</a>`).join('')}</aside><div class="qm"><p class="t-title-lg" style="margin-bottom:12px">Địa điểm, Vũng Tàu</p><div class="fbox" style="min-height:40px;margin-bottom:12px">${I('search', 's')}<input aria-label="Tìm theo tên" placeholder="Tìm theo tên" style="padding:6px 0"></div><table><thead><tr><th>Tên</th><th>Loại</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>${[['Hải đăng Vũng Tàu', 'Tham quan', 'planned', 'Đã duyệt', 'Loại bỏ'], ['Bãi Trước', 'Biển', 'planned', 'Đã duyệt', 'Loại bỏ'], ['Quán chưa đủ trường', 'Ăn uống', '', 'Chưa duyệt', ''], ['Điểm đã đóng cửa', 'Tham quan', 'fail', 'Đã loại bỏ', 'Khôi phục']].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td><span class="status ${r[2]}">${r[3]}</span></td><td>${r[4] ? btn(r[4], 'secondary') : ''}</td></tr>`).join('')}</tbody></table></div></div></div>`, 'Dày hơn app: chữ 14, nút cao 36. Chỉ chạy trên máy tính.']
];
const G = { act: 'Hành động', inp: 'Nhập liệu', nav: 'Điều hướng', fb: 'Phản hồi', tr: 'Chuyến đi', ai: 'AI', qt: 'Quản trị' };
const wide = new Set(['AppBar', 'Mascot', 'Button', 'TextField', 'StateView', 'TripCard', 'AdminTable']);
$('#components').innerHTML = Object.entries(G).map(([k, t]) => `<div class="cgroup" id="c-${k}"><h3>${t}</h3><div class="cgrid">${C.filter(c => c[1] === k).map(c => `<figure class="${wide.has(c[0]) ? 'wide' : ''}" id="cmp-${c[0]}"><figcaption><b>${c[0]}</b><span>${c[2]}</span></figcaption><div class="ui demo">${c[3]}</div><p>${c[4]}</p></figure>`).join('')}</div></div>`).join('');

$$('[data-dates]').forEach(x => mountDates(x, { from: new Date(2026, 11, 18), to: new Date(2026, 11, 20) }));

/* ---------- Màn mẫu ---------- */
const phone = (t, b, foot = '') => `<figure class="ph0"><div class="phone ui"><div class="sbar${/photohead|tl-cover/.test(b) ? " w" : ""}" aria-hidden="true">09:30<i></i></div><div class="scr">${b}</div>${foot}</div><figcaption>${t}</figcaption></figure>`;
const pad = x => `<div class="pad">${x}</div>`;
$('#screens').innerHTML = [
  phone('Trang chủ, người mới', TOP.fresh(), nav(0)),
  phone('Trang chủ, sắp đi', TOP.home(), nav(0)),
  phone('Trang chủ, đang đi', TOP.now(), nav(0)),
  phone('Khám phá, M1, màn mới', TOP.find(), nav(1)),
  phone('Hành trình, M1', TOP.trips(), nav(3)),
  phone('Tài khoản, M1', TOP.me(), nav(4)),
  phone('Chờ tạo lịch trình, M1', appbar('Vũng Tàu', 'T6, 18/12/2026 đến CN, 20/12/2026') + pad(`<div style="padding:56px 0 24px">${gen}</div><div class="banner">${I('info')}<div>Dựa trên thông tin bạn nhập: 3 ngày, 2 người, 5.000.000 đ.</div></div>`)),
  phone('So sánh phương án, M1', appbar('Chọn một phương án', 'Vũng Tàu, 3 ngày, 2 người') + pad(P.map(p => plan(...p)).join(''))),
  phone('Xem trước một phương án, M1', appbar('Phương án 1', 'Vũng Tàu, 3 ngày, 2 người') + pad(`<div class="rowx" style="justify-content:space-between">${aimark()}<span class="t-money">3.960.000 đ</span></div>${dayTabs}${dayList('ai')}`), `<div class="decidebar">${btn('Quay lại so sánh', 'secondary')}${btn('Chọn phương án này')}</div>`),
  phone('Lịch trình đã chọn, M1', photobar('vungtau', 'Vũng Tàu', 'T6, 18/12/2026 đến CN, 20/12/2026, 2 người', moreBtn) + `<div class="over">${tabs}${pad(dayTabs + dayList())}</div>`),
  phone('Trò chuyện với AI, M3', appbar('Trò chuyện với AI') + pad(msgs + `<p class="msg me">Cuối tuần này</p><div class="proposal">${aimark()}<p style="margin:8px 0 12px">Vũng Tàu, 3 ngày, từ T6, 18/12/2026. Mình có ba phương án trong 5.000.000 đ.</p>${btn('Xem ba phương án', 'primary block')}</div>`), `<div style="padding:8px 12px 12px;background:var(--color-surface)">${composer}</div>`)
].join('');

/* ---------- Nền tảng ---------- */
const rgb = n => { const d = document.createElement('i'); d.style.color = `var(${n})`; document.body.append(d); const m = getComputedStyle(d).color.match(/\d+/g).slice(0, 3).map(Number); d.remove(); return m; };
const hex = n => '#' + rgb(n).map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = a => { const f = a.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
const ratio = (a, b) => { const [x, y] = [lum(rgb('--color-' + a)), lum(rgb('--color-' + b))].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const ROLES = [['primary', 'on-primary', 'Nút chính, mục đang chọn'], ['primary-container', 'on-primary-container', 'Nền nhấn nhẹ'], ['ai', 'on-ai', 'Nón lá, lớp trong của icon'], ['background', 'text-primary', 'Nền màn'], ['surface', 'text-primary', 'Thẻ, tấm trượt'], ['surface-variant', 'text-secondary', 'Khối phụ'], ['warning-container', 'on-warning-container', 'Cảnh báo, "ước tính"'], ['error-container', 'on-error-container', 'Nền báo lỗi'], ['error', 'on-error', 'Nút xoá'], ['success-container', 'on-success-container', 'Đang đi, đã xong']];
$('#roles').innerHTML = ROLES.map(([a, b, u]) => { const r = ratio(a, b); return `<div class="role" style="background:var(--color-${a});color:var(--color-${b})"><b>${a}</b><span>${hex('--color-' + a)}</span><p>${u}</p><em>${r.toFixed(1).replace('.', ',')}:1 ${r >= 4.5 ? 'đạt AA' : 'KHÔNG ĐẠT'}</em></div>`; }).join('');
const SC = { 'Xanh biển': ['blue-50', 'blue-100', 'blue-300', 'blue-500', 'blue-600', 'blue-700', 'blue-900'], 'Vàng nón lá': ['sun-100', 'sun-400', 'sun-700'], 'Mực': ['ink-50', 'ink-100', 'ink-200', 'ink-500', 'ink-600', 'ink-700', 'ink-900'] };
$('#scales').innerHTML = Object.entries(SC).map(([n, a]) => `<div class="scale"><b>${n}</b><div>${a.map(t => `<span style="background:var(--${t});color:${lum(rgb('--' + t)) > .2 ? '#0F2137' : '#fff'}">${t}<br>${hex('--' + t)}</span>`).join('')}</div></div>`).join('');
$('#days').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(i => `<span style="background:var(--color-map-day-${i})">Ngày ${i}</span>`).join('');
const PAIRS = [['text-secondary', 'background', 4.5], ['text-muted', 'surface-variant', 4.5], ['primary', 'surface', 4.5], ['primary', 'background', 4.5], ['on-primary-container', 'primary-container', 4.5], ['warning', 'surface', 4.5], ['warning', 'background', 4.5], ['error', 'surface', 4.5], ['border', 'surface', 3], ['border', 'background', 3], ['ai', 'primary', 3], ['focus', 'background', 3], ...[1, 2, 3, 4, 5, 6, 7].map(i => ['on-primary', 'map-day-' + i, 4.5])];
window.CONTRAST = [...ROLES.map(([a, b]) => [a, b, 4.5]), ...PAIRS].map(([a, b, m]) => ({ pair: a + ' / ' + b, r: +ratio(a, b).toFixed(2), min: m, ok: ratio(a, b) >= m }));
$('#contrast').innerHTML = PAIRS.slice(0, 12).map(([a, b, m]) => { const r = ratio(a, b); return `<tr><td>${a} trên ${b}</td><td>${r.toFixed(2).replace('.', ',')}:1</td><td>${String(m).replace('.', ',')}:1</td><td>${r >= m ? 'Đạt' : 'Không đạt'}</td></tr>`; }).join('');
const TY = [['display', '30 / 36', '700', 'Đi đâu cuối tuần này?'], ['title.lg', '22 / 28', '700', 'Lịch trình Vũng Tàu'], ['title.md', '16 / 24', '700', 'Hải đăng Vũng Tàu'], ['body', '16 / 24', '400', 'Ngắm toàn cảnh thành phố từ núi Nhỏ.'], ['body.sm', '14 / 20', '400', 'T6, 18/12/2026 đến CN, 20/12/2026'], ['label', '14 / 20', '600', 'Chọn phương án này'], ['caption', '12 / 16', '500', 'Nguồn: OpenStreetMap'], ['money', '18 / 24', '700', '3.960.000 đ']];
$('#type').innerHTML = TY.map(t => `<div><code>type.${t[0]}</code><span>${t[1]}, đậm ${t[2]}</span><div class="ui"><p class="t-${t[0].replace('.', '-')}">${t[3]}</p></div></div>`).join('');
$('#space').innerHTML = [4, 8, 12, 16, 24, 32, 48].map((v, i) => `<div><i style="width:${v}px;height:${v}px"></i><code>space.${i + 1}</code><span>${v}</span></div>`).join('');
$('#radius').innerHTML = [['sm', '8', 'Nhãn'], ['md', '16', 'Nút, trường, ảnh nhỏ'], ['lg', '24', 'Thẻ, hộp thoại, tấm trượt'], ['full', 'Tròn', 'Nút icon, nút AI']].map(r => `<div><i style="border-radius:var(--radius-${r[0]})"></i><code>radius.${r[0]}</code><span>${r[1]}: ${r[2]}</span></div>`).join('');
$('#elev').innerHTML = [['card', 'Thẻ'], ['sheet', 'Tấm trượt, thanh quyết định'], ['dialog', 'Hộp thoại']].map(r => `<div><i style="box-shadow:var(--elevation-${r[0]})"></i><code>elevation.${r[0]}</code><span>${r[1]}</span></div>`).join('');
$('#icons').innerHTML = Object.keys(ICON).map(k => `<span>${LINE.has(k) ? icon(k, 'b') : DUO(k)}<small>${k}</small></span>`).join('');

/* ---------- Phủ 67 màn: 52 màn app theo design spec, 4 trang web, 11 trang quản trị ---------- */
const S = `APP-01|Splash|M1|Mascot
APP-02|Hướng dẫn 1|M1|Button Mascot
APP-03|Hướng dẫn 2|M1|Button PlanCard AiMark
APP-04|Hướng dẫn 3|M1|Button ActivityRow
APP-05|Đăng nhập|M1|TextField Button Banner Snackbar
APP-09|Điều khoản và chính sách|M1|AppBar Tabs StateView
APP-10|Điều khoản khi vào bằng Google|M1|AppBar Mascot Checkbox Button
APP-11|Hành trình (Danh sách chuyến đi)|M1|BottomNav TripCard TripStatus ListRow Dialog Snackbar Members StateView
APP-12|Biểu mẫu chuyến đi|M1|SearchField DestinationCard DateRangePicker NumberStepper MoneyField ChipGroup TimeField ListRow BottomSheet Button Banner Dialog
APP-13|Thứ tự điểm đến|M3|BottomSheet ChipGroup ListRow Button
APP-14|Nơi ở đã đặt|M1|BottomSheet SearchField PlaceRow TextField MoneyField MapView Button
APP-15|Trò chuyện với AI|M3|AppBar ChatMessage Composer AiMark Mascot ChipGroup Button Banner
APP-16|Chờ tạo lịch trình|M1|GeneratingProgress Mascot Button
APP-17|Lỗi tạo lịch trình|M1|StateView Mascot Button
APP-18|Giới hạn tạo lịch trình|M1|Dialog Button
APP-19|So sánh phương án|M1|AppBar PlanCard PlanOverBudget AiMark CostSummary Button Banner
APP-20|Lịch trình|M1|AppBar Tabs DayTabs ActivityRow LegRow PlaceRow DecisionBar AiMark WeatherDay Members Banner Snackbar Dialog StateView
APP-21|Bản đồ|M1|Tabs DayTabs MapView ActivityRow ListRow StateView
APP-22|Chi phí|M1|Tabs CostSummary ListRow Banner StateView
APP-23|Chi tiêu|M3|Tabs CostSummary ExpenseRow Button Banner StateView
APP-24|Chi tiết hoạt động|M1|BottomSheet PlaceDetail ListRow RatingInput IconButton Button
APP-25|Sửa hoạt động|M1|BottomSheet TimeField TextField Switch Banner Button Snackbar
APP-26|Chọn địa điểm|M1|BottomSheet SearchField ChipGroup PlaceRow StateView
APP-27|Chặng di chuyển|M1|BottomSheet LegRow ListRow Button
APP-28|Đổi thông tin chuyến|M1|Dialog Button Snackbar
APP-29|Tối ưu lịch trình|M2|BottomSheet OptimizeOptions AiMark GeneratingProgress DecisionBar
APP-30|Báo cáo nội dung|M2|BottomSheet ReportContent ChipGroup TextField Button Snackbar
APP-31|Hoạt động thay thế|M3|BottomSheet WeatherDay AiMark PlaceRow Button Snackbar
APP-32|Thay địa điểm|M3|BottomSheet PlaceRow Button Banner Snackbar
APP-33|Gợi ý gần đây|M3|BottomSheet MapView ChipGroup PlaceRow StateView
APP-34|Thành viên chuyến đi|M3|BottomSheet Members Avatar ListRow Button Dialog Snackbar
APP-35|Chia chi phí|M3|BottomSheet Avatar ExpenseRow ListRow StateView
APP-36|Địa điểm đã lưu|M3|AppBar ChipGroup PlaceTile Snackbar StateView
APP-37|Cộng đồng|M3|AppBar ChipGroup PostCard Button StateView
APP-38|Bài đăng|M3|AppBar DayTabs ActivityRow RatingInput Avatar Dialog Snackbar StateView
APP-39|Đăng chuyến đi|M3|AppBar ListRow TextField Banner Button StateView
APP-40|Điều khoản đăng bài|M3|Dialog ListRow Button
APP-41|Báo cáo bài đăng|M3|BottomSheet ReportContent Checkbox TextField Button Snackbar
APP-42|Tài khoản|M1|BottomNav Avatar ListRow Switch Dialog Banner
APP-43|Thông tin ứng dụng|M1|AppBar ListRow
APP-44|Hồ sơ|M2|AppBar ChipGroup MoneyField TextField Button Dialog Snackbar StateView
APP-45|Liên kết tài khoản|M2|AppBar ListRow Button
APP-46|Quyền riêng tư|M2|AppBar ListRow Button
APP-47|Xoá tài khoản|M2|Dialog Button
APP-48|Lỗi chung|M1|StateView Mascot Button
APP-49|Lời mời chuyến đi|M3|Dialog TripCard Avatar Members Button StateView
APP-50|Khoản chi|M3|BottomSheet MoneyField TextField ChipGroup Members Button Dialog Snackbar
APP-51|Trang chủ|M1|BottomNav Mascot Avatar TripCard LegRow ActivityRow Button StateView
APP-52|Khám phá|M1|BottomNav SearchField ChipGroup PlaceTile DestinationCard StateView
APP-53|Đăng ký|M1|AppBar TextField Checkbox Button Banner Snackbar
APP-54|Quên mật khẩu|M1|AppBar TextField Button Banner Mascot
APP-55|Xác minh email|M1|AppBar Mascot Button Banner Snackbar
WEB-01|Chính sách quyền riêng tư|M2|WebPage
WEB-02|Xoá tài khoản qua web|M2|WebPage TextField Banner Button
WEB-03|Xác minh OTP|M2|WebPage OtpField Button
WEB-04|Kết quả xoá tài khoản|M2|WebPage Banner
QT-01|Đăng nhập quản trị|M1|TextField Button Banner
QT-02|Đổi mật khẩu|M1|TextField Button
QT-03|Tổng quan điểm đến|M1|AdminTable
QT-04|Danh sách địa điểm|M1|AdminTable SearchField
QT-05|Chi tiết địa điểm|M1|AdminTable PlaceDetail Dialog
QT-06|Phường, xã|M1|AdminTable
QT-07|Bảng giá trị mặc định|M1|AdminTable MoneyField
QT-08|Báo cáo phương án|M2|AdminTable
QT-09|Chi tiết báo cáo|M2|AdminTable Button
QT-10|Kiểm duyệt cộng đồng|M3|AdminTable
QT-11|Chi tiết bài đăng|M3|AdminTable PostCard Dialog`.split('\n').map(l => l.split('|'));
const link = n => n === 'Logo' ? 'brand' : n === 'WebPage' ? 'web' : 'cmp-' + n;
$('#cover').innerHTML = S.map(s => `<tr data-m="${s[2]}"><td>SCR-${s[0]}</td><td>${s[1]}</td><td>${s[2]}</td><td>${s[3].split(' ').map(n => `<a href="#${link(n)}">${n}</a>`).join(', ')}</td></tr>`).join('');
$('#ncomp').textContent = C.length;

/* ---------- Tương tác trang ---------- */
const pick = p => [...p.parentElement.children].forEach(x => { const on = x === p; x.className = (on ? 'decided' : 'proposal') + ' plan'; x.setAttribute('aria-pressed', on); x.querySelector('.aimark').outerHTML = on ? chosen : aimark(); });
$$('[data-plans] .plan').forEach(p => { p.tabIndex = 0; p.setAttribute('role', 'button'); p.setAttribute('aria-pressed', p.classList.contains('decided')); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p); } }); });
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) { const p = e.target.closest('[data-plans] .plan'); if (p) pick(p); return; }
  if (b.dataset.fill) $('#' + b.dataset.fill).value = b.textContent;
  if ('mood' in b.dataset) replayMascot(b.querySelector('.mc'));
  if (b.dataset.m) { $$('#cover tr').forEach(r => r.hidden = b.dataset.m !== 'all' && r.dataset.m !== b.dataset.m); $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b)); }
});
$('#scale').onchange = e => document.body.classList.toggle('scale-130', e.target.checked);
$('#heroBtn').onclick = e => { const on = $('#hero').classList.toggle('chosen'); e.target.textContent = on ? 'Xem lại đề xuất' : 'Chọn phương án này'; $('#heroTxt').textContent = on ? 'Nét liền: bạn đã chốt' : 'Nét đứt: AI đề xuất'; };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('.side a').forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-10% 0px -80% 0px' });
$$('section[id]').forEach(s => io.observe(s));
