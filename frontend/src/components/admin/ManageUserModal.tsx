import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type LucideProps } from "lucide-react";
import {
    X,
    Mail,
    Phone,
    Calendar,
    User as UserIcon,
    ShieldCheck,
    ShieldAlert,
    BadgeCheck,
    Hash,
    Activity,
} from "lucide-react";
import type { User } from "../../types/admin.types";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User | null;
    onToggleBlock: (userId: string) => void;
}

const UserProfileModal: React.FC<ModalProps> = ({ isOpen, onClose, user, onToggleBlock }) => {
    if (!user) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[999] flex justify-center items-start pt-24 pb-10 px-4 overflow-y-auto scrollbar-hide">
                    {/* Backdrop with elegant blur */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: -20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: -20 }}
                        className="relative bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] w-full max-w-md overflow-hidden border border-slate-100"
                    >
                        {/* 1. Slim Header Gradient */}
                        <div className="h-28 bg-gradient-to-r from-indigo-600 to-violet-700 relative">
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all backdrop-blur-md"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* 2. Profile Avatar Section */}
                        <div className="px-8 -mt-12 relative flex justify-between items-end">
                            <div className="p-1.5 bg-white rounded-[1.8rem] shadow-lg">
                                <div className="h-24 w-24 rounded-[1.3rem] bg-slate-50 overflow-hidden border border-slate-100">
                                    {user.profileImage ? (
                                        <img
                                            src={user.profileImage}
                                            alt={user.fullName}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center bg-indigo-50 text-indigo-400">
                                            <UserIcon size={40} strokeWidth={1.5} />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div
                                className={`mb-1 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm ${
                                    user.isBlocked
                                        ? "bg-red-50 text-red-600 border-red-100"
                                        : user.isVerified
                                          ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                          : "bg-amber-50 text-amber-600 border-amber-100"
                                }`}
                            >
                                {user.isBlocked ? "Blocked" : user.isVerified ? "Active Member" : "Inactive Member"}
                            </div>
                        </div>

                        {/* 3. Details Body */}
                        <div className="p-8">
                            <div className="mb-6">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                                        {user.fullName}
                                    </h3>
                                    {user.isVerified && <BadgeCheck className="text-blue-500 w-5 h-5 fill-blue-50" />}
                                </div>
                                <p className="text-slate-400 text-xs font-semibold flex items-center gap-1">
                                    <Hash size={12} /> {user._id}
                                </p>
                            </div>

                            {/* Info Grid */}
                            <div className="space-y-3">
                                <InfoTile icon={<Mail />} label="Email" value={user.email} color="indigo" />
                                <InfoTile icon={<Phone />} label="Phone" value={user.phone || "N/A"} color="purple" />

                                <div className="grid grid-cols-2 gap-3">
                                    <InfoTile
                                        icon={<Calendar />}
                                        label="Joined"
                                        value={new Date(user.createdAt).toLocaleDateString("en-GB")}
                                        color="blue"
                                    />
                                    <InfoTile
                                        icon={<Activity />}
                                        label="Status"
                                        value={user.isVerified ? "Verified" : "Pending"}
                                        color={user.isVerified ? "emerald" : "amber"}
                                    />
                                </div>
                            </div>

                            {/* 4. Action Buttons (Improved Alignment) */}
                            <div className="mt-8 pt-6 border-t border-slate-50 flex items-center gap-3">
                                <button
                                    onClick={() => onToggleBlock(user._id)}
                                    className={`flex-[2] py-3.5 px-4 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md ${
                                        user.isBlocked
                                            ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-200"
                                            : "bg-red-500 hover:bg-red-600 text-white shadow-red-200"
                                    }`}
                                >
                                    {user.isBlocked ? (
                                        <>
                                            <ShieldCheck size={16} /> Unblock User
                                        </>
                                    ) : (
                                        <>
                                            <ShieldAlert size={16} /> Block User
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={onClose}
                                    className="flex-1 py-3.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

/* --- Refined UI Helper --- */

const InfoTile = ({
    icon,
    label,
    value,
    color,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    color: string;
}) => {
    const colorMap: Record<string, string> = {
        indigo: "text-indigo-600 bg-indigo-50",
        purple: "text-purple-600 bg-purple-50",
        blue: "text-blue-600 bg-blue-50",
        emerald: "text-emerald-600 bg-emerald-50",
        amber: "text-amber-600 bg-amber-50",
    };

    return (
        <div className="flex items-center gap-4 p-3 rounded-2xl border border-slate-50 bg-slate-50/30">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorMap[color]}`}>
                {React.cloneElement(icon as React.ReactElement<LucideProps>, {
                    size: 18,
                    strokeWidth: 2.5,
                })}
            </div>
            <div className="min-w-0">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight mb-0.5">{label}</p>
                <p className="text-slate-700 font-bold text-sm truncate leading-tight">{value}</p>
            </div>
        </div>
    );
};

export default UserProfileModal;
