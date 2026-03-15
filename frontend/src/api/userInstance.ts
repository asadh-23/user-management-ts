import axios from "axios";
import { setupRequestInterceptor, setupResponseInterceptor } from "./interceptors";
import { userLogout } from "../store/slices/auth/userAuthSlice";
import type { AppDispatch, RootState } from "../store/store";
import type { Store } from "@reduxjs/toolkit";

const USER_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}/api/user`;

export const publicUserAxios = axios.create({
    baseURL: USER_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

export const privateUserAxios = axios.create({
    baseURL: USER_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

export const injectUserInterceptors = (store: Store<RootState>, refreshAction: any) => {
    setupRequestInterceptor(privateUserAxios, () => store.getState().userAuth.accessToken);
    
    setupResponseInterceptor(
        privateUserAxios, 
        refreshAction, 
        store.dispatch as AppDispatch, 
        userLogout
    );
};