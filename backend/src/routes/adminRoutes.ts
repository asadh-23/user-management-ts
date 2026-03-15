import express from 'express';
import { isAdmin, verifyToken } from '../middleware/authMiddleware';
import { getAdmin, getAllUsersData, loginAdmin, logoutAdmin, refreshAdminToken, toggleUserBlock, updateAdminProfile, uploadAdminImage } from '../controllers/adminController';
import imageUpload from '../middleware/uploadImageMiddleware';


const router = express.Router();

router.post('/login', loginAdmin);
router.post('/refresh-token', refreshAdminToken);
router.post("/logout", logoutAdmin);
router.get('/me',verifyToken, isAdmin, getAdmin);
router.get('/users', verifyToken, isAdmin, getAllUsersData);
router.post("/profile/image", verifyToken, isAdmin, imageUpload.single("profileImageFile"), uploadAdminImage);
router.patch("/update-profile",verifyToken, isAdmin, updateAdminProfile);
router.patch('/toggle-block/:userId', verifyToken, isAdmin, toggleUserBlock);


export default router;