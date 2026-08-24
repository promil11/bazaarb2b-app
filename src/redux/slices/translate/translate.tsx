import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  loading: false,
  error: null,
  isLanguageSelected: null,
};
export const translateSlice = createSlice({
  name: "translate",
  initialState: initialState,
  reducers: {
    setIsLanguageSelected: (state, action) => {
      state.isLanguageSelected = action?.payload;
    },

  },
});

export const { setIsLanguageSelected } =
  translateSlice.actions;
export default translateSlice.reducer;
