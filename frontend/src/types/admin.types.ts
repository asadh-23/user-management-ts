export interface User {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
    isVerified: boolean;
    isBlocked: boolean;
    profileImage?: string;
    createdAt: string;
}

export interface AdminState {
    users: User[];
    stats: {
        totalUsers: number;
        totalActiveUsers: number;
        totalInactiveUsers: number;
        totalBlockedUsers: number;
    } | null;
    loading: boolean;
    error: string | null;
}