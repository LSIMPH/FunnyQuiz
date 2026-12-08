// questions.js - CẤU HÌNH CÂU HỎI VÀ DANH SÁCH 4 TỔ
// Bạn có thể dễ dàng chỉnh sửa câu hỏi tại đây hoặc chỉnh sửa trực tiếp trên giao diện Web!

const DEFAULT_GAME_DATA = {
  // Cấu hình tên và thành viên của 4 Tổ (Vương Quốc)
  teams: [
    {
      id: 1,
      name: "Tổ 1 - Vương Quốc Rồng Lửa",
      members: [
        "Thu Hà", "Yến Nhi", "Ngọc Hiền", "Tấn Trung", "Hồng Nhung",
        "Oanh Tuyết", "Hoàng Hân", "Đình Nhật", "Minh Thịnh"
      ]
    },
    {
      id: 2,
      name: "Tổ 2 - Vương Quốc Băng Phong",
      members: [
        "Hạnh Thảo", "Hữu Hoàng", "Trầm My", "Huỳnh My", "Lê Trâm", "Ánh Như",
        "Tuấn Kiệt", "Trương Huy", "Kim Cúc", "Tăng Hiền"
      ]
    },
    {
      id: 3,
      name: "Tổ 3 - Vương Quốc Lôi Thần",
      members: [
        "Quốc Khánh", "Trà Đông", "Khánh Linh", "Diễm Hồng",
        "Kiều Phương", "Bảo An", "Hoàng Quốc", "Hữu Huy", "Thanh Thắng"
      ]
    },
    {
      id: 4,
      name: "Tổ 4 - Vương Quốc Đất Mẹ",
      members: [
        "Tấn Quân", "Hữu Khang", "Văn Huy", "Xuân Trang", "Công Linh",
        "Huỳnh Lam", "Thúy Nhung", "Võ Trâm", "Văn Phúc", "Hoàng Long"
      ]
    }
  ],

  // VÒNG 1: TỨ KẾT (Phần I. Trắc nghiệm - 10 câu đầu)
  round1: [
    {
      id: 1,
      match: "1vs2",
      question: "Biểu mẫu web (form) được sử dụng chủ yếu để làm gì?",
      options: [
        "A. Trang trí giao diện website.",
        "B. Thu thập dữ liệu từ người dùng.",
        "C. Tạo hiệu ứng chuyển động.",
        "D. Chèn hình ảnh vào website."
      ],
      correctAnswer: 1,
      explain: "Đáp án B. Biểu mẫu web (form) dùng để thu thập dữ liệu từ người dùng và gửi về máy chủ xử lý."
    },
    {
      id: 2,
      match: "1vs2",
      question: "Thẻ HTML nào được sử dụng để bao quanh nội dung của một biểu mẫu web?",
      options: [
        "A. <input>",
        "B. <table>",
        "C. <form>",
        "D. <div>"
      ],
      correctAnswer: 2,
      explain: "Đáp án C. Thẻ <form> bao quanh các phần tử nhập liệu và điều khiển của biểu mẫu."
    },
    {
      id: 3,
      match: "1vs2",
      question: "Thuộc tính nào của thẻ <input> dùng để xác định kiểu nhập dữ liệu?",
      options: [
        "A. name",
        "B. id",
        "C. value",
        "D. type"
      ],
      correctAnswer: 3,
      explain: "Đáp án D. Thuộc tính type quy định kiểu dữ liệu/điều khiển của thẻ <input> (text, password, radio, checkbox,...)."
    },
    {
      id: 4,
      match: "1vs2",
      question: "Để tạo ô nhập mật khẩu mà các ký tự được che đi, ta sử dụng:",
      options: [
        "A. type=\"text\"",
        "B. type=\"password\"",
        "C. type=\"hidden\"",
        "D. type=\"secret\""
      ],
      correctAnswer: 1,
      explain: "Đáp án B. type=\"password\" giúp ẩn các ký tự mật khẩu khi người dùng nhập."
    },
    {
      id: 5,
      match: "1vs2",
      question: "Muốn người dùng có thể chọn nhiều sở thích cùng lúc, ta sử dụng:",
      options: [
        "A. type=\"radio\"",
        "B. type=\"text\"",
        "C. type=\"checkbox\"",
        "D. type=\"password\""
      ],
      correctAnswer: 2,
      explain: "Đáp án C. type=\"checkbox\" cho phép người dùng chọn nhiều phương án cùng lúc."
    },
    {
      id: 6,
      match: "3vs4",
      question: "Khi sử dụng nhiều nút radio trong cùng một nhóm, thuộc tính nào cần có cùng giá trị để chúng chỉ cho phép chọn một phương án?",
      options: [
        "A. id",
        "B. value",
        "C. name",
        "D. type"
      ],
      correctAnswer: 2,
      explain: "Đáp án C. Các nút radio có cùng thuộc tính name sẽ thuộc cùng một nhóm và chỉ chọn được một phương án."
    },
    {
      id: 7,
      match: "3vs4",
      question: "Phần tử HTML nào được sử dụng để tạo danh sách lựa chọn thả xuống?",
      options: [
        "A. <textarea>",
        "B. <select>",
        "C. <label>",
        "D. <fieldset>"
      ],
      correctAnswer: 1,
      explain: "Đáp án B. Thẻ <select> dùng để tạo danh sách lựa chọn thả xuống."
    },
    {
      id: 8,
      match: "3vs4",
      question: "Thẻ nào dùng để khai báo từng lựa chọn bên trong danh sách thả xuống?",
      options: [
        "A. <option>",
        "B. <legend>",
        "C. <input>",
        "D. <label>"
      ],
      correctAnswer: 0,
      explain: "Đáp án A. Mỗi mục lựa chọn bên trong <select> được khai báo bằng thẻ <option>."
    },
    {
      id: 9,
      match: "3vs4",
      question: "Muốn tạo vùng nhập văn bản có nhiều dòng, ta sử dụng thẻ nào?",
      options: [
        "A. <input type=\"text\">",
        "B. <textarea>",
        "C. <textbox>",
        "D. <paragraph>"
      ],
      correctAnswer: 1,
      explain: "Đáp án B. Thẻ <textarea> tạo vùng nhập văn bản nhiều dòng."
    },
    {
      id: 10,
      match: "3vs4",
      question: "Thuộc tính for của thẻ <label> có tác dụng gì?",
      options: [
        "A. Xác định màu chữ của nhãn.",
        "B. Liên kết nhãn với phần tử có id tương ứng.",
        "C. Tạo nút gửi dữ liệu.",
        "D. Xác định kích thước biểu mẫu."
      ],
      correctAnswer: 1,
      explain: "Đáp án B. Thuộc tính for liên kết <label> với phần tử nhập liệu có thuộc tính id trùng khớp."
    }
  ],

  // VÒNG 2: CHUNG KẾT 2 TỔ (Phần II. Trắc nghiệm Đúng/Sai - 4 câu)
  round2: [
    {
      id: 1,
      question: "Câu 1. Xét các nhận định sau về biểu mẫu HTML:",
      statements: [
        { label: "a", text: "Thẻ <form> được sử dụng để tạo biểu mẫu web.", isTrue: true },
        { label: "b", text: "Thuộc tính type=\"checkbox\" cho phép người dùng chọn nhiều phương án.", isTrue: true },
        { label: "c", text: "Thẻ <legend> dùng để tạo nhãn liên kết với ô nhập liệu.", isTrue: false },
        { label: "d", text: "Thẻ <input> bắt buộc phải có thẻ đóng </input>.", isTrue: false }
      ],
      explain: "a) Đúng — b) Đúng — c) Sai (<legend> là tiêu đề cho <fieldset>, không phải <label>) — d) Sai (<input> là thẻ đơn, không có thẻ đóng)."
    },
    {
      id: 2,
      question: "Câu 2. Cho đoạn mã HTML sau và xét tính đúng/sai của các nhận định:",
      code: "<form action=\"xuly.php\" method=\"post\">\n    <label for=\"hoten\">Họ tên:</label>\n    <input type=\"text\" id=\"hoten\" name=\"hoten\">\n    <input type=\"submit\" value=\"Gửi\">\n</form>",
      statements: [
        { label: "a", text: "Biểu mẫu sử dụng phương thức gửi dữ liệu POST.", isTrue: true },
        { label: "b", text: "Khi nhấn vào chữ \"Họ tên:\", ô nhập tương ứng sẽ được đưa vào trạng thái focus.", isTrue: true },
        { label: "c", text: "Thuộc tính action xác định kiểu dữ liệu của ô nhập.", isTrue: false },
        { label: "d", text: "Nút \"Gửi\" được tạo bằng thẻ <input type=\"submit\">.", isTrue: true }
      ],
      explain: "a) Đúng — b) Đúng (do for=\"hoten\" liên kết với id=\"hoten\") — c) Sai (action xác định địa chỉ nhận dữ liệu) — d) Đúng."
    },
    {
      id: 3,
      question: "Câu 3. Phát biểu về các phần tử lựa chọn trong HTML:",
      statements: [
        { label: "a", text: "Các nút radio có cùng giá trị thuộc tính name thuộc cùng một nhóm lựa chọn.", isTrue: true },
        { label: "b", text: "Các nút checkbox cùng name chỉ cho phép chọn duy nhất một phương án.", isTrue: false },
        { label: "c", text: "Thẻ <option> được sử dụng để khai báo các lựa chọn trong <select>.", isTrue: true },
        { label: "d", text: "Thẻ <datalist> có thể cung cấp danh sách gợi ý cho ô nhập liệu.", isTrue: true }
      ],
      explain: "a) Đúng — b) Sai (checkbox cho phép chọn nhiều phương án dù cùng name) — c) Đúng — d) Đúng."
    },
    {
      id: 4,
      question: "Câu 4. Phát biểu về các thuộc tính và thẻ trong biểu mẫu HTML:",
      statements: [
        { label: "a", text: "Thuộc tính id có thể được sử dụng để liên kết với thuộc tính for của thẻ <label>.", isTrue: true },
        { label: "b", text: "Thuộc tính value có thể xác định giá trị gửi đi của một phần tử nhập liệu.", isTrue: true },
        { label: "c", text: "Thuộc tính method dùng để xác định địa chỉ nhận dữ liệu biểu mẫu.", isTrue: false },
        { label: "d", text: "Một biểu mẫu <form> có thể chứa nhiều nhóm <fieldset>.", isTrue: true }
      ],
      explain: "a) Đúng — b) Đúng — c) Sai (method xác định phương thức gửi GET/POST, địa chỉ là action) — d) Đúng."
    }
  ],

  // VÒNG ANH HÙNG: ĐẨY NHANH 10 CÂU (Phần III. Trắc nghiệm nhiều lựa chọn - 10 câu cuối)
  heroRound: [
    {
      id: 1,
      question: "Câu 11. Thẻ <fieldset> được sử dụng để làm gì?",
      options: [
        "A. Tạo ô nhập mật khẩu.",
        "B. Tạo nút gửi biểu mẫu.",
        "C. Nhóm các phần tử có liên quan trong biểu mẫu.",
        "D. Tạo danh sách lựa chọn."
      ],
      answer: "C. Nhóm các phần tử có liên quan trong biểu mẫu."
    },
    {
      id: 2,
      question: "Câu 12. Thẻ <legend> có chức năng gì?",
      options: [
        "A. Tạo tiêu đề cho nhóm phần tử trong <fieldset>.",
        "B. Tạo nút gửi biểu mẫu.",
        "C. Tạo ô nhập văn bản.",
        "D. Tạo danh sách thả xuống."
      ],
      answer: "A. Tạo tiêu đề cho nhóm phần tử trong <fieldset>."
    },
    {
      id: 3,
      question: "Câu 13. Thuộc tính name của phần tử nhập liệu thường được sử dụng để làm gì?",
      options: [
        "A. Thay đổi màu sắc của phần tử.",
        "B. Xác định tên dữ liệu khi gửi biểu mẫu.",
        "C. Tạo đường viền cho ô nhập.",
        "D. Ẩn nội dung người dùng nhập."
      ],
      answer: "B. Xác định tên dữ liệu khi gửi biểu mẫu."
    },
    {
      id: 4,
      question: "Câu 14. Trong thẻ <input>, thuộc tính value thường dùng để làm gì?",
      options: [
        "A. Xác định giá trị của phần tử nhập liệu.",
        "B. Xác định màu nền.",
        "C. Xác định kích thước chữ.",
        "D. Xác định vị trí phần tử."
      ],
      answer: "A. Xác định giá trị của phần tử nhập liệu."
    },
    {
      id: 5,
      question: "Câu 15. Để tạo nút gửi dữ liệu của biểu mẫu, ta sử dụng:",
      options: [
        "A. type=\"text\"",
        "B. type=\"radio\"",
        "C. type=\"submit\"",
        "D. type=\"checkbox\""
      ],
      answer: "C. type=\"submit\""
    },
    {
      id: 6,
      question: "Câu 16. Thẻ HTML nào cho phép người dùng chọn tệp từ thiết bị?",
      options: [
        "A. <input type=\"file\">",
        "B. <input type=\"text\">",
        "C. <input type=\"radio\">",
        "D. <input type=\"password\">"
      ],
      answer: "A. <input type=\"file\">"
    },
    {
      id: 7,
      question: "Câu 17. Thuộc tính action trong thẻ <form> dùng để làm gì?",
      options: [
        "A. Xác định địa chỉ nhận và xử lý dữ liệu biểu mẫu.",
        "B. Xác định màu nền biểu mẫu.",
        "C. Xác định số lượng ô nhập liệu.",
        "D. Xác định kiểu chữ của biểu mẫu."
      ],
      answer: "A. Xác định địa chỉ nhận và xử lý dữ liệu biểu mẫu."
    },
    {
      id: 8,
      question: "Câu 18. Thuộc tính method trong thẻ <form> dùng để xác định điều gì?",
      options: [
        "A. Tên của biểu mẫu.",
        "B. Phương thức gửi dữ liệu.",
        "C. Kích thước biểu mẫu.",
        "D. Màu sắc của biểu mẫu."
      ],
      answer: "B. Phương thức gửi dữ liệu."
    },
    {
      id: 9,
      question: "Câu 19. Thẻ <input> trong HTML có đặc điểm nào?",
      options: [
        "A. Luôn phải có thẻ đóng.",
        "B. Là thẻ đơn, không cần thẻ đóng.",
        "C. Chỉ được sử dụng bên trong <table>.",
        "D. Chỉ dùng để nhập văn bản."
      ],
      answer: "B. Là thẻ đơn, không cần thẻ đóng."
    },
    {
      id: 10,
      question: "Câu 20. Thẻ <datalist> thường được sử dụng với phần tử nào để cung cấp danh sách gợi ý khi nhập dữ liệu?",
      options: [
        "A. <textarea>",
        "B. <select>",
        "C. <input>",
        "D. <fieldset>"
      ],
      answer: "C. <input>"
    }
  ],

  // VÒNG BOSS: CÂU HỎI TỰ LUẬN 5 PHÚT VỚI NỮ THẦN
  bossRound: {
    title: "PHÁN QUYẾT TỐI THƯỢNG CỦA NỮ THẦN HN12A10",
    question: "Dựa vào hình ảnh biểu mẫu 'ĐĂNG KÝ THÔNG TIN' và các thẻ/thuộc tính HTML gợi ý bên phải, hãy trình bày cách thiết kế biểu mẫu HTML hoàn chỉnh cho từng trường thông tin (Họ và tên, Mật khẩu, Giới tính, Sở thích, Lớp học, Ghi chú và nút Gửi đăng ký).",
    image: "assets/images/cauhoituluan.jpg",
    timeLimit: 300, // 5 phút (300 giây)
    instructions: "Đại Anh Hùng có 5 phút suy nghĩ và thuyết trình trước toàn thể hội đồng Nữ thần và các vương quốc."
  }
};
