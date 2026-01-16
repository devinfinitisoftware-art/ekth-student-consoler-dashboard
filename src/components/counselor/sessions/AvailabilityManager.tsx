// components/AvailabilityManager.tsx
import React, { useState, useEffect } from 'react';
import { FiClock, FiSave, FiPlus, FiTrash2, FiRefreshCw } from 'react-icons/fi';
import { useAvailability, type AvailabilityData, type WeeklySlot } from '../hooks/useAvailability';
import { 
  minutesToTimeString, 
  timeStringToMinutes, 
  generateTimeOptions, 
  getDayOfWeekName
} from '../../../utils/timeUtils';
import { showSuccessToast } from '../../../utils/toastConfig';
import { ToastContainer } from 'react-toastify';

// Backend uses 1-7 for Monday-Sunday
const DAYS_OF_WEEK = [
  { dow: 1, name: 'Monday' },
  { dow: 2, name: 'Tuesday' },
  { dow: 3, name: 'Wednesday' },
  { dow: 4, name: 'Thursday' },
  { dow: 5, name: 'Friday' },
  { dow: 6, name: 'Saturday' },
  { dow: 7, name: 'Sunday' },
];

const TIME_OPTIONS = generateTimeOptions(15);

const AvailabilityManager: React.FC = () => {
  const { 
    loading, 
    error, 
    myAvailability,
    getMyAvailability, 
    upsertMyAvailability, 
  } = useAvailability();
  
  const [availability, setAvailability] = useState<AvailabilityData>({
    weekly: [],
    slotSizeMin: 60,
  });

  // Load current availability when component mounts
  useEffect(() => {
    const loadCurrentAvailability = async () => {
      try {
        await getMyAvailability();
      } catch (err) {
        console.log('No existing availability found');
      }
    };
    
    loadCurrentAvailability();
  }, [getMyAvailability]);

  // Update form when myAvailability changes
  useEffect(() => {
    if (myAvailability) {
      setAvailability({
        weekly: myAvailability.weekly || [],
        slotSizeMin: myAvailability.slotSizeMin || 60,
      });
    }
  }, [myAvailability]);

  const handleSlotSizeChange = (minutes: number) => {
    setAvailability(prev => ({
      ...prev,
      slotSizeMin: minutes
    }));
  };

  const addTimeSlot = (dow: number) => {
    const newSlot: WeeklySlot = {
      dow,
      startMin: 540, // 9:00 AM
      endMin: 1020, // 5:00 PM
      tz: 'UTC'
    };

    setAvailability(prev => ({
      ...prev,
      weekly: [...prev.weekly, newSlot]
    }));
  };

  const removeTimeSlot = (index: number) => {
    setAvailability(prev => ({
      ...prev,
      weekly: prev.weekly.filter((_, i) => i !== index)
    }));
  };

  const updateTimeSlotTime = (index: number, field: 'startMin' | 'endMin', timeString: string) => {
    const minutes = timeStringToMinutes(timeString);
    setAvailability(prev => ({
      ...prev,
      weekly: prev.weekly.map((slot, i) => 
        i === index ? { ...slot, [field]: minutes } : slot
      )
    }));
  };

  const handleSave = async () => {
    try {
      await upsertMyAvailability(availability);
      showSuccessToast('Availability updated successfully!');
    } catch (err) {
      // Error is handled in the hook
    }
  };

  const handleRefresh = async () => {
    try {
      await getMyAvailability();
      showSuccessToast('Availability refreshed!');
    } catch (err) {
      // Error is handled in the hook
    }
  };

  // Group slots by day for better organization
  const slotsByDay = DAYS_OF_WEEK.map(day => ({
    ...day,
    slots: availability.weekly.filter(slot => slot.dow === day.dow)
  }));

  // Show loading state for initial load
  if (loading && !myAvailability) {
    return (
      <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row items-center justify-center py-8 sm:py-12 gap-3">
          <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-blue-600"></div>
          <span className="text-sm sm:text-base text-gray-600">Loading your availability...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 mx-auto max-w-full">
      <ToastContainer/>
      
      {/* Header with refresh button */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <div className="flex-1 min-w-0">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">My Availability Schedule</h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Set your weekly available time slots for appointments
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 w-full sm:w-auto"
        >
          <FiRefreshCw className={`w-3 h-3 sm:w-4 sm:h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-6 p-3 sm:p-4 text-xs sm:text-sm text-red-700 bg-red-100 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      <div className="space-y-4 sm:space-y-6">
        {/* Slot Size Configuration */}
        <div className="p-3 sm:p-4 bg-gray-50 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Session Duration
          </label>
          <select
            value={availability.slotSizeMin}
            onChange={(e) => handleSlotSizeChange(Number(e.target.value))}
            className="w-full sm:w-48 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            <option value={30}>30 minutes</option>
            <option value={45}>45 minutes</option>
            <option value={60}>60 minutes</option>
            <option value={90}>90 minutes</option>
            <option value={120}>120 minutes</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            This determines how long each booking session will be
          </p>
        </div>

        {/* Weekly Availability */}
        <div className="space-y-3 sm:space-y-4">
          {slotsByDay.map((day) => (
            <div key={day.dow} className="p-3 sm:p-4 border border-gray-200 rounded-lg">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 mb-3 sm:mb-4">
                <h3 className="font-medium text-gray-900 text-base sm:text-lg">
                  {day.name}
                </h3>
                <button
                  onClick={() => addTimeSlot(day.dow)}
                  className="flex items-center justify-center gap-1 sm:gap-2 px-3 py-2 text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors w-full sm:w-auto"
                >
                  <FiPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                  Add Time Slot
                </button>
              </div>

              {day.slots.length === 0 ? (
                <p className="text-xs sm:text-sm text-gray-500 italic p-2 text-center sm:text-left">
                  No availability set for {day.name}
                </p>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  {day.slots.map((slot, slotIndex) => {
                    const globalIndex = availability.weekly.findIndex(s => s === slot);
                    return (
                      <div key={globalIndex} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-3 bg-white border border-gray-200 rounded-lg">
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                          <div className="w-full">
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              Start Time
                            </label>
                            <select
                              value={minutesToTimeString(slot.startMin)}
                              onChange={(e) => updateTimeSlotTime(globalIndex, 'startMin', e.target.value)}
                              className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded text-xs sm:text-sm focus:ring-2 focus:ring-blue-500"
                            >
                              {TIME_OPTIONS.map(time => (
                                <option key={time} value={time}>{time}</option>
                              ))}
                            </select>
                          </div>
                          <div className="w-full">
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              End Time
                            </label>
                            <select
                              value={minutesToTimeString(slot.endMin)}
                              onChange={(e) => updateTimeSlotTime(globalIndex, 'endMin', e.target.value)}
                              className="w-full px-2 sm:px-3 py-2 border border-gray-300 rounded text-xs sm:text-sm focus:ring-2 focus:ring-blue-500"
                            >
                              {TIME_OPTIONS.map(time => (
                                <option key={time} value={time}>{time}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <button
                          onClick={() => removeTimeSlot(globalIndex)}
                          className="flex items-center justify-center gap-1 sm:gap-2 px-3 py-2 text-xs sm:text-sm text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded transition-colors w-full sm:w-auto mt-2 sm:mt-0"
                        >
                          <FiTrash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
          <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
            <div>
              <div className="text-lg sm:text-2xl font-bold text-blue-900">
                {availability.weekly.length}
              </div>
              <div className="text-xs sm:text-sm text-blue-700">Total Slots</div>
            </div>
            <div>
              <div className="text-lg sm:text-2xl font-bold text-blue-900">
                {new Set(availability.weekly.map(slot => slot.dow)).size}
              </div>
              <div className="text-xs sm:text-sm text-blue-700">Active Days</div>
            </div>
            <div>
              <div className="text-lg sm:text-2xl font-bold text-blue-900">
                {availability.slotSizeMin} min
              </div>
              <div className="text-xs sm:text-sm text-blue-700">Session</div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-3 sm:pt-4">
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 w-full sm:w-auto"
          >
            <FiSave className="w-4 h-4" />
            {loading ? 'Saving...' : 'Save Availability'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityManager;