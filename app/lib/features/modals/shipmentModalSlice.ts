import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface ModalState {
  isCreateOpen: boolean
  isEditOpen: boolean
  editingShipmentId: string | null
}

const initialState: ModalState = {
  isCreateOpen: false,
  isEditOpen: false,
  editingShipmentId: null,
}

const modalSlice = createSlice({
  name: "shipment-modal",
  initialState,
  reducers: {
    openCreateModal: (state) => {
      state.isCreateOpen = true
    },
    closeCreateModal: (state) => {
      state.isCreateOpen = false
    },
    openEditModal: (state, action: PayloadAction<string>) => {
      state.isEditOpen = true
      state.editingShipmentId = action.payload
    },
    closeEditModal: (state) => {
      state.isEditOpen = false
      state.editingShipmentId = null
    },
  },
})

export const { openCreateModal, closeCreateModal, openEditModal, closeEditModal } = modalSlice.actions
export default modalSlice.reducer
