import { createAsyncThunk, createSlice, current } from "@reduxjs/toolkit";
import { windowWidth } from "../../../constants/common.constants";
import ApiService from "../../../services/ApiService";
import { BuildQuery } from "../../../Util/Utilities";

const isTablet = windowWidth >= 600
/*************
 * /api/get-products-listing
 *
 * *************/
export const getProductList = createAsyncThunk(
  "user/getProductList",
  async ({
    config,
    page,
    q,
    ps,
    salesFilter,
    halalFilter,
    category,
    brands,
    shopPage,
    orderListBy,
    orderListTo,
    encodedId,
    expiryFilter,
    visibilityFilter,
    newProductFilter,
    userId,
    session,
    langParam,
    outOfStockProduct,
    roleId,
    comp
  }: any) => {
    const queryParams = [];
    if (page) queryParams.push(`page=${page}`);
    if (shopPage == true) {
      queryParams.push(`shopPage=${shopPage}`);
    }
    if (comp) queryParams.push(`comp=${comp}`)
    if (langParam) queryParams.push(`lang=${langParam}`)
    if (q) queryParams.push(`q=${q}`);
    if (salesFilter) queryParams.push(`salesFilter=${salesFilter}`);
    if (expiryFilter) queryParams.push(`expiryFilter=${expiryFilter}`)
    if (category) queryParams.push(`category=${category}`);
    if (brands) queryParams.push(`brands=${brands}`);
    if (ps) queryParams.push(`ps=${ps}`);
    if (userId) queryParams.push(`userId=${userId}`);
    if (orderListBy) queryParams.push(`orderby=${orderListBy}`);
    if (orderListTo) queryParams.push(`orderto=${orderListTo}`);
    if (encodedId) queryParams.push(`encodedId=${encodedId}`);
    if (newProductFilter) queryParams.push(`newProduct=${newProductFilter}`)
    if (visibilityFilter) queryParams.push(`visibilityFilter=${visibilityFilter}`)
    if (outOfStockProduct) queryParams.push(`outOfStockProduct=${outOfStockProduct}`)
    if (halalFilter) queryParams.push(`halalProduct=${halalFilter}`)
    if (roleId) queryParams.push(`priceForRole=${roleId}`)
    const queryString = queryParams.join("&");
    const url = session?.user?.accessToken || config?.accessToken
      ? `/get-protected-products-listing?${queryString}`
      : `/get-products-listing?${queryString}`;
    const response = await ApiService.get(
      url,
      {},
      config
    );
    const data = await response?.json();
    return data;
  }
);

export const getAdminOrderProducts = createAsyncThunk(
  "product/getAdminOrderProducts",
  async ({ config, roleId }: any) => {
    const queryParams = [];
    if (roleId) queryParams.push(`priceForRole=${roleId}`);
    const response = await ApiService.get(
      `/get-admin-order-products?${queryParams}`,
      {},
      config
    );
    if (!response.ok) throw new Error("Failed to fetch products");
    return await response.json();
  }
);


export const getRandomFourProducts = createAsyncThunk(
  "user/getRandomFourProducts",
  async ({
    config,
    page,
    q,
    ps,
    salesFilter,
    category,
    brands,
    shopPage,
    orderListBy,
    orderListTo
  }: any) => {

    // Build query params based on available filters
    const queryParams = [];
    if (page) queryParams.push(`page=${page}`);
    if (shopPage == true) {
      queryParams.push(`shopPage=${shopPage}`);
    }
    if (q) queryParams.push(`q=${q}`);
    if (salesFilter) queryParams.push(`salesFilter=${salesFilter}`);
    if (category) queryParams.push(`category=${category}`);
    if (brands) queryParams.push(`brands=${brands}`);
    if (ps) queryParams.push(`ps=${ps}`);
    if (orderListBy) queryParams.push(`orderto=${orderListBy}`);
    if (orderListTo) queryParams.push(`orderby=${orderListTo}`);
    const queryString = queryParams.join("&");

    // Fetch all products from the API
    const response = await ApiService.get(
      `/get-products-listing/?${queryString}`,
      {},
      config
    );
    const data = await response?.json();
    // Check if data exists and randomly select 4 products
    if (data?.data?.length > 0) {
      const randomProducts = [];
      const shuffled = data.data.sort(() => 0.5 - Math.random()); // Shuffle products array
      const initialProduct = isTablet ? 6 : 4
      randomProducts.push(...shuffled.slice(0, initialProduct)); // Get first 4 items
      return randomProducts;
    }

    return []; // Return empty array if no products
  }
);


//delete user delete api
export const deleteProduct = createAsyncThunk(
  "user/deleteProduct",
  async ({ config, deleteProductId }: any) => {
    const response = await ApiService.delete(
      `/product/${deleteProductId}`,
      config
    );
    const result = await response?.json();
    return result;
  }
);

export const updateShowOutOfStockProduct = createAsyncThunk(
  "user/updateShowOutOfStockProduct",
  async ({ config, formValues }: any) => {
    const response = await ApiService.put(
      `/show-out-of-stock-product`,
      formValues,
      config
    );
    const data = await response?.json();
    return data;
  }
);
export const getShowOutOfStockProduct = createAsyncThunk(
  "user/getShowOutOfStockProduct",
  async ({ config }: any) => {
    const response = await ApiService.get(
      `/show-out-of-stock-product`,
      {},
      config
    );
    const data = await response?.json();
    return data;
  }
);

export const userRequestedProduct = createAsyncThunk(
  "products/userRequestedProduct",
  async ({ config }: any) => {
    const response = await ApiService.get(
      `/user-requested-product`,
      {},
      config
    );
    const data = await response?.json();
    return data;
  }
);
export const deleteUserRequestedProduct = createAsyncThunk(
  "products/deleteUserRequestedProduct",
  async ({ notificationId }: any) => {
    const response = await ApiService.delete(
      `/user-requested-product/${notificationId}`
    );

    const data = await response?.json();
    return data;
  }
);
export const fetchNotifyEntryForProduct = createAsyncThunk(
  "products/fetchNotifyEntryForProduct",
  async ({ config, productId }: any) => {
    const response = await ApiService.get(`/user-requested-product`, {}, config);
    const data = await response?.json();
    return { ...data, targetProductId: productId };
  }
);

export const getProductInfo = createAsyncThunk(
  "products/getProductInfo",
  async ({ productId, encodedId }: any) => {
    const query = BuildQuery({ encodedId });
    const response = await ApiService.get(`/product/${productId}?${query}`);
    const data = await response?.json();
    return data;
  }
);

export const getHighlightProduct = createAsyncThunk(
  "products/getHighlightProduct",
  async ({ config }: any) => {
    const response = await ApiService.get(
      `/get-product-highlights`,
      {},
      config
    );
    const data = await response?.json();
    return data;
  }
);

/*************
 * /api/shipping-role
 * Create/update shipping role
 * *************/
export const createExpiryRule = createAsyncThunk(
  "user/createExpiryRule",
  async ({ formValues, config, ruleId }: any) => {
    const response =
      formValues?.id && ruleId
        ? await ApiService.put(
          `/product-expiry-rule/${ruleId}`,
          formValues,
          config,
        )
        : await ApiService.post(`/product-expiry-rule`, formValues, config);
    const data = await response.json();
    return data;
  },
);
/*************
 * /api/expiry-rule/:ruleId
 * Remove expiry role
 * *************/
export const deleteExpiryRule = createAsyncThunk(
  "user/deleteExpiryRule",
  async ({ ruleId, config }: any) => {
    const response = await ApiService.delete(
      `/product-expiry-rule/${ruleId}`,
      config,
    );
    const data = await response.json();
    return data;
  },
);
/*************
 * /api/expiry-rule/:ruleId
 * Get expiry role by id
 * *************/
export const getExpiryRuleInfo = createAsyncThunk(
  "user/getExpiryRuleInfo",
  async ({ ruleId, config }: any) => {
    const response = await ApiService.get(
      `/product-expiry-rule/${ruleId}`,
      {},
      config,
    );
    const data = await response.json();
    return data;
  },
);
/*************
 * /api/expiry-rule
 * Get all expiry rules
 * *************/
export const getExpiryRulesList = createAsyncThunk(
  "user/getExpiryRulesList",
  async ({ config }: any) => {
    const response = await ApiService.get(`/product-expiry-rule`, {}, config);
    const data = await response.json();
    return data;
  },
);

export const getAllBucketLIstProducts = createAsyncThunk(
  "user/getAllBucketLIstProducts",
  async ({ config, userId }: any) => {
    const response = await ApiService.get(
      `/get-bucket-list-of-user?userId=${userId}`,
      {},
      config,
    );
    const data = await response.json();
    return data;
  },
);

export const getAllWishlistProducts = createAsyncThunk(
  "user/getAllWishlistProducts",
  async ({ config, userId }: any) => {
    const response = await ApiService.get(
      `/get-wishlist-of-user?userId=${userId}`,
      {},
      config,
    );
    const data = await response.json();
    return data;
  },
);


export interface Price {
  Retailer: {
    maximum_unit: number;
    minimum_unit: number;
    step: number;
    total_price: string;
    unit_price: string;
  };
}
const initialState: any = {
  loading: false,
  error: null,
  seachedQuery: "",
  categoryFilter: null,
  brandsChecked: "",
  productsOnSaleChecked: false,
  halalChecked: false,
  expiredDiscountedChecked: false,
  newProductChecked: false,
  productList: [],
  wishlistProduct: [],
  wishlistStatusById: {} as Record<string, boolean>,
  randomFourProduct: [],
  bucketListProduct: [],
  productCount: 0,
  userRequestedProductArray: [],
  productForHeilight: [],
  productInformation: {
    id: 0,
    title: "",
    price: {
      Retailer: {
        maximum_unit: "",
        minimum_unit: "",
        step: "",
        total_price: "",
        unit_price: "",
      },
    },
    description: "",
    images: [
      {
        imagePath: "",
        productId: "",
      },
    ],
    longDescription: "",
    name: "",
    categoryInfo: {
      name: "",
    },
  },
  expiryRules: [],
  isFromWishListState: false,
  expiryRuleInfo: null,
  product: null,
  outOfStockProductSettingValue: null,
  page: 1, // Track current page
  hasMore: true, // Track if there are more items to load
  pageSize: 10,
  productLoading: false
};
export const productSlice = createSlice({
  name: "product",
  initialState: initialState,
  reducers: {
    resetProduct: (state, action) => {
      state.productList = [];
    },
    setModifiedProductList: (state, action) => {
      state.productList = action.payload
    },
    setPage: (state, action) => {
      state.page = action.payload
    },
    deleteProductfromList: (state, action) => {
      state.productList = state.productList.filter(
        (user: any) => user?.id !== action.payload.userId
      );
    },
    isFromWishList: (state, action) => {
      state.isFromWishListState = action.payload
    },
    clearProductDetails: (state, action) => {
      state.product = null
    },
    setLoadingFalse: (state, action) => {
      state.loading = action?.payload;
    },
    setSearchedQuery: (state, action) => {
      state.seachedQuery = action?.payload;
    },
    setCategoryFilter: (state, action) => {
      state.categoryFilter = action.payload || null;
    },
    setBrandsChecked: (state, action) => {
      state.brandsChecked = action.payload;
    },
    setProductsOnSaleChecked: (state, action) => {
      state.productsOnSaleChecked = action.payload;
    },
    setHalalChecked: (state, action) => {
      state.halalChecked = action.payload
    },
    setExpiredDiscountedChecked: (state, action) => {
      state.expiredDiscountedChecked = action.payload;
    },
    setNewProductChecked: (state, action) => {
      state.newProductChecked = action.payload;
    },
    resetFilters: (state) => {
      state.categoryFilter = null;
      state.brandsChecked = "";
      state.productsOnSaleChecked = false;
      state.expiredDiscountedChecked = false
      state.newProductChecked = false,
        state.halalChecked = false
    },
    removeDisplayedWishlistProduct: (state, action) => {
      state.wishlistProduct = action.payload
    },
    setWishlistStatus: (state, action) => {
      const { productId, isWishlisted } = action.payload || {};
      if (productId === undefined || productId === null) return;
      state.wishlistStatusById[String(productId)] = Boolean(isWishlisted);
    },
    removeDisplayedBasketProduct: (state, action) => {
      state.bucketListProduct = action.payload
    },
    resetExpiryRules: (state, action) => {
      state.expiryRules = action?.payload
    },
    addNotifyMeEntry: (state, action) => {
      const { productId, notificationId } = action.payload;
      const alreadyExists = (state.userRequestedProductArray as any[]).some(
        (item: any) => item.productId == productId
      );
      if (!alreadyExists && notificationId) {
        (state.userRequestedProductArray as any[]).push({ productId, notificationId });
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getProductList.pending, (state, payload) => {
      state.productLoading = true;
    });
    builder.addCase(getProductList.rejected, (state, action) => {
      state.productLoading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });

    builder.addCase(getProductList.fulfilled, (state, action) => {

      if (action?.payload?.status === 1) {
        const { count } = action.payload;
        state.productCount = count;

        const newProducts =
          action?.payload?.data?.length > 0
            ? action?.payload?.data?.map((item: any) => ({
              ...item,
              active: !!item?.availability ? "In stock" : "out of stock",
              brandName: item?.brand?.name,
              categoryName: item?.categoryInfo?.name,
            }))
            : [];

        if (action.meta.arg.page === 1) {
          state.productList = newProducts;
        } else {
          // current() for fast plain-JS id lookup; push() on the draft preserves
          // existing item object references so React.memo blocks re-renders for them
          const existingIds = new Set(current(state.productList).map((item: any) => item.id));
          const uniqueProducts: any = newProducts.filter((item: any) => !existingIds.has(item.id));
          state.productList.push(...uniqueProducts);
        }

        state.hasMore = state.productList.length < count;
        state.productLoading = false;
        // Reducer owns page tracking — component never needs to dispatch setPage
        state.page = action.meta.arg.page + 1;
      }
    });


    builder.addCase(getRandomFourProducts.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getRandomFourProducts.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getRandomFourProducts.fulfilled, (state, action) => {
      state.loading = false;
      const randomFourProductData: any = action.payload
      state.randomFourProduct = randomFourProductData
    });

    builder.addCase(userRequestedProduct.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(userRequestedProduct.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(userRequestedProduct.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        let Array: any[] = [];
        const productList = action?.payload?.data || [];

        productList.length > 0 &&
          productList?.forEach((key: any) => {
            const exists = Array.some(
              (data) => key?.productId === data?.productId
            );

            if (!exists) {
              Array.push({
                productId: key?.productId,
                notificationId: key?.id,
              });
            }
          });
        //@ts-ignore
        state.userRequestedProductArray = Array;
      } else {
      }
    });

    builder.addCase(deleteUserRequestedProduct.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(deleteUserRequestedProduct.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(deleteUserRequestedProduct.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        const notificationId = action?.meta?.arg?.notificationId;
        state.userRequestedProductArray = (state.userRequestedProductArray as any[]).filter(
          (item: any) => item.notificationId !== notificationId
        );
      }
    });

    builder.addCase(fetchNotifyEntryForProduct.fulfilled, (state, action) => {
      if (action?.payload?.status === 1) {
        const targetProductId = action.payload.targetProductId;
        const productList = action?.payload?.data || [];
        const entry = productList.find((k: any) => k?.productId == targetProductId);
        if (entry?.id) {
          const existingIdx = (state.userRequestedProductArray as any[]).findIndex(
            (e: any) => e.productId == targetProductId
          );
          if (existingIdx >= 0) {
            (state.userRequestedProductArray as any[])[existingIdx] = {
              productId: targetProductId,
              notificationId: entry.id,
            };
          } else {
            (state.userRequestedProductArray as any[]).push({
              productId: targetProductId,
              notificationId: entry.id,
            });
          }
        }
      }
    });

    builder.addCase(getProductInfo.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getProductInfo.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getProductInfo.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.productInformation = action?.payload?.data;
        state.product = action?.payload?.data;
      } else {
      }
    });

    builder.addCase(deleteProduct.pending, (state, payload) => {
      state.loading = true;
    });

    builder.addCase(deleteProduct.fulfilled, (state, action) => {
      state.productList = state.productList.filter(
        (user: any) => user?.id !== action.payload
      );
    });
    builder.addCase(deleteProduct.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });

    builder.addCase(getShowOutOfStockProduct.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getShowOutOfStockProduct.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getShowOutOfStockProduct.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.outOfStockProductSettingValue = action?.payload?.data;
      } else {
      }
    });

    builder.addCase(getHighlightProduct.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getHighlightProduct.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getHighlightProduct.fulfilled, (state, action) => {
      state.loading = false;
      const helightProductData: any = action.payload
      //@ts-ignore
      state.productForHeilight = [...helightProductData.data]
    });


    builder.addCase(getExpiryRulesList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getExpiryRulesList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getExpiryRulesList.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.expiryRules = action?.payload?.data;
      } else {
      }
    });

    builder.addCase(getExpiryRuleInfo.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getExpiryRuleInfo.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getExpiryRuleInfo.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.expiryRuleInfo = action?.payload?.data;
      } else {
      }
    });

    builder.addCase(getAllBucketLIstProducts.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getAllBucketLIstProducts.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getAllBucketLIstProducts.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.bucketListProduct = action?.payload?.data;
      } else {
        //toast.error(`product is not in stock`);
      }
    });


    builder.addCase(getAllWishlistProducts.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getAllWishlistProducts.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore 
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getAllWishlistProducts.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        const list = Array.isArray(action?.payload?.data) ? action.payload.data : [];
        state.wishlistProduct = list;
        const nextMap: Record<string, boolean> = {};
        list.forEach((w: any) => {
          if (w?.id !== undefined && w?.id !== null) {
            nextMap[String(w.id)] = true;
          }
        });
        state.wishlistStatusById = nextMap;
      } else {
        //toast.error(`product is not in stock`);
      }
    });

  },
});
export const {
  resetProduct,
  deleteProductfromList,
  setLoadingFalse,
  setSearchedQuery,
  setCategoryFilter,
  resetFilters,
  setBrandsChecked,
  setProductsOnSaleChecked,
  setHalalChecked,
  setExpiredDiscountedChecked,
  setNewProductChecked,
  clearProductDetails,
  setPage,
  removeDisplayedWishlistProduct,
  setWishlistStatus,
  removeDisplayedBasketProduct,
  resetExpiryRules,
  isFromWishList,
  setModifiedProductList,
  addNotifyMeEntry,
} = productSlice.actions;
export default productSlice.reducer;
