import { createAsyncThunk, createSlice, current } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";

/*************
 * /api/get-users-listing
 *  Get users listing
 * *************/
export const getUsersListing = createAsyncThunk(
  "user/getUsersListing",
  async ({
    config,
    selectedSales,
    selectedRole,
    showDeleted,
    statusFilter,
    stdRoleType,
    page,
    ps,
    q,
    orderListBy = "desc",
    orderListTo,
    globalAccess,
    salesPerson,
    isOrderExist = false,
    zipcodeFilter
  }: any) => {
    const response = await ApiService.get(
      `/get-users-listing?salesPersonFilter=${selectedSales}&salesPerson=${salesPerson || false}&roleFilter=${selectedRole}&stdRoleType=${stdRoleType}&statusFilter=${statusFilter}&showDeleted=${showDeleted}&page=${page}&ps=${ps ? ps : -1
      }&q=${q}&orderListBy=${orderListBy}&orderListTo=${orderListTo}&globalAccess=${globalAccess?.toString()}&zipcodeFilter=${zipcodeFilter}`,
      {},
      config
    );
    const data = await response.json();
    return data;
  }
);

export const getUsersListingOrder = createAsyncThunk(
  "user/getUsersListingOrder",
  async ({
    config,
    selectedSales,
    selectedRole,
    showDeleted,
    statusFilter,
    stdRoleType,
    page,
    ps,
    q,
    orderListBy,
    orderListTo,
    globalAccess,
    salesPerson,
  }: any) => {
    const response = await ApiService.get(
      `/get-users-listing?salesPersonFilter=${selectedSales}&salesPerson=${salesPerson || false}&roleFilter=${selectedRole}&stdRoleType=${stdRoleType}&statusFilter=${statusFilter}&showDeleted=${showDeleted}&page=${page}&ps=${ps ? ps : -1
      }&q=${q || ""}&orderListBy=${orderListBy || ""}&orderListTo=${orderListTo || ""}&globalAccess=${globalAccess?.toString()}`,
      {},
      config
    );
    const data = await response.json();
    return data;
  }
);

//delete user delete api
export const deleteUser = createAsyncThunk(
  "user/deleteUser",
  async ({ config, userId }: any) => {
    const response = await ApiService.delete(`/user/${userId}`, config);
    const data = await response?.json();

    return data;
  }
);

/*************
 * /api/get-lex-User-exist
 *  Check if LexOffice user exists
 * *************/
export const checkLexOfficeUserExists = createAsyncThunk(
  "user/checkLexOfficeUserExists",
  async ({ contactId, config }: any) => {
    try {
      const response = await ApiService.get(
        `/get-lex-User-exist/${contactId}`,
        {},
        config
      );
      const rawText = await response.text();
      if (!rawText || rawText.trim().length === 0) {
        return {
          status: 0,
          message: response.ok
            ? "Empty response while checking LexOffice user"
            : `Failed to check LexOffice user (${response.status})`,
          exists: false,
        };
      }
      return JSON.parse(rawText);
    } catch (error: any) {
      return {
        status: 0,
        message: error?.message || "Failed to check LexOffice user",
        exists: false,
      };
    }
  }
);


/*************
 * /api/get-users-details
 *  Get users details
 * *************/
export const getUsersDetails = createAsyncThunk(
  "user/getUsersDetails",
  async ({ config, userId }: any) => {
    const response = await ApiService.get(`/user/${userId}`, {}, config);
    const data = await response?.json();
    return data;
  }
);

export const getResetPasswordEmail = createAsyncThunk(
  "user/getResetPasswordEmail",
  async ({ config, emailRouteIdentifier }: any) => {
    const response = await ApiService.post(
      `/reset-password-email`,
      { emailRouteIdentifier },
      config
    );
    const data = await response?.json();
    return data;
  }
);

export const getForgotPasswordEmail = createAsyncThunk(
  "user/getForgotPasswordEmail",
  async ({ values }: any) => {
    const response = await ApiService.post(`/forgot-password-email`, values);
    const data = await response?.json();
    return data;
  }
);

export const getPageToken = createAsyncThunk(
  "user/getPageToken",
  async ({ token }: any) => {
    const response = await ApiService.get(`/verify/${token}`, {});
    const data = await response?.json();
    return data;
  }
);

export const resetPassword = createAsyncThunk(
  "user/resetPassword",
  async ({ formValues }: any) => {
    //@ts-ignore
    const response = await ApiService.put(`/reset-password`, formValues);
    const data = await response?.json();

    return data;
  }
);
/*************
 * /api/get-users-listing
 *  Get
 * *************/
export const createPassword = createAsyncThunk(
  "user/createPassword",
  async ({ formValues }: any) => {
    //@ts-ignore
    const response = await ApiService.patch(`/create-password`, formValues);
    const data = await response?.json();

    return data;
  }
);

export const sendApprovalEmail = createAsyncThunk(
  "user/sendApprovalEmail",
  async ({ userId }: any) => {
    const response = await ApiService.post(`/approval-email`, { userId });
    const data = await response?.json();

    return data;
  }
);

export const getDashboardStats = createAsyncThunk(
  "user/getDashboardStats",
  async ({ startDate, endDate, userId }: any) => {

    const response = await ApiService.get(
      `/get-dashboard-stats?startDate=${startDate}&endDate=${endDate}&user=${userId}`
    );
    const data = await response?.json();

    return data;
  }
);
export const salesPersonsCommission = createAsyncThunk(
  "user/salesPersonsCommission",
  async ({ config }: any) => {
    const response = await ApiService.get(
      `/sales-persons-commissions`,
      {},
      config
    );
    const data = await response?.json();
    return data;
  }
);

export const changeUserStatus = createAsyncThunk(
  "user/changeUserStatus",
  async ({ userInfo, config }: any) => {
    //@ts-ignore
    const response = await ApiService.put("/user", { userInfo }, config);
    const data = await response?.json();

    return data;
  }
);

const initialState: any = {
  loading: false,
  error: null,
  address: [],
  addressInfo: null,
  usersList: [],
  usersListOrder: [],
  dashboardStats: [],
  salesPersonsCommissions: [],
  user: null,
  token: null,
  splashScreen: true,
  userCount: null,
  page: 1, // Track current page
  hasMore: true, // Track if there are more items to load
  pageSize: 10,
  comeFromAdminPanel: false,
  lexOfficeUserExists: null,
};

export const userSlice = createSlice({
  name: "users",
  initialState: initialState,
  reducers: {
    resetUser: (state, action) => {
      state.user = null;
    },
    resetUserList: (state, action) => {
      state.usersList = [];
      state.page = 1;
      state.hasMore = true;
    },
    deleteUserfromList: (state, action) => {
      state.usersList = state.usersList.filter(
        (user: any) => user?.id !== action.payload.userId
      );
    },
    setSplashScreen: (state, action) => {
      state.splashScreen = false;
    },
    setComeFromAdminPanel: (state, action) => {
      state.comeFromAdminPanel = action.payload
    }
  },
  extraReducers: (builder) => {
    builder.addCase(getUsersDetails.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getUsersDetails.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getUsersDetails.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        //@ts-ignore
        state.user = action?.payload?.data;
      }
    });

    builder.addCase(deleteUser.pending, (state, payload) => {
      state.loading = true;
    });

    builder.addCase(deleteUser.fulfilled, (state, action) => {
      state.usersList = state.usersList.filter(
        (user: any) => user?.id !== action.payload
      );
    });
    builder.addCase(deleteUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });

    builder.addCase(getUsersListingOrder.pending, (state, payload) => {
      state.loading = true;

    });
    builder.addCase(getUsersListingOrder.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getUsersListingOrder.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        const { count } = action.payload;

        const dataList =
          action?.payload?.data?.length > 0
            ?
            action?.payload?.data?.map((item: any) => {
              return {
                ...item,
                active: !!item?.status ? "approve" : "Disapprove",
                roleName: item?.userRoleDet?.name,
              };
            })
            : [];

        if (action.meta.arg.page === 1) {
          // If it's the first page, reset the list
          state.usersListOrder = dataList;
        } else {
          const existingIds = new Set(current(state.usersListOrder).map((item: any) => item.id));
          const uniqueFormattedData = dataList.filter((item: any) => !existingIds.has(item.id));
          (state.usersListOrder as any[]).push(...uniqueFormattedData);
        }
        //@ts-ignore
      } else {
        state.hasMore = false;
      }
    });

    builder.addCase(getUsersListing.pending, (state, payload) => {
      state.loading = true;

    });
    builder.addCase(getUsersListing.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getUsersListing.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        const { count } = action.payload;
        const requestedPage = Number(action?.meta?.arg?.page) || 1;
        const requestedPageSize = Number(action?.meta?.arg?.ps) || 10;

        const dataList =
          action?.payload?.data?.length > 0
            ?
            action?.payload?.data?.map((item: any) => {
              return {
                ...item,
                active: !!item?.status ? "approve" : "Disapprove",
                roleName: item?.userRoleDet?.name,
              };
            })
            : [];

        let uniqueAddedCount = dataList.length;
        if (action.meta.arg.page === 1) {
          // If it's the first page, reset the list
          state.usersList = dataList;
        } else {
          const existingIds = new Set(current(state.usersList).map((item: any) => item.id));
          const uniqueFormattedData = dataList.filter((item: any) => !existingIds.has(item.id));
          (state.usersList as any[]).push(...uniqueFormattedData);
          uniqueAddedCount = uniqueFormattedData.length;
        }
        const totalLoadedItems = state.usersList.length;
        const totalAvailableItems = count;
        const receivedItemsCount = dataList.length;
        const isLastPageByResponseSize = receivedItemsCount < requestedPageSize;
        const gotNoRowsOnNextPage = requestedPage > 1 && receivedItemsCount === 0;
        const gotNoUniqueRowsOnNextPage = requestedPage > 1 && uniqueAddedCount === 0;
        state.hasMore =
          !isLastPageByResponseSize &&
          !gotNoRowsOnNextPage &&
          !gotNoUniqueRowsOnNextPage &&
          totalLoadedItems < totalAvailableItems;
        if (state.hasMore) {
          state.page += 1;
        }

        //@ts-ignore
      } else {
        state.hasMore = false;
      }
    });
    builder.addCase(getResetPasswordEmail.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getResetPasswordEmail.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getResetPasswordEmail.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(sendApprovalEmail.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(sendApprovalEmail.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(sendApprovalEmail.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(getForgotPasswordEmail.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getForgotPasswordEmail.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getForgotPasswordEmail.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(getPageToken.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getPageToken.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getPageToken.fulfilled, (state, action) => {
      state.loading = false;
      //@ts-ignore
      state.token = action?.payload?.data;
    });
    builder.addCase(getDashboardStats.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getDashboardStats.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getDashboardStats.fulfilled, (state, action) => {
      state.loading = false;

      state.dashboardStats = action?.payload?.data;
    });
    builder.addCase(salesPersonsCommission.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(salesPersonsCommission.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(salesPersonsCommission.fulfilled, (state, action) => {
      state.loading = false;

      state.salesPersonsCommissions = action?.payload?.data;
    });
    builder.addCase(resetPassword.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(resetPassword.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(resetPassword.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(createPassword.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(createPassword.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(createPassword.fulfilled, (state, action) => {
      state.loading = false;
    });

    builder.addCase(changeUserStatus.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(changeUserStatus.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(changeUserStatus.fulfilled, (state, action) => {
      state.loading = false;
    });

    builder.addCase(checkLexOfficeUserExists.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(checkLexOfficeUserExists.fulfilled, (state, action) => {
      state.loading = false;
      state.lexOfficeUserExists = action?.payload;
    });
    builder.addCase(checkLexOfficeUserExists.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        //@ts-ignore
        ? action.payload.errorMessage
        : action?.error?.message;
      state.lexOfficeUserExists = {
        status: 0,
        message: "Failed to check LexOffice user",
        exists: false,
      };
    });
  },
});
export const { resetUser, deleteUserfromList, setSplashScreen, resetUserList, setComeFromAdminPanel } =
  userSlice.actions;
export default userSlice.reducer;
