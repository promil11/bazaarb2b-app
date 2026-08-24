import { createSlice } from "@reduxjs/toolkit";

let initialState = {
  success: false,
};

export const topBarLoadingSlice = createSlice({
  name: "topBarLoading",
  initialState: initialState,
  reducers: {},
});

export default topBarLoadingSlice.reducer;
