import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit"

interface CustomerModalState {
  isAddCustomerOpen: boolean
  isEditCustomerOpen: boolean
  editingCustomerId: string | null
}

const initialState: CustomerModalState = {
  isAddCustomerOpen: false,
  isEditCustomerOpen: false,
  editingCustomerId: null,
}

const customerModalSlice = createSlice({
  name: "customers-page",
  initialState,
  reducers: {
    openAddCustomerModal: (state) => {
      state.isAddCustomerOpen = true
    },
    closeAddCustomerModal: (state) => {
      state.isAddCustomerOpen = false
    },
    openEditCustomerModal: (state, action: PayloadAction<string>) => {
      state.isEditCustomerOpen = true
      state.editingCustomerId = action.payload
    },
    closeEditCustomerModal: (state) => {
      state.isEditCustomerOpen = false
      state.editingCustomerId = null
    },
  },
})

export const { openAddCustomerModal, closeAddCustomerModal, openEditCustomerModal, closeEditCustomerModal } =
  customerModalSlice.actions
export default customerModalSlice.reducer;