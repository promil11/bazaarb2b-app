import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";

/*************
 * /api/add-to-cart
 * Add product to cart for user
 * *************/
export const addToCart = createAsyncThunk(
  "user/addToCart",
  async ({ formValues, config }: any) => {
    const response = await ApiService.post(`/add-to-cart`, formValues, config);
    const result = await response?.json();
    return result;
  }
);

/*************
 * /api/add-to-cart
 * Add product to cart for user
 * *************/
export const removeFromCart = createAsyncThunk(
  "user/removeFromCart",
  async ({ cartId, config }: any) => {
    const response = await ApiService.delete(`/cart/${cartId}`, config);
    const result = await response?.json();
    return result;
  }
);

/*************
 * /api/clear-cart
 * Clear cart for user
 * *************/
export const clearCart = createAsyncThunk("user/clearCart", async (config) => {
  const response = await ApiService.post(`/clear-cart`, {}, config);
  const result = await response?.json();

  return result;
});

/*************
 * /api/getCartListing
 * *************/
export const getCartListing = createAsyncThunk(
  "user/getCartListing",
  async (config) => {
    const response = await ApiService.get(`/get-cart-listing`, {}, config);
    const result = await response?.json();
    return result;
  }
);

const initialState = {
  loading: false,
  error: null,
  cartItems: [],
  deleteLoading: false
};
export const cartSlice = createSlice({
  name: "cart",
  initialState: initialState,
  reducers: {
    updateCartItemQuantity(state, action) {
      const { productId, quantity } = action.payload;
      const item = (state.cartItems as any[]).find((i: any) => i.product?.id === productId);
      if (item) item.quantity = quantity;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(addToCart.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(addToCart.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(addToCart.fulfilled, (state, action) => {
      state.loading = false;
      // ToastAndroid.show("Add Item In Cart Successfully", ToastAndroid.SHORT);
    });
    builder.addCase(clearCart.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(clearCart.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(clearCart.fulfilled, (state, action) => {
      state.loading = false;
      state.cartItems = [];
    });

    builder.addCase(removeFromCart.pending, (state, payload) => {
      state.deleteLoading = true;
    });
    builder.addCase(removeFromCart.rejected, (state, action) => {
      state.deleteLoading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(removeFromCart.fulfilled, (state, action) => {
      state.deleteLoading = false;

    });

    builder.addCase(getCartListing.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getCartListing.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getCartListing.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.cartItems = action?.payload?.data?.filter((item: any) => {
          return item.product;
        });
      } else {
        // toast.error(action?.payload?.message);
      }
    });
  },
});
export const { updateCartItemQuantity } = cartSlice.actions;
export default cartSlice.reducer;
