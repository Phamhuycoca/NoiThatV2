import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { loginApi } from '@/auth/api'
import type { User } from '@/auth/roles'
import type { RootState } from './index'

export interface AuthState {
  /** Người dùng đang đăng nhập (có role), null nếu chưa đăng nhập. */
  user: User | null
  /** Các đường dẫn cần quyền mà người dùng được vào, do API đăng nhập trả về. */
  paths: string[]
}

export const emptyAuthState: AuthState = { user: null, paths: [] }

/**
 * Đăng nhập. Trong component:
 *   await dispatch(login({ username, password })).unwrap()   // ném lỗi nếu sai
 */
export const login = createAsyncThunk(
  'auth/login',
  ({ username, password }: { username: string; password: string }) =>
    loginApi(username, password),
)

const authSlice = createSlice({
  name: 'auth',
  initialState: emptyAuthState,
  reducers: {
    logout: () => emptyAuthState,
  },
  extraReducers: (builder) => {
    builder.addCase(login.fulfilled, (state, action) => {
      state.user = action.payload.user
      state.paths = action.payload.paths
    })
  },
})

export const { logout } = authSlice.actions
export default authSlice.reducer

// Selector
export const selectUser = (state: RootState) => state.auth.user
export const selectPaths = (state: RootState) => state.auth.paths

/** Đường dẫn `pathname` (hoặc trang con của nó) có nằm trong danh sách được phép không. */
export const canAccess = (paths: readonly string[], pathname: string) =>
  paths.some((path) => pathname === path || pathname.startsWith(`${path}/`))

export const selectCanAccess = (pathname: string) => (state: RootState) =>
  canAccess(state.auth.paths, pathname)
