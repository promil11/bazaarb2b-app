import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import ApiService from '../../../services/ApiService';

export const getCategoryList = createAsyncThunk(
  'user/getCategoryList',
  async ({ config, page,
    ps,
    q,
    categoryListBy,
    categoryListTo,
    encodedId }: any) => {
    const response = await ApiService.get(`/get-category-listing?page=${page}&ps=${ps}&q=${q}&orderListBy=${categoryListBy}&orderListTo=${categoryListTo}&encodedId=${encodedId}`, {}, config);
    const data = await response?.json();
    return data;
  },
);
export const getParentCategoryListing = createAsyncThunk(
  'user/getParentCategoryListing',
  async ({ config }: any) => {

    const response = await ApiService.get(`/get-parent-category-listing`, {}, config);
    const data = await response?.json();
    return data;
  },
);

export const getCategory = createAsyncThunk(
  'user/getCategory',
  async ({ config, categoryId }: any) => {
    const response = await ApiService.get(
      `/category/${categoryId}`,
      {},
      config,
    );
    const data = await response?.json();
    return data;
  },
);

const initialState = {
  loading: false,
  error: null,
  categoryList: [],
  parentCategoryList: [],
  category: null,
};
export const categorySlice = createSlice({
  name: 'category',
  initialState: initialState,
  reducers: {
    resetCategory: (state, action) => {
      state.category = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: builder => {
    builder.addCase(getCategoryList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getCategoryList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getCategoryList.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        //@ts-ignore
        state.categoryList = action?.payload?.data;
      } else {
        //@ts-ignore
        state.categoryList = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });
    builder.addCase(getParentCategoryListing.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getParentCategoryListing.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getParentCategoryListing.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        //@ts-ignore
        state.parentCategoryList = action?.payload?.data;
      } else {
        //@ts-ignore
        state.parentCategoryList = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });
    builder.addCase(getCategory.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getCategory.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getCategory.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        //@ts-ignore
        state.category = action?.payload?.data;
      } else {
        state.category = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });
  },
});

export const { resetCategory } = categorySlice.actions;
export default categorySlice.reducer;
