import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";

/*************
 * /api/verify-coupon/:couponCode
 *
 * *************/
export const getFlavorList = createAsyncThunk(
  "flavour/getFlavorList",
  async ({ config, page, ps, q, orderListBy, orderListTo }) => {
     const queryParams = [];

   if (page) queryParams.push(`page=${page}`);
    if (q) queryParams.push(`q=${q}`);
    if (ps) queryParams.push(`ps=${ps}`);
    if (orderListBy) queryParams.push(`orderto=${orderListBy}`);
    if (orderListTo) queryParams.push(`orderby=${orderListTo}`);
    const queryString = queryParams.join("&");

    const response = await ApiService.get(
      `/get-flavour-list?${queryString}`,
      {},
      config
    );
    const data = await response.json();
    return data;
  }
);
export const getFlavorDetails = createAsyncThunk(
  "user/getFlavorDetails",
  async ({ config, flavourId }) => {
    const response = await ApiService.get(
      `/get-product-flavour-details/${flavourId}`,
      {},
      config
    );
    const data = await response.json();
    return data;
  }
);

const initialState = {
  loading: false,
  error: null,
  couponItems: [],
  flavorList: [],
  flavorInfo: null,
  flavorCount: 0,
};
export const flavorSlice = createSlice({
  name: "flavour",
  initialState: initialState,
  reducers: {
    clearFlavorInfo: (state) => {
      state.flavorInfo = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getFlavorDetails.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getFlavorDetails.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getFlavorDetails.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.flavorInfo = action.payload?.data;
      } else {
        state.flavorInfo = null;
        state.error = action?.payload?.message;
      }
    });

    builder.addCase(getFlavorList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getFlavorList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getFlavorList.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.flavorList = action.payload?.data;
        state.flavorCount = action?.payload?.count;
      } else {
        state.flavorList = [];
        state.error = action?.payload?.message;
      }
    });
  },
});
export default flavorSlice.reducer;
export const { clearFlavorInfo } = flavorSlice.actions;