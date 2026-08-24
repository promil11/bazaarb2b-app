import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  loading: false,
  error: null,
  cartPosition: {top: 0, left: 0, width: 0, height: 0},
  cartShake: false,
};
export const uiSlice = createSlice({
  name: 'ui',
  initialState: initialState,
  reducers: {
    setCartPosition: (state, action) => {
      state.cartPosition = action.payload;
    },
    setCartShake: (state, action) => {
      state.cartShake = action.payload;
    },
  },
  extraReducers: builder => {},
});
export const {setCartPosition, setCartShake} = uiSlice.actions;
export default uiSlice.reducer;
