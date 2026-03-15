import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { privateAdminAxios } from "../../api/adminInstance";
import type { AdminState, User } from "../../types/admin.types";

const initialState: AdminState = {
    users: [],
    stats: null,
    loading: false,
    error: null,
};

// --- THUNKS ---

export const fetchAllUsers = createAsyncThunk("admin/fetchAllUsers", async (_, { rejectWithValue }) => {
    try {
        const response = await privateAdminAxios.get("/users");
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.message || "Fetch failed");
    }
});

export const toggleUserBlock = createAsyncThunk("admin/toggleUserBlock", async (userId: string, { rejectWithValue }) => {
    try {
        const response = await privateAdminAxios.patch(`/toggle-block/${userId}`);
        return response.data.user;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.message || "Action failed");
    }
});

// --- SLICE ---

const adminManagementSlice = createSlice({
    name: "adminManagement",
    initialState,
    reducers: {
        clearAdminError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch All Users Cases
            .addCase(fetchAllUsers.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAllUsers.fulfilled, (state, action: PayloadAction<any>) => {
                state.loading = false;
                state.users = action.payload.users;
                state.stats = action.payload.stats;
            })
            .addCase(fetchAllUsers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            .addCase(toggleUserBlock.fulfilled, (state, action: PayloadAction<User>) => {
                const index = state.users.findIndex((u) => u._id === action.payload._id);
                if (index !== -1) {
                    state.users[index] = action.payload;
                }

                if (state.stats) {
                    if (action.payload.isBlocked) {
                        state.stats.totalBlockedUsers += 1;
                        state.stats.totalActiveUsers -= 1;
                    } else {
                        state.stats.totalBlockedUsers -= 1;
                        state.stats.totalActiveUsers += 1;
                    }
                }
            });
    },
});

export const { clearAdminError } = adminManagementSlice.actions;
export default adminManagementSlice.reducer;
