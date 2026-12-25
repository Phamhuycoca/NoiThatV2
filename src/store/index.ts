import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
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

// Mỗi khi phần auth đổi (đăng nhập / đăng xuất) thì lưu lại phiên
let lastAuth = store.getState().auth
store.subscribe(() => {
  const { auth } = store.getState()
  if (auth !== lastAuth) {
    lastAuth = auth
    saveAuthState(auth)
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
