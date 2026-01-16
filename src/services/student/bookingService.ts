    // services/student/bookingService.ts
    import { 
        Booking, 
        BookingsResponse, 
        SearchSlotsParams, 
        CreateBookingParams, 
        SlotsResponse,
        Counselor,
        Availability
    } from '../../types/booking';
    import { api } from '../../utils/axiosInstance';
    
    export const bookingsService = {
        // Search availability slots
        searchSlots: (data: SearchSlotsParams): Promise<{ data: SlotsResponse }> => 
        api.post('/v1/bookings/availability/search', data),
        
        // Create a booking
        createBooking: (data: CreateBookingParams): Promise<{ data: Booking }> => 
        api.post('/v1/bookings', data),
        
        // Get student's bookings
        getMyBookings: (): Promise<{ data: BookingsResponse }> => 
        api.get('/v1/bookings/me'),
        
        // Cancel booking
        cancelBooking: (id: string): Promise<{ data: Booking }> => 
        api.post(`/v1/bookings/${id}/cancel`),
        
        // Get booking by ID
        getBookingById: (id: string): Promise<{ data: Booking }> => 
        api.get(`/v1/bookings/${id}`),
    };
    
    export const counselorsService = {
        // Get all counselors
        getCounselors: (): Promise<{ data: Counselor[] }> => 
        api.get('/v1/public/counselors'),
        
        // Get counselor by ID
        getCounselorById: (id: string): Promise<{ data: Counselor }> => 
        api.get(`/v1/public/counselors/${id}`),
    };
    
    export const availabilityService = {
        // Get counselor availability
        getAvailability: (counselorId: string): Promise<{ data: Availability }> => 
        api.get(`/v1/availability/counselor/${counselorId}`),
    };