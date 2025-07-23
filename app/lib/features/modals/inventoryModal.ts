import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface InventoryModalState {
  isModalOpen: boolean;
  activeTab: "add" | "reduce";
}

const initialState: InventoryModalState = {
  isModalOpen: false,
  activeTab: "add",
};

const InventoryModalSlice = createSlice({
  name: "inventoryModal",
  initialState,
  reducers: {
    toggleInventoryModal: (state) => {
      state.isModalOpen = !state.isModalOpen;
    },
    setActiveTab: (state, action: PayloadAction<"add" | "reduce">) => {
      state.activeTab = action.payload;
    },
  },
});

export const { toggleInventoryModal, setActiveTab } =
  InventoryModalSlice.actions;
export default InventoryModalSlice.reducer;
