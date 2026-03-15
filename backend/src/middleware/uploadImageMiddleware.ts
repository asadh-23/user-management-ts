import { Request } from 'express';
import multer, { FileFilterCallback } from 'multer';
import path from 'path';

const storage = multer.memoryStorage();

const fileFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    
    const allowedTypes = /jpeg|jpg|png|webp/;
    
    // Check extension and mimetype
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        return cb(new Error('Only image files (jpeg, jpg, png, webp) are allowed!') as any, false);
    }
};

const limits = {
    fileSize: 10 * 1024 * 1024,
};

const imageUpload = multer({
    storage,
    fileFilter,
    limits
});

export default imageUpload;