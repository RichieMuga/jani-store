import { createSlice } from "@reduxjs/toolkit"

interface SellerLoginModalState {
  isOpen: boolean
}

const initialState: SellerLoginModalState = {
  isOpen: false,
}

const sellerLoginModalSlice = createSlice({
  name: "sellerLoginModal",
  initialState,
  reducers: {
    openSellerLoginModal(state) {
      state.isOpen = true
    },
    closeSellerLoginModal(state) {
      state.isOpen = false
    },
  },
})

export const { openSellerLoginModal, closeSellerLoginModal } = sellerLoginModalSlice.actions
export default sellerLoginModalSlice.reducer
