# Plan: thiết bị cần chuẩn bị

Spec đã duyệt: `docs/specs/equipment-request.md`. Thực hiện theo thứ tự, chỉ làm task sau khi task trước đạt.

1. **Dữ liệu:** thêm cột equipment mặc định mảng rỗng bằng migration không xóa dữ liệu. Kiểm trên bản sao DB cũ: so sánh từng dòng, chạy migration hai lần.
2. **API:** kiểm danh sách hợp lệ, lưu theo thứ tự spec, trả danh sách ở GET và giữ khi đổi giờ. Kiểm đặt thiết bị hợp lệ, từ chối Tivi mà không tạo lịch, đổi giờ giữ thiết bị và lịch cũ trả mảng rỗng.
3. **Giao diện đặt:** ba checkbox mặc định bỏ chọn, gửi thiết bị. Kiểm chọn và không chọn.
4. **Thẻ lịch:** hiển thị thiết bị theo thứ tự, ẩn khi rỗng. Kiểm đổi giờ, lịch cũ và ba màn cũ.

## Duyệt plan
Điều chỉnh trước khi code: migration phải chạy được nhiều lần và so sánh dữ liệu trên bản sao DB cũ, không chỉ kiểm một DB mới. Hai task giao diện để lại theo yêu cầu.
