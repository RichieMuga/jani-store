import { createSlice } from "@reduxjs/toolkit"

interface AdminLoginModalState {
  isOpen: boolean
}

const initialState: AdminLoginModalState = {
  isOpen: false,
}

const adminLoginModalSlice = createSlice({
  name: "adminLoginModal",
  initialState,
  reducers: {
    openAdminLoginModal(state) {
      state.isOpen = true
    },
    closeAdminLoginModal(state) {
      state.isOpen = false
    },
  },
})

export const { openAdminLoginModal, closeAdminLoginModal } = adminLoginModalSlice.actions
export default adminLoginModalSlice.reducer
