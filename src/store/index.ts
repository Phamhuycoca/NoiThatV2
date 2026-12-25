import { configureStore } from '@reduxjs/toolkit'
import { setSessionExpiredHandler } from '@/api/http'
import authReducer, { restoreSession, sessionExpired } from './authSlice'
import { loadAuthState, saveAuthState } from './authStorage'

/** Store chung của app. Thêm slice mới vào `reducer` ở đây. */
export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  preloadedState: {
    auth: loadAuthState(),
  },
})

// Mỗi khi phần auth đổi (đăng nhập / đăng xuất) thì lưu lại người dùng và quyền
let lastAuth = store.getState().auth
store.subscribe(() => {
  const { auth } = store.getState()
  if (auth !== lastAuth) {
    lastAuth = auth
    saveAuthState(auth)
  }
})

// Refresh token bị từ chối -> đăng xuất (RequireAccess sẽ đưa về trang đăng nhập)
setSessionExpiredHandler(() => store.dispatch(sessionExpired()))

// Mở lại trang khi đang đăng nhập -> xác nhận lại phiên với API
if (store.getState().auth.user) {
  void store.dispatch(restoreSession())
}

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
