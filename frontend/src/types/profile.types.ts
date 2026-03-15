export interface UserProfileData {
    fullName: string;
    email: string;
    phone: string;
    currentPassword?: string;
    newPassword?: string;
    profileImage: string;
}

export interface AdminProfileData extends Omit<UserProfileData, "currentPassword" | "newPassword"> {}

export interface ProfileDetailProps {
    icon: React.ReactNode;
    label: string;
    value?: string;
}

export interface EditFieldProps {
    label: string;
    value: string;
    onChange: (val: string) => void;
    icon: React.ReactNode;
    type?: string;
    placeholder: string;
}

export interface ActivityBoxProps {
    label: string;
    value: string;
}