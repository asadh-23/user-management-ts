import type { InternalAxiosRequestConfig, AxiosResponse, AxiosError, AxiosInstance } from "axios";
import type { AppDispatch } from "../store/store";

export const setupRequestInterceptor = (instance: AxiosInstance, getAccessToken: () => string | null) => {
    instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
        const token = getAccessToken();
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });
};

export const setupResponseInterceptor = (
    instance: AxiosInstance,
    refreshThunk: any,
    dispatch: AppDispatch,
    logoutAction: any,
) => {
    instance.interceptors.response.use(
        (response: AxiosResponse) => response,
        async (error: AxiosError) => {
            const originalRequest = error.config as any;

            // 1. HANDLE 401: TOKEN EXPIRED
            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true;
                try {
                    const result = await dispatch(refreshThunk()).unwrap();
                    originalRequest.headers.Authorization = `Bearer ${result.accessToken}`;
                    return instance(originalRequest);
                } catch (err) {
                    dispatch(logoutAction());
                    return Promise.reject(err);
                }
            }

            if (error.response?.status === 403) {
                const errorMessage = (error.response.data as any)?.message || "Access Denied";
                dispatch(logoutAction());
                return Promise.reject(new Error(errorMessage));
            }

            return Promise.reject(error);
        },
    );
};
