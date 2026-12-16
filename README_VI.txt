CAX-PCTP 360 v2.2 – CAX BROWSER PORTABLE
Electron + Chromium tích hợp, profile độc lập

1. KIẾN TRÚC
- Chạy trong Chromium đóng gói cùng Electron; không gọi Edge/Chrome hệ thống.
- CAX Browser chỉ mở ứng dụng nội bộ cax-app://app/; không phải trình duyệt web đa dụng.
- Tắt menu, DevTools, popup ngoài và chặn HTTP/HTTPS/WebSocket ra ngoài.

2. HỒ SƠ DỮ LIỆU RIÊNG
- BrowserProfile/UserData và BrowserProfile/SessionData nằm cạnh EXE Portable.
- Không dùng cookies, lịch sử, cache, Local Storage hoặc IndexedDB của Edge/Chrome.
- Khi sao chép sang máy khác, đóng chương trình và sao chép cả EXE cùng BrowserProfile.

3. MÀN HÌNH ĐĂNG NHẬP RIÊNG
- Màn hình đăng nhập/khởi tạo được hiển thị tách biệt; appShell bị ẩn và inert cho đến khi xác thực thành công.
- Khi khóa phiên, nội dung màn hình làm việc được xóa khỏi DOM trước khi hiện lại đăng nhập.
- Hỗ trợ tự khóa theo thời gian không hoạt động.

4. QUẢN LÝ NGƯỜI DÙNG (ADMIN)
- Tài khoản admin đầu tiên được tạo ở bước khởi tạo bảo mật.
- Admin vào phân hệ Tài khoản > Thêm người dùng để tạo tài khoản Chỉ huy hoặc Cán bộ.
- Tên đăng nhập từ 3–40 ký tự, tự chuẩn hóa chữ thường; mật khẩu tối thiểu 12 ký tự.
- Tài khoản Cán bộ bắt buộc liên kết với một cán bộ trong danh sách Cán bộ phụ trách.
- Admin có thể đặt lại mật khẩu người dùng (yêu cầu nhập lại mật khẩu admin) hoặc xóa tài khoản (yêu cầu xác thực admin).
- Không cho tạo thêm tài khoản admin từ giao diện; không cho tự xóa tài khoản admin đang đăng nhập.
- Các thao tác tạo, đặt lại mật khẩu và xóa tài khoản được ghi nhật ký trong kho mã hóa.

5. BUILD EXE TRÊN WINDOWS
Yêu cầu: Windows 10/11 x64, Node.js 22+, kết nối Internet trong lần build đầu.
- Giải nén dự án, chạy BUILD_WINDOWS.cmd.
- EXE được tạo trong thư mục dist.
- Hoặc dùng GitHub Actions workflow: Build CAX-PCTP 360 Portable (Windows x64).

6. CHUYỂN DỮ LIỆU
Profile v2.2 tiếp tục sử dụng profile Electron riêng. Khi nâng từ bản trước, hãy tạo file .caxbackup đã mã hóa, sau đó đăng nhập v2.2 và phục hồi file này. Giữ bản cũ cho đến khi xác nhận dữ liệu đã chuyển đủ.

7. GIỚI HẠN BẢO MẬT
Phân quyền ứng dụng và mã hóa cục bộ không chống được người có quyền quản trị Windows hoặc mã độc chạy dưới cùng tài khoản máy. Không lưu tài liệu mật hoặc hồ sơ nghiệp vụ không được phép lưu cục bộ. Cần sao lưu file .caxbackup và giữ mật khẩu riêng.
