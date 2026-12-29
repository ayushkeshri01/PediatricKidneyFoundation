'use client';

import React, { useState } from 'react';
import Script from 'next/script';
import { Heart, ShieldCheck, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id: string;
  handler: (response: RazorpaySuccessResponse) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', callback: (response: RazorpayFailureResponse) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

const PRESET_AMOUNTS = [500, 1000, 2500, 5000];

export default function RazorpayDonateSection() {
  const [amountRupees, setAmountRupees] = useState<string>('1000');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [isScriptReady, setIsScriptReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState<{
    paymentId: string;
    orderId: string;
    amount: number;
  } | null>(null);

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPaymentSuccess(null);

    const parsedRupees = Number(amountRupees);
    const amountPaise = Math.round(parsedRupees * 100);

    if (!Number.isFinite(parsedRupees) || amountPaise < 100) {
      setError('Please enter a valid donation amount of at least INR 1.');
      return;
    }

    const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (!razorpayKey) {
      setError('Payment gateway is not configured. Please try again later.');
      return;
    }

    if (!isScriptReady && typeof window !== 'undefined' && !window.Razorpay) {
      setError('Payment checkout is still loading. Please try again in a moment.');
      return;
    }

    setIsProcessing(true);

    try {
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `pkf_donate_${Date.now()}`
        })
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.order_id) {
        throw new Error(orderData.error || 'Unable to initiate payment order.');
      }

      const RazorpayConstructor = window.Razorpay;
      if (!RazorpayConstructor) {
        throw new Error('Razorpay checkout script failed to initialize.');
      }

      const rzp = new RazorpayConstructor({
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Pediatric Kidney Foundation',
        description: 'Support Children with Kidney Diseases',
        image: '/logo.jpg',
        order_id: orderData.order_id,
        prefill: {
          name: donorName.trim() || undefined,
          email: donorEmail.trim() || undefined,
          contact: donorPhone.trim() || undefined
        },
        theme: {
          color: '#2E7D6E'
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            setError('Payment was cancelled before completion.');
          }
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature
              })
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || 'Payment verification failed.');
            }

            setPaymentSuccess({
              paymentId: verifyData.payment_id,
              orderId: verifyData.order_id,
              amount: parsedRupees
            });
          } catch (verifyErr) {
            setError(
              verifyErr instanceof Error
                ? verifyErr.message
                : 'Could not verify payment signature.'
            );
          } finally {
            setIsProcessing(false);
          }
        }
      });

      rzp.on('payment.failed', (failure) => {
        setIsProcessing(false);
        setError(
          failure?.error?.description ||
            'Payment failed. Please try again or use a different payment method.'
        );
      });

      rzp.open();
    } catch (err) {
      setIsProcessing(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start checkout. Please try again.'
      );
    }
  };

  return (
    <section
      id="donate"
      className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-100 shadow-xs my-10"
    >
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setIsScriptReady(true)}
        onError={() => setError('Failed to load Razorpay checkout script.')}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-coral/10 text-coral flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy">
            Donate
          </h2>
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
            Your contribution helps Pediatric Kidney Foundation support early diagnosis, treatment aid, and family support for children with kidney diseases.
          </p>
          <div className="flex items-center gap-2 text-xs font-semibold text-teal bg-teal/10 px-3.5 py-2.5 rounded-xl w-fit">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Secured by Razorpay Standard Checkout</span>
          </div>
        </div>

        <div className="lg:col-span-7">
          {paymentSuccess ? (
            <div
              className="bg-off-white border border-teal/30 rounded-2xl p-8 text-center space-y-3"
              role="status"
              aria-live="polite"
            >
              <div className="w-14 h-14 rounded-full bg-teal/10 text-teal flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-navy">Thank You for Your Donation</h3>
              <p className="text-sm text-gray-600">
                Your payment of <span className="font-bold text-navy">INR {paymentSuccess.amount.toLocaleString('en-IN')}</span> has been verified.
              </p>
              <div className="text-xs text-gray-500 space-y-1 pt-2">
                <p>Payment ID: <span className="font-mono font-semibold text-navy">{paymentSuccess.paymentId}</span></p>
                <p>Order ID: <span className="font-mono font-semibold text-navy">{paymentSuccess.orderId}</span></p>
              </div>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentSuccess(null);
                    setError('');
                  }}
                  className="bg-navy text-white text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-teal transition-colors cursor-pointer"
                >
                  Make Another Donation
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDonate} className="space-y-5" noValidate>
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-navy mb-2.5">
                  Select Amount (INR)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                  {PRESET_AMOUNTS.map((preset) => {
                    const isSelected = Number(amountRupees) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmountRupees(String(preset))}
                        className={`py-2.5 px-3 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-teal text-white border-teal shadow-xs'
                            : 'bg-warm-white text-navy border-gray-200 hover:border-teal/50'
                        }`}
                      >
                        ₹{preset.toLocaleString('en-IN')}
                      </button>
                    );
                  })}
                </div>
                <label htmlFor="donation-amount" className="sr-only">
                  Custom Amount (INR)
                </label>
                <input
                  id="donation-amount"
                  type="number"
                  min={1}
                  step="1"
                  required
                  placeholder="Enter custom amount (INR)"
                  value={amountRupees}
                  onChange={(e) => setAmountRupees(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-warm-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="donor-name" className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    Name (Optional)
                  </label>
                  <input
                    id="donor-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Full name"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-warm-white"
                  />
                </div>
                <div>
                  <label htmlFor="donor-email" className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="donor-email"
                    type="email"
                    autoComplete="email"
                    placeholder="email@example.com"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-warm-white"
                  />
                </div>
                <div>
                  <label htmlFor="donor-phone" className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    Phone (Optional)
                  </label>
                  <input
                    id="donor-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 Phone"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-warm-white"
                  />
                </div>
              </div>

              {error && (
                <p className="text-sm text-coral flex items-center gap-2" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                id="razorpay-donate-btn"
                disabled={isProcessing}
                className="w-full bg-coral hover:brightness-110 text-white font-bold py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4 fill-white" />
                    Donate Now
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
