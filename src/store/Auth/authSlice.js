import { createSlice } from '@reduxjs/toolkit';

export const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isLoggedIn: false,
    isInitialized: false,
    user: null
  },
  reducers: {
    initialize: (state) => {
      state.isInitialized = true;
    },
    register: (state, {payload}) => {
      state.user = payload;
    },
    login: (state, {payload}) => {
      state.isLoggedIn = true;
      state.isInitialized = true;
      state.user = payload;
    },
    logout: (state) => {
      state.isInitialized = false;
      state.isLoggedIn = false;
      state.user = null;
    }
  }
});

// Action creators are generated for each case reducer function
export const { register, login, logout, initialize } = authSlice.actions;
