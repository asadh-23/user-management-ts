import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../hooks/reduxHooks";
import PageLoader from "../../components/loading/PageLoader";
import type { RootState } from "../../store/store";

const UserPrivateRoute = () => {
    const { user, accessToken, isUserAuthenticating } = useAppSelector((state: RootState) => state.userAuth);

    if (isUserAuthenticating) {
        return <PageLoader text="Checking authentication..." />;
    }

    if (!user || !accessToken) {
        return <Navigate to="/user/login" replace />;
    }

    return <Outlet />;
};

export default UserPrivateRoute;
