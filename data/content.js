(function () {
  const lessons = [
    {
      number: 1, chapter: 1, title: 'Dao động điều hoà', topic: 'Nhận dạng dao động',
      summary: 'Dao động điều hoà là dao động có li độ biến thiên theo hàm sin hoặc cos của thời gian. Hình chiếu của chuyển động tròn đều là mô hình trực quan quan trọng.',
      concepts: ['Vị trí cân bằng là mốc x = 0; biên là hai vị trí x = ±A.', 'Biên độ A không âm và là độ lệch lớn nhất khỏi vị trí cân bằng.', 'Pha ωt + φ xác định trạng thái dao động, không chỉ xác định li độ.'],
      formulas: [
        { expr: 'x = A cos(ωt + φ)', note: 'Phương trình dao động điều hoà', unit: 'x, A: m; ω: rad/s' },
        { expr: 'T = 2π/ω ; f = 1/T', note: 'Liên hệ chu kì, tần số và tần số góc', unit: 'T: s; f: Hz' }
      ],
      traps: ['Nhầm A với quãng đường vật đi được.', 'Đọc φ mà bỏ qua gốc thời gian và chiều dương.', 'Ghi đơn vị của ω là Hz thay vì rad/s.'],
      tip: 'Nhớ ba tầng: biên độ cho “độ lớn”, ω cho “nhanh chậm”, pha cho “đang ở đâu và đi theo chiều nào”.'
    },
    {
      number: 2, chapter: 1, title: 'Mô tả dao động điều hoà', topic: 'Đồ thị và pha',
      summary: 'Đồ thị x–t cho phép đọc biên độ, chu kì, pha ban đầu và chiều chuyển động. Một chu kì là khoảng thời gian ngắn nhất để trạng thái lặp lại.',
      concepts: ['Độ dốc đồ thị x–t cho biết dấu của vận tốc.', 'Hai thời điểm cùng li độ chưa chắc cùng trạng thái vì chiều chuyển động có thể khác.', 'Đồ thị lặp lại theo T; pha tăng 2π trong một chu kì.'],
      formulas: [
        { expr: 'Δφ = ωΔt = 2πΔt/T', note: 'Độ biến thiên pha theo thời gian', unit: 'Δφ: rad' },
        { expr: 'từ biên → VTCB: T/4', note: 'Mốc thời gian cơ bản trên đường tròn pha', unit: 's' }
      ],
      traps: ['Đo nửa chu kì rồi gọi là T.', 'Dùng giá trị x để kết luận duy nhất pha.', 'Không kiểm tra chiều chuyển động từ độ dốc.'],
      tip: 'Trên đồ thị: đỉnh–đỉnh là T; đỉnh–đáy là T/2; trục giữa–đỉnh là T/4.'
    },
    {
      number: 3, chapter: 1, title: 'Vận tốc và gia tốc', topic: 'Quan hệ x–v–a',
      summary: 'Vận tốc sớm pha π/2 so với li độ; gia tốc ngược pha với li độ và luôn hướng về vị trí cân bằng.',
      concepts: ['Ở vị trí cân bằng, tốc độ lớn nhất và gia tốc bằng 0.', 'Ở biên, vận tốc bằng 0 và độ lớn gia tốc lớn nhất.', 'Dấu của v cho chiều chuyển động; dấu của a cho hướng hợp lực.'],
      formulas: [
        { expr: 'v = −ωA sin(ωt + φ)', note: 'Vận tốc tức thời', unit: 'm/s' },
        { expr: 'a = −ω²x', note: 'Gia tốc tỉ lệ và ngược dấu với li độ', unit: 'm/s²' },
        { expr: 'v² = ω²(A² − x²)', note: 'Hệ thức độc lập thời gian', unit: 'm²/s²' }
      ],
      traps: ['Dùng vận tốc cực đại vₘₐₓ = ωA cho mọi vị trí.', 'Quên dấu trừ trong a = −ω²x.', 'Nhầm tốc độ với vận tốc.'],
      tip: 'Về giữa thì nhanh dần; ra biên thì chậm dần. Câu này giúp kiểm tra dấu v·a.'
    },
    {
      number: 4, chapter: 1, title: 'Bài tập dao động điều hoà', topic: 'Pha và khoảng thời gian',
      summary: 'Giải bài tổng hợp bằng cách đổi dữ kiện sang vòng tròn pha hoặc đồ thị, xác định đúng trạng thái đầu và cung pha cần đi.',
      concepts: ['Một li độ thường ứng với hai điểm pha trong một chu kì.', 'Điều kiện chiều chuyển động giúp chọn đúng điểm pha.', 'Quãng đường phải chia theo các đoạn đặc biệt, không lấy |x₂ − x₁| khi vật đổi chiều.'],
      formulas: [
        { expr: 'Δt = Δφ/ω', note: 'Đổi cung pha thành thời gian', unit: 's' },
        { expr: 'S trong 1 chu kì = 4A', note: 'Quãng đường toàn chu kì', unit: 'm' }
      ],
      traps: ['Chọn sai góc vì bỏ điều kiện v.', 'Lấy quãng đường bằng độ dời.', 'Làm tròn quá sớm ở bước tính pha.'],
      tip: 'Viết đủ ba dòng x, dấu v, góc pha trước khi bấm máy.'
    },
    {
      number: 5, chapter: 1, title: 'Năng lượng trong dao động điều hoà', topic: 'Động năng và thế năng',
      summary: 'Nếu bỏ qua ma sát, cơ năng không đổi. Động năng lớn nhất ở vị trí cân bằng; thế năng lớn nhất ở biên.',
      concepts: ['Động năng và thế năng biến thiên với tần số 2f.', 'Cơ năng tỉ lệ với bình phương biên độ.', 'Tỉ số năng lượng cho phép tìm |x| mà không cần biết pha.'],
      formulas: [
        { expr: 'W = ½mω²A² = ½kA²', note: 'Cơ năng của con lắc lò xo', unit: 'J' },
        { expr: 'Wₜ = ½mω²x²', note: 'Thế năng tại li độ x', unit: 'J' },
        { expr: 'Wđ = ½mω²(A² − x²)', note: 'Động năng tại li độ x', unit: 'J' }
      ],
      traps: ['Cho rằng động năng biến thiên với chu kì T.', 'Quên bình phương A hoặc x.', 'Dùng bảo toàn cơ năng khi đề có lực cản đáng kể.'],
      tip: 'Ở biên: toàn thế. Ở giữa: toàn động. Giữa hai mốc, tổng luôn bằng cơ năng.'
    },
    {
      number: 6, chapter: 1, title: 'Dao động tắt dần và cộng hưởng', topic: 'Dao động thực',
      summary: 'Lực cản làm biên độ giảm. Ngoại lực tuần hoàn duy trì dao động cưỡng bức; biên độ lớn khi tần số lực cưỡng bức gần tần số riêng.',
      concepts: ['Dao động tắt dần mất dần cơ năng do lực cản.', 'Dao động cưỡng bức ổn định có tần số bằng tần số ngoại lực.', 'Cộng hưởng có lợi hoặc có hại tùy hệ và mục đích.'],
      formulas: [
        { expr: 'f cưỡng bức = f ngoại lực', note: 'Tần số ở trạng thái ổn định', unit: 'Hz' },
        { expr: 'cộng hưởng khi f ≈ f₀', note: 'Điều kiện biên độ cưỡng bức lớn', unit: 'Hz' }
      ],
      traps: ['Nói biên độ cộng hưởng luôn vô hạn.', 'Nhầm tần số dao động cưỡng bức với tần số riêng.', 'Kết luận mọi cộng hưởng đều có hại.'],
      tip: 'Nhớ “ngoại lực quyết định nhịp, độ gần tần số riêng quyết định độ lớn”.'
    },
    {
      number: 7, chapter: 1, title: 'Bài tập chuyển hoá năng lượng', topic: 'Tổng hợp chương Dao động',
      summary: 'Kết hợp phương trình, đồ thị, pha và năng lượng. Chọn công cụ ngắn nhất theo dữ kiện thay vì cố dùng một công thức cho mọi bài.',
      concepts: ['Có thời gian hoặc chiều chuyển động: ưu tiên pha.', 'Có v, x, A: ưu tiên hệ thức độc lập thời gian.', 'Có tỉ số động năng–thế năng: ưu tiên bảo toàn cơ năng.'],
      formulas: [
        { expr: 'Wđ/W = 1 − x²/A²', note: 'Tỉ phần động năng', unit: 'không đơn vị' },
        { expr: 'Wₜ/W = x²/A²', note: 'Tỉ phần thế năng', unit: 'không đơn vị' }
      ],
      traps: ['Trộn công thức của con lắc lò xo với hệ khác mà không kiểm tra mô hình.', 'Bỏ qua điều kiện bảo toàn cơ năng.', 'Không thử lại bằng giới hạn x = 0 và x = A.'],
      tip: 'Sau khi ra đáp án, thử hai giới hạn ở giữa và ở biên. Sai giới hạn là sai mô hình hoặc sai biến đổi.'
    },
    {
      number: 8, chapter: 2, title: 'Mô tả sóng', topic: 'Đại lượng đặc trưng của sóng',
      summary: 'Sóng cơ là sự lan truyền dao động trong môi trường. Phần tử môi trường dao động quanh vị trí cân bằng, còn năng lượng và trạng thái pha truyền đi.',
      concepts: ['Bước sóng λ là quãng đường sóng truyền trong một chu kì.', 'Hai điểm gần nhau nhất cùng pha cách nhau một bước sóng.', 'Tần số do nguồn quyết định; tốc độ phụ thuộc môi trường.', 'Muốn đọc phương trình sóng, đưa pha về dạng ωt − kx + φ hoặc ωt + kx + φ rồi lấy hệ số của t và x.'],
      formulas: [
        { expr: 'λ = vT = v/f', note: 'Liên hệ bước sóng, tốc độ và tần số', unit: 'λ: m; v: m/s; f: Hz' },
        { expr: 'u = A cos(ωt − kx + φ)', note: 'Sóng truyền theo chiều dương Ox', unit: 'k = 2π/λ (rad/m)' },
        { expr: 'f = ω/(2π) ; T = 2π/ω', note: 'Đọc tần số và chu kì từ hệ số thời gian', unit: 'ω: rad/s; f: Hz; T: s' },
        { expr: 'λ = 2π/k ; v = ω/k', note: 'Đọc bước sóng và tốc độ từ phương trình', unit: 'Đơn vị của λ phải theo đơn vị của x' },
        { expr: 'Δφ = 2πd/λ', note: 'Độ lệch pha của hai điểm cách nhau d', unit: 'rad' }
      ],
      traps: ['Cho rằng phần tử môi trường đi từ nguồn đến nơi nhận.', 'Nhầm λ với quãng đường phần tử dao động.', 'Giữ λ không đổi khi sóng sang môi trường mới.', 'Quên khai triển π ngoài ngoặc nên đọc sai ω hoặc k.', 'Thấy x tính bằng cm nhưng đổi k sang rad/m rồi vẫn trả λ theo cm.', 'Nhầm dấu: ωt − kx truyền theo +Ox, còn ωt + kx truyền theo −Ox.'],
      tip: 'Quy trình 4 bước: khai triển pha → đọc ω và k → tính f, T, λ, v → kiểm tra đơn vị của x và dấu trước kx.'
    },
    {
      number: 9, chapter: 2, title: 'Sóng ngang và sóng dọc', topic: 'Phương dao động và phương truyền',
      summary: 'Sóng ngang có phương dao động vuông góc phương truyền; sóng dọc có phương dao động trùng phương truyền và tạo vùng nén–dãn.',
      concepts: ['Sóng ngang cơ học truyền được trong chất rắn và trên bề mặt chất lỏng.', 'Sóng âm trong không khí là sóng dọc.', 'Phân loại dựa trên hai phương, không dựa trên hình vẽ lên xuống.'],
      formulas: [
        { expr: 'P = E/t', note: 'Công suất truyền năng lượng của sóng', unit: 'W' },
        { expr: 'I = P/S', note: 'Cường độ sóng qua một đơn vị diện tích', unit: 'W/m²' }
      ],
      traps: ['Gọi mọi đường hình sin là sóng ngang.', 'Nhầm tốc độ truyền sóng với tốc độ dao động của phần tử.', 'Cho rằng sóng truyền vật chất theo nó.'],
      tip: 'Vẽ hai mũi tên: một cho phần tử dao động, một cho sóng truyền. So sánh góc giữa chúng.'
    },
    {
      number: 10, chapter: 2, title: 'Thực hành đo tần số sóng âm', topic: 'Đo trên màn hình dao động kí',
      summary: 'Đo khoảng thời gian của nhiều chu kì trên đồ thị âm, chia cho số chu kì để giảm sai số rồi tính tần số.',
      concepts: ['Chọn hai điểm cùng pha cách nhau nhiều chu kì.', 'Đọc đúng thang thời gian trên mỗi ô.', 'Lặp phép đo và lấy giá trị trung bình.'],
      formulas: [
        { expr: 'T = Δt/N', note: 'N chu kì chiếm khoảng thời gian Δt', unit: 's' },
        { expr: 'f = 1/T = N/Δt', note: 'Tần số của âm', unit: 'Hz' }
      ],
      traps: ['Đếm số đỉnh thay cho số khoảng chu kì.', 'Không đổi ms sang s.', 'Đo đúng một chu kì trên ảnh nhiễu.'],
      tip: 'Đếm khoảng, không đếm mốc: 6 đỉnh liên tiếp chỉ tạo 5 chu kì.'
    },
    {
      number: 11, chapter: 2, title: 'Sóng điện từ', topic: 'Phổ điện từ',
      summary: 'Sóng điện từ là điện từ trường lan truyền, truyền được trong chân không và có tốc độ c xấp xỉ 3·10⁸ m/s trong chân không.',
      concepts: ['Điện trường và từ trường biến thiên vuông góc nhau và vuông góc phương truyền.', 'Mọi sóng điện từ trong chân không có cùng tốc độ c.', 'Các miền phổ khác nhau về tần số, bước sóng và khả năng tương tác với vật chất.'],
      formulas: [
        { expr: 'c = λf', note: 'Sóng điện từ trong chân không', unit: 'c ≈ 3·10⁸ m/s' },
        { expr: 'T = 1/f', note: 'Chu kì và tần số', unit: 's; Hz' }
      ],
      traps: ['Cho rằng ánh sáng cần môi trường vật chất.', 'Sắp xếp phổ theo f nhưng quên λ biến thiên ngược.', 'Dùng c cho mọi môi trường mà không đọc đề.'],
      tip: 'Từ bước sóng dài đến ngắn: Radio – Vi ba – Hồng ngoại – Nhìn thấy – Tử ngoại – X – Gamma.'
    },
    {
      number: 12, chapter: 2, title: 'Giao thoa sóng', topic: 'Cực đại và cực tiểu',
      summary: 'Hai sóng kết hợp chồng chất tạo các vị trí dao động tăng cường và triệt tiêu ổn định. Điều kiện phụ thuộc hiệu đường đi và quan hệ pha của hai nguồn.',
      concepts: ['Nguồn kết hợp có cùng tần số và độ lệch pha không đổi.', 'Với hai nguồn đồng pha, hiệu đường đi nguyên lần λ cho cực đại.', 'Khoảng vân Young i = λD/a chỉ dùng trong xấp xỉ góc nhỏ.'],
      formulas: [
        { expr: '|d₂ − d₁| = kλ', note: 'Cực đại với hai nguồn đồng pha', unit: 'k nguyên' },
        { expr: '|d₂ − d₁| = (k + ½)λ', note: 'Cực tiểu với hai nguồn đồng pha', unit: 'k nguyên' },
        { expr: 'i = λD/a', note: 'Khoảng vân giao thoa ánh sáng Young', unit: 'm; điều kiện D ≫ a' }
      ],
      traps: ['Dùng điều kiện đồng pha cho hai nguồn ngược pha.', 'Nhầm hiệu đường đi với tổng đường đi.', 'Không đổi đơn vị λ, D, a trước khi tính i.'],
      tip: 'Giao thoa là bản đồ cộng–trừ: nguyên λ cùng pha, nửa lẻ λ ngược pha với nguồn đồng pha.'
    },
    {
      number: 13, chapter: 2, title: 'Sóng dừng', topic: 'Nút, bụng và điều kiện biên',
      summary: 'Sóng dừng là kết quả giao thoa của sóng tới và sóng phản xạ cùng tần số, tạo nút đứng yên và bụng dao động cực đại.',
      concepts: ['Hai nút hoặc hai bụng kề nhau cách λ/2.', 'Một nút và bụng kề nhau cách λ/4.', 'Đầu cố định là nút; đầu tự do hoặc đầu hở là bụng li độ.'],
      formulas: [
        { expr: 'L = nλ/2', note: 'Dây có hai đầu cố định', unit: 'n = 1, 2, 3…' },
        { expr: 'L = (2n + 1)λ/4', note: 'Một đầu nút, một đầu bụng', unit: 'n = 0, 1, 2…' },
        { expr: 'fₙ = nv/(2L)', note: 'Họa âm trên dây hai đầu cố định', unit: 'Hz' }
      ],
      traps: ['Đếm số nút thay cho số bó sóng.', 'Dùng cùng điều kiện cho hai đầu cố định và một đầu tự do.', 'Cho rằng nút không có năng lượng truyền qua nên mọi điểm đứng yên.'],
      tip: 'Nút không nhúc nhích, bụng bung lớn; một bó giữa hai nút dài đúng λ/2.'
    },
    {
      number: 14, chapter: 2, title: 'Bài tập về sóng', topic: 'Tổng hợp giao thoa và sóng dừng',
      summary: 'Phân loại bài theo ba câu hỏi: đại lượng truyền sóng, hiệu đường đi hay điều kiện biên. Sau đó mới chọn công thức.',
      concepts: ['Bài truyền sóng thường nối v, f, λ và pha.', 'Bài giao thoa dùng hiệu đường đi.', 'Bài sóng dừng phải vẽ điều kiện ở hai đầu trước khi đếm.'],
      formulas: [
        { expr: 'd = mλ ⇒ cùng pha', note: 'Khoảng cách hai điểm trên cùng phương truyền', unit: 'm nguyên' },
        { expr: 'd = (m + ½)λ ⇒ ngược pha', note: 'Khoảng cách hai điểm trên cùng phương truyền', unit: 'm nguyên' }
      ],
      traps: ['Dùng d thay cho hiệu đường đi trong giao thoa hai nguồn.', 'Không xét điểm có nằm trên cùng phương truyền hay không.', 'Đếm sai số khoảng giữa các nút.'],
      tip: 'Gạch chân từ khóa “cùng phương truyền”, “hai nguồn”, hoặc “hai đầu dây” để chọn đúng mô hình.'
    },
    {
      number: 15, chapter: 2, title: 'Thực hành đo tốc độ truyền âm', topic: 'Cộng hưởng cột khí',
      summary: 'Dùng hai vị trí cộng hưởng liên tiếp trong ống khí để suy ra nửa bước sóng, rồi tính tốc độ truyền âm.',
      concepts: ['Hai cộng hưởng liên tiếp cách nhau λ/2.', 'Dùng hiệu hai chiều dài giúp triệt bớt hiệu chỉnh đầu ống giống nhau.', 'Đo nhiều lần, lấy trung bình và ghi đúng độ không đảm bảo.'],
      formulas: [
        { expr: 'λ = 2(l₂ − l₁)', note: 'Hai vị trí cộng hưởng liên tiếp', unit: 'm' },
        { expr: 'v = fλ = 2f(l₂ − l₁)', note: 'Tốc độ truyền âm', unit: 'm/s' }
      ],
      traps: ['Cho l₂ − l₁ bằng λ.', 'Không đổi cm sang m.', 'Dùng hai vị trí không liên tiếp mà vẫn nhân 2.'],
      tip: 'Lấy hiệu để bỏ phần khó thấy; hai cộng hưởng liền nhau luôn hơn kém nửa bước sóng.'
    }
  ];

  const studyMethods = [
    { index: '01', title: 'Gọi công thức từ trí nhớ', text: 'Nhìn tên đại lượng và tự viết công thức trong 60–90 giây. Sau đó mới mở sổ để đối chiếu điều kiện và đơn vị.', items: ['Lần 1 ngay sau khi học', 'Lặp lại sau 1, 3, 7 và 14 ngày', 'Câu đúng do đoán vẫn quay lại sớm'] },
    { index: '02', title: 'Đọc đồ thị bằng bốn câu', text: 'Trước khi tính, xác định trục, đơn vị, chu kì lặp và dấu độ dốc.', items: ['Đỉnh–đỉnh cho chu kì', 'Độ dốc cho dấu vận tốc', 'Độ cong liên hệ dấu gia tốc'] },
    { index: '03', title: 'Quy trình D–M–T–K', text: 'Dữ kiện → Mô hình → Tính toán → Kiểm tra. Viết một dòng cho mỗi bước giúp phát hiện sai mô hình trước khi bấm máy.', items: ['Đổi hết về SI', 'Vẽ hướng hoặc điều kiện biên', 'Thử đơn vị và giới hạn'] },
    { index: '04', title: 'Học bằng ví dụ đã giải', text: 'Xem một bài mẫu có giải thích từng quyết định, che lời giải và tự dựng lại. Sau đó đổi một dữ kiện để làm bài gần giống.', items: ['Không chép nguyên lời giải', 'Nói thành tiếng vì sao chọn công thức', 'Chỉ trộn dạng sau khi nắm mẫu cơ bản'], wide: true, dark: true },
    { index: '05', title: 'Trộn những dạng dễ nhầm', text: 'Sau khi học riêng, trộn ba họ gần nhau để luyện nhận dạng: pha–thời gian–quãng đường; truyền sóng–giao thoa–sóng dừng.', items: ['Gạch từ khóa mô hình', 'Tự ghi mức chắc chắn', 'So sánh hai câu gần giống sau khi chữa'] },
    { index: '06', title: 'Sổ lỗi ba dòng', text: 'Mỗi câu sai chỉ cần ba dòng ngắn: mình đã nghĩ gì, nguyên lí đúng là gì, dấu hiệu nào giúp nhận ra lần sau.', items: ['Sai đơn vị', 'Sai mô hình', 'Sai biến đổi hoặc bấm máy', 'Đúng do đoán'], wide: true },
    { index: '07', title: 'Mẹo nhớ Dao động', text: '“Về giữa nhanh dần, ra biên chậm dần”. Ở giữa v lớn nhất, ở biên a lớn nhất. Năng lượng chuyển qua lại nhưng tổng giữ nguyên khi không ma sát.', items: ['x và a ngược dấu', 'v sớm pha π/2 so với x', 'Wđ và Wt có tần số 2f'] },
    { index: '08', title: 'Mẹo nhớ Sóng', text: '“Nguồn giữ f, môi trường chọn v, λ tự đổi”. “Nút không nhúc nhích, bụng bung lớn”.', items: ['λ = v/f', 'Nút–nút λ/2', 'Nút–bụng λ/4', 'Đồng pha nguyên λ'] }
  ];

  window.PhysicsContent = { lessons, studyMethods };
})();
