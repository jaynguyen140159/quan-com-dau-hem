# Quán Cơm Đầu Hẻm

Game nấu ăn 3D chạy trên trình duyệt: sáng đi chợ, tự tay sơ chế hoặc chơi ghép 3, trưa đứng bếp, tối lo quán. Bắt đầu từ gánh vỉa hè (nhớ dọn kịp khi xe phường tới), rồi thuê nhà, lên nhà hàng và mở chuỗi.

## Chơi
Bật GitHub Pages (**Settings → Pages → Deploy from a branch → main → / (root)**), hoặc chạy `python3 -m http.server` trong thư mục này rồi mở `http://localhost:8000`. Mở thẳng `index.html` từ máy sẽ không chạy.

## Cấu trúc
- `js/data.js`: món, giá, 20 màn, nâng cấp, sự kiện (chỉnh game ở đây)
- `js/hand.js`: tự tay sơ chế; `js/cut.js`: dao thớt; `js/uop.js`: ướp gia vị; `js/board.js`: luật ghép 3; `js/prep.js`: phần hình ghép 3
- `js/places.js`, `js/raid.js`: mặt bằng và màn xe phường
- `js/market.js`, `js/kitchen.js`: chợ và bếp; `js/models.js`: mô hình 3D
- `js/main.js`: vòng chơi và giao diện; `js/save.js`: lưu game
- `node test/can.mjs 90 1-20`: cho máy chơi thử để cân độ khó; `node test/luu.mjs`: thử mã lưu

## Nguồn hình
- Nhân vật: mẫu VRoid (CC0), đã thu gọn. Đồ bếp: KayKit Restaurant Bits của Kay Lousberg (CC0). Thư viện three.js (MIT).
