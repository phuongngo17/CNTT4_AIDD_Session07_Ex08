# Nhật ký dùng AI

| Lần | Lời giao | Kết quả | Kiểm chứng |
|---|---|---|---|
| 1 | Lập plan theo thứ tự dữ liệu, API, màn hình; giữ nguyên spec. | Plan gồm bốn task. | Duyệt plan, bổ sung kiểm migration chạy lại và so DB cũ trước khi code. |
| 2 | Làm task dữ liệu rồi API, không làm màn hình. | Migration và API thiết bị. | Chạy kiểm trên bản sao dữ liệu cũ, thử thiết bị hợp lệ, Tivi, đổi giờ. |

| Task | Cách kiểm | Đã làm | Kết quả |
|---|---|---|---|
| 1 | Migration trên DB cũ | Tạo bản sao với lịch cũ, chạy API | Lịch cũ giữ tiêu đề và có equipment rỗng. |
| 2 | API và đổi giờ | Gửi Micro/Máy chiếu; gửi Tivi; đổi giờ | Đúng thứ tự; Tivi trả 400 không tạo lịch; đổi giờ giữ thiết bị. |

Task màn hình chưa làm theo yêu cầu chỉ thực hiện hai task đầu. Kiểm chứng bằng Node trên bản sao, không thao tác DB gốc.

Đã mở ba màn Phòng họp, Đặt phòng và Lịch của tôi sau thay đổi; ảnh trong `evidence/`. Build Vite thành công. Chạy lại kiểm tra tự động: `node evidence/verify.cjs ex08 .` khi cổng 5191 đang rảnh.
