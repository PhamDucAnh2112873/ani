// ============================================================================
// CẤU HÌNH KỶ NIỆM 1 NĂM YÊU NHAU
// Bạn chỉ cần sửa thông tin ở đây và bỏ ảnh vào thư mục `images/` là xong!
// ============================================================================

const CONFIG = {
  // Tiêu đề trên máy gắp thú
  machineTitle: "365 DAYS OF US",
  machineSubtitle: "1st Anniversary Memory Claw",

  // Mật khẩu mở khóa web (6 chữ số)
  passcode: "191225",

  // Ngày bắt đầu yêu nhau (YYYY-MM-DD) để hiển thị số ngày bên nhau
  startDate: "2025-12-19",

  // Tên hai bạn
  partnerName: "Vợ iu",
  yourName: "Chồng",

  // 10 KỶ NIỆM (Mỗi lần gắp trúng 1 viên nang sẽ mở ra 1 kỷ niệm)
  // Đặt ảnh của bạn vào thư mục `images/` rồi điền đường dẫn, ví dụ: "images/01.jpg"
  // Nếu chưa có ảnh, code sẽ tự hiện khung minh họa cực xinh để bạn test trước!
  memories: [
    {
      id: 1,
      date: "",
      title: "Hồi mới iu",
      caption: "Hồi mới iu dễ thưn vẽ vời, nhưng giấu tất cả mọi ngừi và up locket chỉ toi (dù bây giờ vẫn vậy)",
      image: "images/01.jpg",
      capsuleColor: "#ff7eb3",
      emoji: "💌"
    },
    {
      id: 2,
      date: "",
      title: "Ngày anh bảo vệ tốt nghiệp",
      caption: "Ngày anh bảo vệ tốt nghiệp nè!!! Nhưng vợ chả đến, bùn thiuuuuu. Vợ tốt nghiệp là anh đến đấy nhá :D",
      image: "images/02.jpg",
      capsuleColor: "#7afcff",
      emoji: "🎓"
    },
    {
      id: 3,
      date: "",
      title: "Bữa thịt kho đầu tiên",
      caption: "Bữa thịt kho đầu tiên, hồi ý ngon zl. Giờ vẫn ngon nhưng mỗi lần ngon 1 kiểu :))))",
      image: "images/03.jpg",
      capsuleColor: "#feff9c",
      emoji: "🍖"
    },
    {
      id: 4,
      date: "",
      title: "Chăm vợ ốm",
      caption: "Vợ ốm anh mua cháo mua nướt ún cute :))) Hồi vợ ở trọ dễ chăm thiệc chứ",
      image: "images/04.jpg",
      capsuleColor: "#a7f3d0",
      emoji: "🧃"
    },
    {
      id: 5,
      date: "",
      title: "Buổi đi làm gốm",
      caption: "Đi làm gốm mà bống ao ướttt!!! Quá điẹp! Quá tuỵt vừi",
      image: "images/05.jpg",
      capsuleColor: "#fca5a5",
      emoji: "🏺"
    },
    {
      id: 6,
      date: "",
      title: "Bó dâu tây cho 2 mẹ",
      caption: "Nỗ lực đầu tiên cho 2 mẹ, thậc là khéo tay. Dâu tây ăng còn ngoăn nứa !!!",
      image: "images/06.jpg",
      capsuleColor: "#c4b5fd",
      emoji: "🍓"
    },
    {
      id: 7,
      date: "",
      title: "Túi con thỏ",
      caption: "Túi con thỏ ai mua cho bống iu đâyyyyy!!!",
      image: "images/07.jpg",
      capsuleColor: "#fdba74",
      emoji: "🐰"
    },
    {
      id: 8,
      date: "",
      title: "Hoa Lego",
      caption: "Hoa....lego.....và mèo phá hoại",
      image: "images/08.jpg",
      capsuleColor: "#f9a8d4",
      emoji: "💐"
    },
    {
      id: 9,
      date: "",
      title: "Bộ ảnh siêu xinh",
      caption: "Ngừi đã tài trợ bộ ảnh này thậc là quá đáng iu nhò",
      image: "images/09.jpg",
      capsuleColor: "#93c5fd",
      emoji: "📸"
    },
    {
      id: 10,
      date: "",
      title: "Tấm chồng thích nhất",
      caption: "Ảnh vợ mà chồng thít nhất trong bộ sưu tập nhá",
      image: "images/10.jpg",
      capsuleColor: "#fde047",
      emoji: "💖"
    }
  ],

  // THÔNG ĐIỆP ĐẶC BIỆT Ở LẦN GẮP CUỐI CÙNG (Sau khi mở hết 10 ảnh)
  finalMessage: {
    badge: "✨ KỶ NIỆM 1 NĂM YÊU NHAU (19.12.2025 – 19.12.2026) ✨",
    headline: "Gửi vợ iu của chồng,",
    body: [
      "1 năm đã trôi qua dùi vợ iu ạ. Nước mắt chắc cũng chảy thành sông. Có đôi lần mình yếu đuối, có đôi lần mình mệt mỏi. Nhưng mà đến giờ mình vẫn ở đây vợ iu nhò.",
      "Sắp tới chồng mong vợ sẽ thành công trên con đường của mình, dù em có đi đâu, nhìn lại đằng sau vẫn có những kỷ niệm của chúng mình... và anhh. Vợ nhó!!!",
      "IU VỢ NHỨT TRƠN ĐỜIII!! ❤️"
    ],
    signature: "— Chồng của vợ —",
    // Tặng kèm 1 voucher đặc quyền nho nhỏ ở cuối thư (có thể sửa hoặc bỏ trống "")
    bonusVoucher: ""
  },

  // BẤT NGỜ BÍ MẬT (Hiện ra khi bấm 5 lần vào trái tim ❤️ ở góc trên)
  easterEgg: {
    title: "🤫 Bí mật nhỏ của chồng",
    message: "#IUVONHATTRENDOI\nP/s: Ai bảo không iu làm choá"
  }
};
