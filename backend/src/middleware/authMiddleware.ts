import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from "../utils/generateToken";


export interface DecodedUser {
    id: string;
    role: string;
    iat?: number;
    exp?: number;
}

export interface AuthRequest extends Request {
    user?: DecodedUser;
}

export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    let token: string | undefined;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        try {
            token = req.headers.authorization.split(" ")[1];
            const decoded = verifyAccessToken(token) as DecodedUser;
            
            req.user = decoded;
            return next();
        } catch (error) {
            return res.status(401).json({ message: "Not authorized, token failed" });
        }
    }

    if (!token) {
        return res.status(401).json({ message: "Not authorized, no token" });
    }
};

const checkRole = (role: string) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Not authorized, no user data found (Run verifyToken first).' 
            });
        }

        if (req.user.role === role) {
            next();
        } else {
            return res.status(403).json({ 
                success: false, 
                message: `Forbidden. You are not a ${role}. Access denied.` 
            });
        }
    };
};

export const isAdmin = checkRole('admin');
export const isUser = checkRole('user');