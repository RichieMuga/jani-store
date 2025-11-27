import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit"

interface PromoModalState {
  isCreateOpen: boolean
  isEditOpen: boolean
  isDeleteOpen: boolean
  selectedPromo: any | null
}

const initialState: PromoModalState = {
  isCreateOpen: false,
  isEditOpen: false,
  isDeleteOpen: false,
  selectedPromo: null,
}

const promoModalSlice = createSlice({
  name: "promo-modals",
  initialState,
  reducers: {
    openCreateModal: (state) => {
      state.isCreateOpen = true
    },
    closeCreateModal: (state) => {
      state.isCreateOpen = false
    },
    openEditModal: (state, action: PayloadAction<any>) => {
      state.isEditOpen = true
      state.selectedPromo = action.payload
    },
    closeEditModal: (state) => {
      state.isEditOpen = false
      state.selectedPromo = null
    },
    openDeleteModal: (state, action: PayloadAction<any>) => {
      state.isDeleteOpen = true
      state.selectedPromo = action.payload
    },
    closeDeleteModal: (state) => {
      state.isDeleteOpen = false
      state.selectedPromo = null
    },
  },
})

export const { openCreateModal, closeCreateModal, openEditModal, closeEditModal, openDeleteModal, closeDeleteModal } =
  promoModalSlice.actions
export default promoModalSlice.reducer
