import express from "express"
import { 
  registerUser, 
  loginUser, 
  signOutUser, 
  refreshAccessToken,
  getProfile,
  updatePersonalDetails,
  searchUsers  // Add this import
} from "../controllers/userControllers.js";
import { protect } from "../middleware/authMiddleware.js";
import { getSuggestions } from "../controllers/getSuggestion.js";
import {
    createBooking,
    //createPayment,
    getAllBookings,
    getBookingById,
} from "../controllers/bookingController.js";
import User from '../models/usermodel.js';  // Add this import at the top

import dotenv from 'dotenv';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

dotenv.config({ path: './config/config.env' });

// Configure Multer
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

const router = express.Router();

//routing
router.post("/signup", registerUser);  // This should match your frontend route

router.post("/login", loginUser);


router.post("/signout", signOutUser);


router.get("/refresh-token", refreshAccessToken);

// Route to fetch location-based suggestions
router.post("/getsuggestions",protect, getSuggestions);

//BOOKING 
// Booking routes
router.post('/book', protect, createBooking); // Create a new booking
router.get('/bookings', protect, getAllBookings); // Get all bookings
router.get('/bookings/:id', protect, getBookingById); // Get a single booking by ID

// Protected profile route
router.get("/profile", protect, getProfile);

router.put("/update-personal-details", protect, updatePersonalDetails);

// Avatar upload route
router.post('/upload-avatar', protect, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ message: 'Avatar uploads are not configured' });
    }

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });

    // Convert buffer to base64
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'avatars',
      transformation: [
        { width: 400, height: 400, crop: 'fill' },
        { quality: 'auto' }
      ]
    });

    // Update user in database
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        avatar: {
          public_id: result.public_id,
          url: result.secure_url
        }
      },
      { new: true }
    ).select('-password');

    res.json({ avatar: user.avatar });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ message: 'Error uploading avatar' });
  }
});

// Route to get user profile
router.get('/search', protect, searchUsers);

export default router;
