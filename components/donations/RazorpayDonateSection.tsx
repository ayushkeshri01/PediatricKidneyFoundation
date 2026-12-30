'use client';

import React, { useRef, useState } from 'react';
import Script from 'next/script';
import { AlertCircle, CheckCircle2, Loader2, Check } from 'lucide-react';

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
  notes?: Record<string, string>;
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

interface GiftOption {
  id: string;
  amountLabel: string;
  amount: number;
  description: string;
  badge?: string;
}

const PATIENT_CARE_OPTIONS: GiftOption[] = [
  {
    id: 'dialyser-set',
    amountLabel: '₹750',
    amount: 750,
    description: 'One dialyser and blood tubing set'
  },
  {
    id: 'dialysis-session',
    amountLabel: '₹1,500',
    amount: 1500,
    description: 'One free dialysis session',
    badge: 'MOST CHOSEN'
  },
  {
    id: 'medicines',
    amountLabel: '₹5,000',
    amount: 5000,
    description: 'Medicines for patients in need'
  },
  {
    id: 'screening-children',
    amountLabel: '₹5,000',
    amount: 5000,
    description: 'Kidney screening for 100 children'
  },
  {
    id: 'nutrition-supplements',
    amountLabel: '₹6,000',
    amount: 6000,
    description: 'Nutrition supplements for 10 patients'
  },
  {
    id: 'fistula-surgery',
    amountLabel: '₹10,000',
    amount: 10000,
    description: 'One free fistula surgery'
  }
];

const LONG_TERM_OPTIONS: GiftOption[] = [
  {
    id: 'corpus-fund',
    amountLabel: '₹25,000+',
    amount: 25000,
    description: 'Corpus fund'
  },
  {
    id: 'endowment',
    amountLabel: '₹50,000',
    amount: 50000,
    description: 'Endowment: 1 free dialysis a month for 3 years'
  },
  {
    id: 'patron-pkf',
    amountLabel: '₹5,00,000+',
    amount: 500000,
    description: 'Become a Patron of PKF'
  },
  {
    id: 'dialysis-machine',
    amountLabel: '₹8,50,000',
    amount: 850000,
    description: 'Sponsor a dialysis machine'
  }
];

export default function RazorpayDonateSection() {
  const amountInputRef = useRef<HTMLInputElement>(null);

  const [selectedGiftId, setSelectedGiftId] = useState<string>('dialysis-session');
  const [amountRupees, setAmountRupees] = useState<string>('1500');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [pan, setPan] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [country, setCountry] = useState('India');
  const [nationality, setNationality] = useState<'Indian' | 'Foreign national'>('Indian');

  const [isScriptReady, setIsScriptReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState<{
    paymentId: string;
    orderId: string;
    amount: number;
    purpose: string;
  } | null>(null);

  const allOptions = [...PATIENT_CARE_OPTIONS, ...LONG_TERM_OPTIONS];
  const selectedGift = allOptions.find((opt) => opt.id === selectedGiftId);
  const giftPurpose = selectedGift
    ? selectedGift.description
    : 'General donation, used where the need is greatest';

  const handleSelectGift = (opt: GiftOption) => {
    setSelectedGiftId(opt.id);
    setAmountRupees(String(opt.amount));
    setError('');
  };

  const handleSelectAnyAmount = () => {
    setSelectedGiftId('any-amount');
    setAmountRupees('');
    setError('');
    setTimeout(() => amountInputRef.current?.focus(), 0);
  };

  const handleAmountChange = (val: string) => {
    setAmountRupees(val);
    setSelectedGiftId('any-amount');
  };

  const parsedRupees = Number(amountRupees);
  const formattedDonateAmount =
    Number.isFinite(parsedRupees) && parsedRupees > 0
      ? `₹${Math.round(parsedRupees).toLocaleString('en-IN')}`
      : 'Now';

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPaymentSuccess(null);

    const amountPaise = Math.round(parsedRupees * 100);
    if (!Number.isFinite(parsedRupees) || amountPaise < 100) {
      setError('Please enter a valid donation amount of at least ₹1.');
      return;
    }

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!mobile.trim()) {
      setError('Please enter your mobile number.');
      return;
    }
    if (!address.trim() || !city.trim() || !stateName.trim() || !pinCode.trim() || !country.trim()) {
      setError('Please fill in your complete address details for the receipt.');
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
      const notes = {
        purpose: giftPurpose.slice(0, 200),
        pan: pan.trim().toUpperCase() || 'Not provided',
        city: city.trim(),
        state: stateName.trim(),
        pin_code: pinCode.trim(),
        country: country.trim(),
        nationality
      };

      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `pkf_donate_${Date.now()}`,
          notes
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
        description: giftPurpose,
        image: '/logo.jpg',
        order_id: orderData.order_id,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: mobile.trim()
        },
        notes,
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
              amount: parsedRupees,
              purpose: giftPurpose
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

  const renderGiftCard = (opt: GiftOption) => {
    const isSelected = selectedGiftId === opt.id;
    return (
      <button
        key={opt.id}
        type="button"
        onClick={() => handleSelectGift(opt)}
        className={`relative text-left rounded-xl p-4 border transition-all cursor-pointer flex items-start gap-3 h-full ${
          isSelected
            ? 'border-2 border-coral bg-coral/[0.03] shadow-xs'
            : 'border-gray-200 bg-white hover:border-teal/50'
        }`}
      >
        {opt.badge && (
          <span className="absolute -top-2.5 right-3 bg-coral text-white text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs">
            {opt.badge}
          </span>
        )}
        <span
          className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
            isSelected
              ? 'bg-coral border-coral text-white'
              : 'border-gray-300 bg-white'
          }`}
          aria-hidden="true"
        >
          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
        </span>
        <div>
          <span className="block text-base font-extrabold text-navy leading-snug">
            {opt.amountLabel}
          </span>
          <span className="block text-xs text-gray-600 leading-relaxed mt-0.5">
            {opt.description}
          </span>
        </div>
      </button>
    );
  };

  return (
    <section
      id="donate"
      className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm my-6"
    >
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setIsScriptReady(true)}
        onError={() => setError('Failed to load Razorpay checkout script.')}
      />

      {paymentSuccess ? (
        <div
          className="bg-off-white border border-teal/30 rounded-2xl p-8 text-center space-y-3"
          role="status"
          aria-live="polite"
        >
          <div className="w-14 h-14 rounded-full bg-teal/10 text-teal flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-navy">Thank You for Your Donation</h2>
          <p className="text-sm text-gray-600">
            Your contribution of{' '}
            <span className="font-bold text-navy">
              ₹{paymentSuccess.amount.toLocaleString('en-IN')}
            </span>{' '}
            for <span className="font-semibold text-navy">{paymentSuccess.purpose}</span> has been verified.
          </p>
          <div className="text-xs text-gray-500 space-y-1 pt-2">
            <p>
              Payment ID:{' '}
              <span className="font-mono font-semibold text-navy">{paymentSuccess.paymentId}</span>
            </p>
            <p>
              Order ID:{' '}
              <span className="font-mono font-semibold text-navy">{paymentSuccess.orderId}</span>
            </p>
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
        <form onSubmit={handleDonate} className="space-y-8" noValidate>
          {/* Step 1: Choose What Your Gift Supports */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="w-7 h-7 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <h1 className="text-lg sm:text-xl font-bold text-navy">
                Choose What Your Gift Supports
              </h1>
            </div>

            <div className="space-y-6">
              {/* PATIENT CARE */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-3">
                  Patient Care
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {PATIENT_CARE_OPTIONS.map(renderGiftCard)}
                </div>
              </div>

              {/* LONG-TERM SUPPORT */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-3">
                  Long-Term Support
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {LONG_TERM_OPTIONS.map(renderGiftCard)}
                </div>
              </div>

              {/* Any Amount */}
              <button
                type="button"
                onClick={handleSelectAnyAmount}
                className={`w-full text-left rounded-xl p-3.5 px-4 border transition-all cursor-pointer flex items-center gap-3 ${
                  selectedGiftId === 'any-amount'
                    ? 'border-2 border-coral bg-coral/[0.03] shadow-xs'
                    : 'border-gray-200 bg-white hover:border-teal/50'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                    selectedGiftId === 'any-amount'
                      ? 'bg-coral border-coral text-white'
                      : 'border-gray-300 bg-white'
                  }`}
                  aria-hidden="true"
                >
                  {selectedGiftId === 'any-amount' && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span className="text-sm font-bold text-navy">Any amount</span>
                <span className="text-xs text-gray-500">
                  General donation, used where the need is greatest
                </span>
              </button>
            </div>
          </div>

          {/* Step 2: Your Donation Amount */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-7 h-7 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-navy">
                Your Donation Amount
              </h2>
            </div>

            <div className="flex items-center rounded-xl border border-gray-200 overflow-hidden bg-white focus-within:border-teal transition-colors">
              <span className="px-4 py-3 bg-off-white border-r border-gray-200 text-navy font-bold text-base">
                ₹
              </span>
              <input
                ref={amountInputRef}
                id="donation-amount"
                type="number"
                min={1}
                step="1"
                required
                placeholder="Enter amount"
                aria-label="Donation Amount in INR"
                value={amountRupees}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="w-full px-4 py-3 text-base font-bold text-navy focus:outline-none bg-white placeholder:font-normal placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Step 3: Your Details */}
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <span className="w-7 h-7 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-navy">
                Your Details
              </h2>
            </div>
            <p className="text-xs text-gray-500 mb-5 pl-10">
              We need these to send your donation receipt and 80G certificate.
            </p>

            <div className="space-y-4">
              <div>
                <label htmlFor="donor-name" className="block text-xs font-semibold text-navy mb-1.5">
                  Full name <span className="text-coral">*</span>
                </label>
                <input
                  id="donor-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="donor-email" className="block text-xs font-semibold text-navy mb-1.5">
                    Email <span className="text-coral">*</span>
                  </label>
                  <input
                    id="donor-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="donor-phone" className="block text-xs font-semibold text-navy mb-1.5">
                    Mobile <span className="text-coral">*</span>
                  </label>
                  <input
                    id="donor-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="donor-pan" className="block text-xs font-semibold text-navy mb-1.5">
                  PAN
                </label>
                <input
                  id="donor-pan"
                  type="text"
                  maxLength={10}
                  placeholder="ABCDE1234F"
                  value={pan}
                  onChange={(e) => setPan(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm uppercase focus:outline-none focus:border-teal bg-white"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  Needed for your 80G tax certificate.
                </p>
              </div>

              <div>
                <label htmlFor="donor-address" className="block text-xs font-semibold text-navy mb-1.5">
                  Address <span className="text-coral">*</span>
                </label>
                <textarea
                  id="donor-address"
                  rows={2}
                  required
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="donor-city" className="block text-xs font-semibold text-navy mb-1.5">
                    City <span className="text-coral">*</span>
                  </label>
                  <input
                    id="donor-city"
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="donor-state" className="block text-xs font-semibold text-navy mb-1.5">
                    State <span className="text-coral">*</span>
                  </label>
                  <input
                    id="donor-state"
                    type="text"
                    required
                    autoComplete="address-level1"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="donor-pin" className="block text-xs font-semibold text-navy mb-1.5">
                    PIN code <span className="text-coral">*</span>
                  </label>
                  <input
                    id="donor-pin"
                    type="text"
                    required
                    autoComplete="postal-code"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="donor-country" className="block text-xs font-semibold text-navy mb-1.5">
                    Country <span className="text-coral">*</span>
                  </label>
                  <input
                    id="donor-country"
                    type="text"
                    required
                    autoComplete="country-name"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-teal bg-white"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-navy mb-2">
                  Nationality <span className="text-coral">*</span>
                </span>
                <div className="flex flex-wrap gap-3">
                  {(['Indian', 'Foreign national'] as const).map((option) => {
                    const isSelected = nationality === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setNationality(option)}
                        className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'border-2 border-coral text-navy bg-coral/[0.03]'
                            : 'border-gray-200 text-gray-600 bg-white hover:border-teal/50'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected ? 'border-coral' : 'border-gray-300'
                          }`}
                          aria-hidden="true"
                        >
                          {isSelected && <span className="w-2 h-2 rounded-full bg-coral" />}
                        </span>
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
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
            className="w-full bg-coral hover:brightness-110 text-white font-bold py-3.5 px-6 rounded-xl text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              <span>Donate {formattedDonateAmount}</span>
            )}
          </button>
        </form>
      )}
    </section>
  );
}
