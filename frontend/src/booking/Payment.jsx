import React, { useState } from "react";
import "./Payment.css";
import { Navigate, useLocation } from "react-router-dom";
import api from "../services/api";

const Payment = () => {
    const [currency, setCurrency] = useState("inr");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const location = useLocation();
    const { bookingId, amount: bookingAmount, venueName } = location.state || {};
    const amount = Number(bookingAmount);

    if (!bookingId || !Number.isFinite(amount) || amount <= 0) {
        return <Navigate to="/my-bookings" replace />;
    }

    const handlePayNow = async () => {
        setError("");
        setIsSubmitting(true);
        try {
            const appUrl = window.location.origin;
            const response = await api.post(
                "/api/payment/create-checkout-session",
                {
                    currency,
                    paymentMode: "card",
                    bookingId,
                    successUrl: `${appUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
                    cancelUrl: `${appUrl}/payment-cancel`,
                },
                {
                    headers: { "Content-Type": "application/json" },
                }
            );

            const { url, sessionId } = response.data;
            if (!url) throw new Error("Failed to create Checkout session");

            localStorage.setItem('pendingPaymentSessionId', sessionId);

            // Redirect to Stripe Checkout
            window.location.href = url;
        } catch (error) {
            console.error("Error creating Checkout session:", error);
            setError(error.response?.data?.message || error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="payment-container">
            <h1>Complete Your Payment</h1>
            <p className="payment-venue">{venueName}</p>
            <form onSubmit={(event) => { event.preventDefault(); handlePayNow(); }}>
                <label>
                    Amount to pay:
                    <input
                        type="number"
                        value={amount}
                        readOnly
                    />
                </label>
                <p className="payment-note">This amount comes directly from your booking.</p>
                <br />
                <label>
                    Currency:
                    <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                        <option value="usd">USD</option>
                        <option value="eur">EUR</option>
                        <option value="inr">INR</option>
                        {/* Add more currencies as needed */}
                    </select>
                </label>
                {error && <p className="payment-error" role="alert">{error}</p>}
                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Opening secure checkout…" : `Pay ₹${amount.toLocaleString('en-IN')}`}
                </button>
            </form>
        </main>
    );
};

export default Payment;
