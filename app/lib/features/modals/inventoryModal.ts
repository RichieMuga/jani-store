import { createSlice } from "@reduxjs/toolkit";

export interface InventoryModalState {
  isModalOpen: boolean;
}

const initialState: InventoryModalState = {
  isModalOpen: false,
};

const InventoryModalSlice = createSlice({
  name: "inventoryModal",
  initialState,
  reducers: {
    toggleInventoryModal: (state) => {
      state.isModalOpen = !state.isModalOpen;
    },
  },
});

export const { toggleInventoryModal } = InventoryModalSlice.actions;
export default InventoryModalSlice.reducer;
