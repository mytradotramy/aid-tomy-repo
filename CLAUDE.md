# CLAUDE.md — Quy tắc dự án AID Design System

Dự án Design System code-first: **Next.js (App Router) + TypeScript + CSS Modules + CSS Variables**.
Đọc `DESIGN.md` trước khi viết bất kỳ style nào.

## Môi trường làm việc

- Quản lý bằng Git/GitHub. `node_modules/`, `.next/` đã nằm trong `.gitignore`.
- **Đầu phiên:** thiếu `node_modules` → `npm install` trước khi build/dev.
- **Trang demo offline:** `npm run export` sinh `demo/` (bấm đúp `demo/index.html`). `demo/` là bản build, nằm trong
  `.gitignore`; chỉ export khi người dùng cần bản offline.
- Máy có thể chưa có Node: nếu `node` không có trong PATH, thử `~/.local/node/bin`; nếu vẫn không có thì hỏi
  người dùng trước khi cài.

## Ràng buộc công nghệ

- **Cấm** Tailwind CSS, styled-components, CSS-in-JS, thư viện UI có sẵn style.
- Chỉ dùng: `clsx` (qua `cn()` trong `src/lib/utils.ts`), `lucide-react` (icon), `@radix-ui/*` (lõi hành vi, không style).
- Style chỉ nằm trong `*.module.css`; giá trị màu **luôn** là `var(--...)` từ `src/tokens/semantic.css`. Cấm mã Hex/RGB/HSL trực tiếp.
- Token mới: thêm primitive (nếu cần) vào `primitives.css`, rồi map trong `semantic.css` cho **cả** `:root` và `.dark`.

## Luật đồng bộ cặp đôi (BẮT BUỘC)

1. **Đủ bộ 3 file** — mỗi component trong `src/components/ui/` và `src/components/patterns/` là một folder gồm đúng:
   `Component.tsx`, `Component.module.css`, `index.ts` (re-export component + types).
2. **Sửa cùng lúc** — mọi thay đổi props / `variant` / `size` / state trong `.tsx` phải được cập nhật **đồng thời** trong `.module.css` (thêm, đổi tên hoặc xoá class tương ứng) trong cùng một lần chỉnh sửa.
3. **Đối chiếu chéo trước khi kết thúc** — trước khi báo xong, tự kiểm tra:
   - Mọi `styles.xxx` / `styles[...]` dùng trong `.tsx` đều có class `.xxx` trong `.module.css` (với `styles[variant]`, mỗi giá trị của union type phải có class cùng tên).
   - Mọi class trong `.module.css` đều được dùng trong `.tsx` (không để class chết).
   - Cập nhật dòng chú thích `/* Classes: ... */` ở đầu file `.module.css`.
4. **Tự động cập nhật Gallery** — khi tạo component mới hoặc thêm variant/size/state, phải thêm demo vào
   `src/components/showcase/gallery/ComponentGallery.tsx` với đủ biến thể và trạng thái (Default, Hover, Disabled, Loading, Error nếu áp dụng).
5. Token mới → cập nhật bảng trong `DESIGN.md` và danh sách trong `src/components/showcase/foundations/TokenShowcase.tsx`.

## Quy ước code

- Import qua alias `@/` và qua `index.ts` của component: `import { Button } from "@/components/ui/Button";`
- Component có tương tác/hook/Radix cần `"use client"` ở đầu file.
- Props mở rộng từ `ComponentProps<"element">`, nhận `className` và gộp bằng `cn()`.
- Text UI viết tiếng Việt.

## Kiểm tra bắt buộc trước khi báo hoàn tất

```bash
npm run build      # phải thành công 100% (TypeScript + đóng gói)
npm run lint
grep -rnE "#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(" src --include="*.module.css"   # phải rỗng
```
