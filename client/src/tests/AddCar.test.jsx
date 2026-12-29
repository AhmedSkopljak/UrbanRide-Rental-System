import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import AddCar from '../pages/admin/AddCar.jsx';

const mockAxiosPost = vi.fn();
const mockFetchCars = vi.fn();
const mockToast = vi.fn();
const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();

vi.mock('react-hot-toast', () => {
    const fn = (...args) => mockToast(...args);
    fn.error = (...args) => mockToastError(...args);
    fn.success = (...args) => mockToastSuccess(...args);
    return { toast: fn };
});

vi.mock('../components/admin/Title.jsx', () => ({
    default: ({ title }) => <h1>{title}</h1>,
}));

vi.mock('../assets/assets.js', () => ({
    assets: { upload_icon: 'upload.png', tick_icon: 'tick.png' },
}));

vi.mock('../components/TabbedCarForm.jsx', () => ({
    default: ({ car, onChange, errors, activeTab, imageSlot }) => (
        <div data-testid="tabbed-form" data-active-tab={activeTab}>
            {imageSlot}
            <input
                aria-label="Brand"
                value={car.brand}
                onChange={(e) => onChange('brand', e.target.value)}
            />
            <input
                aria-label="Model"
                value={car.model}
                onChange={(e) => onChange('model', e.target.value)}
            />
            <input
                aria-label="Year"
                value={car.year}
                onChange={(e) => onChange('year', e.target.value)}
            />
            <input
                aria-label="Price"
                value={car.pricePerDay}
                onChange={(e) => onChange('pricePerDay', e.target.value)}
            />
            <input
                aria-label="Category"
                value={car.category}
                onChange={(e) => onChange('category', e.target.value)}
            />
            <input
                aria-label="Transmission"
                value={car.transmission}
                onChange={(e) => onChange('transmission', e.target.value)}
            />
            <input
                aria-label="Fuel"
                value={car.fuelType}
                onChange={(e) => onChange('fuelType', e.target.value)}
            />
            <input
                aria-label="Seats"
                value={car.seatingCapacity}
                onChange={(e) => onChange('seatingCapacity', e.target.value)}
            />
            <input
                aria-label="Location"
                value={car.location}
                onChange={(e) => onChange('location', e.target.value)}
            />
            <textarea
                aria-label="Description"
                value={car.description}
                onChange={(e) => onChange('description', e.target.value)}
            />
            {Object.entries(errors).map(([key, msg]) => (
                <p key={key} data-testid={`error-${key}`}>{msg}</p>
            ))}
        </div>
    ),
}));

vi.mock('../context/AppContext.jsx', () => ({
    useAppContext: () => ({
        axios: { post: mockAxiosPost },
        currency: '$',
        fetchCars: mockFetchCars,
    }),
}));

describe('AddCar', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
        global.URL.revokeObjectURL = vi.fn();
    });

    const fillValidForm = (container) => {
        const mainInput = container.querySelector('#car-image');
        const mainImage = new File(['img'], 'car.jpg', { type: 'image/jpeg' });
        fireEvent.change(mainInput, { target: { files: [mainImage] } });

        fireEvent.change(screen.getByLabelText('Brand'), { target: { value: 'BMW' } });
        fireEvent.change(screen.getByLabelText('Model'), { target: { value: 'X5' } });
        fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2024' } });
        fireEvent.change(screen.getByLabelText('Price'), { target: { value: '150' } });
        fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'SUV' } });
        fireEvent.change(screen.getByLabelText('Transmission'), { target: { value: 'Automatic' } });
        fireEvent.change(screen.getByLabelText('Fuel'), { target: { value: 'Diesel' } });
        fireEvent.change(screen.getByLabelText('Seats'), { target: { value: '5' } });
        fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Sarajevo' } });
        fireEvent.change(screen.getByLabelText('Description'), {
            target: { value: 'Spacious luxury SUV in excellent condition.' },
        });
    };

    it('shows validation errors and switches back to general tab when submitting an empty form', () => {
        render(<AddCar />);

        fireEvent.click(screen.getByRole('button', { name: 'Next →' }));
        expect(screen.getByTestId('tabbed-form')).toHaveAttribute('data-active-tab', 'specs');

        fireEvent.click(screen.getByRole('button', { name: 'List Your Car' }));

        expect(screen.getByTestId('error-image')).toHaveTextContent('Vehicle photo is required.');
        expect(screen.getByTestId('error-brand')).toHaveTextContent('Brand is required.');
        expect(screen.getByTestId('tabbed-form')).toHaveAttribute('data-active-tab', 'general');
        expect(mockAxiosPost).not.toHaveBeenCalled();
    });

    it('navigates between general, specs, and features tabs using Next and Previous buttons', () => {
        render(<AddCar />);
        const form = screen.getByTestId('tabbed-form');

        expect(form).toHaveAttribute('data-active-tab', 'general');

        fireEvent.click(screen.getByRole('button', { name: 'Next →' }));
        expect(form).toHaveAttribute('data-active-tab', 'specs');

        fireEvent.click(screen.getByRole('button', { name: 'Next →' }));
        expect(form).toHaveAttribute('data-active-tab', 'features');
        expect(screen.queryByRole('button', { name: 'Next →' })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: '← Previous' }));
        expect(form).toHaveAttribute('data-active-tab', 'specs');
    });

    it('rejects invalid gallery image types and enforces max 4 gallery images', () => {
        const { container } = render(<AddCar />);
        const galleryInput = container.querySelector('#car-gallery-images');

        const pdf = new File(['x'], 'doc.pdf', { type: 'application/pdf' });
        fireEvent.change(galleryInput, { target: { files: [pdf] } });
        expect(mockToastError).toHaveBeenCalledWith('"doc.pdf" must be JPG, PNG, or WEBP.');

        const fiveImages = Array.from({ length: 5 }, (_, i) =>
            new File(['img'], `img${i}.png`, { type: 'image/png' })
        );
        fireEvent.change(galleryInput, { target: { files: fiveImages } });

        expect(mockToast).toHaveBeenCalledWith(
            expect.stringContaining('Only the first 4 image(s) were added'),
            expect.any(Object)
        );
        expect(screen.getByText(/\(4\/4\)/)).toBeInTheDocument();
    });

    it('submits FormData successfully, calls fetchCars, and resets the form', async () => {
        mockAxiosPost.mockResolvedValue({ data: { success: true, message: 'Car added!' } });
        mockFetchCars.mockResolvedValue();

        const { container } = render(<AddCar />);
        fillValidForm(container);

        fireEvent.click(screen.getByRole('button', { name: 'List Your Car' }));

        await waitFor(() => {
            expect(mockAxiosPost).toHaveBeenCalledWith(
                '/api/Admin/add-car',
                expect.any(FormData),
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );
            expect(mockFetchCars).toHaveBeenCalledTimes(1);
            expect(mockToastSuccess).toHaveBeenCalledWith('Car added!');
        });

        expect(screen.getByLabelText('Brand')).toHaveValue('');
    });

    it('maps backend validation errors to camelCase field errors on failure', async () => {
        mockAxiosPost.mockRejectedValue({
            response: {
                data: {
                    errors: {
                        Brand: ['Brand is not allowed.'],
                    },
                },
            },
        });

        const { container } = render(<AddCar />);
        fillValidForm(container);

        fireEvent.click(screen.getByRole('button', { name: 'List Your Car' }));

        await waitFor(() => {
            expect(screen.getByTestId('error-brand')).toHaveTextContent('Brand is not allowed.');
        });
    });
});