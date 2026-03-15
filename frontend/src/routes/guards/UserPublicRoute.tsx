import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../hooks/reduxHooks";
import PageLoader from "../../components/loading/PageLoader";
import type { RootState } from "../../store/store";

const UserPublicRoute = () => {
    const { user, accessToken, isUserAuthenticating } = useAppSelector((state: RootState) => state.userAuth);

    if (isUserAuthenticating) {
        return <PageLoader text="Verifying session..." />;
    }

    if (user && accessToken) {
        return <Navigate to="/user/dashboard" replace />;
    }

    return <Outlet />;
};

export default UserPublicRoute;
