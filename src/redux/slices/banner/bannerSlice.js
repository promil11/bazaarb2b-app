import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";

export const getBannerList = createAsyncThunk(
  "brand/getBannerList",
  async () => {
    const response = await ApiService.get(`/get-banners-list`, {}, {});
    const data = await response.json();
    return data;
  }
);

export const getBannerInfo = createAsyncThunk(
  "brand/getBannerInfo",
  async ({ bannerId }) => {
    const response = await ApiService.get(`/banner/${bannerId}`, {}, {});
    const data = await response.json();
    return data;
  }
);

const initialState = {
  loading: false,
  error: null,
  bannerList: [],
  bannerInfo: null,
};
export const bannerSlice = createSlice({
  name: "banner",
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getBannerList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getBannerList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getBannerList.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.bannerList = action?.payload?.data;
      } else {
        state.bannerList = [];
        state.error = action?.payload?.message;
      }
    });

    builder.addCase(getBannerInfo.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getBannerInfo.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getBannerInfo.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.bannerInfo = action?.payload?.data;
      } else {
        state.bannerInfo = null;
        state.error = action?.payload?.message;
      }
    });
  },
});
export default bannerSlice.reducer;
