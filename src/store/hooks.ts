import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from './index'

// Dùng hai hook này thay cho useDispatch / useSelector để có sẵn kiểu của store.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
