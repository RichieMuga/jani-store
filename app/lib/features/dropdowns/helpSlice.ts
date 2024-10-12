import { createSlice } from '@reduxjs/toolkit';

export interface HelpDropdownState {
  isOpen: boolean;
}

const initialState: HelpDropdownState = {
  isOpen: false
};

const helpDropdownSlice = createSlice({
  name: 'helpDropdown',
  initialState,
  reducers: {
    toggleDropdown: (state) => {
      state.isOpen = !state.isOpen;
    }
  }
});

export const { toggleDropdown } = helpDropdownSlice.actions;
export default helpDropdownSlice.reducer;