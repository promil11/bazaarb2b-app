import { createAsyncThunk, createSlice, current } from "@reduxjs/toolkit";
import i18next from 'i18next';
import { orderStatusOption } from "../../../constants/common.constants.ts";
import ApiService from "../../../services/ApiService.tsx";
import {
  formatEuropeNumbers,
  formatId,
  getRelativeTime,
} from "../../../Util/Utilities.tsx";

/*************
 * /api/create-order
 *
 * *************/
export const createOrder = createAsyncThunk(
  "user/createOrder",
  async ({ formValues, config }: any) => {
    const response = await ApiService.post(`/create-order`, formValues, config);
    const data = await response?.json();
    return data;
  }
);


/*************
 * /api/get-orders-listing
 *  Get user's orders list
 * *************/
export const getOrderList = createAsyncThunk(
  "user/getOrderList",
  async ({
    config,
    salesPersons,
    page,
    ps,
    q,
    orderListBy,
    orderListTo,
    status,
    archive,
    userFilter,
    yearFilter,
    role,
  }: any) => {
    const response = await ApiService.get(
      `${role == 5 ? "/sales-partner-order" : "/get-orders-listing"}?salesPersons=${salesPersons}&orderListBy=${orderListBy}&orderListTo=${orderListTo}&page=${page}&ps=${ps}&q=${q}&archive=${archive}&status=${status}&userFilter=${userFilter}&yearFilter=${yearFilter}`,
      {},
      config,
    );
    const data = await response.json();
    return data;
  },
);
/*************
 * /api/get-orders-listing
 *  Get salesparson commission list
 * *************/
export const getCommissonsList = createAsyncThunk(
  "user/getCommissonsList",
  async ({ config }: any) => {
    const response = await ApiService.get(`/commission-list`, {}, config);
    const data = await response?.json();
    return data;
  }
);

/*************
 * /api/commission-status/:commissionId
 *  Update commission status
 * *************/
export const updateCommissionStatus = createAsyncThunk(
  "user/updateCommissionStatus",
  async ({ commissionId, values, config }: any) => {
    const response = await ApiService.put(
      `/commission-status/${commissionId}`,
      values,
      config
    );
    const data = await response?.json();
    return data;
  }
);

/*************
 * /api/order/:orderId
 *  Get order information
 * *************/
export const getOrderInfo = createAsyncThunk(
  "user/getOrderInfo",
  async ({ orderId, config }: any) => {
    const response = await ApiService.get(`/order/${orderId}`, {}, config);
    const data = await response?.json();
    return data;
  }
);

/*************
 * /api/shipping-role
 * Create/update shipping role
 * *************/
export const createShippingRule = createAsyncThunk(
  "user/createShippingRule",
  async ({ formValues, config }: any) => {
    const response = formValues?.id
      ? await ApiService.patch(`/shipping-rule`, formValues, config)
      : await ApiService.post(`/shipping-rule`, formValues, config);
    const data = await response?.json();
    return data;
  }
);
/*************
 * /api/shipping-rule/:ruleId
 * Remove shipping role
 * *************/
export const removeShippingRule = createAsyncThunk(
  "user/removeShippingRule",
  async ({ ruleId, config }: any) => {
    const response = await ApiService.delete(
      `/shipping-rule/${ruleId}`,
      config
    );
    const data = await response?.json();
    return data;
  }
);
/*************
 * /api/shipping-rule/:ruleId
 * Get shipping role by id
 * *************/
export const getShippingRule = createAsyncThunk(
  "user/getShippingRule",
  async ({ ruleId, config }: any) => {
    const response = await ApiService.get(
      `/shipping-rule/${ruleId}`,
      {},
      config
    );
    const data = await response?.json();
    return data;
  }
);
/*************
 * /api/shipping-rule
 * Get all shipping rules
 * *************/
export const getShippingRules = createAsyncThunk(
  "user/getShippingRulesbyRoleId",
  async ({ roleId, config }: any) => {
    const response = await ApiService.get(
      `/shipping-rule-for-role/${roleId}`,
      {},
      config,
    );
    const data = await response.json();
    return data;
  },
);

/*************
 * /api/get-invoice/:orderId
 * Get invoice information for the specified order
 * *************/
export const getInvoice = createAsyncThunk(
  "user/getInvoice",
  async ({ orderId, config }: any) => {
    const response = await ApiService.get(
      `/get-invoice/${orderId}`,
      {},
      config
    );
    const data = await response?.json();
    return data;
  }
);

/*************
 * /api/create-invoice/:orderId
 * Create a new invoice for the specified order
 * *************/
export const createLexOfficeInvoice = createAsyncThunk(
  "user/createLexOfficeInvoice",
  async ({ orderId, config }: any) => {
    const response = await ApiService.get(
      `/create-invoice/${orderId}`,
      {},
      config
    );
    const rawText = await response?.text();
    let data: any = null;
    if (rawText && rawText.trim().length > 0) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
    }
    if (!data) {
      return {
        status: 0,
        message: response?.ok
          ? "Unable to create invoice for this order."
          : `Failed to create invoice (${response?.status || "unknown error"}).`,
      };
    }
    return data;
  }
);

const getStatusLabel = (status: number) => {
  const statusOption = orderStatusOption?.find(
    (option) => option?.value == status
  );

  return statusOption ? statusOption?.label : "Unknown";
};

export const changeOrderStatus = createAsyncThunk(
  "order/changeOrderStatus",
  async ({ orderStatus, config }: any) => {
    //@ts-ignore
    const response = await ApiService.put("/order", orderStatus, config);
    const data = await response?.json();
    return data;
  }
);

//delete user delete api
export const deleteOrder = createAsyncThunk(
  "user/deleteOrder",
  async ({ config, orderId }: any) => {
    const response = await ApiService.delete(`/order/${orderId}`, config);
    const data = await response?.json();
    return data;
  }
);

const initialState = {
  loading: false,
  error: null,
  orderItems: [],
  orderList: [],
  commissonsList: [],
  shippingRules: [],
  orderInfo: null,
  orderCount: 0,
  orderAddress: null,
  checkoutStage: 0,
  shippingRuleInfo: null,
  invoice: null,
  changedOrderStatus: null,
  page: 1, // Track current page
  hasMore: false, // Track if there are more items to load
  pageSize: 20,
};
export const orderSlice = createSlice({
  name: "order",
  initialState: initialState,
  reducers: {
    setOrderAddress: (state, action) => {
      state.orderAddress = action.payload;
    },
    updateCheckoutStage: (state, action) => {
      state.checkoutStage = action.payload;
    },
    resetOrder: (state, action) => {
      state.orderInfo = null;
    },
    resetInvoice: (state, action) => {
      state.invoice = null
    },
    resetOrderList: (state, action) => {
      state.orderList = [];
      state.page = 1;
      state.hasMore = false;
    },
    resetShippingRuleInfo: (state, action) => {
      state.shippingRuleInfo = null;
    },
    deleteOrderfromList: (state, action) => {
      state.orderList = state.orderList.filter(
        (user: any) => user?.id !== action.payload.userId
      );
    },

  },
  extraReducers: (builder) => {
    builder.addCase(getOrderList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getOrderList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getOrderList.fulfilled, (state, action) => {

      if (action?.payload?.status === 1) {
        const { count, data } = action.payload;
        const formattedData = data.map((item: any) => ({
          ...item,
          firstName: item?.userDetails?.firstName || "",
          lastName: item?.userDetails?.lastName || "",
          fullId: formatId(item?.id),
          commissionDetails: formatEuropeNumbers(
            (parseFloat(item?.productsTotalAmount) *
              parseFloat(item?.userDetails?.salesPerson?.userRoleDet?.[0]?.commission)) /
            100
          ),
          statusName: getStatusLabel(item?.status),
          relativeTime: getRelativeTime(item?.createdAt, i18next.t),
          // pre-sort descending by id so cell renderer doesn't sort per-row on every render
          balanceSheetDetails: item?.balanceSheetDetails
            ? [...item.balanceSheetDetails].sort((a, b) => b.id - a.id)
            : [],
        }));
        if (action.meta.arg.page === 1) {
          // If it's the first page, reset the list
          state.orderList = formattedData;
        } else {
          const existingIds = new Set(current(state.orderList).map((item: any) => item.id));
          const uniqueFormattedData = formattedData.filter((item: any) => !existingIds.has(item.id));
          (state.orderList as any[]).push(...uniqueFormattedData);
        }
        const totalLoadedItems = state.orderList.length;
        const totalAvailableItems = count;
        state.loading = false;
        state.hasMore = totalLoadedItems < totalAvailableItems;
        state.page = action.meta.arg.page + 1;
      } else {
        state.hasMore = false;
      }
    });


    builder.addCase(getCommissonsList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getCommissonsList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getCommissonsList.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        //@ts-ignore
        state.commissonsList = action?.payload?.data;
      } else {
      }
    });

    builder.addCase(getOrderInfo.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getOrderInfo.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getOrderInfo.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        //@ts-ignore
        state.orderInfo = action?.payload?.data;
      } else {
      }
    });

    builder.addCase(deleteOrder.pending, (state, payload) => {
      state.loading = true;
    });

    builder.addCase(deleteOrder.fulfilled, (state, action) => {
      state.loading = false;
      state.orderList = state.orderList.filter(
        (user: any) => user?.id !== action.payload
      );
    });
    builder.addCase(deleteOrder.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });

    builder.addCase(getShippingRules.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getShippingRules.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getShippingRules.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        //@ts-ignore
        state.shippingRules = action?.payload?.data;
      } else {
      }
    });

    builder.addCase(getShippingRule.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getShippingRule.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getShippingRule.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        //@ts-ignore
        state.shippingRuleInfo = action?.payload?.data;
      } else {
      }
    });
    builder.addCase(getInvoice.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getInvoice.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getInvoice.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        //@ts-ignore
        state.invoice = action?.payload?.data;
      } else {
      }
    });
    builder.addCase(changeOrderStatus.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(changeOrderStatus.rejected, (state, action) => {
      state.loading = false;
    });
    builder.addCase(changeOrderStatus.fulfilled, (state, action) => {
      state.loading = false;
      //@ts-ignore
      state.changedOrderStatus = action?.payload;
    });
  },
});
export const {
  setOrderAddress,
  updateCheckoutStage,
  resetOrder,
  resetOrderList,
  resetShippingRuleInfo,
  deleteOrderfromList,
  resetInvoice
} = orderSlice.actions;
export default orderSlice.reducer;
