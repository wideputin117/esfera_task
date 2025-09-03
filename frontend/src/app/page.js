"use client";
import { loadStripe } from "@stripe/stripe-js";
import React, { useState } from "react";
import {
  PaymentElement,
  Elements,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

// Initialize Stripe
const stripePromise = loadStripe("pk_test_51K54oQGZOiEmnLbLJtQP644nOFSNEbBK1CPU2zCQJi1V0E94SNSbPNrlbwomagzazvqq1Wt2rZwpv4U0XUSmj2Ok00ieXAZKBH");

const CheckoutForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);

    try {
      const {error: submitError} = await elements.submit();
      if (submitError) {
        setErrorMessage(submitError.message);
        setLoading(false);
        return;
      }

      const {error} = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
      }
      // Payment will redirect to return_url on success
    } catch (e) {
      setErrorMessage("An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <button 
        type="submit" 
        disabled={!stripe || !elements || loading}
        className="w-full bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Processing...' : 'Pay Now'}
      </button>
      {errorMessage && (
        <div className="text-red-500 text-sm mt-2">
          {errorMessage}
        </div>
      )}
    </form>
  );
};

export default function Home() {
  const [showPayment, setShowPayment] = useState(false);
  const [clientSecret, setClientSecret] = useState("");

  const handleEnroll = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/v1/payments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ price: 4000, eventId: 'SundayMusic' }),
      });
      const data = await res.json();
      if (data.success && data.clientSecret) {
        setClientSecret(data.clientSecret);
        setShowPayment(true);
      } else {
        console.error('Failed to initialize payment');
      }
    } catch (error) {
      console.error('Error initializing payment:', error);
    }
  };

  return (
    <div className="font-sans min-h-screen p-8 pb-20 sm:p-20">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Sunday Music</h1>
          <div className="text-2xl mb-4">Price: $40.00</div>
          {!showPayment && (
            <button 
              onClick={handleEnroll}
              className="w-full bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
            >
              Enroll Now
            </button>
          )}
        </div>
        
        {showPayment && clientSecret && (
          <div className="mt-6">
            <Elements stripe={stripePromise} options={{
              clientSecret,
              appearance: {
                theme: 'stripe',
                variables: {
                  colorPrimary: '#2563eb',
                },
              },
            }}>
              <CheckoutForm />
            </Elements>
          </div>
        )}
      </div>
    </div>
  );
}