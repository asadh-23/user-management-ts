import { Request, Response } from "express";
import User from "../models/User";
import { generateTokens, verifyRefreshToken } from "../utils/generateToken";
import { AuthRequest, DecodedUser } from "../middleware/authMiddleware";
import { uploadToCloudinary } from "../services/cloudinaryService";

export const loginAdmin = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Please provide email and password" });
        }

        const admin = await User.findOne({ email: email.trim(), role: "admin" });

        if (!admin) {
            return res.status(400).json({ message: "Invalid admin credentials" });
        }

        const isMatch = await admin.matchUserPassword(password);

        if (isMatch) {
            const accessToken = generateTokens(res, admin._id.toString(), admin.role);

            res.status(200).json({
                user: {
                    id: admin._id,
                    fullName: admin.fullName,
                    email: admin.email,
                    role: admin.role,
                    phone: admin.phone,
                    profileImage: admin.profileImage || null,
                    isBlocked: admin.isBlocked,
                },
                accessToken,
                message: "Admin Login successful",
            });
        } else {
            res.status(400).json({ message: "Invalid admin credentials" });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const logoutAdmin = async (req: Request, res: Response) => {
    try {
        res.cookie("refreshToken", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            expires: new Date(0),
        });

        res.status(200).json({ message: "Logged out successfully" });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Logout failed" });
    }
};

export const getAdmin = async (req: AuthRequest, res: Response) => {
    try {
        const admin = await User.findById(req.user?.id).select("-password");

        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }

        if (admin.role !== "admin") {
            return res.status(400).json({ message: "Access denied. Not an admin." });
        }

        const accessToken = generateTokens(res, admin._id.toString(), admin.role);

        res.status(200).json({
            user: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role,
                phone: admin.phone,
                profileImage: admin.profileImage || null,
                isBlocked: admin.isBlocked,
            },
            accessToken,
            message: "Admin authenticated",
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const refreshAdminToken = async (req: Request, res: Response) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({ message: "No refresh token, authorization denied" });
        }

        let decoded: DecodedUser;
        try {
            decoded = verifyRefreshToken(refreshToken) as DecodedUser;
        } catch (err) {
            return res.status(401).json({ message: "Token is not valid" });
        }

        // 3. Database-il Admin-ne check cheyyunnu
        const admin = await User.findById(decoded.id);

        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }

        if (admin.role !== "admin") {
            return res.status(400).json({ message: "Access denied. Not an admin." });
        }

        // 6. Generate New Access Token & Set Refresh Cookie
        const accessToken = generateTokens(res, admin._id.toString(), admin.role);

        res.status(200).json({
            user: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role,
                phone: admin.phone,
                profileImage: admin.profileImage || null,
                isBlocked: admin.isBlocked,
            },
            accessToken,
            message: "Admin token refreshed successfully",
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const getAllUsersData = async (req: Request, res: Response) => {
    try {
        const [usersData, totalUsers, totalActiveUsers, totalBlockedUsers, totalInactiveUsers] = await Promise.all([
            User.find({ role: "user" }).sort({ createdAt: -1 }).select("-password"),
            User.countDocuments({ role: "user" }),
            User.countDocuments({ role: "user", isVerified: true }),
            User.countDocuments({ role: "user", isBlocked: true }),
            User.countDocuments({ role: "user", isVerified: false }),
        ]);

        const formattedUsers = usersData.map((user) => ({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            isBlocked: user.isBlocked,
            isVerified: user.isVerified,
            profileImage: user.profileImage,
            createdAt: user.createdAt,
        }));

        return res.status(200).json({
            success: true,
            message: "User management data fetched successfully",
            stats: {
                totalUsers,
                totalActiveUsers,
                totalInactiveUsers,
                totalBlockedUsers,
            },
            users: formattedUsers,
        });
    } catch (error: any) {
        console.error("Error fetching admin user data:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching user data",
        });
    }
};

export const toggleUserBlock = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admins cannot be blocked",
            });
        }

        user.isBlocked = !user.isBlocked;

        // 4. Save cheyyuka
        await user.save();

        // 5. Updated user object thirichu ayakkunnu (Redux state update cheyyaan)
        return res.status(200).json({
            success: true,
            message: `User ${user.isBlocked ? "blocked" : "unblocked"} successfully`,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                isBlocked: user.isBlocked,
                isVerified: user.isVerified,
                profileImage: user.profileImage,
                createdAt: user.createdAt,
            },
        });
    } catch (error: any) {
        console.error("Error toggling user block:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while toggling block status",
        });
    }
};


export const uploadAdminImage = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No image file provided",
            });
        }

        const result = await uploadToCloudinary(req.file.buffer, "user_management-ts");

        return res.status(200).json({
            success: true,
            message: "Admin image uploaded successfully",
            imageUrl: result.secure_url,
        });
    } catch (error: any) {
        console.error("Admin Image Upload Error:", error);

        const errorMessage = error.message?.includes("Cloudinary")
            ? `Cloudinary error: ${error.message}`
            : "Server error during admin image upload";

        return res.status(500).json({
            success: false,
            message: errorMessage,
        });
    }
};

export const updateAdminProfile = async (req: any, res: Response) => {
    try {
        const adminId = req.user?.id;
        const { fullName, phone, profileImage } = req.body;

        // 1. Admin-ne find cheyyunnu
        const admin = await User.findById(adminId);
        if (!admin) {
            return res.status(404).json({ success: false, message: "Admin not found" });
        }

        // 4. Other fields update
        admin.fullName = fullName || admin.fullName;
        admin.phone = phone || admin.phone;

        if (profileImage) {
            admin.profileImage = profileImage;
        }

        // 5. Save changes
        const updatedAdmin = await admin.save();

        // 6. Response (password ozhivakkunnu)
        const adminResponse = {
            id: updatedAdmin._id,
            fullName: updatedAdmin.fullName,
            email: updatedAdmin.email,
            phone: updatedAdmin.phone,
            profileImage: updatedAdmin.profileImage || "",
            role: updatedAdmin.role,
            isBlocked: admin.isBlocked,
        };

        return res.status(200).json({
            success: true,
            message: "Admin profile updated successfully",
            admin: adminResponse,
        });
    } catch (error: any) {
        console.error("Admin Profile update error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error during admin profile update",
        });
    }
};
