# DESIGN.md — AID Design System

Tài liệu nguồn sự thật (source of truth) cho token, nguyên tắc thẩm mỹ và quy tắc viết style.

## 1. Kiến trúc token 2 tầng

```
primitives.css  ──(var)──▶  semantic.css  ──(var)──▶  *.module.css
 giá trị thô                 ngữ cảnh UI               component
 --brand-600                 --color-action-primary    background: var(--color-action-primary)
```

| Tầng | File | Đặt tên theo | Ai được dùng |
| --- | --- | --- | --- |
| Primitives | `src/tokens/primitives.css` | Bản chất (màu, thang số) | **Chỉ** `semantic.css` |
| Semantic | `src/tokens/semantic.css` | Chức năng UI, có Light (`:root`) + Dark (`.dark`) | Mọi `.module.css` |

Dark Mode = thêm class `.dark` vào `<html>`. Chỉ tầng semantic được định nghĩa lại, component tự đổi màu mà không cần sửa.

## 2. Bảng token hiện có

### 2.1 Primitives

| Nhóm | Token |
| --- | --- |
| Neutral (xám trung tính) | `--neutral-0, 50 (#f7f7f7), 100 … 900 (#191919), 950 (#000)` |
| Brand (lime) | `--brand-50 … --brand-900`, gốc `--brand-500` = #a4e974, `--brand-600` = #71c338 (viền focus) |
| Trạng thái | `--red-*`, `--green-*`, `--amber-*`, `--blue-*` (50, 100, 400, 500, 600, 700, 900) |
| Alpha | `--black-alpha-08, 16, 40, 60, 70`, `--white-alpha-60` |
| Spacing (4px base) | `--space-0`, `--space-1` (4px) … `--space-12` (80px) |
| Font size | `--font-size-xs` (12) · `sm` (14) · `md` (16) · `lg` (18) · `xl` (20) · `2xl` (24) · `3xl` (30) · `4xl` (36) |
| Font | `--font-family-sans` (Open Sans qua `next/font`, biến `--font-open-sans`), `--font-family-mono`, `--font-weight-*`, `--line-height-tight/normal` |
| Radius | `--radius-none`, `--radius-sm` (4) · `--radius-md` (8) · `--radius-lg` (12) · `--radius-xl` (16) · `--radius-2xl` (28) · `--radius-3xl` (40) · `--radius-full` |
| Shadow / Motion | `--shadow-sm/md/lg`, `--duration-fast/normal`, `--easing-standard` |

### 2.2 Semantic

| Nhóm | Token | Light → Dark |
| --- | --- | --- |
| Surface | `--color-surface-canvas` | neutral-50 → neutral-950 |
| | `--color-surface-card` | neutral-0 → neutral-900 |
| | `--color-surface-raised` | neutral-0 → neutral-800 |
| | `--color-surface-subtle` | neutral-50 → neutral-800 |
| | `--color-surface-inverse`, `--color-surface-overlay` | |
| | `--color-surface-glass` (thẻ kính mờ) | white-alpha-60 → black-alpha-40 |
| | `--color-surface-keypad` (nền NumPad) | neutral-300 → neutral-950 |
| | `--color-surface-camera`, `--color-scrim` (nền + lớp phủ màn quét QR) | neutral-700, black-alpha-70 (không đổi theo mode) |
| | `--color-on-scrim` (chữ, viền, icon trên lớp phủ) | neutral-0 (không đổi theo mode) |
| Text | `--color-text-primary` | neutral-950 → neutral-50 |
| | `--color-text-secondary` | neutral-500 → neutral-400 |
| | `--color-text-on-action` (chữ trên nền lime) | neutral-950 → neutral-950 |
| | `--color-text-on-destructive` (chữ trên nền đỏ) | neutral-0 → neutral-0 |
| | `--color-text-tertiary`, `-disabled`, `-inverse`, `-link`, `-error`, `-success` | |
| Border | `--color-border-default`, `-strong`, `-focus`, `-error`, `--color-focus-ring`, `--color-focus-ring-error` | |
| Action | `--color-action-primary` (+ `-hover`, `-active`) | brand-500 → brand-500 |
| | `--color-action-secondary` (+ `-hover`) | neutral-200 → neutral-800 |
| | `--color-action-ghost-hover` | |
| | `--color-action-destructive` (+ `-hover`) | red-600 → red-500 |
| | `--color-action-disabled` | |
| Feedback | `--color-feedback-{neutral,brand,success,warning,danger,info}-{bg,fg}` | |
| Typography | `--font-body`, `--font-code`, `--text-caption`, `--text-body-sm`, `--text-body`, `--text-title-sm`, `--text-title`, `--text-heading`, `--text-display`, `--text-amount` (36, số tiền) | |
| Radius | `--radius-control` (12), `--radius-card` (28), `--radius-modal` (40), `--radius-pill` (full, dùng cho Button) | |
| Spacing | `--space-control-x`, `--space-control-gap`, `--space-card-padding`, `--space-section-gap`, `--space-stack-sm/md/lg` | |
| Sizing | `--size-control-sm` (32px), `--size-control-md` (40px), `--size-control-lg` (48px) | |
| Elevation | `--elevation-card`, `--elevation-raised`, `--elevation-modal` | |
| Motion | `--motion-fast`, `--motion-normal` | |

> Ngoại lệ được phép: `.module.css` có thể dùng **thang** primitive trung tính (`--space-*`, `--radius-sm`, `--font-weight-*`, `--line-height-*`) khi chưa có token semantic phù hợp. **Màu** thì luôn phải qua semantic.

### 2.3 Nguồn

Token và component mobile (TopBar, BottomNav, AccountCard, AmountDisplay, DetailRow, TransactionItem, OtpInput, NumPad)
lấy từ Figma file "UI", section "Design screens" (8 màn chuyển tiền).
Lệch có chủ đích so với Figma: chữ phụ `#808080` → `--neutral-500` (#737373) và tiền vào `#009405` → `--green-700`
để đạt tương phản ≥ 4.5:1.

## 3. Nguyên tắc thẩm mỹ

1. **Rõ ràng trước, trang trí sau** — phân cấp bằng cỡ chữ, độ đậm và khoảng trắng; hạn chế viền/bóng.
2. **Một màu nhấn** — brand lime chỉ dùng cho hành động chính, trạng thái active, focus. Chữ trên nền lime luôn đen (`--color-text-on-action`); lime không dùng làm màu chữ trên nền trắng (tương phản thấp), link dùng `--brand-800`.
3. **Nhịp 4px** — mọi khoảng cách là bội số của 4px theo thang `--space-*`.
4. **Bo góc theo cấp** — input 12px, card 28px, modal 40px, button pill tròn hẳn.
5. **Chuyển động ngắn** — 120–200ms, `ease` chuẩn; tôn trọng `prefers-reduced-motion`.
6. **Truy cập được** — focus ring luôn hiển thị khi dùng bàn phím, tương phản chữ ≥ 4.5:1, dùng `aria-*` đúng chỗ.

## 4. Do's / Don'ts

| ✅ Do | ❌ Don't |
| --- | --- |
| `color: var(--color-text-secondary);` | `color: #475569;` |
| `background: var(--color-action-primary);` | `background: var(--brand-600);` (bỏ qua tầng semantic) |
| `padding: var(--space-4);` | `padding: 15px;` (lệch thang 4px) |
| `border-radius: var(--radius-control);` | `border-radius: 6px;` |
| Thêm token mới vào `semantic.css` cho cả `:root` **và** `.dark` | Chỉ định nghĩa token ở Light Mode |
| Biến thể = class trong `.module.css` (`styles[variant]`) | Style inline cho biến thể, `!important` |
| Dùng `cn()` từ `@/lib/utils` để ghép class | Nối chuỗi className thủ công |
| Dùng Radix làm lõi hành vi, tự viết 100% CSS | Cài thư viện UI có sẵn style (MUI, Chakra, shadcn…) hoặc Tailwind |

**Luật cứng:** 100% giá trị màu trong file `.module.css` phải là `var(--...)` từ `semantic.css`. **Cấm mã Hex/RGB/HSL trực tiếp** ngoài `primitives.css`.

Kiểm tra nhanh:

```bash
grep -rnE "#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(" src --include="*.module.css"
```

Lệnh trên phải không trả về kết quả nào.
