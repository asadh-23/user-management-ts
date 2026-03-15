import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import type { ILoginData } from "../../../types/auth.types";
import { useEffect } from "react";
import { clearUserError, loginUser } from "../../../store/slices/auth/userAuthSlice";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { RootState } from "../../../store/store";

const UserLogin: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { loading, error } = useAppSelector((state: RootState) => state.userAuth);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ILoginData>();

    // Cleanup error on unmount
    useEffect(() => {
        return () => {
            dispatch(clearUserError());
        };
    }, [dispatch]);

    const onSubmit = async (data: ILoginData) => {
        const resultAction = await dispatch(loginUser(data));

        if (loginUser.fulfilled.match(resultAction)) {
            toast.success("Welcome back");
            navigate("/user/dashboard");
        } else {
            const errorMessage =
                typeof resultAction.payload === "string" ? resultAction.payload : "Invalid email or password";
            toast.error(errorMessage);
        }
    };
    return (
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-slate-50 via-indigo-50 to-blue-50 flex items-center justify-center p-4">
            {/* Background Decorative Elements (Matches Register) */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-200/30 rounded-full blur-3xl -z-10 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl -z-10"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-[440px]"
            >
                {/* Brand Logo */}
                <div className="flex justify-center mb-6">
                    <div className="flex items-center gap-2">
                        <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200">
                            <ShieldCheck className="text-white" size={24} />
                        </div>
                        <span className="text-2xl font-black tracking-tighter text-slate-800">
                            HOKZ <span className="text-indigo-600 font-light">USER</span>
                        </span>
                    </div>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white p-8 sm:p-10">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome Back</h2>
                        <p className="text-slate-500 mt-2 text-sm">Please enter your details to sign in</p>
                    </div>

                    {/* Error Banner */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-medium rounded-xl text-center"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        {/* Email Field */}
                        <motion.div
                            initial={{ x: -10, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                        >
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">
                                Email Address
                            </label>
                            <div className="relative group">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <Mail size={18} />
                                </span>
                                <input
                                    {...register("email", {
                                        required: "Email is required",
                                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" },
                                    })}
                                    type="email"
                                    placeholder="name@company.com"
                                    disabled={loading}
                                    className={`w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border rounded-2xl outline-none transition-all duration-200
                                        ${errors.email ? "border-red-400 ring-2 ring-red-50" : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"}
                                        disabled:opacity-50 text-sm`}
                                />
                            </div>
                            {errors.email && (
                                <p className="text-red-500 text-[10px] mt-1.5 ml-1 font-medium">{errors.email.message}</p>
                            )}
                        </motion.div>

                        {/* Password Field */}
                        <motion.div
                            initial={{ x: -10, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            <div className="flex justify-between items-center mb-1.5 ml-1">
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                                    Password
                                </label>
                            </div>
                            <div className="relative group">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <Lock size={18} />
                                </span>
                                <input
                                    {...register("password", {
                                        required: "Password is required",
                                    })}
                                    type="password"
                                    placeholder="••••••••"
                                    disabled={loading}
                                    className={`w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border rounded-2xl outline-none transition-all duration-200
                                        ${errors.password ? "border-red-400 ring-2 ring-red-50" : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"}
                                        disabled:opacity-50 text-sm`}
                                />
                            </div>
                            {errors.password && (
                                <p className="text-red-500 text-[10px] mt-1.5 ml-1 font-medium">
                                    {errors.password.message}
                                </p>
                            )}
                        </motion.div>

                        {/* Login Button */}
                        <motion.button
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-indigo-100 mt-4"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    Sign In <LogIn size={20} />
                                </>
                            )}
                        </motion.button>
                    </form>

                    {/* Footer */}
                    <div className="mt-8 pt-6 border-t border-slate-100">
                        <p className="text-center text-sm text-slate-500 font-medium">
                            New to Hokz ? {" "}
                            <Link
                                to="/user/register"
                                className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors ml-1"
                            >
                                Create account
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Optional Social Login or Security Note */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-8 flex items-center justify-center gap-2 text-slate-400"
                >
                    <ShieldCheck size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Secure Authentication</span>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default UserLogin;
