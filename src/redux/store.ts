import {
  configureStore
} from "@reduxjs/toolkit";
import addressReducer from "../redux/slices/address/addressSlice";
import cartReducer from "../redux/slices/cart/cartSlice";
import couponReducer from "../redux/slices/coupon/couponSlice";
import notificationReducer from "../redux/slices/notification/notificationSlice";
import orderReducer from "../redux/slices/order/orderSlice";
import productReducer from "../redux/slices/productSlice/productSlice";
import userReducer from "../redux/slices/userSlice/userSlice";
import authSliceReducer from "./slices/authSlice";
import balancesheetSlice from "./slices/balanceSheet/balanceSheetSlice";
import bannerSlice from "./slices/banner/bannerSlice";
import { barndSlice } from "./slices/brand/brandSlice";
import { categorySlice } from "./slices/category/categorySlice";
import flavorSlice from "./slices/flavour/flavorSlice";
import originReducer from "./slices/origin/originSlice";
import { roleSlice } from "./slices/role/roleSlice";
import topBarLoadingSlice from "./slices/topBarLoading/topBarLoadingSlice";
import translateSlice from "./slices/translate/translate";
import { uiSlice } from "./slices/ui/uiSlice";
import versionSlice from "./slices/versions/versionSlice";



export const store = configureStore({
  reducer: {
    auth: authSliceReducer,
    topBarLoading: topBarLoadingSlice,
    cart: cartReducer,
    order: orderReducer,
    user: userReducer,
    coupon: couponReducer,
    address: addressReducer,
    flavour: flavorSlice,
    origin: originReducer,
    product: productReducer,
    notification: notificationReducer,
    version: versionSlice,
    balancesheet: balancesheetSlice,
    banner: bannerSlice,
    translate: translateSlice,
    [uiSlice.name]: uiSlice.reducer,
    [categorySlice.name]: categorySlice.reducer,
    [barndSlice.name]: barndSlice.reducer,
    [roleSlice.name]: roleSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),

});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
