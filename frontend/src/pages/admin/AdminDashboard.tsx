import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
    Users,
    UserCheck,
    UserMinus,
    ShieldAlert,
    Eye,
    Search,
    RefreshCcw,
    Filter,
    ChevronRight,
    UserX,
    LogOut,
} from "lucide-react";
import { fetchAllUsers, toggleUserBlock, clearAdminError } from "../../store/slices/adminManagementSlice";
import type { AppDispatch, RootState } from "../../store/store";
import { toast } from "sonner";
import UserProfileModal from "../../components/admin/ManageUserModal";
import { logoutAdminThunk } from "../../store/slices/auth/adminAuthSlice";

const AdminDashboard: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { users, stats, error } = useSelector((state: RootState) => state.adminManagement);
    const { admin } = useSelector((state: RootState) => state.adminAuth);

    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        dispatch(fetchAllUsers());
    }, [dispatch]);

    useEffect(() => {
        if (error) {
            toast.error(error);
            const timer = setTimeout(() => dispatch(clearAdminError()), 5000);
            return () => clearTimeout(timer);
        }
    }, [error, dispatch]);

    // Filter logic
    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());

        if (filterStatus === "active") return matchesSearch && !user.isBlocked && user.isVerified;
        if (filterStatus === "inactive") return matchesSearch && !user.isBlocked && !user.isVerified;
        if (filterStatus === "blocked") return matchesSearch && user.isBlocked;
        return matchesSearch;
    });

    const selectedUser = users.find((u) => u._id === selectedUserId) || null;

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-900">
            {/* --- HEADER --- */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-200">
                            <ShieldAlert className="text-white w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-black tracking-tight text-slate-800">
                                Control<span className="text-indigo-600">Hub</span>
                            </h1>
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-[0.2em] leading-none">
                                Admin Authority
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => window.location.reload()}
                            className="p-3 hover:bg-slate-100 rounded-2xl transition-all group active:scale-90"
                            title="Reload Page"
                        >
                            <RefreshCcw
                                className={`w-5 h-5 text-slate-500 group-hover:rotate-180 transition-transform duration-500`}
                            />
                        </button>

                        <div className="h-10 w-[1px] bg-slate-200 mx-2" />

                        <div className="relative group">
                            <button
                                onClick={() => navigate("/admin/profile")}
                                className="flex items-center gap-3 p-1 pr-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all border border-slate-100"
                            >
                                <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md overflow-hidden">
                                    {admin?.profileImage ? (
                                        <img src={admin.profileImage} alt="Admin" className="h-full w-full object-cover" />
                                    ) : (
                                        admin?.fullName?.charAt(0).toUpperCase()
                                    )}
                                </div>

                                <span className="text-sm font-bold text-slate-700">{admin?.fullName || "Admin"}</span>
                            </button>
                            {/* Tooltip */}
                            <div className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-slate-800 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap uppercase tracking-wider">
                                Manage Profile
                            </div>
                        </div>
                        <button
                            onClick={() => dispatch(logoutAdminThunk())}
                            className="flex items-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs uppercase tracking-wider rounded-2xl transition-all border border-red-100 active:scale-95 shadow-sm"
                            title="Logout"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
                {/* --- STATS --- */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <StatCard title="Total Users" value={stats?.totalUsers || 0} icon={<Users />} color="indigo" />
                    <StatCard title="Active" value={stats?.totalActiveUsers || 0} icon={<UserCheck />} color="emerald" />
                    <StatCard title="Blocked" value={stats?.totalBlockedUsers || 0} icon={<UserX />} color="rose" />
                    <StatCard title="Pending" value={stats?.totalInactiveUsers || 0} icon={<UserMinus />} color="amber" />
                </div>

                {/* --- TABLE CONTROLS --- */}
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-4 mb-6 flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative flex-grow w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-[1.5rem] focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium text-slate-600"
                        />
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto bg-slate-50 p-1.5 rounded-[1.5rem]">
                        <Filter className="ml-3 text-slate-400 w-4 h-4" />
                        {["all", "active", "inactive", "blocked"].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-5 py-2.5 rounded-[1.2rem] text-xs font-bold capitalize transition-all ${
                                    filterStatus === status
                                        ? "bg-white text-indigo-600 shadow-sm"
                                        : "text-slate-500 hover:text-slate-700"
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* --- TABLE --- */}
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50">
                                    <th className="px-8 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                        User Details
                                    </th>
                                    <th className="px-8 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                        Status
                                    </th>
                                    <th className="px-8 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                        Joined Date
                                    </th>
                                    <th className="px-8 py-6 text-right text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredUsers.map((user, idx) => (
                                    <motion.tr
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.03 }}
                                        key={user._id}
                                        className="hover:bg-slate-50/50 transition-colors group"
                                    >
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-2xl bg-slate-100 overflow-hidden border-2 border-white shadow-sm">
                                                    {user.profileImage ? (
                                                        <img
                                                            src={user.profileImage}
                                                            className="object-cover h-full w-full"
                                                        />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-indigo-300">
                                                            <Users size={20} />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 leading-none mb-1">
                                                        {user.fullName}
                                                    </p>
                                                    <p className="text-xs text-slate-400 font-medium">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                    user.isBlocked
                                                        ? "bg-rose-50 text-rose-600"
                                                        : user.isVerified
                                                          ? "bg-emerald-50 text-emerald-600"
                                                          : "bg-amber-50 text-amber-600"
                                                }`}
                                            >
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                        user.isBlocked
                                                            ? "bg-rose-500"
                                                            : user.isVerified
                                                              ? "bg-emerald-500"
                                                              : "bg-amber-500"
                                                    }`}
                                                />
                                                {user.isBlocked ? "Blocked" : user.isVerified ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-sm font-semibold text-slate-500">
                                            {new Date(user.createdAt).toLocaleDateString("en-GB")}
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button
                                                onClick={() => {
                                                    setSelectedUserId(user._id);
                                                    setIsModalOpen(true);
                                                }}
                                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white rounded-2xl font-bold text-xs transition-all active:scale-95 group shadow-sm"
                                            >
                                                <Eye size={14} />
                                                Manage
                                                <ChevronRight
                                                    size={14}
                                                    className="group-hover:translate-x-1 transition-transform"
                                                />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            <footer className="bg-white border-t border-slate-200 py-8">
                <p className="text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                    &copy; {new Date().getFullYear()} Admin Management Portal
                </p>
            </footer>

            <UserProfileModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                user={selectedUser}
                onToggleBlock={(id) => dispatch(toggleUserBlock(id))}
            />
        </div>
    );
};

const StatCard = ({ title, value, icon, color }: any) => {
    const colors: any = {
        indigo: "bg-indigo-600 shadow-indigo-100 text-indigo-600",
        emerald: "bg-emerald-500 shadow-emerald-100 text-emerald-500",
        rose: "bg-rose-500 shadow-rose-100 text-rose-500",
        amber: "bg-amber-500 shadow-amber-100 text-amber-500",
    };

    return (
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
                <div className={`p-4 rounded-2xl text-white ${colors[color].split(" ")[0]}`}>
                    {React.cloneElement(icon, { size: 24 })}
                </div>
                <div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-1">{title}</p>
                    <p className="text-2xl font-black text-slate-800 leading-none">{value || 0}</p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
