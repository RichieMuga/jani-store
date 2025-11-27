import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Color {
  id: string;
  name: string;
  hexCode: string;
  description?: string;
  status: "Active" | "Inactive";
}

interface ColorModalState {
  isOpen: boolean;
  modalType: "add" | "edit" | "delete" | null;
  selectedColor: Color | null;
}

const initialState: ColorModalState = {
  isOpen: false,
  modalType: null,
  selectedColor: null,
};

export const colorModalSlice = createSlice({
  name: "colorModal",
  initialState,
  reducers: {
    openAddModal: (state) => {
      state.isOpen = true;
      state.modalType = "add";
      state.selectedColor = null;
    },
    openEditModal: (state, action: PayloadAction<Color>) => {
      state.isOpen = true;
      state.modalType = "edit";
      state.selectedColor = action.payload;
    },
    openDeleteModal: (state, action: PayloadAction<Color>) => {
      state.isOpen = true;
      state.modalType = "delete";
      state.selectedColor = action.payload;
    },
    closeColorModal: (state) => {
      state.isOpen = false;
      state.modalType = null;
      state.selectedColor = null;
    },
  },
});

export const { openAddModal, openEditModal, openDeleteModal, closeColorModal } =
  colorModalSlice.actions;

export default colorModalSlice.reducer;
