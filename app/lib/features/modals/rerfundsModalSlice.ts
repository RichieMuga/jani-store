import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

interface RefundsModalState {
  editRefundModal: {
    isOpen: boolean
    refundId: string | null
  }
  deleteRefundModal: {
    isOpen: boolean
    refundId: string | null
  }
}

const initialState: RefundsModalState = {
  editRefundModal: {
    isOpen: false,
    refundId: null,
  },
  deleteRefundModal: {
    isOpen: false,
    refundId: null,
  },
}

const refundModalSlice = createSlice({
  name: "refund-modals",
  initialState,
  reducers: {
    openEditRefundModal: (state, action: PayloadAction<string>) => {
      state.editRefundModal.isOpen = true
      state.editRefundModal.refundId = action.payload
    },
    closeEditRefundModal: (state) => {
      state.editRefundModal.isOpen = false
      state.editRefundModal.refundId = null
    },
    openDeleteRefundModal: (state, action: PayloadAction<string>) => {
      state.deleteRefundModal.isOpen = true
      state.deleteRefundModal.refundId = action.payload
    },
    closeDeleteRefundModal: (state) => {
      state.deleteRefundModal.isOpen = false
      state.deleteRefundModal.refundId = null
    },
  },
})

export const { openEditRefundModal, closeEditRefundModal, openDeleteRefundModal, closeDeleteRefundModal } =
  refundModalSlice.actions

export default refundModalSlice.reducer
