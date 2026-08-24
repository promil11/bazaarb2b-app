import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";

/*************
 * /api/verify-coupon/:couponCode
 *
 * *************/
export const verifyCoupon = createAsyncThunk(
  "user/verifyCoupon",
  async ({ couponCode, userId, config }: any) => {
    const response = await ApiService.get(
      `/verify-coupon/${couponCode}/${userId}`,
      {},
      config
    );
    const result = await response?.json();
    return result;
  }
);
/*************
 * /api/get coupon list
 *
 * *************/

export const getCouponList = createAsyncThunk(
  "coupon/getCouponList",
  async ({ config }: any) => {
    const response = await ApiService.get(`/get-coupons-listing`, {}, config);
    const result = await response?.json();
    return result;
  }
);

export const getCoupon = createAsyncThunk(
  "user/getCoupon",
  async ({ config, couponId }: any) => {
    const response = await ApiService.get(`/coupon/${couponId}`, {}, config);
    const result = await response?.json();
    return result;
  }
);

const initialState = {
  loading: false,
  error: null,
  couponItems: [],
  couponList: [],
  couponInfo: null,
  coupon: null,
};
export const couponSlice = createSlice({
  name: "coupon",
  initialState: initialState,
  reducers: {
    resetCouponInfo: (state, action) => {
      state.couponInfo = null;
    },
    resetCoupon: (state, action) => {
      state.coupon = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(verifyCoupon.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(verifyCoupon.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(verifyCoupon.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.couponInfo = action?.payload?.data;
      } else {
        state.couponInfo = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });

    builder.addCase(getCouponList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getCouponList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getCouponList.fulfilled, (state, action: any) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        const dataList =
          action?.payload?.data?.length > 0
            ? action?.payload?.data?.map((item: any) => {
              const originalDate = new Date(item?.couponStartDate);
              const originalendDate = new Date(item?.couponEndData);
              const options = {
                day: "2-digit",
                month: "short",
                year: "numeric",
              };
              const formattedDate = originalDate.toLocaleDateString(
                "en-US",
                //@ts-ignore
                options
              );
              const formattedEndDate = originalendDate.toLocaleDateString(
                "en-US",
                //@ts-ignore
                options
              );
              return {
                ...item,
                active: !!item?.status ? "active" : "inactive",
                discountTypeName:
                  item?.discountType == "amt" ? "amount" : "percentage",
                startDate:
                  formattedDate != "Invalid Date" ? formattedDate : "",
                endDate:
                  formattedEndDate != "Invalid Date" ? formattedEndDate : "",
              };
            })
            : [];
        state.couponList = dataList;
      } else {
        //@ts-ignore
        state.couponList = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });

    builder.addCase(getCoupon.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getCoupon.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getCoupon.fulfilled, (state, action: any) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        state.coupon = action?.payload?.data;
      } else {
        state.coupon = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });
  },
});
export const { resetCouponInfo, resetCoupon } = couponSlice.actions;
export default couponSlice.reducer;
