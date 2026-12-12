# AID Design System

Bộ Design System được dựng **bằng code** thay vì bằng Figma. Mở lên là một trang web, xem được như một file Figma "sống":

| Trên trang web có gì | Tương đương bên Figma |
| --- | --- |
| **Foundations** — màu, chữ, khoảng cách, bo góc | Trang Styles / Variables |
| **Components** — Button, Input, Badge, Card, Modal, FormField | Trang Components (đủ variant & state) |
| **Feature Flows** — Đăng nhập → Quên mật khẩu → Thành công | Trang Flow / Prototype |
| Nút **Sáng / Tối** ở góc phải trên | Đổi mode Light / Dark của Variables |

---

## Mở trang demo

| Cách | Tự cập nhật khi sửa? | Cần gì |
| --- | --- | --- |
| **`npm install` rồi `npm run dev`** | Có — sửa xong ~1 giây là trang đổi | Đã cài [Node.js](https://nodejs.org) bản **LTS** |
| **`npm run export` rồi bấm đúp `demo/index.html`** | Không — là bản chụp lúc export | Node.js để export; người xem không cần gì |

### Cách 1 — chạy dev server (dùng khi đang làm việc)

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000). Tắt: `Ctrl + C` trong Terminal.

### Cách 2 — bản offline (dùng để gửi người khác)

```bash
npm install
npm run export
```

Sinh thư mục `demo/` (không đưa lên repo). Bấm đúp `demo/index.html` để xem, hoặc nén `demo/` gửi đi.

---

## Tìm đồ ở đâu

| Đường dẫn | Bên trong có gì |
| --- | --- |
| [DESIGN.md](DESIGN.md) | "Luật" về màu, chữ, khoảng cách |
| `src/tokens` | Bảng màu & token (giống trang Variables) |
| `src/components/ui` | Component cơ bản: Button, Input, Badge, Card, Modal |
| `src/components/patterns` | Component ghép: FormField (nhãn + ô nhập + thông báo lỗi) |
| `src/components/showcase` | Các trang trưng bày: Foundations, Gallery, Flows |
| `src/app` | Trang chủ ghép tất cả lại |
| [CLAUDE.md](CLAUDE.md) | Hướng dẫn dành cho Claude Code (bạn không cần đọc) |

---

## Muốn sửa hay thêm gì?

Cách dễ nhất: **nói với Claude Code bằng tiếng Việt**, ví dụ:

- "Thêm variant `danger` cho Button"
- "Đổi màu chính sang xanh lá"
- "Tạo component Tooltip mới"

Claude sẽ tự sửa đủ các file liên quan, thêm vào trang Gallery và kiểm tra lỗi trước khi báo xong.

---

## Gặp lỗi?

| Thấy dòng này | Làm gì |
| --- | --- |
| `npm: command not found` | Cài [Node.js](https://nodejs.org) bản LTS |
| `next: command not found` | `rm -rf node_modules .next && npm install` |
| Trang localhost trắng / không vào được | Kiểm tra Terminal chạy `npm run dev` còn mở không |
