import { createSlice } from '@reduxjs/toolkit';

export interface MobileModalState {
  isModalOpen: boolean;
}

const initialState: MobileModalState = {
  isModalOpen: false,
};

const mobileModalSlice = createSlice({
  name: 'mobileModal',
  initialState,
  reducers: {
    toggleModal: (state) => {
      state.isModalOpen = !state.isModalOpen;
    },
  },
});

export const { toggleModal } = mobileModalSlice.actions;
export default mobileModalSlice.reducer;
