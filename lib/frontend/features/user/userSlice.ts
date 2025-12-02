import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface UserState {
  id: string | null;
  email: string | null;
  name: string | null;
  firstName: string | null;
  lastName: string | null;
  image: string | null;
  profileImage: string | null;
  role: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

const initialState: UserState = {
  id: null,
  email: null,
  name: null,
  firstName: null,
  lastName: null,
  image: null,
  profileImage: null,
  role: null,
  isAuthenticated: false,
  loading: true,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<{
      id: string;
      email: string;
      name: string | null;
      firstName: string | null;
      lastName: string | null;
      image: string | null;
      profileImage: string | null;
      role: string;
    }>) => {
      state.id = action.payload.id;
      state.email = action.payload.email;
      state.name = action.payload.name;
      state.firstName = action.payload.firstName;
      state.lastName = action.payload.lastName;
      state.image = action.payload.image;
      state.profileImage = action.payload.profileImage;
      state.role = action.payload.role;
      state.isAuthenticated = true;
      state.loading = false;
    },
    clearUser: (state) => {
      state.id = null;
      state.email = null;
      state.name = null;
      state.firstName = null;
      state.lastName = null;
      state.image = null;
      state.profileImage = null;
      state.role = null;
      state.isAuthenticated = false;
      state.loading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setUser, clearUser, setLoading } = userSlice.actions;
export default userSlice.reducer;
