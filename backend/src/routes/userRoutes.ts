import express from 'express';
import { getUser, loginUser, logoutUser, refreshUserToken, registerUser, updateUserProfile, uploadOnlyToCloudinary } from '../controllers/userController';
import { isUser, verifyToken } from '../middleware/authMiddleware';
import imageUpload from '../middleware/uploadImageMiddleware';

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.post("/refresh-token", refreshUserToken);
router.get("/me",verifyToken, isUser, getUser);
router.post("/profile/image", verifyToken, isUser, imageUpload.single("profileImageFile"), uploadOnlyToCloudinary);
router.patch("/update-profile",verifyToken, isUser, updateUserProfile);

export default router;