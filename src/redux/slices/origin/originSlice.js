import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";

/*************
 * /api/verify-coupon/:couponCode
 *
 * *************/
export const getOriginList = createAsyncThunk(
  "user/getOriginList",
  async ({ config, page, ps, q, orderListBy, orderListTo }) => {
    const queryParams = [];

    if (page) queryParams.push(`page=${page}`);
    if (q) queryParams.push(`q=${q}`);
    if (ps) queryParams.push(`ps=${ps}`);
    if (orderListBy) queryParams.push(`orderto=${orderListBy}`);
    if (orderListTo) queryParams.push(`orderby=${orderListTo}`);
    const queryString = queryParams.join("&");
    const response = await ApiService.get(
      `/get-origin-list?${queryString}`,
      {},
      config
    );

    const data = await response.json();
    return data;
  }
);
export const getOriginDetails = createAsyncThunk(
  "user/getOriginDetails",
  async ({ config, originId }) => {
    const response = await ApiService.get(
      `/get-product-origin-details/${originId}`,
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
  originList: [],
  originInfo: null,
  originCount: 0,
};
export const originSlice = createSlice({
  name: "origin",
  initialState: initialState,
  reducers: {
    clearOriginInfo: (state) => {
      state.originInfo = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getOriginDetails.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getOriginDetails.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getOriginDetails.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.originInfo = action.payload?.data;
      } else {
        state.originInfo = null;
        state.error = action?.payload?.message;
      }
    });

    builder.addCase(getOriginList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getOriginList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getOriginList.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.originList = action.payload?.data;
        state.originCount = action?.payload?.count;
      } else {
        state.originList = [];
        state.error = action?.payload?.message;
      }
    });
  },
});
export default originSlice.reducer;
export const { clearOriginInfo } = originSlice.actions;
