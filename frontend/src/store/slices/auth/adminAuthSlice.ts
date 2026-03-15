import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { privateAdminAxios, publicAdminAxios } from "../../../api/adminInstance";
import type { IAuthResponse, ILoginData } from "../../../types/auth.types";
import type { AdminProfileData } from "../../../types/profile.types";

interface AdminAuthState {
    admin: IAuthResponse["user"] | null;
    accessToken: string | null;
    loading: boolean;
    isAdminAuthenticating: boolean;
    isAdminAuthenticated: boolean;
    imageUploadLoading: boolean;
    error: string | null;
}

const initialState: AdminAuthState = {
    admin: null,
    accessToken: null,
    loading: false,
    isAdminAuthenticating: true,
    isAdminAuthenticated: false,
    imageUploadLoading: false,
    error: null,
};

// 1. Admin Login
export const loginAdmin = createAsyncThunk<IAuthResponse, ILoginData, { rejectValue: string }>(
    "adminAuth/login",
    async (loginData, { rejectWithValue }) => {
        try {
            const response = await publicAdminAxios.post("/login", loginData);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Admin Login failed");
        }
    },
);

// 2. Refresh Admin Token
export const refreshAdminToken = createAsyncThunk<IAuthResponse, void, { rejectValue: string }>(
    "adminAuth/refresh",
    async (_, { rejectWithValue }) => {
        try {
            const response = await publicAdminAxios.post("/refresh-token", {});
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Admin Session expired");
        }
    },
);

// 3. Check Admin Auth
export const checkAdminAuth = createAsyncThunk<IAuthResponse, void, { rejectValue: string }>(
    "adminAuth/checkAuth",
    async (_, { rejectWithValue }) => {
        try {
            // Admin profile/checkAuth endpoint
            const response = await privateAdminAxios.get("/me");
            return response.data;
        } catch (error: any) {
            return rejectWithValue("Admin not authenticated");
        }
    },
);

export const logoutAdminThunk = createAsyncThunk<void, void, { rejectValue: string }>(
    "adminAuth/logout",
    async (_, { dispatch, rejectWithValue }) => {
        try {
            await publicAdminAxios.post("/logout");
            dispatch(adminLogout());
        } catch (error: any) {
            dispatch(adminLogout());
            return rejectWithValue(error.response?.data?.message || "Logout failed");
        }
    },
);

export const getImageUrl = createAsyncThunk<string, FormData>(
    "adminProfile/uploadProfileImage",
    async (fd, { rejectWithValue }) => {
        try {
            const res = await privateAdminAxios.post("/profile/image", fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            return res.data.imageUrl;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || "Failed to upload image");
        }
    },
);

export const updateProfile = createAsyncThunk(
    "admin/updateProfile",
    async (updateData: AdminProfileData, { rejectWithValue }) => {
        try {
            const response = await privateAdminAxios.patch("/update-profile", updateData);
            return response.data.admin;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Something went wrong while updating profile");
        }
    },
);

const adminAuthSlice = createSlice({
    name: "adminAuth",
    initialState,
    reducers: {
        adminLogout: (state) => {
            state.admin = null;
            state.accessToken = null;
            state.isAdminAuthenticated = false;
            state.error = null;
        },
        clearAdminError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(loginAdmin.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginAdmin.fulfilled, (state, action) => {
                state.loading = false;
                state.admin = action.payload.user;
                state.accessToken = action.payload.accessToken;
                state.isAdminAuthenticated = true;
            })
            .addCase(loginAdmin.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Login failed";
            })

            // Refresh Token
            .addCase(refreshAdminToken.fulfilled, (state, action) => {
                state.accessToken = action.payload.accessToken;
                state.admin = action.payload.user;
                state.isAdminAuthenticated = true;
            })
            .addCase(refreshAdminToken.rejected, (state) => {
                state.admin = null;
                state.accessToken = null;
                state.isAdminAuthenticated = false;
            })

            // Check Auth
            .addCase(checkAdminAuth.pending, (state) => {
                state.isAdminAuthenticating = true;
            })
            .addCase(checkAdminAuth.fulfilled, (state, action) => {
                state.isAdminAuthenticating = false;
                state.admin = action.payload.user;
                state.accessToken = action.payload.accessToken;
                state.isAdminAuthenticated = true;
            })
            .addCase(checkAdminAuth.rejected, (state) => {
                state.isAdminAuthenticating = false;
                state.admin = null;
                state.accessToken = null;
                state.isAdminAuthenticated = false;
            })

            .addCase(getImageUrl.pending, (state) => {
                state.imageUploadLoading = true;
            })
            .addCase(getImageUrl.fulfilled, (state) => {
                state.imageUploadLoading = false;
            })
            .addCase(getImageUrl.rejected, (state) => {
                state.imageUploadLoading = false;
            })

            .addCase(updateProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.admin = action.payload;
                state.error = null;
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { adminLogout, clearAdminError } = adminAuthSlice.actions;
export default adminAuthSlice.reducer;
