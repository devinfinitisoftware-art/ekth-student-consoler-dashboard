import React, { useState, useEffect } from 'react';
import { Plus, Search, Calendar, X, RefreshCw, Star, DollarSign } from 'lucide-react';
import { bookingsService } from '../../../services/student/bookingService';
import { Booking, Counselor, User, getCounselorFullName, getCounselorSpecialization } from '../../../types/booking';
import BookSessionModal from './BookSessionModal';

interface StatusInfo {
  text: string;
  type: 'join' | 'upcoming' | 'pending' | 'completed' | 'cancelled' | 'unknown';
  canJoin: boolean;
  canCancel: boolean;
}

const SessionsRequests: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showBookModal, setShowBookModal] = useState<boolean>(false);

  useEffect(() => {
    fetchMyBookings();
  }, [currentPage]);

  const fetchMyBookings = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const response = await bookingsService.getMyBookings();
      
      // Handle both response structures
      let bookingsData: Booking[] = [];
      
      if (Array.isArray(response.data)) {
        bookingsData = response.data;
      } else if (response.data && Array.isArray(response.data.items)) {
        bookingsData = response.data.items;
      } else if (Array.isArray(response)) {
        bookingsData = response;
      }
      
      setBookings(bookingsData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch your bookings');
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = (): void => {
    setRefreshing(true);
    fetchMyBookings();
  };

  const handleBookingCreated = (): void => {
    fetchMyBookings();
  };

  const handleJoinMeeting = async (bookingId: string): Promise<void> => {
    try {
      const response = await bookingsService.getBookingById(bookingId);
      const booking = response.data;
      
      if (booking.zoomJoinUrl) {
        window.open(booking.zoomJoinUrl, '_blank', 'noopener,noreferrer');
      } else {
        alert('Meeting link will be available closer to the session time');
      }
    } catch (err: any) {
      console.error('Error joining meeting:', err);
      alert(err.response?.data?.error || 'Failed to join meeting. Please try again.');
    }
  };

  const handleCancelClick = (booking: Booking): void => {
    setSelectedBooking(booking);
    setShowCancelModal(true);
  };

  const handleCancelBooking = async (): Promise<void> => {
    if (!selectedBooking) return;

    try {
      await bookingsService.cancelBooking(selectedBooking._id);
      await fetchMyBookings();
      setShowCancelModal(false);
      setSelectedBooking(null);
      alert('Booking cancelled successfully');
    } catch (err: any) {
      console.error('Error cancelling booking:', err);
      alert(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const getStatusInfo = (booking: Booking): StatusInfo => {
    const now = new Date();
    const startTime = new Date(booking.start);
    const endTime = new Date(booking.end);

    if (booking.status === 'cancelled') {
      return { text: 'Cancelled', type: 'cancelled', canJoin: false, canCancel: false };
    }

    if (booking.status === 'completed') {
      return { text: 'Completed', type: 'completed', canJoin: false, canCancel: false };
    }

    if (now >= startTime && now <= endTime && booking.status === 'confirmed') {
      return { text: 'Join Meeting', type: 'join', canJoin: true, canCancel: false };
    }

    if (startTime > now && booking.status === 'confirmed') {
      return { text: 'Upcoming', type: 'upcoming', canJoin: false, canCancel: true };
    }

    if (booking.status === 'pending') {
      return { text: 'Pending Approval', type: 'pending', canJoin: false, canCancel: true };
    }

    return { text: 'Unknown', type: 'unknown', canJoin: false, canCancel: false };
  };

  const formatSessionDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDisplayDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${Math.floor(diffInHours)} hours ago`;
    if (diffInHours < 48) return 'Yesterday';
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (statusType: string): string => {
    switch (statusType) {
      case 'join':
        return 'bg-green-500';
      case 'upcoming':
        return 'bg-blue-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'completed':
        return 'bg-gray-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getCounselorName = (counselor: string | Counselor): string => {
    if (typeof counselor === 'string') return 'Loading...';
    return getCounselorFullName(counselor);
  };

  const getCounselorAvatar = (counselor: string | Counselor): string | null => {
    if (typeof counselor === 'string') return null;
    return counselor.avatar || null;
  };

  const getCounselorInitial = (counselor: string | Counselor): string => {
    if (typeof counselor === 'string') return '?';
    return `${counselor.firstName?.charAt(0)}${counselor.lastName?.charAt(0)}` || '?';
  };

  const getCounselorSpecialization = (counselor: string | Counselor): string => {
    if (typeof counselor === 'string') return '';
    return getCounselorSpecialization(counselor);
  };

  const getCounselorRating = (counselor: string | Counselor): number | undefined => {
    if (typeof counselor === 'string') return undefined;
    return counselor.ratingAvg;
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return '';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value);
  };

  const filteredBookings = bookings.filter(booking => {
    if (!searchTerm) return true;
    
    const counselorName = getCounselorName(booking.counselorId).toLowerCase();
    const topic = (booking.topic || '').toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    return counselorName.includes(searchLower) || topic.includes(searchLower);
  });

  if (loading) {
    return (
      <div className="max-w-7xl">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-6"></div>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded mb-2"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl">
      {/* Book Session Modal */}
      <BookSessionModal 
        isOpen={showBookModal}
        onClose={() => setShowBookModal(false)}
        onBookingCreated={handleBookingCreated}
      />

      {/* Cancel Confirmation Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Cancel Booking</h3>
              <button 
                onClick={() => setShowCancelModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              Are you sure you want to cancel your session with{' '}
              {getCounselorName(selectedBooking.counselorId)} on{' '}
              {formatSessionDate(selectedBooking.start)}?
            </p>
            <p className="text-sm text-orange-600 mb-4">
              Note: Cancellation policy and any applicable refunds will be applied.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Cancel Session
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200">
        {/* Header with Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="font-inter font-semibold text-lg sm:text-xl text-black mb-1">
              My Sessions
            </h2>
            <p className="text-sm text-gray-600">
              View and manage your counseling sessions
            </p>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Book New Session Button */}
            <button 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium"
              onClick={() => setShowBookModal(true)}
            >
              <Plus className="w-4 h-4" />
              Book Session
            </button>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
              <input
                type="text"
                placeholder="Search sessions..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-40 sm:w-56 h-10 pl-10 pr-3 py-1 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm placeholder-gray-400"
              />
            </div>

            <button 
              className={`w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors text-white ${
                refreshing ? 'animate-spin' : ''
              }`}
              title="Refresh"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700">{error}</p>
            <button 
              onClick={fetchMyBookings}
              className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-gray-700">
                  Counselor
                </th>
                <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-gray-700">
                  Topic
                </th>
                <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-gray-700">
                  Session Time
                </th>
                <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-gray-700">
                  Price
                </th>
                <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-gray-700">
                  Status
                </th>
                <th className="text-left py-3 px-4 font-inter font-semibold text-sm text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => {
                const statusInfo = getStatusInfo(booking);
                const counselorAvatar = getCounselorAvatar(booking.counselorId);
                const counselorRating = getCounselorRating(booking.counselorId);
                const counselorSpecialization = getCounselorSpecialization(booking.counselorId);
                
                return (
                  <tr key={booking._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {counselorAvatar ? (
                            <img 
                              src={counselorAvatar} 
                              alt={getCounselorName(booking.counselorId)}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            getCounselorInitial(booking.counselorId)
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {getCounselorName(booking.counselorId)}
                          </div>
                          {counselorSpecialization && (
                            <div className="text-xs text-gray-500">{counselorSpecialization}</div>
                          )}
                          {counselorRating && (
                            <div className="flex items-center gap-1 text-xs text-yellow-600">
                              <Star className="w-3 h-3 fill-current" />
                              <span>{counselorRating.toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-gray-900">
                        {booking.topic || 'General Counseling'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-gray-900">
                        {formatSessionDate(booking.start)}
                      </div>
                      <div className="text-xs text-gray-500">
                        Created {formatDisplayDate(booking.createdAt)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm font-medium text-green-600">
                        {formatCurrency(booking.price)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 ${getStatusColor(statusInfo.type)} rounded-full`}></div>
                        <span className={`text-sm font-medium ${
                          statusInfo.type === 'join' ? 'text-green-600' :
                          statusInfo.type === 'upcoming' ? 'text-blue-600' :
                          statusInfo.type === 'pending' ? 'text-yellow-600' :
                          statusInfo.type === 'cancelled' ? 'text-red-600' :
                          'text-gray-600'
                        }`}>
                          {statusInfo.text}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {statusInfo.canJoin && (
                          <button 
                            className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center gap-1"
                            onClick={() => handleJoinMeeting(booking._id)}
                          >
                            <Calendar className="w-3 h-3" />
                            Join
                          </button>
                        )}
                        {statusInfo.canCancel && (
                          <button 
                            className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                            onClick={() => handleCancelClick(booking)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredBookings.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-2">
                <Calendar className="w-12 h-12 mx-auto" />
              </div>
              <p className="text-gray-500 text-lg mb-2">No sessions found</p>
              <p className="text-gray-400 text-sm">
                {searchTerm ? 'Try adjusting your search terms' : 'You haven\'t booked any sessions yet'}
              </p>
              {!searchTerm && (
                <button 
                  className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  onClick={() => setShowBookModal(true)}
                >
                  Book Your First Session
                </button>
              )}
            </div>
          )}
        </div>

        {/* Simple Pagination */}
        {bookings.length > 0 && (
          <div className="flex items-center justify-end gap-2 mt-6">
            <button 
              className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 disabled:opacity-50"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            <span className="text-sm text-gray-600 mx-2">
              Page {currentPage}
            </span>
            
            <button 
              className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600"
              onClick={() => setCurrentPage(prev => prev + 1)}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionsRequests;