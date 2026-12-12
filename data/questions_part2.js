// Ngân hàng đề thi: Xử lý âm thanh và hình ảnh - Chương 3 (PTIT)
// Biên soạn: Nguyễn Thanh Bình, Võ Nguyễn Quốc Bảo
// PHẦN 2: CÂU HỎI LOẠI 2 (Câu 83 - Câu 139) — Trích nguyên văn từ tài liệu PDF gốc.

function mtx(rows) {
  const cols = rows[0].length;
  const cells = rows.flat().map(v => `<span>${v}</span>`).join('');
  return `<span class="mtx"><span class="mtx-b mtx-l"></span><span class="mtx-grid" style="grid-template-columns:repeat(${cols},minmax(1.5em,auto))">${cells}</span><span class="mtx-b mtx-r"></span></span>`;
}

window.QUIZ_QUESTIONS_PART2 = [
  {
    id: 83,
    part: 2,
    page: 15,
    question: `Cho ma trận A, B. Tích ma trận A*B là Z có giá trị bằng:<div class="q-formula"><i>A</i> = ${mtx([[1,1,1],[1,1,1]])} ; &nbsp; <i>B</i> = ${mtx([[8,1,6],[3,5,7],[4,9,2]])}</div>`,
    options: [
      `<i>Z</i> = ${mtx([[15,15,15],[15,15,15],[15,15,15]])}`,
      `<i>Z</i> = ${mtx([[15,15],[15,15]])}`,
      `<i>Z</i> = ${mtx([[15,15,15],[15,15,15]])}`
    ],
    correct: [2]
  },
  {
    id: 84,
    part: 2,
    page: 15,
    question: `Cho ma trận A, B. Tích ma trận A*B là Z có giá trị:<div class="q-formula"><i>A</i> = ${mtx([[8,1,6],[3,5,7],[4,9,2]])} ; &nbsp; <i>B</i> = ${mtx([[1,0,0],[0,1,0],[0,0,1]])}</div>`,
    options: [
      `<i>Z</i> = ${mtx([[15,15,15],[15,15,15],[15,15,15]])}`,
      `<i>Z</i> = ${mtx([[1,0,0],[0,1,0],[0,0,1]])}`,
      `<i>Z</i> = ${mtx([[8,1,6],[3,5,7],[4,9,2]])}`
    ],
    correct: [2]
  },
  {
    id: 85,
    part: 2,
    page: 16,
    question: `Cho ma trận <span class="math-inline"><i>A</i> = ${mtx([[1,2],[3,4]])}</span>, ma trận nghịch đảo của A là`,
    options: [
      `<i>A</i><sup>&minus;1</sup> = ${mtx([[2,1],[1,2]])}`,
      `<i>A</i><sup>&minus;1</sup> = ${mtx([['&minus;2',1],[1.5,'&minus;0.5']])}`,
      `<i>A</i><sup>&minus;1</sup> = ${mtx([[1,1],[2,2]])}`,
      `<i>A</i><sup>&minus;1</sup> = ${mtx([[2,2],[2,2]])}`
    ],
    correct: [1]
  },
  {
    id: 86,
    part: 2,
    page: 16,
    question: `Cho ma trận <span class="math-inline"><i>A</i> = ${mtx([[1,2,3],[4,5,6]])}</span>, ma trận chuyển vị của A là`,
    options: [
      `<i>A</i><sup><i>T</i></sup> = ${mtx([[1],[2],[3]])}`,
      `<i>A</i><sup><i>T</i></sup> = ${mtx([[1,2,3]])}`,
      `<i>A</i><sup><i>T</i></sup> = ${mtx([[1,2,3],[4,5,6]])}`,
      `<i>A</i><sup><i>T</i></sup> = ${mtx([[1,4],[2,5],[3,6]])}`
    ],
    correct: [3]
  },
  {
    id: 87,
    part: 2,
    page: 16,
    question: 'Đặc tuyến biến đổi mức xám nào trong hình dưới đây làm tăng độ tương phản của ảnh?',
    diagram: 'q87_88',
    options: [
      '1,2',
      '1,3',
      '1,2,3',
      '2,3'
    ],
    correct: [3]
  },
  {
    id: 88,
    part: 2,
    page: 17,
    question: 'Đặc tuyến biến đổi mức xám nào trong hình trên làm tăng độ chói của ảnh',
    diagram: 'q87_88',
    options: [
      '1',
      '2',
      '3',
      '1 và 2'
    ],
    correct: [3]
  },
  {
    id: 89,
    part: 2,
    page: 17,
    question: 'Đặc tuyến trong hình sau thực hiện biến đổi:',
    diagram: 'q89',
    options: [
      'Tách mức chói trong khoảng A-B, không giữ nền',
      'Tách mức chói từ giá trị B đến L-1',
      'Tách mức chói từ giá trị 0 đến A',
      'Tách mức chói trong khoảng A-B, giữ nguyên nền'
    ],
    correct: [3]
  },
  {
    id: 90,
    part: 2,
    page: 17,
    question: 'Đặc tuyến trong hình sau thực hiện biến đổi:',
    diagram: 'q90',
    options: [
      'Tách mức chói trong khoảng A-B, không giữ nền',
      'Tách mức chói từ giá trị B đến L-1',
      'Tách mức chói từ giá trị 0 đến A',
      'Tách mức chói trong khoảng A-B, giữ nguyên nền'
    ],
    correct: [0]
  },
  {
    id: 91,
    part: 2,
    page: 17,
    question: 'Xác suất xuất hiện các mức xám trong ảnh đã được cân bằng histogram:',
    options: [
      'Đồng đều cho tất cả các mức xám',
      'Các mức xám có giá trị lớn sẽ xuất hiện nhiều hơn',
      'Phụ thuộc vào histogram của ảnh gốc',
      'Phụ thuộc vào giá trị trung bình của các mức xám trong ảnh'
    ],
    correct: [0]
  },
  {
    id: 92,
    part: 2,
    page: 17,
    question: 'Kỹ thuật xấp xỉ histogram thực hiện biến đổi ảnh sao cho:',
    options: [
      'Ảnh kết quả có có lược đồ xám đồng đều',
      'Ảnh kết quả có độ chói mong muốn (cho trước)',
      'Lược đồ xám của ảnh kết quả có dạng mong muốn (cho trước)',
      'Ảnh kết quả có độ tương phản mong muốn (cho trước)'
    ],
    correct: [2]
  },
  {
    id: 93,
    part: 2,
    page: 17,
    question: 'Kỹ thuật xấp xỉ histogram thực hiện biến đổi ảnh dựa trên',
    options: [
      'Histogram của ảnh gốc',
      'Hình dạng histogram cho trước',
      'Histogram của ảnh gốc và histogram cho trước',
      'Xác suất xuất hiện các mức xám trong ảnh gốc'
    ],
    correct: [2]
  },
  {
    id: 94,
    part: 2,
    page: 18,
    question: 'Kỹ thuật triệt nhiễu dựa trên cơ sở trung bình hoá ảnh làm giảm:',
    options: [
      'Nhiễu nhân trong ảnh',
      'Nhiễu cộng trong ảnh',
      'Nhiễu cộng có giá trị trung bình thống kê bằng 0',
      'Các loại nhiễu tác động lên ảnh'
    ],
    correct: [2]
  },
  {
    id: 95,
    part: 2,
    page: 18,
    question: 'Khi số lượng ảnh tham gia trong quá trình trung bình hoá giảm đi:',
    options: [
      'Công suất trung bình của nhiễu cộng tại từng điểm ảnh giảm đi',
      'Giá trị trung bình thống kê của các điểm ảnh sẽ tiến gần tới giá trị điểm ảnh gốc',
      'Tỷ lệ tín hiệu trên nhiễu tại các điểm ảnh sẽ tăng lên',
      'Công suất trung bình của nhiễu cộng tại từng điểm ảnh tăng lên'
    ],
    correct: [0, 1, 2],
    note: 'Tài liệu gốc trang 18 đánh dấu (*) cả 3 đáp án A, B và C (đề gốc in đỏ cụm "giảm đi").'
  },
  {
    id: 96,
    part: 2,
    page: 18,
    question: 'Cho ma trận điểm ảnh và mặt nạ lọc như sau:<br>Đáp ứng bộ lọc sẽ gán cho điểm ảnh nằm tại vị trí được khoanh tròn. Các điểm nằm ngoài ma trận ảnh có giá trị bằng 0. Kết quả lọc bằng phương pháp tính tương quan sẽ là ma trận:',
    diagram: 'q96',
    options: [
      'Trên ảnh a',
      'Trên ảnh b',
      'Trên ảnh c'
    ],
    correct: [1],
    noShuffleOptions: true
  },
  {
    id: 97,
    part: 2,
    page: 18,
    question: 'Trong trường hợp nào kết quả lọc không gian bằng phép nhân chập và lọc dựa trên phép tính tương quan giữa ảnh và mặt nạ lọc sẽ cho kết quả giống nhau:',
    options: [
      'Khi ảnh gốc có dạng hình vuông',
      'Khi mặt nạ có cấu trúc đối xứng qua tâm điểm của nó',
      'Khi các hệ số trong mặt nạ giống nhau,'
    ],
    correct: [1]
  },
  {
    id: 98,
    part: 2,
    page: 18,
    question: 'Trung vị của dãy: {14, 22, 34, 40, 45, 21, 1, 9, 25, 29, 19} là:',
    options: [
      '21',
      '45',
      '1',
      '22'
    ],
    correct: [3]
  },
  {
    id: 99,
    part: 2,
    page: 18,
    question: 'Quá trình làm tăng độ nét của ảnh được thực hiện với mặt nạ Laplacian trên hình vẽ.<br>Trong trường hợp này, ảnh kết quả được biểu diễn bằng công thức:',
    diagram: 'q99',
    options: [
      '<span class="math-inline"><i>g</i>(<i>x</i>, <i>y</i>) = <i>f</i>(<i>x</i>, <i>y</i>) &minus; &nabla;<sup>2</sup><i>f</i>(<i>x</i>, <i>y</i>)</span>',
      '<span class="math-inline"><i>g</i>(<i>x</i>, <i>y</i>) = <i>f</i>(<i>x</i>, <i>y</i>) + &nabla;<sup>2</sup><i>f</i>(<i>x</i>, <i>y</i>)</span>',
      '<span class="math-inline"><i>g</i>(<i>x</i>, <i>y</i>) = <i>f</i><sup>2</sup>(<i>x</i>, <i>y</i>) + &nabla;<sup>2</sup><i>f</i>(<i>x</i>, <i>y</i>)</span>'
    ],
    correct: [0]
  },
  {
    id: 100,
    part: 2,
    page: 19,
    question: 'Mặt nạ lọc dưới đây thực hiện biến đổi ảnh theo biểu thức:',
    diagram: 'q100',
    options: [
      '<span class="math-inline"><i>g</i>(<i>x</i>, <i>y</i>) = <i>f</i>(<i>x</i>, <i>y</i>) + &nabla;<sup>2</sup><i>f</i>(<i>x</i>, <i>y</i>)</span>',
      '<span class="math-inline"><i>g</i>(<i>x</i>, <i>y</i>) = <i>f</i>(<i>x</i>, <i>y</i>) &minus; &nabla;<sup>2</sup><i>f</i>(<i>x</i>, <i>y</i>)</span>',
      '<span class="math-inline"><i>g</i>(<i>x</i>, <i>y</i>) = <i>f</i><sup>2</sup>(<i>x</i>, <i>y</i>) + &nabla;<sup>2</sup><i>f</i>(<i>x</i>, <i>y</i>)</span>'
    ],
    correct: [1]
  },
  {
    id: 101,
    part: 2,
    page: 19,
    question: 'Bộ lọc contraharmonic có khả năng triệt hiệu quả loại nhiễu sau:',
    options: [
      'Nhiễu xung "đốm đen"',
      'Nhiễu xung "đốm trắng"',
      'Nhiễu Gaussian',
      'Nhiễu xung "đốm đen" và "đốm trắng" phụ thuộc vào giá trị tham số Q'
    ],
    correct: [3]
  },
  {
    id: 102,
    part: 2,
    page: 19,
    question: 'Bộ lọc giả trung vị thực hiện phép biến đổi sau:',
    options: [
      '<span class="math-inline"><i>f&#770;</i>(<i>x</i>, <i>y</i>) = <span class="math-op"><span>max</span><span class="op-sub">(<i>s</i>,<i>t</i>)&isin;<i>S</i><sub><i>xy</i></sub></span></span>{<i>g</i>(<i>s</i>, <i>t</i>)}</span>',
      '<span class="math-inline"><i>f&#770;</i>(<i>x</i>, <i>y</i>) = <span class="math-op"><span>min</span><span class="op-sub">(<i>s</i>,<i>t</i>)&isin;<i>S</i><sub><i>xy</i></sub></span></span>{<i>g</i>(<i>s</i>, <i>t</i>)}</span>',
      '<span class="math-inline"><i>f&#770;</i>(<i>x</i>, <i>y</i>) = <span class="math-frac"><span class="frac-num">1</span><span class="frac-den">2</span></span>[<span class="math-op"><span>max</span><span class="op-sub">(<i>s</i>,<i>t</i>)&isin;<i>S</i><sub><i>xy</i></sub></span></span>{<i>g</i>(<i>s</i>, <i>t</i>)} + <span class="math-op"><span>min</span><span class="op-sub">(<i>s</i>,<i>t</i>)&isin;<i>S</i><sub><i>xy</i></sub></span></span>{<i>g</i>(<i>s</i>, <i>t</i>)}]</span>',
      '<span class="math-inline"><i>f&#770;</i>(<i>x</i>, <i>y</i>) = <span class="math-op"><span>med</span><span class="op-sub">(<i>s</i>,<i>t</i>)&isin;<i>S</i><sub><i>xy</i></sub></span></span>{<i>g</i>(<i>s</i>, <i>t</i>)}</span>'
    ],
    correct: [2]
  },
  {
    id: 103,
    part: 2,
    page: 20,
    question: 'Quá trình lọc nhiễu bằng bộ lọc Wiener được tối ưu hóa để:',
    options: [
      'Giảm thiểu sai số trung bình bình phương (MSE) giữa ảnh gốc và ảnh kết quả',
      'Giảm thiểu sai số tuyệt đối giữa ảnh gốc và ảnh kết quả',
      'Làm giảm tỷ lệ tín hiệu trên nhiễu trên ảnh kết quả'
    ],
    correct: [0]
  },
  {
    id: 104,
    part: 2,
    page: 20,
    question: 'Khi biết trước hàm biến đổi ảnh H(u,v), phương pháp lọc ngược cho phép:',
    options: [
      'Làm tăng tỷ lệ tín hiệu trên nhiễu của ảnh kết quả',
      'Khôi phục chính xác ảnh gốc khi ảnh biến đổi chịu tác động của nhiễu cộng',
      'Khôi phục chính xác ảnh gốc khi ảnh biến đổi chịu tác động của nhiễu xung',
      'Khôi phục chính xác ảnh gốc khi ảnh biến đổi không chịu tác động của nhiễu'
    ],
    correct: [3]
  },
  {
    id: 105,
    part: 2,
    page: 20,
    question: 'Hướng đường biên của ảnh được xác định là :',
    options: [
      'Trùng với hướng vector gradient <span class="math-inline">&nabla;<span class="math-vec">f</span></span>',
      'Vuông góc với vector gradient <span class="math-inline">&nabla;<span class="math-vec">f</span></span>',
      'Ngược chiều với vector gradient <span class="math-inline">&nabla;<span class="math-vec">f</span></span>'
    ],
    correct: [1]
  },
  {
    id: 106,
    part: 2,
    page: 20,
    question: 'Mặt nạ lọc trong hình vẽ được sử dụng để làm nổi các đường biên:',
    diagram: 'q106',
    options: [
      'ngang',
      'dọc',
      'tạo góc 45<sup>0</sup> với đường nằm ngang',
      'tạo góc 135<sup>0</sup> với đường nằm ngang'
    ],
    correct: [3]
  },
  {
    id: 107,
    part: 2,
    page: 20,
    question: 'Hình vẽ dưới đây mô tả ảnh gốc (a), ảnh kết quả (b), và 3 mặt nạ lọc c,d,e.<br>Mặt nạ nào được sử dụng để tạo ra ảnh kết quả trên?',
    diagram: 'q107',
    options: [
      'Mặt nạ c',
      'Mặt nạ d',
      'Mặt nạ e',
      'Lần lượt dùng mặt nạ c và e.'
    ],
    correct: [2],
    noShuffleOptions: true
  },
  {
    id: 108,
    part: 2,
    page: 20,
    question: 'Cho 4 điểm ảnh A, B, C, D trên mặt phẳng. Kết quả nhận được khi xấp xỉ đường biên bằng các đoạn thẳng với ngưỡng <span class="math-inline"><i>d</i><sub>min</sub> = <i>H</i>2</span> là đường nối các điểm:',
    diagram: 'q108',
    options: [
      'ABCD',
      'ABD',
      'ACD',
      'AD'
    ],
    correct: [1]
  },
  {
    id: 109,
    part: 2,
    page: 21,
    question: 'Cho 3 điểm A,B,C nằm thẳng hàng trong mặt phẳng x0y. Biến đổi Hough của đường thẳng đi qua các điểm A,B,C sẽ là:',
    diagram: 'q109',
    options: [
      'Điểm <span class="math-inline"><i>X</i>(<i>r</i><sub>0</sub>, &theta;<sub>0</sub>) = <i>X</i>(1, &pi;/2)</span>',
      'Điểm <span class="math-inline"><i>X</i>(<i>r</i><sub>0</sub>, &theta;<sub>0</sub>) = <i>X</i>(0.5, &pi;/2)</span>',
      'Điểm <span class="math-inline"><i>X</i>(<i>r</i><sub>0</sub>, &theta;<sub>0</sub>) = <i>X</i>(0.5, &pi;)</span>',
      'Điểm <span class="math-inline"><i>X</i>(<i>r</i><sub>0</sub>, &theta;<sub>0</sub>) = <i>X</i>(0.5, 0)</span>'
    ],
    correct: [3]
  },
  {
    id: 110,
    part: 2,
    page: 21,
    question: 'Với 3 màu cơ bản độc lập tuyến tính R, G, B, chúng ta có thể tạo ra:',
    options: [
      'Tất cả các sắc màu trong thiên nhiên (tương ứng với mọi bước sóng trội &lambda; trong dải phổ ánh sáng)',
      'Tất cả các màu trừ những màu quang phổ',
      'Các màu nằm trong tam giác có đỉnh là 3 màu R, G, B với độ sạch màu bất kỳ',
      'Các màu có độ bão hòa nhỏ hơn 100%'
    ],
    correct: [0]
  },
  {
    id: 111,
    part: 2,
    page: 21,
    question: 'Vị trí của màu xám trên tam giác màu đơn vị RGB nằm tại điểm:',
    diagram: 'q111',
    options: [
      '0',
      '1',
      '2',
      '3'
    ],
    correct: [0]
  },
  {
    id: 112,
    part: 2,
    page: 21,
    question: 'Trong không gian màu CMYK, mỗi màu cơ bản được lượng tử hoá bằng 3 bits. Độ sâu màu trong trường hợp này là:',
    options: [
      '2<sup>3</sup>',
      '2<sup>12</sup>',
      '12',
      '3'
    ],
    correct: [2]
  },
  {
    id: 113,
    part: 2,
    page: 22,
    question: 'Xét không gian màu HSI. Cho biết phát biểu nào là chính xác:',
    options: [
      'Các mặt phẳng có cùng độ chói vuông góc với trục xám',
      'Các mặt phẳng có cùng độ chói nằm song song với trục xám',
      'Mỗi mặt phẳng có cùng độ chói cắt trục xám tại 1 điểm duy nhất',
      'Trục xám nằm trên các mặt phẳng có cùng độ chói'
    ],
    correct: [0]
  },
  {
    id: 114,
    part: 2,
    page: 22,
    question: 'Xét không gian màu HSI. Cho biết phát biểu nào là chính xác:',
    options: [
      'Các mặt phẳng có cùng bước sóng trội vuông góc với trục xám',
      'Các mặt phẳng có cùng bước sóng trội nằm song song với trục xám',
      'Mỗi mặt phẳng có cùng bước sóng trội cắt trục xám tại 1 điểm duy nhất',
      'Trục xám nằm trên các mặt phẳng có cùng bước sóng trội'
    ],
    correct: [3]
  },
  {
    id: 115,
    part: 2,
    page: 22,
    question: 'Khi cần thay đổi độ tương phản của ảnh màu, chúng ta nên biểu diễn ảnh đó trong không gian màu:',
    options: [
      'RGB',
      'CMYK',
      'HSI'
    ],
    correct: [2]
  },
  {
    id: 116,
    part: 2,
    page: 22,
    question: 'Để làm tăng một thành phần màu F nào đó trong ảnh, ta cần:',
    options: [
      'Tăng thành phần màu bổ xung với màu F',
      'Tăng đồng thời thành phần màu bổ xung với màu F và màu F',
      'Giảm thành phần màu bổ xung với màu F'
    ],
    correct: [2]
  },
  {
    id: 117,
    part: 2,
    page: 22,
    question: 'Quá trình cân bằng histogram cho ảnh màu để cải thiện độ tương phản phải được thực hiện trong không gian màu:',
    options: [
      'RGB',
      'HSI',
      'CMYK'
    ],
    correct: [1]
  },
  {
    id: 118,
    part: 2,
    page: 22,
    question: 'Khi sử dụng mặt nạ làm trơn ảnh có cùng kích thước để xử lý ảnh màu trong không gian RGB và HSI bằng phương pháp làm trơn theo thành phần màu, chúng ta nhận được hai ảnh kết quả tương đương là F<sub>RGB</sub> và F<sub>HSI</sub>. Trong không gian màu HSI chỉ làm trơn thành phần I. Kết luận nào đưa ra dưới đây là đúng:',
    options: [
      'F<sub>RGB</sub> và F<sub>HSI</sub> hoàn toàn giống nhau',
      'F<sub>RGB</sub> có độ nét cao hơn F<sub>HSI</sub>',
      'F<sub>HSI</sub> có màu sắc trung thực hơn F<sub>RGB</sub>'
    ],
    correct: [2]
  },
  {
    id: 119,
    part: 2,
    page: 22,
    question: 'Trong chuẩn nén ảnh tĩnh JPEG sử dụng các kỹ thuật xử lý nhằm loại bỏ:',
    options: [
      'Dư thừa mã trong tín hiệu hình ảnh',
      'Dư thừa trong pixel của ảnh',
      'Dư thừa tâm sinh lý của người quan sát ảnh',
      'A, B, C đều đúng'
    ],
    correct: [3],
    noShuffleOptions: true
  },
  {
    id: 120,
    part: 2,
    page: 22,
    question: 'Chất lượng xử lý ảnh trong hệ thống nén video số thường được đánh giá theo:',
    options: [
      'Sai số tuyệt đối giữa ảnh gốc và ảnh kết quả',
      'Sai số trung bình bình phương giữa ảnh gốc và ảnh kết quả',
      'Tỷ lệ tín hiệu/nhiễu trong ảnh',
      'Cảm nhận tâm sinh lý của nhóm người quan sát.'
    ],
    correct: [3]
  },
  {
    id: 121,
    part: 2,
    page: 23,
    question: 'Thực hiện mã hóa chuỗi tín hiệu nhị phân {1,0,0,0,1,0,0,0,0,0,1,1,1} theo phương pháp RLC (ứng dụng trong JPEG), ta nhận được kết quả:',
    options: [
      '13015011',
      '0131510101',
      '110311051111'
    ],
    correct: [1]
  },
  {
    id: 122,
    part: 2,
    page: 23,
    question: 'Chuổi điểm ảnh có giá trị {10,14,25,40,35,37} được đưa tới mã hóa DPCM không tổn hao. Giá trị ban đầu của bộ dự đoán bằng 10, dự đoán chỉ dựa trên giá trị mẫu ảnh trước đó, không thực hiện mã hóa entropy. Tín hiệu nhận được sau khi mã hóa là chuỗi:',
    options: [
      '10,4,15,30,25,27',
      '10,4,11,15,-5,2',
      '0,4,11,15,-5,2'
    ],
    correct: [2]
  },
  {
    id: 123,
    part: 2,
    page: 23,
    question: 'Trong kỹ thuật nén ảnh JPEG, hệ số khai triển DCT F(0,0) được mã hóa bằng phương pháp:',
    options: [
      'RLC',
      'VLC',
      'DPCM',
      'PCM'
    ],
    correct: [2],
    note: 'Tài liệu gốc trang 23 in thiếu dấu (*) cho câu này. Theo chuẩn nén JPEG (và đối chiếu câu 128), hệ số DC F(0,0) được mã hóa sai phân bằng DPCM (đáp án C).'
  },
  {
    id: 124,
    part: 2,
    page: 23,
    question: 'Biến đổi DCT có tính chất sau:',
    options: [
      'Các hệ số khai triển có giá trị lớn thường tập trung tại miền tần số cao',
      'Mức độ tương quan giữa các hệ số DCT nhỏ',
      'Mức độ tương quan giữa các hệ số DCT lớn'
    ],
    correct: [1]
  },
  {
    id: 125,
    part: 2,
    page: 23,
    question: 'Các hệ số AC của khai triển DCT trong tiêu chuẩn JPEG được mã hóa theo phương pháp:',
    options: [
      'RLC',
      'DPCM',
      'VLC',
      'RLC, DPCM, VLC'
    ],
    correct: [3]
  },
  {
    id: 126,
    part: 2,
    page: 23,
    question: 'Trong chuẩn nén JPEG, các hệ số DCT được lượng tử hóa theo cách sau:',
    options: [
      'Mức lượng tử không đồng đều giữa các hệ số',
      'Lượng tử đồng đều',
      'Mức lượng tử đồng đều cho các hệ số DCT của tín hiệu màu',
      'Hệ số thuộc miền tần số cao được lượng tử hóa chính xác hơn các hệ số khác.'
    ],
    correct: [0]
  },
  {
    id: 127,
    part: 2,
    page: 23,
    question: 'Các hệ số DCT được đọc ra từ ma trận hệ số 2 chiều theo đường zig-zag vì lý do:',
    options: [
      'Quá trình đọc theo đường zig-zag được thực hiện nhanh nhất',
      'Đọc theo đường zig-zag làm tăng xác suất xuất hiện chuỗi bít 0 liên tiếp',
      'Đọc theo đường zig-zag làm tăng tối đa chiều dài chuỗi bít có giá trị bằng 0.'
    ],
    correct: [2]
  },
  {
    id: 128,
    part: 2,
    page: 23,
    question: 'Từ mã dùng để mã hóa hệ số DC trong JPEG bao gồm thành phần:',
    options: [
      'Số thứ tự block DCT và từ mã Huffman',
      'Từ mã Huffman và giá trị hệ số DC (biểu diễn bằng mã nhị phân)',
      'Từ mã Huffman và giá trị sai số giữa hệ số DC block tức thời và block trước đó.',
      'Giá trị hệ số DC của block tức thời và block trước đó'
    ],
    correct: [2]
  },
  {
    id: 129,
    part: 2,
    page: 24,
    question: 'Quá trình mã hóa hệ số AC trong JPEG được thực hiện dựa trên các dữ liệu sau:',
    options: [
      'Biên độ của hệ số AC, giá trị chạy (số lượng bít "0" đứng trước hệ số AC khác 0) và giá trị phân loại của hệ số AC.',
      'Biên độ của hệ số AC và giá trị phân loại của hệ số AC.',
      'Giá trị chạy và giá trị phân loại của hệ số AC.',
      'Biên độ của hệ số AC và số thứ tự của block DCT trong ảnh'
    ],
    correct: [0]
  },
  {
    id: 130,
    part: 2,
    page: 24,
    question: 'Đặc điểm của phương pháp nén JPEG lũy tiến là:',
    options: [
      'Hiệu quả nén cao hơn phương pháp JPEG tuần tự',
      'Tốc độ giải nén nhanh hơn phương pháp JPEG tuần tự',
      'Cho phép hiển thị toàn bộ ảnh nhanh hơn phương pháp JPEG tuần tự (ở dạng thô)'
    ],
    correct: [2]
  },
  {
    id: 131,
    part: 2,
    page: 24,
    question: 'Vector chuyển động được định nghĩa trong chuẩn MPEG là:',
    options: [
      'Các đường thẳng mô tả quỹ đạo chuyển động của chi tiết trong một ảnh',
      'Vector xác định vị trí block ảnh dự đoán trong ảnh tham khảo',
      'Vector xác định vị trí block ảnh I trong ảnh P và B',
      'Vector xác định vị trí ảnh mới so với ảnh được truyền đi trước nó'
    ],
    correct: [1]
  },
  {
    id: 132,
    part: 2,
    page: 24,
    question: 'Ảnh B trong MPEG được mã hóa bằng phương pháp:',
    options: [
      'Nén trong ảnh',
      'Nén với các vector chuyển động',
      'Nén LZW',
      'Nén không tổn thất'
    ],
    correct: [1]
  },
  {
    id: 133,
    part: 2,
    page: 24,
    question: 'Trong các ảnh I, P, B, D, loại ảnh có tỷ lệ nén cao nhất là:',
    options: [
      'Loại I',
      'Loại P',
      'Loại B',
      'Loại D'
    ],
    correct: [2]
  },
  {
    id: 134,
    part: 2,
    page: 24,
    question: 'Cho GOP khép kín có cấu trúc như sau: IBBBPBBBPBBBP, thứ tự truyền các ảnh của GOP này là:',
    options: [
      'IBBBPBBBPBBBP',
      'IPBBBPBBBPBBB',
      'IPPPBBBBBBBBB',
      'IPBBBPBBBBBBP'
    ],
    correct: [1]
  },
  {
    id: 135,
    part: 2,
    page: 24,
    question: 'GOP mở với M=12, N=4 có cấu trúc như sau:',
    options: [
      'IBBBPBBBPBBB',
      'IBBPBBPBBPBB',
      'IBBBBPBBBBPB',
      'IBPBIBPBIBPB'
    ],
    correct: [0]
  },
  {
    id: 136,
    part: 2,
    page: 24,
    question: 'Cấu trúc dòng MPEG bao gồm các lớp sau:',
    options: [
      'Lớp khối, Macroblock, Slice, Picture, GOP và Sequence of Pictures',
      'Macroblock, Slice, Picture, GOP, VOP và GOV',
      'Lớp khối, Macroblock, Slice, Picture, GOP và GOV'
    ],
    correct: [0]
  },
  {
    id: 137,
    part: 2,
    page: 25,
    question: 'Bộ nhớ đệm trong bộ mã hóa MPEG có chức năng:',
    options: [
      'Phân phối lại thứ tự các ảnh I,P,B trong luồng MPEG',
      'Tăng hiệu quả nén ảnh',
      'Duy trì tốc độ luồng bits ở đầu coder không đổi'
    ],
    correct: [2]
  },
  {
    id: 138,
    part: 2,
    page: 25,
    question: 'Chuẩn MPEG-2 cho phép nén ảnh động dựa trên nguyên tắc:',
    options: [
      'Phân cấp chất lượng theo tỷ lệ SRN',
      'Phân cấp chất lượng theo độ phân giải trong không gian',
      'Phân cấp chất lượng theo độ phân giải trong miền thời gian',
      'A,B, C đều đúng'
    ],
    correct: [3],
    noShuffleOptions: true
  },
  {
    id: 139,
    part: 2,
    page: 25,
    question: 'Main profile trong chuẩn MPEG-2 có các thông số sau đây:',
    options: [
      'Ảnh nén loại: P, I, B, tỷ lệ lấy mẫu: 4:2:0, độ phân giải: 720x576, tốc độ: 15Mbps',
      'Ảnh nén loại: P, I, B, tỷ lệ lấy mẫu: 4:2:0, độ phân giải: 352x288, tốc độ: 216Mbps',
      'Ảnh nén loại: P, I, B, tỷ lệ lấy mẫu: 4:2:2, độ phân giải: 720x576, tốc độ: 15Mbps',
      'Ảnh nén loại: D, tỷ lệ lấy mẫu: 4:2:2, độ phân giải: 720x576, tốc độ: 15Mbps'
    ],
    correct: [0]
  }
];

window.QUIZ_QUESTIONS = [
  ...window.QUIZ_QUESTIONS_PART1,
  ...window.QUIZ_QUESTIONS_PART2
];
