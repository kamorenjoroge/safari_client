"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  FaCalendarAlt,
  FaUser,
  FaSearch,
  FaEye,
  FaEdit,
  FaTrash,
  FaSpinner,
  FaExclamationTriangle,
  FaCar,
  FaIdCard,
  FaPhone,
  FaEnvelope
} from "react-icons/fa";

interface CustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  idNumber: string;
}

interface Booking {
  _id: string;
  carId: string;
  registrationNumber: string;
  model: string;
  pickupDate: string;
  returnDate: string;
  totalAmount: number;
  customerInfo: CustomerInfo;
  specialRequests?: string;
  bookingId: string;
  createdAt: string;
  updatedAt: string;
}

const BookingsPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Fetch bookings from API
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get("/api/booking");
        
        // Debug log to see the actual response structure
        console.log("API Response:", response.data);
        
        // Handle different possible response structures
        let bookingsData = response.data;
        
        // If response.data is an object with a data property
        if (response.data && response.data.data && Array.isArray(response.data.data)) {
          bookingsData = response.data.data;
        }
        // If response.data is an object with a bookings property
        else if (response.data && response.data.bookings && Array.isArray(response.data.bookings)) {
          bookingsData = response.data.bookings;
        }
        // If response.data is not an array, wrap it in an array or set empty array
        else if (!Array.isArray(response.data)) {
          if (response.data) {
            bookingsData = [response.data]; // Single booking
          } else {
            bookingsData = []; // Empty array
          }
        }
        
        setBookings(bookingsData);
      } catch (err) {
        console.error("Error fetching bookings:", err);
        setError("Failed to fetch bookings. Please try again later.");
        setBookings([]); // Set empty array on error
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  // Filter bookings based on search
  const filteredBookings = Array.isArray(bookings) ? bookings.filter((booking) => {
    const matchesSearch = 
      booking.customerInfo?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.bookingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerInfo?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.registrationNumber?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  }) : [];

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBookings = filteredBookings.slice(startIndex, endIndex);

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  // Format currency (assuming KES based on registration format)
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES"
    }).format(amount);
  };

  // Calculate rental duration
  const calculateDuration = (pickupDate: string, returnDate: string) => {
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    const diffTime = Math.abs(returnD.getTime() - pickup.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays === 0 ? 1 : diffDays; // Minimum 1 day
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <FaSpinner className="animate-spin text-primary text-4xl mb-4 mx-auto" />
          <p className="text-gray-600 text-lg">Loading bookings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md w-full">
          <FaExclamationTriangle className="text-red-500 text-4xl mb-4 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Car Rental Bookings</h1>
          <p className="text-gray-600">Manage and view all your car rental bookings</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-center md:justify-end">
              <span className="text-gray-600">
                Showing {currentBookings.length} of {filteredBookings.length} bookings
              </span>
            </div>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {currentBookings.length === 0 ? (
            <div className="p-8 text-center">
              <FaCar className="text-gray-400 text-4xl mb-4 mx-auto" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No bookings found</h3>
              <p className="text-gray-600">
                {searchTerm 
                  ? "Try adjusting your search criteria"
                  : "No bookings have been made yet"
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Booking Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Vehicle
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Rental Period
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {currentBookings.map((booking) => {
                    const duration = calculateDuration(booking.pickupDate, booking.returnDate);
                    return (
                      <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-800">
                              #{booking.bookingId}
                            </div>
                            <div className="text-sm text-gray-600">
                              {formatDate(booking.createdAt)}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="flex items-center mb-1">
                              <FaUser className="text-gray-400 mr-2" />
                              <div className="text-sm font-medium text-gray-800">
                                {booking.customerInfo.fullName}
                              </div>
                            </div>
                            <div className="flex items-center text-sm text-gray-600 mb-1">
                              <FaEnvelope className="text-gray-400 mr-2" />
                              {booking.customerInfo.email}
                            </div>
                            <div className="flex items-center text-sm text-gray-600 mb-1">
                              <FaPhone className="text-gray-400 mr-2" />
                              {booking.customerInfo.phone}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <FaIdCard className="text-gray-400 mr-2" />
                              ID: {booking.customerInfo.idNumber}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="flex items-center mb-1">
                              <FaCar className="text-gray-400 mr-2" />
                              <div className="text-sm font-medium text-gray-800">
                                {booking.model}
                              </div>
                            </div>
                            <div className="text-sm text-gray-600">
                              {booking.registrationNumber}
                            </div>
                            {booking.specialRequests && (
                              <div className="text-xs text-gray-500 mt-1">
                                Note: {booking.specialRequests.substring(0, 50)}
                                {booking.specialRequests.length > 50 ? '...' : ''}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="flex items-center text-sm text-gray-800 mb-1">
                              <FaCalendarAlt className="mr-2 text-gray-400" />
                              {formatDate(booking.pickupDate)}
                            </div>
                            <div className="flex items-center text-sm text-gray-600 mb-1">
                              <FaCalendarAlt className="mr-2 text-gray-400" />
                              {formatDate(booking.returnDate)}
                            </div>
                            <div className="text-sm text-gray-600">
                              {duration} day{duration !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-800">
                            {formatCurrency(booking.totalAmount)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              className="text-blue-600 hover:text-blue-800 transition-colors"
                              title="View Details"
                            >
                              <FaEye />
                            </button>
                            <button
                              className="text-gray-600 hover:text-gray-800 transition-colors"
                              title="Edit Booking"
                            >
                              <FaEdit />
                            </button>
                            <button
                              className="text-red-500 hover:text-red-400 transition-colors"
                              title="Delete Booking"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-gray-100 px-6 py-3 flex items-center justify-between border-t border-gray-200">
              <div className="flex items-center">
                <p className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingsPage;