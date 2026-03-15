export interface IAuthData {
    fullName?: string;
    email: string;
    password: string;
    phone?: string;
}

export interface IRegisterData extends Required<IAuthData> {}

export interface ILoginData extends Omit<IAuthData, 'fullName' | 'phone'> {}

export interface IAuthResponse {
    user: {
        id: string;
        fullName: string;
        email: string;
        phone: string;
        role: 'admin' | 'user';
        profileImage: string | null; 
        isBlocked: boolean;
    };
    accessToken: string;
    message: string;
}