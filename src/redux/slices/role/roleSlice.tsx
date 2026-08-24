import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ApiService from "../../../services/ApiService";
import { roleToDisplay } from "../../../Util/Utilities";

export const getRoleList = createAsyncThunk(
  "user/getRoleList",
  async ({ config, isUseForList }: any) => {
    const response = await ApiService.get(
      `/get-user-roles?isUseForList=${isUseForList}`,
      {},
      config
    );
    const data = await response.json();
    return data;
  }
);

export const getRole = createAsyncThunk(
  "user/getRole",
  async ({ config, roleId }: any) => {
    const response = await ApiService.get(`/user-roles/${roleId}`, {}, config);
    const data = await response.json();
    return data;
  }
);

const initialState = {
  loading: false,
  error: null,
  roleList: [],
  role: null,
};
export const roleSlice = createSlice({
  name: "role",
  initialState: initialState,
  reducers: {
    resetRole: (state) => {
      state.role = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getRoleList.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getRoleList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getRoleList.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        //@ts-ignore
        const dataList =
          action?.payload?.data?.length > 0
            ? action?.payload?.data?.map((item: any) => {
              return {
                ...item,
                active: item?.status ? "active" : "inactive",
                roleType:
                  item?.isAdmin && item?.isAdmin !== 0
                    ? roleToDisplay(item?.isAdmin)
                    : "Customer",
              };
            })
            : [];
        state.roleList = dataList;
      } else {
        state.roleList = [];
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });

    builder.addCase(getRole.pending, (state, payload) => {
      state.loading = true;
    });
    builder.addCase(getRole.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload
        ? //@ts-ignore
        action.payload.errorMessage
        : action?.error?.message;
    });
    builder.addCase(getRole.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload?.status === 1) {
        //@ts-ignore
        state.role = action?.payload?.data;
      } else {
        state.role = null;
        //@ts-ignore
        state.error = action?.payload?.message;
      }
    });
  },
});
export const { resetRole } = roleSlice.actions;
export default roleSlice.reducer;
