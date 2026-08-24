import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";

export const getVersionList = createAsyncThunk(
  "user/getVersionList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await ApiService.get(
        `/get-all-bazaar-settings`,
      );

      const data = await response?.json();
      return data;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

const initialState = {
  loading: false,
  error: null,
  versionList: [],
  needUpdateVersion: false,
  versionUpdateType: null,
};
export const versionSlice = createSlice({
  name: "version",
  initialState: initialState,
  reducers: {
    setNeedUpdateVersion: (state, action) => {
      state.needUpdateVersion = action?.payload;
    },
    setVersionUpdateType: (state, action) => {
      state.versionUpdateType = action?.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getVersionList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getVersionList.rejected, (state, action) => {
      state.loading = false;
      const payload: any = action.payload;
      state.error =
        payload?.errorMessage ||
        payload?.message ||
        action?.error?.message ||
        "Something went wrong";
    });
    builder.addCase(getVersionList.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.versionList = action?.payload?.data || [];
      } else {
        state.versionList = [];
        state.error = action?.payload?.message;
      }
    });
  },
});

export const {
  setNeedUpdateVersion,
  setVersionUpdateType,
} = versionSlice.actions;
export default versionSlice.reducer;
