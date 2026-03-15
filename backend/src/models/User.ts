import mongoose, { Document, Model, Schema } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser {
    fullName: string;
    email: string;
    phone?: string;
    password?: string;
    profileImage?: string | null;
    isVerified: boolean;
    role: "user" | "admin";
    isBlocked: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IUserDocument extends IUser, Document {
    matchUserPassword(enteredPassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUserDocument>(
    {
        fullName: {
            type: String,
            required: true,
            minlength: [3, "Name too short"],
            maxlength: [25, "Name too long"],
            trim: true
        },
        email: {
            type: String,
            trim: true,
            required: true,
            unique: true,
            lowercase: true,
        },
        phone: {
            type: String,
            required: [true, "Phone number is required"],
            match: [/^[6-9][0-9]{9}$/, "Please enter a valid 10-digit phone number starting with 6-9"],
            trim: true
        },
        password: {
            type: String,
            required: true,
        },
        profileImage: { type: String, default: null },
        isVerified: { type: Boolean, default: false },
        role: { type: String, default: "user", enum: ["user", "admin"] },
        isBlocked: { type: Boolean, default: false },
    },
    { timestamps: true },
);

userSchema.pre<IUserDocument>("save", async function () {
    if (!this.isModified("password") || !this.password) {
        return;
    }
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (error: any) {
        throw error;
    }
});

// 5. Custom Methods
userSchema.methods.matchUserPassword = async function (enteredPassword: string): Promise<boolean> {
    if (!this.password) return false;
    return await bcrypt.compare(enteredPassword, this.password);
};

// 6. Final Model
const User: Model<IUserDocument> = mongoose.model<IUserDocument>("User", userSchema);

export default User;
