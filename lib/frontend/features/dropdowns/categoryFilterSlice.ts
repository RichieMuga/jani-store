import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CategoryFilterState {
  isOpen: boolean;
  selectedCategory: string;
}

const initialState: CategoryFilterState = {
  isOpen: false,
  selectedCategory: "All"
};

const categoryFilterSlice = createSlice({
  name: 'categoryFilter',
  initialState,
  reducers: {
    toggleDropdown: (state) => {
      state.isOpen = !state.isOpen;
    },
    setCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
      state.isOpen = false;
    }
  }
});

export const { toggleDropdown, setCategory } = categoryFilterSlice.actions;
export default categoryFilterSlice.reducer;