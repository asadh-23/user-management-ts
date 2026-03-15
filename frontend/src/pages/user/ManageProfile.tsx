import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    User,
    Mail,
    Lock,
    Camera,
    ArrowLeft,
    CheckCircle2,
    X,
    Save,
    ShieldCheck,
    ChevronRight,
    Edit3,
    Phone,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import type { RootState } from "../../store/store";
import type { EditFieldProps, ProfileDetailProps, UserProfileData } from "../../types/profile.types";
import { getImageUrl, updateProfile } from "../../store/slices/auth/userAuthSlice";
import { toast } from "sonner";

const UserProfile = () => {
    const { user, imageUploadLoading, loading } = useAppSelector((state: RootState) => state.userAuth);

    const dispatch = useAppDispatch();
    const [isEditing, setIsEditing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageClick = () => {
        if (isEditing && !imageUploadLoading) fileInputRef.current?.click();
    };

    // Inside UserProfile component:
    const [formData, setFormData] = useState<UserProfileData>({
        fullName: user?.fullName || "",
        email: user?.email || "",
        phone: user?.phone || "",
        currentPassword: "",
        newPassword: "",
        profileImage: user?.profileImage || "",
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setFormData((prev) => ({ ...prev, profileImage: imageUrl }));
            handleImageUpload(file, imageUrl);
            e.target.value = "";
        }
    };
    const handleImageUpload = async (file: File, tempUrl: string) => {
        if (!file) return;

        const fd = new FormData();
        fd.append("profileImageFile", file);

        try {
            const newImgUrl = await dispatch(getImageUrl(fd)).unwrap();
            setFormData((prev) => ({ ...prev, profileImage: newImgUrl || "" }));
            URL.revokeObjectURL(tempUrl);
            toast.success("Profile image updated successfully");
        } catch (error: any) {
            console.error("Image upload failed:", error);
            toast.error(error || "Image upload failed. Please try again.");
            setFormData((prev) => ({ ...prev, profileImage: user?.profileImage || "" }));
            URL.revokeObjectURL(tempUrl);
        }
    };

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();

        if (formData.newPassword && !formData.currentPassword) {
            return toast.error("Please enter current password to set a new one");
        }

        if (formData.currentPassword && !formData.newPassword) {
            return toast.error("Please enter new password to set a new one");
        }

        if (formData.newPassword && formData.currentPassword && formData.newPassword === formData.currentPassword) {
            return toast.error("New password must be different from current password");
        }

        if (!formData.fullName || !formData.email || !formData.phone) {
            return toast.error("Name, Email, and Phone are mandatory");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(formData.email)) {
            return toast.error("Please enter a valid email address");
        }

        if (formData.fullName.length < 3 || formData.fullName.length > 25) {
            return toast.error("Name must be 3-25 characters");
        }

        if (!/^[6-9][0-9]{9}$/.test(formData.phone)) {
            return toast.error("Invalid phone number format");
        }

        try {
            const resultAction = await dispatch(updateProfile(formData));

            if (updateProfile.fulfilled.match(resultAction)) {
                toast.success("Profile updated successfully!");
                setIsEditing(false); // Edit mode off cheyyunnu

                // Password fields reset cheyyunnu (security-kku vendi)
                setFormData((prev) => ({
                    ...prev,
                    currentPassword: "",
                    newPassword: "",
                }));
            } else {
                // Backend error (e.g., Wrong current password) ivide varum
                const errorMsg = resultAction.payload as string;
                toast.error(errorMsg || "Update failed");
            }
        } catch (err) {
            toast.error("An unexpected error occurred");
        }
    };

    const handleCancel = () => {
        setFormData({
            fullName: user?.fullName || "",
            email: user?.email || "",
            phone: user?.phone || "",
            currentPassword: "",
            newPassword: "",
            profileImage: user?.profileImage || "",
        });
        setIsEditing(false);
    };

    return (
        <div className="min-h-screen bg-[#fbfcfd] text-slate-900 font-sans pb-20">
            {/* Decorative Background */}
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-indigo-50 to-transparent -z-10"></div>

            {/* Header Navigation */}
            <header className="max-w-4xl mx-auto px-6 pt-8 flex items-center justify-between">
                <Link
                    to="/user/dashboard"
                    className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors group"
                >
                    <div className="p-2 bg-white rounded-xl shadow-sm group-hover:shadow-md transition-all">
                        <ArrowLeft size={18} />
                    </div>
                    <span className="text-sm font-bold">Back to Dashboard</span>
                </Link>
                <div className="flex items-center gap-2">
                    <ShieldCheck className="text-indigo-600" size={20} />
                    <span className="text-xs font-black tracking-widest text-slate-400 uppercase">Secure Profile</span>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 mt-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.03)] border border-white overflow-hidden"
                >
                    {/* Top Banner Area */}
                    <div className="h-32 bg-indigo-600 relative">
                        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                    </div>

                    <div className="px-8 pb-10">
                        {/* Profile Image & Summary */}
                        <div className="relative -mt-16 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                            <div className="relative group">
                                <div
                                    className={`w-32 h-32 rounded-[2.5rem] border-4 border-white shadow-2xl overflow-hidden bg-slate-100 transition-all ${isEditing ? "cursor-pointer ring-4 ring-indigo-500/20 scale-105" : ""}`}
                                    onClick={handleImageClick}
                                >
                                    <img
                                        src={formData.profileImage || "https://ui-avatars.com/api/?name=" + user?.fullName}
                                        alt="User Profile"
                                        className="w-full h-full object-cover"
                                    />
                                    {imageUploadLoading && (
                                        <div className="absolute bottom-2 right-2 bg-white p-1.5 rounded-full shadow-md">
                                            <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                                        </div>
                                    )}
                                    {!imageUploadLoading && (
                                        <AnimatePresence>
                                            {isEditing && (
                                                <motion.div
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    exit={{ opacity: 0 }}
                                                    className="absolute inset-0 bg-black/40 flex items-center justify-center text-white backdrop-blur-[2px]"
                                                >
                                                    <Camera size={24} />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                />
                            </div>

                            <div className="flex-1">
                                <h1 className="text-3xl font-black text-slate-800 tracking-tight">{user?.fullName}</h1>
                                <p className="text-slate-400 font-medium flex items-center gap-2 mt-1">
                                    <Mail size={14} /> {user?.email}
                                </p>
                            </div>

                            <button
                                onClick={() => setIsEditing(!isEditing)}
                                className={`px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg ${
                                    isEditing
                                        ? "bg-slate-100 text-slate-600 hover:bg-slate-200 shadow-none"
                                        : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100"
                                }`}
                            >
                                {isEditing ? (
                                    <p onClick={handleCancel}>
                                        <X size={18} /> Cancel
                                    </p>
                                ) : (
                                    <p>
                                        <Edit3 size={18} /> Edit Profile
                                    </p>
                                )}
                            </button>
                        </div>

                        {/* Profile Content Toggle */}
                        <AnimatePresence mode="wait">
                            {!isEditing ? (
                                <motion.div
                                    key="view"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 10 }}
                                    className="grid grid-cols-1 md:grid-cols-2 gap-8"
                                >
                                    <div className="space-y-6">
                                        <ProfileDetail
                                            icon={<User className="text-blue-500" />}
                                            label="Full Name"
                                            value={user?.fullName}
                                        />
                                        <ProfileDetail
                                            icon={<Mail className="text-indigo-500" />}
                                            label="Email Address"
                                            value={user?.email}
                                        />
                                        <ProfileDetail
                                            icon={<ChevronRight className="text-emerald-500" />} // Phone icon use cheyyaam
                                            label="Phone Number"
                                            value={user?.phone || "Not Provided"}
                                        />
                                    </div>
                                    <div className="space-y-6">
                                        <ProfileDetail
                                            icon={<Lock className="text-purple-500" />}
                                            label="Account Password"
                                            value="••••••••••••"
                                        />
                                        <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                                                    <CheckCircle2 size={16} />
                                                </div>
                                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                                    Verification Status
                                                </span>
                                            </div>
                                            <p className="text-sm font-bold text-slate-700">Verified Member Since 2024</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="edit"
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="space-y-6"
                                    onSubmit={handleSubmit}
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <EditField
                                            label="Full Name"
                                            value={formData.fullName}
                                            onChange={(v) => setFormData({ ...formData, fullName: v })}
                                            icon={<User size={18} />}
                                            placeholder="Enter your name"
                                        />
                                        <EditField
                                            label="Email Address"
                                            value={formData.email}
                                            onChange={(v) => setFormData({ ...formData, email: v })}
                                            icon={<Mail size={18} />}
                                            placeholder="your@email.com"
                                        />
                                        <EditField
                                            label="Phone Number"
                                            value={formData.phone}
                                            onChange={(v) => setFormData({ ...formData, phone: v })}
                                            icon={<Phone size={18} />}
                                            placeholder="Enter your phone number"
                                        />
                                        <EditField
                                            label="Current Password"
                                            value={formData.currentPassword || ""}
                                            onChange={(v) => setFormData({ ...formData, currentPassword: v })}
                                            icon={<ShieldCheck size={18} />}
                                            type="password"
                                            placeholder="Enter current password"
                                        />
                                        <EditField
                                            label="New Password"
                                            value={formData.newPassword || ""}
                                            onChange={(v) => setFormData({ ...formData, newPassword: v })}
                                            icon={<Lock size={18} />}
                                            type="password"
                                            placeholder="Enter new password"
                                        />
                                        <div className="flex flex-col justify-end pb-1">
                                            <button
                                                type="submit"
                                                disabled={loading || imageUploadLoading}
                                                className={`w-full py-4 font-black rounded-2xl shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2
    ${loading ? "bg-indigo-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 text-white"}
    `}
                                            >
                                                {loading ? (
                                                    <>
                                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save size={18} /> Save Changes
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </main>
        </div>
    );
};

// Helper Components for Cleanliness
const ProfileDetail = ({ icon, label, value }: ProfileDetailProps) => (
    <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-[1.8rem] border border-slate-100 hover:border-indigo-100 hover:bg-white transition-all group">
        <div className="p-3 bg-white rounded-xl shadow-sm group-hover:shadow-indigo-50 group-hover:scale-110 transition-all">
            {icon}
        </div>
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-0.5">{label}</p>
            <p className="font-bold text-slate-700">{value}</p>
        </div>
    </div>
);

const EditField = ({ label, value, onChange, icon, type = "text", placeholder }: EditFieldProps) => (
    <div>
        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-2">{label}</label>
        <div className="relative group">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                {icon}
            </span>
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-slate-700"
            />
        </div>
    </div>
);

export default UserProfile;
