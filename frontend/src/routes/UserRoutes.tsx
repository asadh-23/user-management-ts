import { Routes, Route } from "react-router-dom";
import UserRegister from "../pages/user/auth/UserRegister";
import NotFound from "../pages/error/Notfound";
import UserPublicRoute from "./guards/UserPublicRoute";
import UserPrivateRoute from "./guards/UserPrivateRoute";
import UserDashboard from "../pages/user/UserDashboard";
import UserLogin from "../pages/user/auth/UserLogin";
import UserProfile from "../pages/user/ManageProfile";

export default function UserRoutes() {
    return (
        <Routes>
            <Route path="*" element={<NotFound />} />

            <Route element={<UserPublicRoute/> }>
                <Route path="/register" element={<UserRegister />} />
                <Route path="/login" element={<UserLogin/> } />
            </Route>

            <Route element={<UserPrivateRoute/> }>
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/profile" element={<UserProfile/> } />
            </Route>
           
        </Routes>
    );
}
