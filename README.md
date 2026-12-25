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
| Gọi API | RxJS 7 (`rxjs/ajax`) |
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
├─ api/           Gọi API bằng RxJS
│  ├─ config.ts         Địa chỉ API, bật/tắt API giả
│  ├─ http.ts           Hàm request dùng chung, tự refresh token
│  ├─ tokens.ts         Access token (bộ nhớ), refresh token (cookie)
│  ├─ authApi.ts        Đăng nhập, lấy phiên, đăng xuất
│  ├─ ordersApi.ts      API đơn hàng (mẫu)
│  ├─ errors.ts         Kiểu lỗi ApiError
│  └─ mock.ts           API giả dùng khi chưa có backend
├─ auth/
│  └─ roles.ts          Danh sách role, kiểu User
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
- Đường dẫn không được phép: bị đẩy sang `/403`, không ở lại link đó.
- Menu chỉ hiện những mục mà người dùng hiện tại được vào.

Role và danh sách đường dẫn được phép do API đăng nhập trả về, rồi lưu trong store Redux (slice `auth`, file `src/store/authSlice.ts`). Frontend không viết cứng role nào vào trang nào; router và menu chỉ đọc từ store. Đổi quyền của một role là việc của server (ở API giả là bảng `ROLE_PATHS` trong `src/api/mock.ts`).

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

Chỉ có khi chạy với API giả. Mật khẩu đều là `123456`.

| Tài khoản | Role |
|---|---|
| `admin` | Quản trị viên |
| `nhanvien` | Nhân viên |
| `khach` | Khách hàng |

## Gọi API và xác thực

Mọi lời gọi API đi qua hàm `request` trong `src/api/http.ts`, trả về Observable của RxJS.

```ts
// src/api/ordersApi.ts
export function getOrders$(): Observable<Order[]> {
  return request<Order[]>({ url: '/orders' })
}
```

```tsx
// Trong component: subscribe khi vào trang, unsubscribe khi rời trang
useEffect(() => {
  const subscription = getOrders$().subscribe({
    next: setOrders,
    error: (err: Error) => setError(err.message),
  })
  return () => subscription.unsubscribe()
}, [])
```

Lỗi luôn là `ApiError` có `status` và `message`. API công khai thì thêm `auth: false`.

### Token

| Token | Nơi giữ | Ghi chú |
|---|---|---|
| Access token | Bộ nhớ (biến trong `tokens.ts`) | Gắn vào header `Authorization: Bearer ...`; mất khi tải lại trang |
| Refresh token | Cookie `refresh_token` | Dùng để xin access token mới |

`request` tự xử lý:

1. Chưa có access token (vừa tải lại trang): refresh trước rồi mới gọi.
2. Server trả 401: refresh rồi gọi lại đúng một lần.
3. Nhiều request cùng lúc gặp 401: dùng chung một lần refresh.
4. Refresh bị từ chối: xoá token, store đăng xuất và người dùng được đưa về trang đăng nhập.

Refresh token được đọc từ cookie và gửi trong body của `POST /auth/refresh`. Nếu server đặt cookie dạng HttpOnly (JS không đọc được) thì body để trống và trình duyệt tự gửi cookie, vì mọi request đều bật `withCredentials`.

### Nối API thật

Tạo file `.env` (mẫu ở `.env.example`):

```
VITE_API_URL=https://api.example.com
```

Để trống thì app chạy với API giả trong `src/api/mock.ts` (access token giả hết hạn sau 30 giây để dễ thấy luồng refresh; mở Console để xem từng lời gọi).

Frontend đang giả định API như sau; nếu backend khác thì sửa trong `src/api/authApi.ts` và `src/api/http.ts`:

| API | Gửi | Nhận |
|---|---|---|
| `POST /auth/login` | `{ username, password }` | `{ access_token, refresh_token?, user: { name, role }, paths: string[] }` |
| `POST /auth/refresh` | `{ refresh_token }` hoặc cookie | `{ access_token, refresh_token? }` |
| `GET /auth/me` | Access token | `{ user, paths }` |
| `POST /auth/logout` | `{ refresh_token }` hoặc cookie | Không cần nội dung |
| `GET /orders` | Access token | Danh sách đơn hàng |

Lỗi trả về dạng `{ message }` kèm mã HTTP; access token hết hạn phải trả 401.

Lưu ý cho backend:

- Nếu API khác tên miền với web, server phải bật CORS có `Access-Control-Allow-Credentials: true` và chỉ rõ origin (không dùng `*`).
- Cookie refresh token nên là HttpOnly, Secure, SameSite. Cookie do JS đọc được sẽ lộ nếu trang bị chèn script lạ.
- Người dùng và quyền lưu ở localStorage chỉ để hiển thị nhanh khi mở lại trang; API phải tự kiểm tra quyền cho mọi dữ liệu.

## Triển khai

`npm run build` tạo bản tĩnh trong `dist`. Vì dùng điều hướng phía trình duyệt, server cần trả `index.html` cho mọi đường dẫn; nếu không, vào thẳng `/gioi-thieu` sẽ bị lỗi 404.
