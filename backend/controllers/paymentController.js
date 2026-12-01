import Stripe from "stripe";
import Booking from "../models/bookingModel.js";

export const createCheckoutSession = async (req, res) => {
    try {
        const { currency, paymentMode, successUrl, cancelUrl, bookingId } = req.body;

        // Validate required fields
        if (!bookingId || !currency || !successUrl || !cancelUrl) {
            return res.status(400).json({ success: false, message: "Booking, currency, successUrl, and cancelUrl are required" });
        }

        if (!process.env.STRIPE_SECRET_KEY) {
            return res.status(503).json({ success: false, message: 'Payments are not configured' });
        }

        const booking = await Booking.findOne({ _id: bookingId, userId: req.user._id });
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        if (!['inr', 'usd', 'eur'].includes(currency.toLowerCase())) {
            return res.status(400).json({ success: false, message: 'Unsupported currency' });
        }

        if (!Number.isFinite(booking.totalAmount) || booking.totalAmount <= 0) {
            return res.status(400).json({ success: false, message: 'Booking has an invalid total amount' });
        }

        // The booking remains pending until a Stripe webhook verifies Checkout.
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const session = await stripe.checkout.sessions.create({
            payment_method_types: [paymentMode], // Use the payment mode sent from the frontend
            line_items: [
                {
                    price_data: {
                        currency: currency,
                        product_data: {
                            name: `Booking at ${booking.venueName}`,
                        },
                        unit_amount: Math.round(booking.totalAmount * 100),
                    },
                    quantity: 1,
                },
            ],
            mode: "payment", // Use "payment" mode for one-time payments
            client_reference_id: String(booking._id),
            metadata: {
                bookingId: String(booking._id),
                userId: String(req.user._id)
            },
            success_url: successUrl, // Redirect here after successful payment
            cancel_url: cancelUrl, // Redirect here if the payment is canceled
        });

        booking.stripeSessionId = session.id;
        booking.paymentCurrency = currency.toLowerCase();
        await booking.save();

        res.status(200).json({ success: true, url: session.url, sessionId: session.id });
    } catch (error) {
        console.error("Error creating Checkout Session:", error.message);
        res.status(error.type?.startsWith('Stripe') ? 400 : 502).json({ success: false, message: error.message });
    }
};

export const confirmCheckoutSession = async (req, res) => {
    try {
        const { sessionId } = req.body;
        if (!sessionId) {
            return res.status(400).json({ success: false, message: 'Stripe checkout session is required' });
        }

        if (!process.env.STRIPE_SECRET_KEY) {
            return res.status(503).json({ success: false, message: 'Payments are not configured' });
        }

        const booking = await Booking.findOne({ stripeSessionId: sessionId, userId: req.user._id });
        if (!booking) {
            return res.status(404).json({ success: false, message: 'This checkout session is not linked to one of your bookings' });
        }

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        const expectedAmount = Math.round(booking.totalAmount * 100);

        if (session.payment_status !== 'paid' || session.amount_total !== expectedAmount || session.metadata.bookingId !== String(booking._id)) {
            return res.status(409).json({ success: false, message: 'Payment has not been verified for this booking' });
        }

        booking.status = 'confirmed';
        booking.stripePaymentIntentId = session.payment_intent;
        booking.paidAt = new Date();
        await booking.save();

        res.json({ success: true, booking });
    } catch (error) {
        console.error('Checkout confirmation error:', error.message);
        res.status(error.type?.startsWith('Stripe') ? 400 : 502).json({ success: false, message: error.message });
    }
};
