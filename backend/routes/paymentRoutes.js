import express from "express";
import { confirmCheckoutSession, createCheckoutSession } from "../controllers/paymentController.js";
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Route to create a Stripe Checkout session
router.post("/create-checkout-session", protect, createCheckoutSession);
router.post('/confirm-checkout-session', protect, confirmCheckoutSession);

export default router;
