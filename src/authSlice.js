import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from './utils/axiosClient';

const getErrorMessage = (error, fallback = 'Something went wrong') => {
  const data = error?.response?.data;
  if (typeof data === 'string' && data.trim()) return data.trim();
  if (data && typeof data.message === 'string' && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }
  return fallback;
};

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post('/user/register', userData);
      return response.data;
    } catch (error) {
      console.log('REGISTER ERROR:', error.response?.data);
      return rejectWithValue(
        getErrorMessage(error, 'Unable to create your account.'),
      );
    }
  },
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post('/user/login', credentials);
      return response.data.user;
    } catch (error) {
      if (
        error?.response?.status === 403 &&
        error?.response?.data?.requiresVerification
      ) {
        return rejectWithValue({
          requiresVerification: true,
          emailId: error.response.data.emailId || credentials.emailId,
          message:
            error.response.data.message ||
            'Please verify your email to continue.',
        });
      }
      return rejectWithValue(
        getErrorMessage(error, 'Invalid email or password.'),
      );
    }
  },
);

export const verifyEmailOtp = createAsyncThunk(
  'auth/verifyEmailOtp',
  async ({ emailId, otp }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post('/user/verify-email', {
        emailId,
        otp,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Verification failed. Please try again.'),
      );
    }
  },
);

export const checkAuth = createAsyncThunk(
  'auth/check',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get('/user/check');
      return data.user;
    } catch (error) {
      console.log('Auth check error:', error);

      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await axiosClient.post('/user/logout');
      return null;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: false,
    isCheckingAuth: true,
    error: null,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    updateUserAvatar: (state, action) => {
      if (state.user) {
        state.user.avatarUrl = action.payload || null;
      }
    },
    setUser: (state, action) => {
      if (action.payload && typeof action.payload === 'object') {
        state.user = action.payload;
        state.isAuthenticated = true;
      }
    },
    updateProStatus: (state, action) => {
      if (state.user && action.payload && typeof action.payload === 'object') {
        state.user.isPro = Boolean(action.payload.isPro);
        state.user.proPlan = action.payload.proPlan ?? null;
        state.user.proExpiresAt = action.payload.proExpiresAt ?? null;
      }
    },
    updateUserProfile: (state, action) => {
      if (state.user && action.payload && typeof action.payload === 'object') {
        const definedEntries = Object.fromEntries(
          Object.entries(action.payload).filter(([, val]) => val !== undefined),
        );
        state.user = { ...state.user, ...definedEntries };
      }
    },
    clearAuthState: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register User Cases
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        if (action.payload?.requiresVerification) {
          state.isAuthenticated = false;
          state.user = null;
        } else {
          const user = action.payload?.user || null;
          state.isAuthenticated = !!user;
          state.user = user;
        }
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : action.payload?.message || 'Something went wrong';
        state.isAuthenticated = false;
        state.user = null;
      })

      // Login User Cases
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        if (action.payload?.requiresVerification) {
          state.error = null;
        } else {
          state.error =
            typeof action.payload === 'string'
              ? action.payload
              : action.payload?.message || 'Something went wrong';
        }
      })

      // Verify Email OTP Cases
      .addCase(verifyEmailOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyEmailOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload?.user || null;
        state.isAuthenticated = !!action.payload?.user;
        state.error = null;
      })
      .addCase(verifyEmailOtp.rejected, (state, action) => {
        state.loading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : action.payload?.message || 'Verification failed.';
      })

      // Check Auth Cases
      .addCase(checkAuth.pending, (state) => {
        state.isCheckingAuth = true;
        state.error = null;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isCheckingAuth = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isCheckingAuth = false;
        state.isAuthenticated = false;
        state.user = null;
      })

      // Logout User Cases
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
        state.isAuthenticated = false;
        state.user = null;
      });
  },
});

export const {
  clearAuthError,
  updateUserAvatar,
  updateUserProfile,
  setUser,
  updateProStatus,
  clearAuthState,
} = authSlice.actions;

export default authSlice.reducer;
