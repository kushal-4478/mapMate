import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./PaymentSuccess.css";
import api from "../services/api";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('Verifying your payment…');
  const [error, setError] = useState('');

  useEffect(() => {
    const confirmPayment = async () => {
      const sessionId = searchParams.get('session_id') || localStorage.getItem('pendingPaymentSessionId');
      if (!sessionId) {
        setError('We could not identify the checkout session. Please contact support with your Stripe receipt.');
        return;
      }

      try {
        const response = await api.post('/api/payment/confirm-checkout-session', { sessionId });
        if (!response.data.success) throw new Error('Payment could not be verified');
        localStorage.removeItem('pendingPaymentSessionId');
        setStatus('Payment verified. Your booking is confirmed.');
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Your payment could not be verified yet.');
      }
    };

    confirmPayment();
  }, [searchParams]);

  return (
    <div className="payment-result">
      <h1>Payment Successful!</h1>
      {!error ? <p>{status}</p> : <p className="payment-error">{error}</p>}
      <Link to="/my-bookings">View My Bookings</Link>
    </div>
  );
};

export default PaymentSuccess;
