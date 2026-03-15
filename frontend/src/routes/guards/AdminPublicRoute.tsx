import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../hooks/reduxHooks";
import PageLoader from "../../components/loading/PageLoader";
import type { RootState } from "../../store/store";

const AdminPublicRoute = () => {
    const { admin, accessToken, isAdminAuthenticating } = useAppSelector((state: RootState) => state.adminAuth);

    if (isAdminAuthenticating) {
        return <PageLoader text="Verifying session..." />;
    }

    if (admin && accessToken) {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <Outlet />;
};

export default AdminPublicRoute;
