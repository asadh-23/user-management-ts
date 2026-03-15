import axios from "axios";
import { setupRequestInterceptor, setupResponseInterceptor } from "./interceptors";
import type { Store } from "@reduxjs/toolkit";
import type { AppDispatch, RootState } from "../store/store";
import { adminLogout } from "../store/slices/auth/adminAuthSlice";

const ADMIN_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}/api/admin`;

export const publicAdminAxios = axios.create({
    baseURL: ADMIN_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

export const privateAdminAxios = axios.create({
    baseURL: ADMIN_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

export const injectAdminInterceptors = (store: Store<RootState>, refreshAction: any) => {
    setupRequestInterceptor(privateAdminAxios, () => store.getState().adminAuth.accessToken);
    
    setupResponseInterceptor(
        privateAdminAxios, 
        refreshAction, 
        store.dispatch as AppDispatch, 
        adminLogout
    );
};