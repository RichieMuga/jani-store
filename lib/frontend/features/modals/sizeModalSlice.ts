import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Size {
  id: string;
  name: string;
  abbreviation: string;
  description?: string;
  category: string;
  status: "Active" | "Inactive";
}

interface SizeModalState {
  isOpen: boolean;
  modalType: "add" | "edit" | "delete" | null;
  selectedSize: Size | null;
}

const initialState: SizeModalState = {
  isOpen: false,
  modalType: null,
  selectedSize: null,
};

export const sizeModalSlice = createSlice({
  name: "sizeModal",
  initialState,
  reducers: {
    openAddModal: (state) => {
      state.isOpen = true;
      state.modalType = "add";
      state.selectedSize = null;
    },
    openEditModal: (state, action: PayloadAction<Size>) => {
      state.isOpen = true;
      state.modalType = "edit";
      state.selectedSize = action.payload;
    },
    openDeleteModal: (state, action: PayloadAction<Size>) => {
      state.isOpen = true;
      state.modalType = "delete";
      state.selectedSize = action.payload;
    },
    closeSizeModal: (state) => {
      state.isOpen = false;
      state.modalType = null;
      state.selectedSize = null;
    },
  },
});

export const { openAddModal, openEditModal, openDeleteModal, closeSizeModal } =
  sizeModalSlice.actions;

export default sizeModalSlice.reducer;
