# Nội Thất V2

Giao diện web nội thất, dựng bằng React + TypeScript + Vite, dùng Ant Design và viết style component bằng TypeScript với antd-style.

> Dự án đang ở giai đoạn khung sườn: chưa có backend, dữ liệu và đăng nhập đều là mẫu.

## Công nghệ

| Phần | Thư viện |
|---|---|
| Build | Vite 8, TypeScript 7 |
| Giao diện | React 19, Ant Design 6, @ant-design/icons |
| Style | antd-style 4 (CSS-in-JS, dùng token của theme antd) |
| Điều hướng | react-router 8 |
| Store | Redux Toolkit 2, react-redux 9 |
| Ngày giờ | dayjs (tiếng Việt) |
| Lint | oxlint |

## Chạy dự án

Đã chạy với Node 24 và npm 11.

```bash
npm install
npm run dev
```

Mở http://localhost:5173/.

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy dev server, sửa code là trang tự cập nhật |
| `npm run build` | Kiểm tra kiểu và build ra thư mục `dist` |
| `npm run preview` | Chạy thử bản đã build |
| `npm run lint` | Kiểm tra code bằng oxlint |

## Cấu trúc thư mục

```
src/
├─ auth/          Đăng nhập
│  ├─ roles.ts          Danh sách role, kiểu User
│  └─ api.ts            Hàm đăng nhập (đang là hàm giả)
├─ components/    Component dùng chung
├─ layouts/       Khung trang (header, menu)
├─ pages/         Các trang
├─ router/        Khai báo route
│  ├─ index.tsx         Danh sách route
│  ├─ pages.ts          Khai báo trang lazy load
│  └─ RequireAccess.tsx Chặn route theo quyền trong store
├─ store/         Store dùng chung (Redux Toolkit)
│  ├─ index.ts          Tạo store, kiểu RootState / AppDispatch
│  ├─ hooks.ts          useAppDispatch, useAppSelector
│  ├─ authSlice.ts      Người dùng, role, đường dẫn được phép
│  └─ authStorage.ts    Lưu phiên đăng nhập vào localStorage
├─ theme/         Theme chung và style toàn cục
├─ App.tsx
└─ main.tsx
```

Import từ `src` bằng alias `@/`, ví dụ `import { useAppSelector } from '@/store/hooks'`.

## Viết style bằng TypeScript

Dùng `createStyles` của antd-style. `token` là theme của Ant Design (màu, khoảng cách, bo góc...), có gợi ý kiểu đầy đủ.

```tsx
import { createStyles } from 'antd-style'

const useStyles = createStyles(({ token, css }) => ({
  box: css`
    padding: ${token.padding}px;
    color: ${token.colorPrimary};
    border-radius: ${token.borderRadiusLG}px;
  `,
}))

export default function Box() {
  const { styles } = useStyles()
  return <div className={styles.box}>Nội dung</div>
}
```

Xem `src/components/ProductCard.tsx` để có ví dụ đầy đủ hơn: style đổi theo props, viết dạng object, hiệu ứng hover.

Đổi màu thương hiệu, bo góc, font ở `src/theme/index.ts`; cả component antd lẫn style tự viết đều đổi theo.

## Trang và điều hướng

Mỗi trang là một chunk riêng, chỉ tải khi người dùng vào trang đó.

Thêm một trang mới:

1. Tạo file trong `src/pages/`, export default component.
2. Khai báo trong `src/router/pages.ts`:
   ```ts
   export const ProductsPage = lazy(() => import('@/pages/ProductsPage'))
   ```
3. Gắn vào danh sách route trong `src/router/index.tsx`. Trang cần quyền thì đặt trong nhóm `<RequireAccess />`.
4. Nếu muốn hiện trên menu, thêm vào `navItems` trong `src/layouts/MainLayout.tsx` (thêm `requiresAccess: true` nếu là trang cần quyền).

## Phân quyền theo role

Có ba role: `admin` (quản trị viên), `staff` (nhân viên), `customer` (khách hàng). Role đi theo tài khoản, người dùng không tự chọn.

| Đường dẫn | Ai vào được |
|---|---|
| `/`, `/gioi-thieu`, `/dang-nhap` | Mọi người |
| `/don-hang` | Quản trị viên, nhân viên |
| `/quan-tri` | Quản trị viên |

- Chưa đăng nhập mà vào trang cần quyền: chuyển sang `/dang-nhap`, đăng nhập xong quay lại trang định vào.
- Đường dẫn không được phép: hiện trang 403.
- Menu chỉ hiện những mục mà người dùng hiện tại được vào.

Role và danh sách đường dẫn được phép do API đăng nhập trả về, rồi lưu trong store Redux (slice `auth`, file `src/store/authSlice.ts`). Frontend không viết cứng role nào vào trang nào; router và menu chỉ đọc từ store. Đổi quyền của một role là việc của server (ở bản demo là bảng `ROLE_PATHS` trong `src/auth/api.ts`).

Thêm route cần quyền: đặt vào nhóm `<RequireAccess />` trong `src/router/index.tsx`.

```tsx
{
  element: <RequireAccess />,
  children: [
    { path: 'don-hang', element: <OrdersPage /> },
    { path: 'quan-tri', element: <AdminPage /> },
  ],
}
```

Đọc store trong component:

```tsx
import { login, logout, selectCanAccess, selectPaths, selectUser } from '@/store/authSlice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

const dispatch = useAppDispatch()
const user = useAppSelector(selectUser)                       // { name, role } hoặc null
const paths = useAppSelector(selectPaths)                     // ['/don-hang', '/quan-tri']
const allowed = useAppSelector(selectCanAccess('/quan-tri'))  // true / false

await dispatch(login({ username, password })).unwrap()        // ném lỗi nếu sai
dispatch(logout())
```

Đọc ngoài component (ví dụ khi gắn token vào request): `store.getState().auth.user`, với `store` import từ `@/store`.

Thêm slice mới: tạo file slice trong `src/store/` rồi khai báo vào `reducer` ở `src/store/index.ts`.

### Tài khoản mẫu

Mật khẩu đều là `123456`.

| Tài khoản | Role |
|---|---|
| `admin` | Quản trị viên |
| `nhanvien` | Nhân viên |
| `khach` | Khách hàng |

### Nối API thật

Đăng nhập hiện là hàm giả, phiên lưu ở localStorage, nên phân quyền mới chỉ là ẩn/hiện giao diện chứ chưa phải bảo mật. Khi có backend:

1. Thay phần thân `loginApi` trong `src/auth/api.ts` bằng lời gọi API, trả về `{ user: { name, role }, paths }`.
2. Xoá `DEMO_ACCOUNTS`, `ROLE_PATHS` trong file đó và khối "Tài khoản mẫu" ở `src/pages/LoginPage.tsx`.
3. Trong `src/store/authStorage.ts`, lưu token thay vì lưu cả người dùng và quyền, và lấy lại chúng từ API khi tải trang.
4. API phải tự kiểm tra quyền ở phía server cho mọi dữ liệu nhạy cảm.

## Triển khai

`npm run build` tạo bản tĩnh trong `dist`. Vì dùng điều hướng phía trình duyệt, server cần trả `index.html` cho mọi đường dẫn; nếu không, vào thẳng `/gioi-thieu` sẽ bị lỗi 404.
