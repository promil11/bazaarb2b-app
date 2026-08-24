import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";
import ApiService from "../../services/ApiService.tsx";

export type SessionUser = {
  accessToken: string;
  tokenType: string;
  name: string;
  role: number;
  roleName: string | null;
  roleId: string | null;
  permissionList: string[];
  alias: string[];
  status: "authenticated" | "unAuthenticated";
  userId: string | number;
};

export type Session = {
  userDetails: Record<string, any>;
  user: SessionUser;
};

export type AuthState = {
  isAuthenticated: boolean;
  user: {
    username: string;
    token: string | null;
  } | null | void;
  token: string | null;
  loading: boolean;
  error: null | string | undefined;
  role: null | string | number;
  session: Session | null;
  redirectToLogin: boolean;
  netConnection: boolean;
};

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  role: null,
  token: null,
  loading: false,
  error: null,
  session: null,
  redirectToLogin: false,
  netConnection: true,
};



export const LoginAuth = createAsyncThunk("login", async ({ params, toast, t }: { params: any, toast: any, t: any }, thunkApi) => {
  try {
    const res = await ApiService.post("/user-login", params);
    let data = await res?.json();
    if (res?.ok && data?.status === 1) {
      const response = await ApiService.get(
        `/get-roles-permissions/${data?.roleId}`,
        params
      );
      const permissions = await response?.json();


      if (permissions?.data?.permissionDetails?.length > 0) {
        const urlValues = permissions?.data?.permissionDetails?.map(
          (item: any) => item?.url?.split("/")?.slice(2)?.join("/")
        );
        data = { ...data, permissionList: urlValues };
      }
      const aliases = permissions?.data?.permissionDetails.map((item: any) => item?.alias)

      if (aliases) {
        data = { ...data, alias: aliases };
      }
      return data;
    } else {
      if (data?.message && data.status === 0) {
        toast.show(Object.keys(data?.message).length === 0 ? `${t("toast.InvalidCredential")}` : data?.message === "Network request failed" ? "Internet Issue / Server error occurred, Please try again later." : `${data?.message}`, {
          type: 'danger',
          placement: "bottom",
          duration: 2000,
          animationType: "zoom-in",
        });
      }
    }
  } catch (error) {
    return thunkApi.rejectWithValue(error);
  }
});


export const RegisterAuth = createAsyncThunk(
  "register",
  async (params, thunkApi) => {
    try {

      const response = await ApiService.post("/register", params);
      const data = await response?.json();
      return data;
    } catch (error) {
      return thunkApi.rejectWithValue(error);
    }
  }
);


const setSessionInStorage = async (session: any) => {
  await AsyncStorage.setItem("session", JSON.stringify(session));
};

const removeSession = () => {
  AsyncStorage.removeItem("session");
};


const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (
      state,
      action: PayloadAction<{ user: AuthState["user"]; token: string }>
    ) => {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.role = null;
      state.user = null;
      state.token = null;
      state.session = null;
      state.loading = false
      removeSession()
    },
    updateUser: (state, action: PayloadAction<AuthState["user"]>) => {
      if (state.isAuthenticated && state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },


    navigationToLogin(state, action) {
      state.redirectToLogin = action.payload
    },

    setSession(state, action) {
      state.session = action.payload;
    },
    setNetConnection(state, action) {
      state.netConnection = action.payload
    }
  },
  extraReducers(builder) {
    builder.addCase(LoginAuth.pending, (state) => {
      state.redirectToLogin = true
      state.loading = true;
    });
    builder.addCase(LoginAuth.rejected, (state, action) => {

      state.loading = false;
      state.error = action.error.message;
    });
    builder.addCase(LoginAuth.fulfilled, (state, action: any) => {
      state.loading = false;
      state.redirectToLogin = false;


      const user = action?.payload;
      const decodedPayload = jwtDecode<{ dataObj: Record<string, any> }>(user?.token);
      const session: Session = {
        userDetails: decodedPayload?.dataObj,
        user: {
          accessToken: user?.token,
          tokenType: user?.token_type,
          name: user?.fullName,
          role: user?.userRole || 0,
          roleName: user?.roleName || null,
          roleId: user?.roleId || null,
          permissionList: user?.permissionList ?? [],
          alias: user?.alias ?? [],
          status: user?.status === 1 ? "authenticated" : "unAuthenticated",
          userId: decodedPayload?.dataObj?.userId,
        },
      };
      state.role = user?.userRole || 0;
      state.token = user?.token;
      state.session = session;

      setSessionInStorage(session);
    });

    builder.addCase(RegisterAuth.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(RegisterAuth.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message;
    });
    builder.addCase(RegisterAuth.fulfilled, (state, action) => {
      state.loading = false;
      state.token = null;
    });
  },
});

export const { login, logout, updateUser, setSession, navigationToLogin, setNetConnection } =
  authSlice.actions;

export default authSlice.reducer;
