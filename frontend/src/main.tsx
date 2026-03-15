import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { Provider } from "react-redux";
import { store } from "./store/store.ts";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import { injectUserInterceptors } from "./api/userInstance.ts";
import { refreshUserToken } from "./store/slices/auth/userAuthSlice.ts";
import { injectAdminInterceptors } from "./api/adminInstance.ts";
import { refreshAdminToken } from "./store/slices/auth/adminAuthSlice.ts";

injectUserInterceptors(store, refreshUserToken);
injectAdminInterceptors(store, refreshAdminToken);

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Provider store={store}>
            <BrowserRouter>
                <App />
                <Toaster
                    position="top-right"
                    richColors={true}
                    closeButton
                    toastOptions={{
                        duration: 5000,
                        style: {
                            fontSize: "16px",
                            padding: "12px 24px",
                            borderRadius: "10px",
                            boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
                        },
                    }}
                />
            </BrowserRouter>
        </Provider>
    </StrictMode>,
);
