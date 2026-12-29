import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import CarCard from '../components/CarCard.jsx';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

describe('CarCard', () => {
    const baseCar = {
        id: 42,
        brand: 'BMW',
        model: 'M4',
        year: 2024,
        category: 'Coupe',
        location: 'Sarajevo',
        transmission: 'Automatic',
        fuelType: 'Petrol',
        seatingCapacity: 4,
        pricePerDay: 100,
        discountPercentage: 0,
        isAvailable: true,
        image: 'https://ik.imagekit.io/urbanride/cars/bmw-m4.jpg',
        averageRating: 0,
        totalReviews: 0,
    };

    beforeEach(() => {
        mockNavigate.mockClear();
        window.scrollTo = vi.fn();
    });

    it('renders car details and base price without discount badge or ratings when none exist', () => {
        render(<CarCard car={baseCar} />);

        expect(screen.getByText('BMW M4')).toBeInTheDocument();
        expect(screen.getByText('2024 · Coupe · Sarajevo')).toBeInTheDocument();
        expect(screen.getByText(/100\.00/)).toBeInTheDocument();
        expect(screen.queryByText('Unavailable')).not.toBeInTheDocument();
        expect(screen.queryByText(/-\d+%/)).not.toBeInTheDocument();
        expect(screen.queryByText('(0)')).not.toBeInTheDocument();
    });

    it('shows discount badge and crossed-out base price when car has a discount', () => {
        render(<CarCard car={{ ...baseCar, discountPercentage: 20 }} />);

        expect(screen.getByText('-20%')).toBeInTheDocument();
        expect(screen.getByText(/100\.00/)).toHaveClass('line-through');
        expect(screen.getByText(/80\.00/)).toBeInTheDocument();
    });

    it('shows Unavailable badge instead of discount badge when car is unavailable', () => {
        render(<CarCard car={{ ...baseCar, isAvailable: false, discountPercentage: 20 }} />);

        expect(screen.getByText('Unavailable')).toBeInTheDocument();
        expect(screen.queryByText('-20%')).not.toBeInTheDocument();
    });

    it('displays rating and review count when totalReviews is greater than 0', () => {
        render(<CarCard car={{ ...baseCar, averageRating: 4.85, totalReviews: 12 }} />);

        expect(screen.getByText('4.8')).toBeInTheDocument();
        expect(screen.getByText('(12)')).toBeInTheDocument();
    });

    it('appends ImageKit optimization parameters to the image URL', () => {
        render(<CarCard car={baseCar} />);

        const img = screen.getByAltText('BMW M4');
        expect(img).toHaveAttribute(
            'src',
            'https://ik.imagekit.io/urbanride/cars/bmw-m4.jpg?tr=w-600,q-75,f-auto'
        );
    });

    it('navigates to car details and scrolls to top when clicked', () => {
        render(<CarCard car={baseCar} />);

        fireEvent.click(screen.getByText('BMW M4'));

        expect(mockNavigate).toHaveBeenCalledWith('/car-details/42');
        expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    });
});