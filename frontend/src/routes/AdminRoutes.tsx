import { Routes, Route } from "react-router-dom";
import NotFound from "../pages/error/Notfound";
import AdminPublicRoute from "./guards/AdminPublicRoute";
import AdminPrivateRoute from "./guards/AdminPrivateRoute";
import AdminLogin from "../pages/admin/auth/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProfile from "../pages/admin/ManageProfile";

export default function UserRoutes() {
    return (
        <Routes>
            <Route path="*" element={<NotFound />} />

            <Route element={<AdminPublicRoute/> }>
                <Route path="/login" element={<AdminLogin/> } />
            </Route>

            <Route element={<AdminPrivateRoute/> }>
                <Route path="/dashboard" element={<AdminDashboard />} />
                <Route path="/profile" element={<AdminProfile/> } />
            </Route>
           
        </Routes>
    );
}
