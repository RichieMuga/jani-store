'use client';

export interface DropdownState {
  isOpen: boolean;
  reviewCategories: { name: string; href: string }[];
  selectedCategory: string; // Add this line
}

const reviewCategories = [
  { name: "Top Rated Reviews", href: "#top-rated" },
  { name: "Most Recent", href: "#recent" },
  { name: "Verified Purchases", href: "#verified" },
];

export const initialState: DropdownState = {
  isOpen: false,
  reviewCategories: reviewCategories,
  selectedCategory: "Top Rated Reviews", // Initialize here
};

export type DropdownAction = 
  | { type: 'TOGGLE_DROPDOWN' }
  | { type: 'CLOSE_DROPDOWN' }
  | { type: 'SET_CATEGORY'; payload: string }; // Add this line

export const DropdownReducer = (state: DropdownState, action: DropdownAction): DropdownState => {
  switch (action.type) {
    case 'TOGGLE_DROPDOWN':
      return { ...state, isOpen: !state.isOpen };
    case 'CLOSE_DROPDOWN':
      return { ...state, isOpen: false };
    case 'SET_CATEGORY': // Add this case
      return { ...state, selectedCategory: action.payload, isOpen: false };
    default:
      return state;
  }
};

