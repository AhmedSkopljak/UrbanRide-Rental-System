import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import CarsFilterPanel from '../components/cars/CarsFilterPanel.jsx'; // <-- adjust path if needed

vi.mock('../components/cars/PriceRangeSlider.jsx', () => ({
    default: ({ minValue, maxValue, onChange }) => (
        <div data-testid="price-slider">
            <span>
                {minValue}-{maxValue}
            </span>
            <button type="button" onClick={() => onChange(50, 200)}>
                Change Price
            </button>
        </div>
    ),
}));

describe('CarsFilterPanel', () => {
    const defaultProps = {
        filters: {
            location: '',
            brand: '',
            category: '',
            fuel: '',
            transmission: '',
            minSeats: '',
            minPrice: 30,
            maxPrice: 300,
            onlyDiscounted: false,
        },
        onFilterChange: vi.fn(),
        onPriceRangeChange: vi.fn(),
        priceBounds: { min: 30, max: 300 },
        filterOptions: {
            locations: ['Sarajevo', 'Mostar'],
            brands: ['BMW', 'Audi'],
            categories: ['SUV', 'Sedan'],
            fuels: ['Petrol', 'Diesel'],
            transmissions: ['Automatic', 'Manual'],
            seats: [4, 5, 7],
        },
        activeFilterCount: 0,
        onResetFilters: vi.fn(),
        onClose: vi.fn(),
        matchingCount: 5,
        currency: '$',
        isLocationLocked: false,
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders matching count in plural and hides Reset button when activeFilterCount is 0', () => {
        render(<CarsFilterPanel {...defaultProps} />);

        expect(screen.getByText('5')).toBeInTheDocument();
        expect(screen.getByText(/vehicles match your criteria/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Show 5 Cars' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Reset/i })).not.toBeInTheDocument();
    });

    it('uses singular wording when matchingCount is 1', () => {
        render(<CarsFilterPanel {...defaultProps} matchingCount={1} />);

        expect(screen.getByText(/vehicle match your criteria/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Show 1 Car' })).toBeInTheDocument();
    });

    it('shows Reset button when activeFilterCount > 0 and triggers onResetFilters on click', () => {
        render(<CarsFilterPanel {...defaultProps} activeFilterCount={2} />);

        const resetBtn = screen.getByRole('button', { name: 'Reset (2)' });
        expect(resetBtn).toBeInTheDocument();

        fireEvent.click(resetBtn);
        expect(defaultProps.onResetFilters).toHaveBeenCalledTimes(1);
    });

    it('calls onFilterChange when selecting brand and minimum seats', () => {
        render(<CarsFilterPanel {...defaultProps} />);

        const brandSelect = screen.getByDisplayValue('All Brands');
        fireEvent.change(brandSelect, { target: { value: 'BMW' } });
        expect(defaultProps.onFilterChange).toHaveBeenCalledWith('brand', 'BMW');

        const seatsSelect = screen.getByDisplayValue('Any Capacity');
        fireEvent.change(seatsSelect, { target: { value: '5' } });
        expect(defaultProps.onFilterChange).toHaveBeenCalledWith('minSeats', '5');
    });

    it('disables the City select when isLocationLocked is true', () => {
        render(<CarsFilterPanel {...defaultProps} isLocationLocked={true} />);

        const citySelect = screen.getByDisplayValue('All Cities');
        expect(citySelect).toBeDisabled();
    });

    it('calls onFilterChange with true when toggling "Discounted only" checkbox', () => {
        render(<CarsFilterPanel {...defaultProps} />);

        const checkbox = screen.getByRole('checkbox');
        fireEvent.click(checkbox);

        expect(defaultProps.onFilterChange).toHaveBeenCalledWith('onlyDiscounted', true);
    });

    it('calls onPriceRangeChange when price slider triggers change', () => {
        render(<CarsFilterPanel {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'Change Price' }));
        expect(defaultProps.onPriceRangeChange).toHaveBeenCalledWith(50, 200);
    });

    it('calls onClose when clicking either the close icon button or the Show Cars button', () => {
        render(<CarsFilterPanel {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'Close filters' }));
        fireEvent.click(screen.getByRole('button', { name: 'Show 5 Cars' }));

        expect(defaultProps.onClose).toHaveBeenCalledTimes(2);
    });
});