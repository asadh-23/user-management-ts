import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./hooks/reduxHooks";
import { checkUserAuth } from "./store/slices/auth/userAuthSlice";
import { checkAdminAuth } from "./store/slices/auth/adminAuthSlice";
import PageLoader from "./components/loading/PageLoader";
import NotFound from "./pages/error/Notfound";
import UserRoutes from "./routes/UserRoutes";
import AdminRoutes from "./routes/AdminRoutes";
import type { RootState } from "./store/store";

function App() {
    const dispatch = useAppDispatch();

    const { isUserAuthenticating, isUserAuthenticated } = useAppSelector((state: RootState) => state.userAuth);
    const { isAdminAuthenticating, isAdminAuthenticated } = useAppSelector((state: RootState) => state.adminAuth);

    useEffect(() => {
        dispatch(checkUserAuth());
        dispatch(checkAdminAuth());
    }, [dispatch]);

    if (isUserAuthenticating || isAdminAuthenticating) {
        return <PageLoader />;
    }

    return (
        <Routes>
            <Route
                path="/"
                element={
                    isAdminAuthenticated ? (
                        <Navigate to="/admin/dashboard" replace />
                    ) : isUserAuthenticated ? (
                        <Navigate to="/user/dashboard" replace />
                    ) : (
                        <Navigate to="/user/login" replace />
                    )
                }
            />
            <Route path="/user/*" element={<UserRoutes />} />
            <Route path="/admin/*" element={<AdminRoutes />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

export default App;
