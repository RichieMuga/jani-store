import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ReviewState {
  isOpen: boolean;
  reviewCategories: { name: string; href: string }[];
  selectedCategory: string;
}

// NB: mapping the name and the respective link, more logic to be added to handle reviews data
const reviewCategories = [
  { name: "Top Rated Reviews", href: "#top-rated" },
  { name: "Most Recent", href: "#recent" },
  { name: "Verified Purchases", href: "#verified" },
];

const initialState: ReviewState = {
  isOpen: false,
  reviewCategories: reviewCategories,
  selectedCategory: "Top Rated Reviews",
};

const reviewSlice = createSlice({
  name: 'review',
  initialState,
  reducers: {
    toggleDropdown: (state) => {
      state.isOpen = !state.isOpen;
    },
    closeDropdown: (state) => {
      state.isOpen = false;
    },
    setCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
      state.isOpen = false;
    },
  },
});

export const { toggleDropdown, closeDropdown, setCategory } = reviewSlice.actions;
export default reviewSlice.reducer;