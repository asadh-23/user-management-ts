import dotenv from "dotenv";
dotenv.config();
import jwt from "jsonwebtoken";
import { Response } from "express";

export const generateTokens = (res: Response, userId: string, role: string): string => {
    const accessSecret = process.env.JWT_ACCESS_SECRET;
    const refreshSecret = process.env.JWT_REFRESH_SECRET;

    if (!accessSecret || !refreshSecret) {
        throw new Error("JWT secrets are not defined in .env file");
    }

    const accessToken = jwt.sign({ id: userId, role }, accessSecret, { expiresIn: "15m" });

    const refreshToken = jwt.sign({ id: userId, role }, refreshSecret, { expiresIn: "7d" });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return accessToken;
};

export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET!);
};

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET!);
};
