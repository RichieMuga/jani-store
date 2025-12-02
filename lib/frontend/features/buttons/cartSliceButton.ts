import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CartState {
  quantity: number;
}

const initialState: CartState = {
  quantity: 1
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    incrementQuantity: (state) => {
      state.quantity += 1;
    },
    decrementQuantity: (state) => {
      // Prevent quantity from going below 1
      state.quantity = Math.max(1, state.quantity - 1);
    },
    setQuantity: (state, action: PayloadAction<number>) => {
      state.quantity = Math.max(1, action.payload);
    }
  }
});

export const { 
  incrementQuantity, 
  decrementQuantity, 
  setQuantity 
} = cartSlice.actions;

export default cartSlice.reducer;
