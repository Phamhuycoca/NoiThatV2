import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { firstValueFrom } from 'rxjs'
import { login$, logout$, me$ } from '@/api/authApi'
import type { User } from '@/auth/roles'
import type { RootState } from './index'

export interface AuthState {
  /** Người dùng đang đăng nhập (có role), null nếu chưa đăng nhập. */
  user: User | null
  /** Các đường dẫn cần quyền mà người dùng được vào, do API trả về. */
  paths: string[]
}

export const emptyAuthState: AuthState = { user: null, paths: [] }

/**
 * Đăng nhập. Trong component:
 *   await dispatch(login({ username, password })).unwrap()   // ném lỗi nếu sai
 */
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }: { username: string; password: string }) => {
    const { user, paths } = await firstValueFrom(login$(username, password))
    return { user, paths }
  },
)

/**
 * Chạy khi mở lại trang: hỏi API người dùng và quyền hiện tại.
 * Access token được cấp lại từ refresh token trong cookie; nếu refresh token
 * cũng hết hạn thì http.ts sẽ báo hết phiên và store tự đăng xuất.
 */
export const restoreSession = createAsyncThunk('auth/restoreSession', async () => {
  const { user, paths } = await firstValueFrom(me$())
  return { user, paths }
})

/** Đăng xuất: xoá phiên ở trình duyệt ngay, đồng thời báo server huỷ refresh token. */
export const logout = createAsyncThunk('auth/logout', async () => {
  await firstValueFrom(logout$())
})

const authSlice = createSlice({
  name: 'auth',
  initialState: emptyAuthState,
  reducers: {
    /** Phiên hết hạn (refresh token bị từ chối). */
    sessionExpired: () => emptyAuthState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (_state, action) => action.payload)
      .addCase(restoreSession.fulfilled, (_state, action) => action.payload)
      .addCase(logout.pending, () => emptyAuthState)
  },
})

export const { sessionExpired } = authSlice.actions
export default authSlice.reducer

// Selector
export const selectUser = (state: RootState) => state.auth.user
export const selectPaths = (state: RootState) => state.auth.paths

/** Đường dẫn `pathname` (hoặc trang con của nó) có nằm trong danh sách được phép không. */
export const canAccess = (paths: readonly string[], pathname: string) =>
  paths.some((path) => pathname === path || pathname.startsWith(`${path}/`))

export const selectCanAccess = (pathname: string) => (state: RootState) =>
  canAccess(state.auth.paths, pathname)
