import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import BookingSidebar from '../components/car-details/BookingSidebar.jsx'; // <-- adjust path if needed

const mockNavigate = vi.fn();
const mockAxiosGet = vi.fn();
const mockAxiosPost = vi.fn();
const mockSetShowLogin = vi.fn();
const mockToastError = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

vi.mock('react-hot-toast', () => {
    const toastFn = vi.fn();
    toastFn.error = (...args) => mockToastError(...args);
    toastFn.success = vi.fn();
    return { toast: toastFn };
});

vi.mock('../components/car-details/BookingTermsModal.jsx', () => ({
    default: ({ isOpen, onConfirm }) =>
        isOpen ? (
            <div data-testid="terms-modal">
                <button type="button" onClick={onConfirm}>
                    Confirm Terms
                </button>
            </div>
        ) : null,
}));

let mockContextValue;

vi.mock('../context/AppContext.jsx', () => ({
    useAppContext: () => mockContextValue,
}));

describe('BookingSidebar', () => {
    const baseCar = {
        id: 10,
        brand: 'Audi',
        model: 'A4',
        pricePerDay: 100,
        discountPercentage: 0,
        isAvailable: true,
    };

    const verifiedUser = {
        phoneNumber: '+38761123456',
        dateOfBirth: '1995-05-15T00:00:00',
        driverLicenseNumber: 'AB123456',
        licenseExpiryDate: '2030-12-31T00:00:00',
        driverLicenseImageUrl: 'https://cdn.example.com/license.jpg',
        verificationStatus: 'Verified',
    };

    beforeEach(() => {
        vi.clearAllMocks();
        window.scrollTo = vi.fn();
        mockAxiosGet.mockResolvedValue({ data: { bookedDates: [] } });

        mockContextValue = {
            axios: { get: mockAxiosGet, post: mockAxiosPost },
            currency: '$',
            token: 'fake-jwt-token',
            user: verifiedUser,
            setShowLogin: mockSetShowLogin,
        };
    });

    it('disables submit button when no dates are selected and shows "Select Pickup Date"', async () => {
        render(<BookingSidebar car={baseCar} carId={10} />);

        await waitFor(() => {
            expect(mockAxiosGet).toHaveBeenCalledWith('/api/Reservation/booked-dates/10');
        });

        const submitBtn = screen.getByRole('button', { name: /Select Pickup Date/i });
        expect(submitBtn).toBeDisabled();
    });

    it('shows Unavailable button and hides quick duration chips when car is unavailable', async () => {
        render(<BookingSidebar car={{ ...baseCar, isAvailable: false }} carId={10} />);

        await waitFor(() => {
            expect(mockAxiosGet).toHaveBeenCalled();
        });

        expect(screen.getByRole('button', { name: 'Unavailable' })).toBeDisabled();
        expect(screen.queryByRole('button', { name: '14d (-10%)' })).not.toBeInTheDocument();
    });

    it('applies 14-day quick duration preset, displays 10% discount breakdown, and enables booking', async () => {
        render(<BookingSidebar car={baseCar} carId={10} />);

        await waitFor(() => {
            expect(screen.queryByText('Checking availability...')).not.toBeInTheDocument();
        });

        fireEvent.click(screen.getByRole('button', { name: '14d (-10%)' }));

        // 14 days * $100 = $1400, minus 10% ($140) = $1260.00
        expect(screen.getByText(/Extended \(14\+ days, -10%\)/i)).toBeInTheDocument();
        expect(screen.getByText('-$140.00')).toBeInTheDocument();
        expect(screen.getByText('$1260.00')).toBeInTheDocument();
        expect(screen.getByText('You save $140.00')).toBeInTheDocument();

        const submitBtn = screen.getByRole('button', { name: 'Book This Car' });
        expect(submitBtn).not.toBeDisabled();
    });

    it('shows pending verification alert and disables booking when driver is pending approval', async () => {
        mockContextValue.user = {
            ...verifiedUser,
            verificationStatus: 'Pending',
        };

        render(<BookingSidebar car={baseCar} carId={10} />);

        await waitFor(() => {
            expect(screen.queryByText('Checking availability...')).not.toBeInTheDocument();
        });

        expect(
            screen.getByText(/currently pending admin approval/i)
        ).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: '3 days' }));

        const submitBtn = screen.getByRole('button', { name: 'Book This Car' });
        expect(submitBtn).toBeDisabled();

        fireEvent.click(screen.getByRole('button', { name: /View Verification Status/i }));
        expect(mockNavigate).toHaveBeenCalledWith('/profile');
    });

    it('blocks quick duration preset with toast error when range overlaps with booked dates', async () => {
        const today = new Date();
        const bookedDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        const bookedStr = `${bookedDay.getFullYear()}-${String(bookedDay.getMonth() + 1).padStart(2, '0')}-${String(bookedDay.getDate()).padStart(2, '0')}`;

        mockAxiosGet.mockResolvedValue({
            data: {
                bookedDates: [{ pickupDate: bookedStr, returnDate: bookedStr }],
            },
        });

        render(<BookingSidebar car={baseCar} carId={10} />);

        await waitFor(() => {
            expect(screen.queryByText('Checking availability...')).not.toBeInTheDocument();
        });

        fireEvent.click(screen.getByRole('button', { name: '3 days' }));

        expect(mockToastError).toHaveBeenCalledWith(
            expect.stringContaining('Cannot apply 3-day preset')
        );
        expect(screen.getByRole('button', { name: /Select Pickup Date/i })).toBeDisabled();
    });

    it('opens terms modal when clicking Book This Car with valid dates and verified driver', async () => {
        render(<BookingSidebar car={baseCar} carId={10} />);

        await waitFor(() => {
            expect(screen.queryByText('Checking availability...')).not.toBeInTheDocument();
        });

        fireEvent.click(screen.getByRole('button', { name: '1 week' }));
        fireEvent.click(screen.getByRole('button', { name: 'Book This Car' }));

        expect(screen.getByTestId('terms-modal')).toBeInTheDocument();
    });
});