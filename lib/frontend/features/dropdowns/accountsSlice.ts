import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isOpen: false,
}

export const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {
    toggleDropdown: (state) => {
      state.isOpen = !state.isOpen
    },
  },
})

export const { toggleDropdown } = accountSlice.actions
export default accountSlice.reducer