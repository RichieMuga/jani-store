import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Category {
  id: string;
  name: string;
  description: string;
  itemCount: number;
  status: string;
  /** Present on nested categories; null / undefined = root */
  parentCategoryId?: string | null;
  /** How many levels deep (0 = root). Populated when using the tree API. */
  depth?: number;
  /** Number of direct + indirect children. Populated when using the tree API. */
  childCount?: number;
  /** Ancestor names root-first, excluding self. Used for breadcrumb display. */
  breadcrumb?: string[];
}

interface CategoryModalState {
  isOpen: boolean;
  modalType: "add" | "edit" | "delete" | null;
  selectedCategory: Category | null;
}

const initialState: CategoryModalState = {
  isOpen: false,
  modalType: null,
  selectedCategory: null,
};

export const categoryModalSlice = createSlice({
  name: "categoryModal",
  initialState,
  reducers: {
    openAddModal: (state) => {
      state.isOpen = true;
      state.modalType = "add";
      state.selectedCategory = null;
    },
    openEditModal: (state, action: PayloadAction<Category>) => {
      state.isOpen = true;
      state.modalType = "edit";
      state.selectedCategory = action.payload;
    },
    openDeleteModal: (state, action: PayloadAction<Category>) => {
      state.isOpen = true;
      state.modalType = "delete";
      state.selectedCategory = action.payload;
    },
    closeCategoryModal: (state) => {
      state.isOpen = false;
      state.modalType = null;
      state.selectedCategory = null;
    },
  },
});

export const {
  openAddModal,
  openEditModal,
  openDeleteModal,
  closeCategoryModal,
} = categoryModalSlice.actions;

export default categoryModalSlice.reducer;
