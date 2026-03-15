import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "../../../hooks/reduxHooks";
import { clearUserError, registerUser } from "../../../store/slices/auth/userAuthSlice";
import type { IRegisterData } from "../../../types/auth.types";
import type { RootState } from "../../../store/store";

const UserRegister: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { loading, error } = useAppSelector((state: RootState) => state.userAuth);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<IRegisterData>();

    useEffect(() => {
        return () => {
            dispatch(clearUserError());
        };
    }, [dispatch]);

    // 3. Typed onSubmit Data
    const onSubmit = async (data: IRegisterData) => {
        const resultAction = await dispatch(registerUser(data));

        if (registerUser.fulfilled.match(resultAction)) {
            toast.success("Registration Successful!");
            navigate("/user/dashboard");
        } else {
            const errorMessage = typeof resultAction.payload === "string" ? resultAction.payload : "Registration failed";
            toast.error(errorMessage);
        }
    };

     return (
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-indigo-50 via-slate-50 to-blue-50 flex items-center justify-center p-4">
            
            {/* Background Decorative Circles */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-blue-200/30 rounded-full blur-3xl -z-10 animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl -z-10"></div>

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
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Create Account</h2>
                        <p className="text-slate-500 mt-2 text-sm">Join the community and manage users with ease</p>
                    </div>

                    {/* Error Banner with Animation */}
                    <AnimatePresence>
                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-medium rounded-xl text-center"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        
                        {/* Full Name */}
                        <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
                            <div className="relative group">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <User size={18} />
                                </span>
                                <input
                                    {...register("fullName", {
                                        required: "Full name is required",
                                        minLength: { value: 3, message: "Min 3 characters required" },
                                        maxLength: { value: 25, message: "Max 25 characters allowed" },
                                        pattern: { value: /^[a-zA-Z ]+$/, message: "Letters only" },
                                    })}
                                    placeholder="Enter your name"
                                    disabled={loading}
                                    className={`w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border rounded-2xl outline-none transition-all duration-200
                                        ${errors.fullName ? "border-red-400 ring-2 ring-red-50" : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"}
                                        disabled:opacity-50 text-sm`}
                                />
                            </div>
                            {errors.fullName && <p className="text-red-500 text-[10px] mt-1.5 ml-1 font-medium">{errors.fullName.message}</p>}
                        </motion.div>

                        {/* Phone */}
                        <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">Phone Number</label>
                            <div className="relative group">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 font-bold text-xs group-focus-within:text-indigo-600">
                                    +91
                                </span>
                                <input
                                    type="tel"
                                    {...register("phone", {
                                        required: "Phone number is required",
                                        pattern: { value: /^[6-9][0-9]{9}$/, message: "Must be 10 digits" },
                                    })}
                                    placeholder="9876543210"
                                    disabled={loading}
                                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50/50 border rounded-2xl outline-none transition-all
                                        ${errors.phone ? "border-red-400 ring-2 ring-red-50" : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"}
                                        disabled:opacity-50 text-sm`}
                                />
                            </div>
                            {errors.phone && <p className="text-red-500 text-[10px] mt-1.5 ml-1 font-medium">{errors.phone.message}</p>}
                        </motion.div>

                        {/* Email */}
                        <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">Email Address</label>
                            <div className="relative group">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <Mail size={18} />
                                </span>
                                <input
                                    {...register("email", {
                                        required: "Email is required",
                                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" },
                                    })}
                                    placeholder="name@company.com"
                                    disabled={loading}
                                    className={`w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border rounded-2xl outline-none transition-all
                                        ${errors.email ? "border-red-400 ring-2 ring-red-50" : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"}
                                        disabled:opacity-50 text-sm`}
                                />
                            </div>
                            {errors.email && <p className="text-red-500 text-[10px] mt-1.5 ml-1 font-medium">{errors.email.message}</p>}
                        </motion.div>

                        {/* Password */}
                        <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 ml-1">Password</label>
                            <div className="relative group">
                                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <Lock size={18} />
                                </span>
                                <input
                                    type="password"
                                    {...register("password", {
                                        required: "Password is required",
                                        minLength: { value: 6, message: "Min 6 characters" },
                                    })}
                                    placeholder="••••••••"
                                    disabled={loading}
                                    className={`w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border rounded-2xl outline-none transition-all
                                        ${errors.password ? "border-red-400 ring-2 ring-red-50" : "border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"}
                                        disabled:opacity-50 text-sm`}
                                />
                            </div>
                            {errors.password && <p className="text-red-500 text-[10px] mt-1.5 ml-1 font-medium">{errors.password.message}</p>}
                        </motion.div>

                        {/* Submit Button */}
                        <motion.button
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-indigo-100 mt-6"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    Create Account <ArrowRight size={20} />
                                </>
                            )}
                        </motion.button>
                    </form>

                    {/* Footer */}
                    <div className="mt-8 pt-6 border-t border-slate-100">
                        <p className="text-center text-sm text-slate-500 font-medium">
                            Already have an account?{" "}
                            <Link to="/user/login" className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors ml-1">
                                Sign In
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default UserRegister;
