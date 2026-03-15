import { configureStore } from '@reduxjs/toolkit';
import { injectAdminInterceptors } from '../api/adminInstance';
import { injectUserInterceptors } from '../api/userInstance'; 
import userAuthReducer, { refreshUserToken } from './slices/auth/userAuthSlice';
import adminAuthReducer, { refreshAdminToken } from './slices/auth/adminAuthSlice';
import adminManagementReducer from './slices/adminManagementSlice';

export const store = configureStore({
  reducer: {
    userAuth: userAuthReducer,
    adminAuth: adminAuthReducer,
    adminManagement: adminManagementReducer,
  },
});

injectAdminInterceptors(store, refreshAdminToken);
injectUserInterceptors(store, refreshUserToken); 
// --- INJECTION END ---

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;