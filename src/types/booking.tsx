export interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
  }
  
  export interface Counselor {
    _id: string;
    email: string;
    firstName: string;
    lastName: string;
    bio?: string;
    subjects?: string[];
    topPlacedColleges?: string[];
    certificationsAwards?: string[];
    specializedServices?: string[];
    ratingAvg?: number;
    ratingCount?: number;
    hourlyRate?: number;
    degree?: string;
    avatar?: string;
    // Add any other fields from your API response
  }
  
  // Helper function to get full name
  export const getCounselorFullName = (counselor: Counselor): string => {
    return `${counselor.firstName} ${counselor.lastName}`;
  };
  
  // Helper function to get display name for specialization
  export const getCounselorSpecialization = (counselor: Counselor): string => {
    return counselor.subjects?.join(', ') || 'General Counseling';
  };
  
  export interface Booking {
    _id: string;
    studentId: string | User;
    counselorId: string | Counselor;
    topic?: string;
    start: string;
    end: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    zoomJoinUrl?: string;
    price?: number;
    createdAt: string;
    updatedAt: string;
  }
  
  export interface BookingsResponse {
    items: Booking[];
    total?: number;
    page?: number;
    totalPages?: number;
  }
  
  export interface SearchSlotsParams {
    counselorId: string;
    from: string;
    to: string;
    slotSizeMin?: number;
  }
  
  export interface CreateBookingParams {
    counselorId: string;
    start: string;
    end: string;
    topic?: string;
  }
  
  export interface Slot {
   
      start: string;
      end: string;
      displayDate?: string;
      displayTime?: string;
      dayName?: string;
    
  }
  
  export interface SlotsResponse {
    slots: Slot[];
  }
  
  export interface Availability {
    _id: string;
    counselorId: string;
    weekly: {
      endMin: any;
      startMin: any;
      dow: number;
      day: number;
      slots: { start: string; end: string }[];
    }[];
    slotSizeMin: number;
  }