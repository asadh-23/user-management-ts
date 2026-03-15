import { motion, type Variants } from "framer-motion";
import { User, Mail, Phone, Fingerprint, Edit3, LogOut, ShieldCheck, Camera, LayoutGrid, RefreshCcw } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import { Link, useNavigate } from "react-router-dom";
import type { RootState } from "../../store/store";
import { logoutUserThunk } from "../../store/slices/auth/userAuthSlice";

const UserDashboard = () => {
    const { user } = useAppSelector((state: RootState) => state.userAuth);
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const containerVars = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.2 },
        },
    };
    const itemVars: Variants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5,
                ease: "easeOut",
            },
        },
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-100">
            {/* --- DASHBOARD HEADER --- */}
            <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-1.5 rounded-lg shadow-lg shadow-indigo-100">
                            <ShieldCheck className="text-white" size={20} />
                        </div>
                        <span className="text-lg font-black tracking-tight text-slate-800">
                            HOKZ <span className="text-indigo-600">UM</span>
                        </span>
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
                                onClick={() => navigate("/user/profile")}
                                className="flex items-center gap-3 p-1 pr-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all border border-slate-100"
                            >
                                <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md overflow-hidden">
                                    {user?.profileImage ? (
                                        <img src={user.profileImage} alt="Admin" className="h-full w-full object-cover" />
                                    ) : (
                                        user?.fullName?.charAt(0).toUpperCase()
                                    )}
                                </div>

                                <span className="text-sm font-bold text-slate-700">{user?.fullName || "Admin"}</span>
                            </button>
                            {/* Tooltip */}
                            <div className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-slate-800 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap uppercase tracking-wider">
                                Manage Profile
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <motion.div
                    variants={containerVars}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                >
                    {/* --- LEFT COLUMN: PROFILE CARD --- */}
                    <motion.div variants={itemVars} className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-white relative overflow-hidden group">
                            {/* Decorative background blob */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-50 rounded-full blur-3xl group-hover:bg-indigo-100 transition-colors"></div>

                            <div className="relative flex flex-col items-center">
                                <div className="relative mb-6">
                                    <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
                                    <img
                                        src={user?.profileImage || "https://ui-avatars.com/api/?name=" + user?.fullName}
                                        alt="User"
                                        className="w-32 h-32 rounded-[2rem] object-cover border-4 border-white shadow-xl relative z-10"
                                    />
                                    <button className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-xl shadow-lg hover:scale-110 transition-transform z-20">
                                        <Camera size={16} />
                                    </button>
                                </div>

                                <h2 className="text-2xl font-black text-slate-800">{user?.fullName}</h2>
                                <p className="text-slate-400 text-sm font-medium mb-6">User ID: #{user?.id?.slice(-6)}</p>

                                <div className="w-full space-y-3">
                                    <Link
                                        to="/user/profile"
                                        className="w-full py-3 bg-indigo-600 text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                                    >
                                        <Edit3 size={18} /> Manage Profile
                                    </Link>
                                    <button
                                        onClick={() => {
                                            dispatch(logoutUserThunk());
                                        }}
                                        className="w-full py-3 bg-white border border-slate-100 text-slate-600 font-bold rounded-2xl flex items-center justify-center gap-2 
  hover:bg-red-50 hover:text-red-600 
  active:bg-red-100 
  transition-all duration-200"
                                    >
                                        <LogOut size={18} />
                                        Logout
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Account Status Card */}
                        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[2rem] p-6 text-white shadow-xl shadow-indigo-200">
                            <h4 className="text-indigo-100 text-xs font-bold uppercase tracking-widest mb-4">
                                Account Security
                            </h4>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
                                        <ShieldCheck size={20} />
                                    </div>
                                    <span className="font-bold">Two-Factor Auth</span>
                                </div>
                                <span className="text-[10px] bg-emerald-400 text-emerald-900 px-2 py-0.5 rounded-full font-black uppercase">
                                    Active
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    {/* --- RIGHT COLUMN: DETAILS GRID --- */}
                    <motion.div variants={itemVars} className="lg:col-span-2 space-y-8">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                                <LayoutGrid size={22} className="text-indigo-600" />
                                Overview
                            </h3>
                            <span className="text-sm font-bold text-slate-400">Last updated: Today</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Full Name Card */}
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
                                        <User size={24} />
                                    </div>
                                </div>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Full Name</p>
                                <h4 className="text-lg font-extrabold text-slate-800 mt-1">{user?.fullName}</h4>
                            </div>

                            {/* Email Card */}
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
                                        <Mail size={24} />
                                    </div>
                                </div>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Email Address</p>
                                <h4 className="text-lg font-extrabold text-slate-800 mt-1">{user?.email}</h4>
                            </div>

                            {/* Phone Card */}
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="bg-purple-50 p-3 rounded-2xl text-purple-600">
                                        <Phone size={24} />
                                    </div>
                                </div>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Phone Number</p>
                                <h4 className="text-lg font-extrabold text-slate-800 mt-1">
                                    {user?.phone || "+91 9876543210"}
                                </h4>
                            </div>

                            {/* Unique ID Card */}
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="bg-slate-50 p-3 rounded-2xl text-slate-600">
                                        <Fingerprint size={24} />
                                    </div>
                                </div>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                                    Unique Identifier
                                </p>
                                <h4 className="text-xs font-mono font-bold text-slate-500 mt-2 p-2 bg-slate-50 rounded-lg border border-slate-100 break-all">
                                    {user?.id}
                                </h4>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </main>
        </div>
    );
};

export default UserDashboard;
