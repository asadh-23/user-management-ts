import { Request, Response } from "express";
import { generateTokens, verifyRefreshToken } from "../utils/generateToken";
import User from "../models/User";
import { AuthRequest, DecodedUser } from "../middleware/authMiddleware";
import { uploadToCloudinary } from "../services/cloudinaryService";
import bcrypt from "bcryptjs";

export const registerUser = async (req: Request, res: Response) => {
    try {
        const { fullName, email, password, phone } = req.body;

        if (!fullName || !email || !password || !phone) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (fullName.length < 3 || fullName.length > 25) {
            return res.status(400).json({ message: "Name must be 3-25 characters" });
        }

        if (!/^[6-9][0-9]{9}$/.test(phone)) {
            return res.status(400).json({ message: "Invalid phone number format" });
        }

        const userExists = await User.findOne({ email: email.trim() });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await User.create({
            fullName,
            email,
            password,
            phone,
            isVerified: true,
        });

        if (user) {
            const accessToken = generateTokens(res, user._id.toString(), user.role);

            res.status(201).json({
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    profileImage: user.profileImage || null,
                    isBlocked: user.isBlocked,
                },
                accessToken,
                message: "Registration successful",
            });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Please provide email and password" });
        }

        const user = await User.findOne({ email: email.trim(), role: "user" });

        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        if (user.isBlocked) {
            return res.status(403).json({ message: "Your account is blocked. Contact support." });
        }

        const isMatch = await user.matchUserPassword(password);

        if (user && isMatch) {
            const accessToken = generateTokens(res, user._id.toString(), user.role);

            res.status(200).json({
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    profileImage: user.profileImage || null,
                    isBlocked: user.isBlocked,
                },
                accessToken,
                message: "Login successful",
            });
        } else {
            res.status(400).json({ message: "Invalid email or password" });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const getUser = async (req: AuthRequest, res: Response) => {
    try {
        const user = await User.findById(req.user?.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.isBlocked) {
            return res.status(403).json({
                message: "Your account has been blocked by the admin",
                isBlocked: true,
            });
        }

        const accessToken = generateTokens(res, user._id.toString(), user.role);

        res.status(200).json({
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                profileImage: user.profileImage || null,
                isBlocked: user.isBlocked,
            },
            accessToken,
            message: "User authenticated",
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const refreshUserToken = async (req: Request, res: Response) => {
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

        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.isBlocked) {
            return res.status(403).json({ message: "Your account has been blocked by the admin" });
        }

        const accessToken = generateTokens(res, user._id.toString(), user.role);

        res.status(200).json({
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                profileImage: user.profileImage || null,
                isBlocked: user.isBlocked,
            },
            accessToken,
            message: "Token refreshed successfully",
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message || "Server Error" });
    }
};

export const logoutUser = async (req: Request, res: Response) => {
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

export const uploadOnlyToCloudinary = async (req: AuthRequest, res: Response) => {
    try {
        const user = await User.findById(req.user?.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.isBlocked) {
            return res.status(403).json({
                message: "Your account has been blocked by the admin",
                isBlocked: true,
            });
        }

        if (!req.file) {
            return res.status(400).json({ message: "No image file provided" });
        }

        const result = await uploadToCloudinary(req.file.buffer, "user_management-ts");

        res.status(200).json({
            success: true,
            imageUrl: result.secure_url,
        });
    } catch (error: any) {
        console.error("Error updating profile image:", error);

        const errorMessage = error.message?.includes("Cloudinary")
            ? `Cloudinary error: ${error.message}`
            : "Server error updating profile image";

        return res.status(500).json({ success: false, message: errorMessage });
    }
};

export const updateUserProfile = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const { fullName, email, phone, profileImage, currentPassword, newPassword } = req.body;

        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.isBlocked) {
            return res.status(403).json({
                message: "Your account has been blocked by the admin",
                isBlocked: true,
            });
        }

        if (newPassword) {
            if (!currentPassword) {
                return res
                    .status(400)
                    .json({ success: false, message: "Current password is required to set a new password" });
            }

            const isMatch = await bcrypt.compare(currentPassword, user.password!);
            if (!isMatch) {
                return res.status(400).json({ success: false, message: "Current password does not match" });
            }

            user.password = newPassword;
        }

        if (email && email !== user.email) {
            const emailExists = await User.findOne({ email });
            if (emailExists) {
                return res.status(400).json({ success: false, message: "Email already in use" });
            }
            user.email = email;
        }

        // 4. Other fields update cheyyuka
        user.fullName = fullName || user.fullName;
        user.phone = phone || user.phone;

        if (profileImage) {
            user.profileImage = profileImage;
        }

        const updatedUser = await user.save();

        const userResponse = {
            id: updatedUser._id,
            fullName: updatedUser.fullName,
            email: updatedUser.email,
            phone: updatedUser.phone,
            profileImage: updatedUser.profileImage,
            role: updatedUser.role,
            isBlocked: user.isBlocked,
        };

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: userResponse,
        });
    } catch (error: any) {
        console.error("Profile update error:", error);
        return res.status(500).json({ success: false, message: "Internal server error during profile update" });
    }
};
