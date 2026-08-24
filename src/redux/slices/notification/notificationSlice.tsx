import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import ApiService from '../../../services/ApiService';

/*************
 * /api/create-notification
 *
 * *************/
export const createNotification = createAsyncThunk(
  'notification/createNotification',
  async ({notificationValues, config, multiple}: any) => {
    const response = await ApiService.post(
      `/notification`,
      notificationValues,
      config,
    );
    const data = await response.json();
    return data;
  },
);

/*************
 * /api/create-notification
 *
 * *************/
export const getNotificationList = createAsyncThunk(
  'notification/getNotificationList',
  async ({userId, filteredUserId, messageType}: any) => {
    const response = await ApiService.get(
      `/notification/${userId}?messageType=${messageType}&notificationuserId=${filteredUserId}`,
    );
    const data = await response.json();
    return data;
  },
);

export const getAdmins = createAsyncThunk(
  'notification/getAdmins',
    async ({ config }: any) => {
    const response = await ApiService.get(`/get-admins`, {}, config);
    const data = await response.json();
    return data;
  },
);

export const notificationStatus = createAsyncThunk(
  "notification/notificationStatus",
  async ({ notifyId, status }:any) => {
    //@ts-ignore
    const response = await ApiService.put(`/notification-status/${notifyId}`, status);
    const data = await response.json();
    return data;
  }
);
export const getAdminsAndAgents = createAsyncThunk(
  'notification/getAdminsAndAgents',
  async ({config}: any) => {
    const response = await ApiService.get(`/admins-and-agents`, {}, config);
    const data = await response.json();
    return data;
  },
);

const initialState = {
  loading: false,
  error: null,
  notificationList: [],
  userNotifications: [],
  getAdminListing: [],
  adminsAndAgents: [],
};
export const notificationSlice = createSlice({
  name: 'notification',
  initialState: initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(createNotification.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(createNotification.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
          action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(createNotification.fulfilled, (state, action) => {
      state.loading = false;
      state.notificationList = action?.payload?.data;
    });
    builder.addCase(getNotificationList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getNotificationList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
          action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getNotificationList.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.userNotifications = action?.payload?.data;
      } else {
        // toast.error(action?.payload?.message);
      }
    });
    builder.addCase(getAdmins.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getAdmins.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
          action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getAdmins.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1) {
        state.getAdminListing = action?.payload?.data;
      } else {
        // toast.error(action?.payload?.message);
      }
    });
    builder.addCase(notificationStatus.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(notificationStatus.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
          action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(notificationStatus.fulfilled, (state, action) => {
      state.loading = false;
      if (action?.payload?.status === 1 && action?.payload?.data?.id) {
        //@ts-ignore
        state.userNotifications = state.userNotifications.map((n: any) =>
          n.id === action.payload.data.id ? { ...n, readStatus: 1 } : n
        );
      }
    });
    builder.addCase(getAdminsAndAgents.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getAdminsAndAgents.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
          action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getAdminsAndAgents.fulfilled, (state, action) => {
      state.loading = false;
      state.adminsAndAgents = action?.payload?.data;
    });
  },
});
export default notificationSlice.reducer;
