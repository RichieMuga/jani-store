import { createSlice } from "@reduxjs/toolkit";

export interface FilterModalState {
  isModalOpen: boolean;
}

const initialState: FilterModalState = {
  isModalOpen: false,
};

const FilterModalSlice = createSlice({
  name: "filterModal",
  initialState,
  reducers: {
    toggleFilterModal: (state) => {
      state.isModalOpen = !state.isModalOpen;
    },
  },
});

export const { toggleFilterModal } = FilterModalSlice.actions;
export default FilterModalSlice.reducer;
