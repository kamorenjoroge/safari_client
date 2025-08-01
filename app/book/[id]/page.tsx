"use client";

import { useEffect, useState } from "react";
import { FaCheckCircle, FaCopy, FaCalendarAlt } from "react-icons/fa";

interface BookingData {
  bookingId: string;
  timestamp?: string;
}

const BookingSuccessPage = () => {
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadBookingData = () => {
      if (typeof window !== "undefined") {
        try {
          const data = sessionStorage.getItem("tempBookingData");
          if (data) {
            const parsed = JSON.parse(data);
            if (parsed.bookingId) {
              setBookingData({
                bookingId: parsed.bookingId,
                timestamp: parsed.timestamp || new Date().toISOString(),
              });
            }
          }
        } catch (error) {
          console.error("Failed to parse booking data:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    // Add a small delay for better UX
    const timer = setTimeout(loadBookingData, 300);
    return () => clearTimeout(timer);
  }, []);

  const handleCopyBookingId = async () => {
    if (bookingData?.bookingId) {
      try {
        await navigator.clipboard.writeText(bookingData.bookingId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error("Failed to copy booking ID:", error);
      }
    }
  };

  const formatDate = (timestamp?: string) => {
    const date = timestamp ? new Date(timestamp) : new Date();
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-secondary">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!bookingData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-secondary px-4">
        <div className="bg-light p-8 rounded-lg shadow-lg text-center max-w-md w-full">
          <div className="text-red-500 mb-4 flex justify-center">
            <FaCheckCircle size={48} className="opacity-50" />
          </div>
          <h2 className="text-2xl font-bold text-earth mb-4">
            No Booking Found
          </h2>
          <p className="text-earth-light">
            We couldn&lsquo;t find your booking information. Please try again or contact support.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-secondary px-4 py-8">
      <div className="bg-light p-8 rounded-xl shadow-2xl text-center max-w-lg w-full transform transition-all duration-300 hover:scale-105">
        {/* Success Icon with Animation */}
        <div className="text-success mb-6 flex justify-center">
          <div className="animate-bounce">
            <FaCheckCircle size={64} className="drop-shadow-lg" />
          </div>
        </div>

        {/* Main Heading */}
        <h1 className="text-3xl font-bold text-earth mb-3 bg-gradient-to-r from-earth to-primary bg-clip-text ">
          Booking Confirmed!
        </h1>

        {/* Success Message */}
        <p className="text-earth-light text-base mb-6 leading-relaxed">
        Your booking has been successfully confirmed. 
          Save your booking ID for future reference.
        </p>

        {/* Booking ID Section */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-earth mb-2">
            Your Booking ID
          </label>
          <div className="relative">
            <div className="bg-gradient-to-r from-secondary to-gray-100 p-4 rounded-lg border-2 border-primary/20 shadow-inner">
              <code className="text-primary text-xl font-bold tracking-wider">
                {bookingData.bookingId}
              </code>
            </div>
            <button
              onClick={handleCopyBookingId}
              className="absolute top-2 right-2 p-2 text-earth-light hover:text-primary transition-colors duration-200 group"
              title="Copy Booking ID"
            >
              <FaCopy 
                size={16} 
                className={`transform transition-all duration-200 ${
                  copied ? 'scale-110 text-success' : 'group-hover:scale-110'
                }`} 
              />
            </button>
          </div>
          {copied && (
            <p className="text-success text-sm mt-2 animate-fade-in">
              Booking ID copied to clipboard!
            </p>
          )}
        </div>

        {/* Date Information */}
        <div className="flex items-center justify-center text-earth-light text-sm mb-6">
          <FaCalendarAlt className="mr-2" />
          <span>Booked on: {formatDate(bookingData.timestamp)}</span>
        </div>

        {/* Additional Info */}
        <div className="bg-secondary/50 p-4 rounded-lg border-l-4 border-primary">
          <p className="text-xs text-earth-light leading-relaxed">
            Please keep this booking ID safe. You may need it for check-in, 
            modifications, or customer support inquiries.
          </p>
        </div>

        {/* Action Buttons (Optional) */}
        <div className="mt-6 space-y-3">
          <button 
            onClick={() => window.print()}
            className="w-full bg-primary text-white py-3 px-6 rounded-lg font-medium hover:bg-primary/90 transition-colors duration-200 shadow-lg hover:shadow-xl"
          >
            Print Confirmation
          </button>
          <button 
            onClick={() => window.history.back()}
            className="w-full bg-transparent border-2 border-earth text-earth py-3 px-6 rounded-lg font-medium hover:bg-earth hover:text-white transition-all duration-200"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingSuccessPage;