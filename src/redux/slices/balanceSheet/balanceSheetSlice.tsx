import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";

export const getBalancesheetInfo = createAsyncThunk(
  "balancesheet/getBalancesheetInfo",
  async ({ config, orderId }: any) => {
    const response = await ApiService.get(
      `/balance-sheet/${orderId}`,
      {},
      config,
    );
    const data = await response.json();
    return data;
  },
);

const initialState = {
  loading: false,
  error: null,
  balancesheetList: [],
  balancesheetInfo: null,
};
export const balancesheetSlice = createSlice({
  name: "balancesheet",
  initialState: initialState,
  reducers: {
    setBalanceSheetInfo: (state, action) => {
      state.balancesheetInfo = action.payload
    }
  },
  extraReducers: (builder) => {
    builder.addCase(getBalancesheetInfo.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getBalancesheetInfo.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getBalancesheetInfo.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.balancesheetInfo = action?.payload?.data;
      } else {
        state.balancesheetInfo = null;
        state.error = action?.payload?.message;
      }
    });
  },
});

export const { setBalanceSheetInfo } = balancesheetSlice.actions
export default balancesheetSlice.reducer;
