import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActionCreatorWithPayload, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AddressInitialState, AddressType } from "./schema";
import ApiService from "../../../services/ApiService";

/*************
 * /api/create-address
 * Add Address
 * *************/
export const addAddress: any = createAsyncThunk(
  "user/addAddress",
  async ({ formValues, config }: any) => {
    const response = await ApiService.post(
      `/create-address`,
      formValues,
      config
    );
    const data = await response?.json();
    return data;
  }
);

/*************
 * /api/add-to-cart
 * Delete address
 * *************/
export const deleteAddress = createAsyncThunk(
  "user/deleteAddress",
  async ({ addressId, config }: any) => {
    const response = await ApiService.delete(`/address/${addressId}`, config);
    const result = await response?.json();
    return result;
  }
);

/*************
 * /api/get-address-listing
 *  Get address list
 * *************/
export const getAddressListing = createAsyncThunk(
  "user/getAddressListing",
  async ({ config, userId }: any) => {
    const response = await ApiService.get(
      `/get-address-listing?userId=${userId}`,
      {},
      config
    );
    const data = await response?.json();
    return data;
  }
);

/*************
 * /api/address/:addressId
 *  Get address information
 * *************/
export const getAddressInfo = createAsyncThunk(
  "user/getAddressInfo",
  async ({ addressId, config }: any) => {
    const response = await ApiService.get(`/address/${addressId}`, {}, config);
    const data = await response?.json();
    return data;
  }
);
/*************
 * /api/address/:addressId
 *  Get address information
 * *************/
export const updateAddress = createAsyncThunk(
  "user/updateAddress",
  async ({ addressId, formValues, config }: any) => {
    const response = await ApiService.put(
      `/address/${addressId}`,
      formValues,
      config
    );
    const result = await response?.json();
    return result;
  }
);

const initialState: AddressInitialState = {
  loading: false,
  error: null,
  address: [],
  shipping: { addressType: 1 },
  billing: { addressType: 2 },
};

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(addAddress.pending, (state) => {
      state.loading = true;
    });

    builder.addCase(addAddress.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload?.errorMessage
        : action?.error?.message;
    });

    builder.addCase(addAddress.fulfilled, (state, action) => {
      state.loading = false;
    });

    builder.addCase(updateAddress.pending, (state) => {
      state.loading = true;
    });

    builder.addCase(updateAddress.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload?.errorMessage
        : action?.error?.message;
    });

    builder.addCase(updateAddress.fulfilled, (state, action) => {
      state.loading = false;

    });

    builder.addCase(deleteAddress.pending, (state) => {
      state.loading = true;
    });

    builder.addCase(deleteAddress.fulfilled, (state, action) => {
      state.loading = false;
      const { addressId, addressType } = action.payload;

      if (addressType === 1) {
        state.shipping = { addressType: 1 };
        AsyncStorage.removeItem("shipping");
      } else if (addressType === 2) {
        state.billing = { addressType: 2 };
        AsyncStorage.removeItem("billing");
      }
    });

    builder.addCase(deleteAddress.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });

    builder.addCase(getAddressListing.pending, (state) => {
      state.loading = true;
    });

    builder.addCase(getAddressListing.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });

    builder.addCase(getAddressListing.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.address = action?.payload?.data;
      }
    });
  },
});

export default addressSlice.reducer;
