import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import ApiService from '../../../services/ApiService';
export const getBrandList = createAsyncThunk(
  'brand/getBrandList',
  async ({config}: any) => {
    const response = await ApiService.get(`/get-brands-listing`, {}, config);
    const data = await response?.json();
    return data;
  },
);

export const getBrandsFilterList = createAsyncThunk(
  'brand/getBrandsFilterList',
  async ({ config, category }: any) => {
    // Conditionally build the URL
    const url = `/get-brandFilter-listing${category ? `?category=${category}` : ''}`;

    const response = await ApiService.get(url, {}, config);
    const data = await response?.json();
    return data;
  }
);

export const getBrand = createAsyncThunk(
  'user/getBrand',
  async ({config, brandId}: any) => {
    const response = await ApiService.get(`/brand/${brandId}`, {}, config);
    const data = await response?.json();
    return data;
  },
);

const initialState = {
  loading: false,
  error: null,
  brandList: [],
  brandFilterList: [],
  brand: null,
};
export const barndSlice = createSlice({
  name: 'brand',
  initialState: initialState,
  reducers: {
    resetBrand: (state, action) => {
      state.brand = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(getBrandList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getBrandList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
          action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getBrandList.fulfilled, (state, action: any) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.brandList = action?.payload?.data;
      } else {
        //@ts-ignore
        state.brandList = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });

    builder.addCase(getBrandsFilterList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getBrandsFilterList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
          action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getBrandsFilterList.fulfilled, (state, action: any) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.brandFilterList = action?.payload?.data;
      } else {
        //@ts-ignore
        state.brandFilterList = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });


    builder.addCase(getBrand.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getBrand.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
          action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getBrand.fulfilled, (state, action: any) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.brand = action?.payload?.data;
      } else {
        state.brand = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });
  },
});
export const {resetBrand} = barndSlice.actions;
export default barndSlice.reducer;
