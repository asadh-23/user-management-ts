import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { privateUserAxios, publicUserAxios } from "../../../api/userInstance";
import type { IAuthResponse, ILoginData, IRegisterData } from "../../../types/auth.types";
import type { UserProfileData } from "../../../types/profile.types";

interface UserAuthState {
    user: IAuthResponse["user"] | null;
    accessToken: string | null;
    loading: boolean;
    isUserAuthenticating: boolean;
    isUserAuthenticated: boolean;
    imageUploadLoading: boolean;
    error: string | null;
}

const initialState: UserAuthState = {
    user: null,
    accessToken: null,
    loading: false,
    isUserAuthenticating: true,
    isUserAuthenticated: false,
    imageUploadLoading: false,
    error: null,
};

export const registerUser = createAsyncThunk<IAuthResponse, IRegisterData, { rejectValue: string }>(
    "userAuth/register",
    async (userData, { rejectWithValue }) => {
        try {
            const response = await publicUserAxios.post("/register", userData);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Registration failed");
        }
    },
);

export const loginUser = createAsyncThunk<IAuthResponse, ILoginData, { rejectValue: string }>(
    "userAuth/login",
    async (loginData, { rejectWithValue }) => {
        try {
            const response = await publicUserAxios.post("/login", loginData);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Login failed");
        }
    },
);

// B. Refresh Token
export const refreshUserToken = createAsyncThunk<IAuthResponse, void, { rejectValue: string }>(
    "userAuth/refresh",
    async (_, { rejectWithValue }) => {
        try {
            const response = await publicUserAxios.post("/refresh-token", {});
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Session expired");
        }
    },
);

// C. Check Auth
export const checkUserAuth = createAsyncThunk<IAuthResponse, void, { rejectValue: string }>(
    "userAuth/checkAuth",
    async (_, { rejectWithValue }) => {
        try {
            const response = await privateUserAxios.get("/me");
            return response.data;
        } catch (error: any) {
            return rejectWithValue("Not authenticated");
        }
    },
);

export const logoutUserThunk = createAsyncThunk<void, void, { rejectValue: string }>(
    "userAuth/logout",
    async (_, { dispatch, rejectWithValue }) => {
        try {
            await publicUserAxios.post("/logout");
            dispatch(userLogout());
        } catch (error: any) {
            dispatch(userLogout());
            return rejectWithValue(error.response?.data?.message || "Logout failed");
        }
    },
);

export const getImageUrl = createAsyncThunk<string, FormData>(
    "userProfile/uploadProfileImage",
    async (fd, { rejectWithValue }) => {
        try {
            const res = await privateUserAxios.post("/profile/image", fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            return res.data.imageUrl;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || "Failed to upload image");
        }
    },
);

export const updateProfile = createAsyncThunk(
    "user/updateProfile",
    async (updateData: UserProfileData, { rejectWithValue }) => {
        try {
            const response = await privateUserAxios.patch("/update-profile", updateData);
            return response.data.user;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Something went wrong while updating profile");
        }
    },
);

const userAuthSlice = createSlice({
    name: "userAuth",
    initialState,
    reducers: {
        userLogout: (state) => {
            state.user = null;
            state.accessToken = null;
            state.isUserAuthenticated = false;
            state.error = null;
        },
        clearUserError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Register
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
                state.isUserAuthenticated = true;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Registration failed";
            })

            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
                state.isUserAuthenticated = true;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Login failed";
            })

            // Refresh Token
            .addCase(refreshUserToken.fulfilled, (state, action) => {
                state.accessToken = action.payload.accessToken;
                state.user = action.payload.user;
                state.isUserAuthenticated = true;
            })
            .addCase(refreshUserToken.rejected, (state) => {
                state.user = null;
                state.accessToken = null;
                state.isUserAuthenticated = false;
            })

            // Check Auth
            .addCase(checkUserAuth.pending, (state) => {
                state.isUserAuthenticating = true;
            })
            .addCase(checkUserAuth.fulfilled, (state, action) => {
                state.isUserAuthenticating = false;
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
                state.isUserAuthenticated = true;
            })
            .addCase(checkUserAuth.rejected, (state) => {
                state.isUserAuthenticating = false;
                state.user = null;
                state.accessToken = null;
                state.isUserAuthenticated = false;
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
                state.user = action.payload;
                state.error = null;
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { userLogout, clearUserError } = userAuthSlice.actions;
export default userAuthSlice.reducer;
