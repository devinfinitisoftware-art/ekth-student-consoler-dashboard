import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Star, DollarSign } from 'lucide-react';
import { bookingsService, counselorsService, availabilityService } from '../../../services/student/bookingService';
import { Counselor, Availability, Slot, CreateBookingParams, getCounselorFullName, getCounselorSpecialization } from '../../../types/booking';

interface BookSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookingCreated: () => void;
}

// Define the API response structure
interface CounselorsResponse {
  items: Counselor[];
  total: number;
  page: number;
  limit: number;
}

const BookSessionModal: React.FC<BookSessionModalProps> = ({ isOpen, onClose, onBookingCreated }) => {
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [availableSlots, setAvailableSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [step, setStep] = useState(1); // 1: Select counselor, 2: Select slot, 3: Confirm

  useEffect(() => {
    if (isOpen) {
      fetchCounselors();
    }
  }, [isOpen]);

  const fetchCounselors = async () => {
    try {
      setLoading(true);
      const response: { data: CounselorsResponse | Counselor[] } = await counselorsService.getCounselors();
      
      // Handle both response structures - with items array or direct array
      let counselorsData: Counselor[] = [];
      
      if (Array.isArray(response.data)) {
        // If response.data is already an array of counselors
        counselorsData = response.data;
      } else if (response.data && Array.isArray(response.data.items)) {
        // If response.data has items array
        counselorsData = response.data.items;
      } else if (Array.isArray(response)) {
        // If response itself is an array (fallback)
        counselorsData = response;
      }
      
      setCounselors(counselorsData);
    } catch (error) {
      console.error('Error fetching counselors:', error);
      alert('Failed to load counselors');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailability = async (counselorId: string) => {
    try {
      setLoadingSlots(true);
      const response = await availabilityService.getAvailability(counselorId);
      const availabilityData = response.data;
      setAvailability(availabilityData);
      
      // Generate available slots
      const slots = generateAvailableSlots(availabilityData);
      setAvailableSlots(slots);
      
    } catch (error) {
      console.error('Error fetching availability:', error);
      alert('Failed to load available slots');
    } finally {
      setLoadingSlots(false);
    }
  };

  // Convert minutes from midnight to readable time
  const minutesToTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
  };

  // Get day name from day of week (dow)
  const getDayName = (dow: number): string => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dow - 1] || 'Unknown';
  };

  // Convert availability data to display slots
  const convertAvailabilityToSlots = (availability: Availability): Slot[] => {
    const slots: Slot[] = [];
    const today = new Date();
    
    // Generate slots for next 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayOfWeek = date.getDay() || 7; // Convert Sunday (0) to 7 to match API's dow
      
      // Find availability for this day (dow in your API: 1=Monday, 7=Sunday)
      const dayAvailability = availability.weekly.find(day => day.dow === dayOfWeek);
      
      if (dayAvailability && dayAvailability.startMin < dayAvailability.endMin) {
        // Create a slot for each availability block
        const slotDuration = availability.slotSizeMin || 60;
        let currentStartMin = dayAvailability.startMin;
        
        while (currentStartMin + slotDuration <= dayAvailability.endMin) {
          const startTime = new Date(date);
          const startHours = Math.floor(currentStartMin / 60);
          const startMinutes = currentStartMin % 60;
          startTime.setHours(startHours, startMinutes, 0, 0);
          
          const endTime = new Date(date);
          const endMin = currentStartMin + slotDuration;
          const endHours = Math.floor(endMin / 60);
          const endMinutes = endMin % 60;
          endTime.setHours(endHours, endMinutes, 0, 0);
          
          // Only include future slots
          if (startTime > new Date()) {
            slots.push({
              start: startTime.toISOString(),
              end: endTime.toISOString(),
              // Add additional info for display
              displayDate: date.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric'
              }),
              displayTime: `${minutesToTime(currentStartMin)} - ${minutesToTime(endMin)}`,
              dayName: getDayName(dayOfWeek)
            });
          }
          
          // Move to next slot
          currentStartMin += slotDuration;
        }
      }
    }
    
    return slots.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  };

  const generateAvailableSlots = (availability: Availability): Slot[] => {
    const slots: Slot[] = [];
    const today = new Date();
    
    // Day names mapping
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    // Convert minutes to time string
    const minutesToTime = (minutes: number): string => {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      const period = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 || 12;
      return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
    };
  
    // Generate slots for next 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const jsDayOfWeek = date.getDay(); // JavaScript day (0-6)
      
      // Convert JavaScript day to your API day format
      const apiDayOfWeek = jsDayOfWeek === 0 ? 7 : jsDayOfWeek;
      
      // Find availability for this day
      const dayAvailability = availability.weekly.find(day => day.dow === apiDayOfWeek);
      
      if (dayAvailability && dayAvailability.startMin < dayAvailability.endMin) {
        // Create just one slot per availability block
        const startTime = new Date(date);
        const startHours = Math.floor(dayAvailability.startMin / 60);
        const startMinutes = dayAvailability.startMin % 60;
        startTime.setHours(startHours, startMinutes, 0, 0);
        
        const endTime = new Date(date);
        const endHours = Math.floor(dayAvailability.endMin / 60);
        const endMinutes = dayAvailability.endMin % 60;
        endTime.setHours(endHours, endMinutes, 0, 0);
        
        // REMOVE the future check to see ALL days
        // if (startTime > new Date()) {
          slots.push({
            start: startTime.toISOString(),
            end: endTime.toISOString(),
            displayDate: date.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short', 
              day: 'numeric'
            }),
            displayTime: `${minutesToTime(dayAvailability.startMin)} - ${minutesToTime(dayAvailability.endMin)}`,
            dayName: dayNames[jsDayOfWeek]
          } as Slot);
        // }
      }
    }
    
    return slots.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  };

  const handleCounselorSelect = (counselor: Counselor) => {
    setSelectedCounselor(counselor);
    fetchAvailability(counselor._id);
    setStep(2);
  };

  const handleSlotSelect = (slot: Slot) => {
    setSelectedSlot(slot);
    setStep(3);
  };

  const handleCreateBooking = async () => {
    if (!selectedCounselor || !selectedSlot) return;

    try {
      setLoading(true);
      const bookingData: CreateBookingParams = {
        counselorId: selectedCounselor._id,
        start: selectedSlot.start,
        end: selectedSlot.end,
        topic: topic || 'General Counseling Session',
      };

      await bookingsService.createBooking(bookingData);
      onBookingCreated();
      onClose();
      resetForm();
      alert('Booking created successfully!');
    } catch (error: any) {
      console.error('Error creating booking:', error);
      alert(error.response?.data?.error || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedCounselor(null);
    setSelectedSlot(null);
    setAvailability(null);
    setAvailableSlots([]);
    setTopic('');
    setStep(1);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'Free';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Debug: Show availability data
  const renderAvailabilityDebug = () => {
    if (!availability) return null;
    
    return (
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium mb-2">Availability Schedule:</h5>
        <div className="space-y-1 text-xs">
          {availability.weekly.map((day, index) => (
            <div key={index} className="flex justify-between">
              <span>{getDayName(day.dow)}:</span>
              <span>
                {minutesToTime(day.startMin)} - {minutesToTime(day.endMin)} 
                ({day.endMin - day.startMin} mins)
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 text-xs text-gray-500">
          Slot Size: {availability.slotSizeMin} minutes
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="font-semibold text-lg">Book a Session</h3>
          <button 
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Step 1: Select Counselor */}
          {step === 1 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-4">Select a Counselor</h4>
              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                      <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {counselors.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p>No counselors available</p>
                      <p className="text-sm">Please try again later</p>
                    </div>
                  ) : (
                    counselors.map((counselor) => (
                      <button
                        key={counselor._id}
                        onClick={() => handleCounselorSelect(counselor)}
                        className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                            {counselor.avatar ? (
                              <img 
                                src={counselor.avatar} 
                                alt={getCounselorFullName(counselor)}
                                className="w-12 h-12 rounded-full object-cover"
                              />
                            ) : (
                              `${counselor.firstName?.charAt(0)}${counselor.lastName?.charAt(0)}` || 'C'
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="font-medium text-gray-900">
                                {getCounselorFullName(counselor)}
                              </div>
                              {counselor.ratingAvg && counselor.ratingAvg > 0 && (
                                <div className="flex items-center gap-1 text-sm text-yellow-600">
                                  <Star className="w-3 h-3 fill-current" />
                                  <span>{counselor.ratingAvg.toFixed(1)}</span>
                                  <span className="text-gray-500">({counselor.ratingCount})</span>
                                </div>
                              )}
                            </div>
                            {counselor.subjects && counselor.subjects.length > 0 && (
                              <div className="text-sm text-gray-600 mb-2">
                                {getCounselorSpecialization(counselor)}
                              </div>
                            )}
                            {counselor.bio && (
                              <div className="text-sm text-gray-500 line-clamp-2">{counselor.bio}</div>
                            )}
                            <div className="flex items-center gap-4 mt-2">
                              <div className="flex items-center gap-1 text-sm font-medium text-green-600">
                                <DollarSign className="w-4 h-4" />
                                <span>{formatCurrency(counselor.hourlyRate)}/hour</span>
                              </div>
                              {counselor.degree && (
                                <div className="text-sm text-gray-500">{counselor.degree}</div>
                              )}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Time Slot */}
          {step === 2 && selectedCounselor && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <button 
                  onClick={() => setStep(1)}
                  className="text-blue-600 hover:text-blue-700 text-sm"
                >
                  ← Back
                </button>
                <h4 className="font-medium text-gray-900">Select Time Slot</h4>
              </div>
              
              <div className="flex items-center gap-3 mb-4 p-3 bg-blue-50 rounded-lg">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {selectedCounselor.avatar ? (
                    <img 
                      src={selectedCounselor.avatar} 
                      alt={getCounselorFullName(selectedCounselor)}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    `${selectedCounselor.firstName?.charAt(0)}${selectedCounselor.lastName?.charAt(0)}` || 'C'
                  )}
                </div>
                <div>
                  <div className="font-medium">{getCounselorFullName(selectedCounselor)}</div>
                  <div className="text-sm text-gray-600">{getCounselorSpecialization(selectedCounselor)}</div>
                </div>
              </div>

              {loadingSlots ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="animate-pulse h-12 bg-gray-200 rounded"></div>
                  ))}
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No available slots</p>
                  <p className="text-sm">Please try another counselor or check back later</p>
                  {/* Debug info */}
                  {availability && renderAvailabilityDebug()}
                </div>
              ) : (
                <>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                  {availableSlots.map((slot, index) => (
  <button
    key={index}
    onClick={() => handleSlotSelect(slot)}
    className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
  >
    <div className="flex items-center gap-2">
      <Calendar className="w-4 h-4 text-gray-400" />
      <span className="font-medium">
        {slot.displayDate} {/* Shows like "Mon, Nov 13" */}
      </span>
    </div>
    <div className="flex items-center gap-2 text-sm text-gray-600">
      <Clock className="w-3 h-3" />
      <span>
        {slot.displayTime} {/* Shows like "6:30 AM - 7:00 AM" */}
      </span>
    </div>
    <div className="text-xs text-gray-500 mt-1">
      {slot.dayName} {/* Shows like "Monday" */}
    </div>
  </button>
))}
                  </div>
                  
                  {/* Show availability summary */}
                  {availability && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-sm text-green-800">
                        <strong>Available Schedule:</strong> {availability.weekly.filter(day => day.startMin < day.endMin).length} days per week
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Step 3: Confirm Booking */}
          {step === 3 && selectedCounselor && selectedSlot && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <button 
                  onClick={() => setStep(2)}
                  className="text-blue-600 hover:text-blue-700 text-sm"
                >
                  ← Back
                </button>
                <h4 className="font-medium text-gray-900">Confirm Booking</h4>
              </div>

              {/* Session Details */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {selectedCounselor.avatar ? (
                      <img 
                        src={selectedCounselor.avatar} 
                        alt={getCounselorFullName(selectedCounselor)}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      `${selectedCounselor.firstName?.charAt(0)}${selectedCounselor.lastName?.charAt(0)}` || 'C'
                    )}
                  </div>
                  <div>
                    <div className="font-medium">{getCounselorFullName(selectedCounselor)}</div>
                    <div className="text-sm text-gray-500">{getCounselorSpecialization(selectedCounselor)}</div>
                    {selectedCounselor.hourlyRate && (
                      <div className="text-sm font-medium text-green-600">
                        {formatCurrency(selectedCounselor.hourlyRate)}/hour
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>
                      {new Date(selectedSlot.start).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>
                      {new Date(selectedSlot.start).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })} - {new Date(selectedSlot.end).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Session Topic
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="What would you like to discuss?"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleClose}
                  className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateBooking}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookSessionModal;