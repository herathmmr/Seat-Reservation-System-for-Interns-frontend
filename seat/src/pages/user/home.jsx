import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const SeatSelection = () => {
  const [seats, setSeats] = useState({});
  const [selectedSeats, setSelectedSeats] = useState(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const navigate = useNavigate();

  // Configure axios base URL (adjust this to match your backend)
  const API_BASE_URL = 'http://localhost:3004/api'; // Change this to your backend URL

  // Create axios instance with default config
  const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      // Add your authentication token here
      'Authorization': `Bearer ${localStorage.getItem('token')}` // Adjust based on your auth method
    }
  });

  // Add response interceptor for global error handling
  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 403) {
        alert('Access denied. Please login.');
        navigate('/login');
      }
      return Promise.reject(error);
    }
  );

  // Fetch all seats from backend
  const fetchSeats = async () => {
    try {
      const response = await apiClient.get('/seats');
      
      // Convert array to object with seatNumber as key
      const seatsObject = {};
      response.data.forEach(seat => {
        seatsObject[seat.seatNumber] = seat;
      });
      
      setSeats(seatsObject);
    } catch (error) {
      console.error('Failed to fetch seats:', error);
      if (error.response?.status === 403) {
        navigate('/login');
      } else {
        alert('Failed to load seats. Please try again.');
      }
    } finally {
      setIsInitialLoading(false);
    }
  };

  // Load seats when component mounts
  useEffect(() => {
    fetchSeats();
  }, []);

  const handleSeatClick = (seatNumber) => {
    const seat = seats[seatNumber];
    
    // Can only select available seats
    if (!seat || !seat.availability) {
      return;
    }

    const newSelectedSeats = new Set(selectedSeats);
    
    if (newSelectedSeats.has(seatNumber)) {
      newSelectedSeats.delete(seatNumber);
    } else {
      newSelectedSeats.add(seatNumber);
    }
    
    setSelectedSeats(newSelectedSeats);
  };

  const getSeatClassName = (seatNumber) => {
    const seat = seats[seatNumber];
    const baseClasses = "w-10 h-10 border-2 rounded flex items-center justify-center text-xs font-bold transition-all duration-200";
    
    // If seat doesn't exist in data, show as unavailable
    if (!seat) {
      return `${baseClasses} bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed`;
    }
    
    if (selectedSeats.has(seatNumber)) {
      return `${baseClasses} bg-blue-500 border-blue-600 text-white cursor-pointer hover:scale-105`;
    }
    
    if (seat.availability) {
      // Available seat
      return `${baseClasses} bg-white border-gray-300 text-gray-700 cursor-pointer hover:bg-gray-100 hover:scale-105`;
    } else {
      // Booked seat - RED COLOR
      return `${baseClasses} bg-red-500 border-red-600 text-white cursor-not-allowed`;
    }
  };

  // Book selected seats using your BookSeat API
  const bookSeats = async (selectedSeatNumbers) => {
    setIsLoading(true);
    
    try {
      // Book seats sequentially to avoid race conditions
      const results = [];
      for (const seatNumber of selectedSeatNumbers) {
        try {
          const response = await apiClient.put(`/seats/${seatNumber}/book`, {
            // Add any additional data you want to update
            // The availability will be set to false in your backend
          });
          
          if (response.data.message !== 'booked') {
            throw new Error(response.data.message || `Failed to book seat ${seatNumber}`);
          }
          
          results.push({ seatNumber, success: true, message: response.data.message });
        } catch (error) {
          console.error(`Failed to book seat ${seatNumber}:`, error);
          results.push({ 
            seatNumber, 
            success: false, 
            message: error.response?.data?.message || error.message 
          });
        }
      }
      
      // Check if all bookings were successful
      const successfulBookings = results.filter(r => r.success);
      const failedBookings = results.filter(r => !r.success);
      
      if (successfulBookings.length > 0) {
        alert(`Successfully booked ${successfulBookings.length} seat(s): ${successfulBookings.map(r => r.seatNumber).join(', ')}`);
      }
      
      if (failedBookings.length > 0) {
        alert(`Failed to book ${failedBookings.length} seat(s): ${failedBookings.map(r => `${r.seatNumber} (${r.message})`).join(', ')}`);
      }
      
      // Clear selected seats
      setSelectedSeats(new Set());
      
      // Refresh seats data to show updated status
      await fetchSeats();
      
    } catch (error) {
      console.error('Booking failed:', error);
      
      if (error.response?.status === 403) {
        alert('Access denied. Please login to book seats.');
        navigate('/login');
      } else {
        alert(`Booking failed: ${error.response?.data?.message || error.message}`);
      }
      
      // Refresh seats data to get current status
      await fetchSeats();
    } finally {
      setIsLoading(false);
    }
  };

  const handleProceed = () => {
    if (selectedSeats.size > 0) {
      const selectedSeatNumbers = Array.from(selectedSeats);
      const confirmation = window.confirm(
        `Are you sure you want to book these seats?\n${selectedSeatNumbers.join(', ')}\n\nThis action cannot be undone.`
      );
      
      if (confirmation) {
        bookSeats(selectedSeatNumbers);
      }
    } else {
      alert('Please select at least one seat to proceed.');
    }
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleGoToMyBookings = () => {
    navigate('/my-bookings');
  };

  // Create rows of seats (10 seats per row for 100 seats = 10 rows)
  const renderSeats = () => {
    const rows = [];
    const seatsPerRow = 10;
    
    for (let row = 0; row < 10; row++) {
      const seatRow = [];
      for (let col = 0; col < seatsPerRow; col++) {
        const seatIndex = row * seatsPerRow + col + 1;
        const seatNumber = seatIndex.toString().padStart(2, '0');
        const seat = seats[seatNumber];
        
        seatRow.push(
          <div
            key={seatNumber}
            className={getSeatClassName(seatNumber)}
            onClick={() => handleSeatClick(seatNumber)}
            title={seat ? `Seat ${seatNumber} - ${seat.location} - ${seat.availability ? 'Available' : 'Booked'}` : `Seat ${seatNumber} - Not Available`}
          >
            {seatNumber}
          </div>
        );
      }
      
      rows.push(
        <div key={row} className="flex gap-2 justify-center mb-2">
          {seatRow}
        </div>
      );
    }
    
    return rows;
  };

  const availableSeatsCount = Object.values(seats).filter(seat => seat.availability).length;
  const bookedSeatsCount = Object.values(seats).filter(seat => !seat.availability).length;

  if (isInitialLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Loading seats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
      {/* Header with Navigation */}
      <div className="text-center mb-6">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={handleBackToHome}
            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors duration-200"
          >
            ← Back to Home
          </button>
          <button
            onClick={handleGoToMyBookings}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors duration-200"
          >
            My Bookings
          </button>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Seat Selection</h1>
        <p className="text-gray-600">Choose your seats and book them</p>
      </div>

      {/* Legend */}
      <div className="mb-8 bg-white p-4 rounded-lg shadow-md">
        <div className="flex flex-wrap gap-6 justify-center items-center">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-gray-300 bg-white rounded"></div>
            <span className="text-sm">Available Seats ({availableSeatsCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm">Booked Seats ({bookedSeatsCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm">Selected ({selectedSeats.size})</span>
          </div>
        </div>
      </div>

      {/* Screen/Stage indicator */}
      <div className="text-center mb-8">
        <div className="inline-block bg-gray-800 text-white px-8 py-2 rounded-full">
          SCREEN / STAGE
        </div>
      </div>

      {/* Seat Map */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="seat-map">
          {renderSeats()}
        </div>
      </div>

      {/* Selection Summary and Book Button */}
      <div className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center">
        <div className="text-lg">
          Selected Seats: <span className="font-bold text-blue-600">{selectedSeats.size}</span>
          {selectedSeats.size > 0 && (
            <span className="ml-2 text-sm text-gray-600">
              ({Array.from(selectedSeats).sort().join(', ')})
            </span>
          )}
        </div>
        <button
          onClick={handleProceed}
          disabled={selectedSeats.size === 0 || isLoading}
          className={`px-8 py-2 rounded-lg font-semibold transition-colors duration-200 ${
            selectedSeats.size === 0 || isLoading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-orange-500 hover:bg-orange-600 text-white'
          }`}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Booking...
            </div>
          ) : (
            'Book Seats'
          )}
        </button>
      </div>

      {/* Seat Statistics */}
      <div className="mt-4 bg-white p-4 rounded-lg shadow-md">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-green-600">{availableSeatsCount}</div>
            <div className="text-sm text-gray-600">Available</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-600">{bookedSeatsCount}</div>
            <div className="text-sm text-gray-600">Booked</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">{selectedSeats.size}</div>
            <div className="text-sm text-gray-600">Selected</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex justify-center gap-4">
        <button
          onClick={fetchSeats}
          className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors duration-200"
        >
          Refresh Seats
        </button>
        <button
          onClick={() => setSelectedSeats(new Set())}
          disabled={selectedSeats.size === 0}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            selectedSeats.size === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-red-500 hover:bg-red-600 text-white'
          }`}
        >
          Clear Selection
        </button>
      </div>
    </div>
  );
};

export default SeatSelection;