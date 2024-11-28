import { createSlice } from '@reduxjs/toolkit';

// Create a slice for dropdown
const quantitySlice = createSlice({
  name: 'quantity',
  initialState: {
    quantity: 1,
    isOpen: false
  },
  reducers: {
    toggleDropdown: (state) => {
      state.isOpen = !state.isOpen;
    },
    setQuantity: (state, action) => {
      state.quantity = action.payload;
      state.isOpen = false;
    }
  }
});


// Extract the action creators
export const { toggleDropdown, setQuantity } = quantitySlice.actions;
export default quantitySlice.reducer 
