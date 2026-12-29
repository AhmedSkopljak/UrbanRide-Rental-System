import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import DriverLicenseTab from '../components/profile/DriverLicenseTab.jsx';

const mockAxiosPut = vi.fn();
const mockAxiosPost = vi.fn();
const mockFetchUser = vi.fn();
const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();

vi.mock('react-hot-toast', () => ({
    toast: {
        error: (...args) => mockToastError(...args),
        success: (...args) => mockToastSuccess(...args),
    },
}));

let mockContextValue;

vi.mock('../context/AppContext.jsx', () => ({
    useAppContext: () => mockContextValue,
}));

describe('DriverLicenseTab', () => {
    const baseUser = {
        name: 'Marko Marković',
        phoneNumber: '+38761111222',
        dateOfBirth: '1995-05-15T00:00:00',
        address: 'Zmaja od Bosne 1',
        city: 'Sarajevo',
        country: 'Bosnia and Herzegovina',
        driverLicenseNumber: '04AB12345',
        licenseExpiryDate: '2030-12-31T00:00:00',
        driverLicenseImageUrl: 'https://cdn.example.com/old-license.jpg',
    };

    beforeEach(() => {
        vi.clearAllMocks();
        global.URL.createObjectURL = vi.fn(() => 'blob:mock-preview-url');
        global.URL.revokeObjectURL = vi.fn();

        mockContextValue = {
            user: { ...baseUser },
            token: 'fake-jwt-token',
            axios: { put: mockAxiosPut, post: mockAxiosPost },
            fetchUser: mockFetchUser,
        };
    });

    it('renders user license details and disables submit button when there are no changes', () => {
        render(<DriverLicenseTab />);

        expect(screen.getByPlaceholderText('e.g. 04AB12345')).toHaveValue('04AB12345');
        expect(screen.getByDisplayValue('2030-12-31')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
    });

    it('rejects unsupported file formats with toast error', () => {
        const { container } = render(<DriverLicenseTab />);
        const fileInput = container.querySelector('input[type="file"]');

        const pdfFile = new File(['dummy'], 'license.pdf', { type: 'application/pdf' });
        fireEvent.change(fileInput, { target: { files: [pdfFile] } });

        expect(mockToastError).toHaveBeenCalledWith(
            'Only JPG, PNG, and WEBP image formats are allowed.'
        );
        expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
    });

    it('rejects image files larger than 5MB', () => {
        const { container } = render(<DriverLicenseTab />);
        const fileInput = container.querySelector('input[type="file"]');

        const largeFile = new File(['x'], 'big.png', { type: 'image/png' });
        Object.defineProperty(largeFile, 'size', { value: 6 * 1024 * 1024 });

        fireEvent.change(fileInput, { target: { files: [largeFile] } });

        expect(mockToastError).toHaveBeenCalledWith('Image size cannot exceed 5MB.');
    });

    it('shows validation error when submitting with an empty license number', () => {
        render(<DriverLicenseTab />);

        const input = screen.getByPlaceholderText('e.g. 04AB12345');
        fireEvent.change(input, { target: { value: '   ' } });
        fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

        expect(mockToastError).toHaveBeenCalledWith(
            "Please enter your driver's license number."
        );
        expect(mockAxiosPut).not.toHaveBeenCalled();
    });

    it('updates profile info without calling upload endpoint when only text fields change', async () => {
        mockAxiosPut.mockResolvedValue({ data: { success: true } });
        mockFetchUser.mockResolvedValue();

        render(<DriverLicenseTab />);

        fireEvent.change(screen.getByPlaceholderText('e.g. 04AB12345'), {
            target: { value: '99XY54321' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

        await waitFor(() => {
            expect(mockAxiosPut).toHaveBeenCalledWith(
                '/api/User/update-profile',
                expect.objectContaining({
                    driverLicenseNumber: '99XY54321',
                    licenseExpiryDate: '2030-12-31',
                })
            );
        });

        expect(mockAxiosPost).not.toHaveBeenCalled();
        expect(mockFetchUser).toHaveBeenCalledWith('fake-jwt-token');
        expect(mockToastSuccess).toHaveBeenCalledWith('License information saved!');
    });

    it('saves profile info and uploads new license photo sequentially when a valid image is selected', async () => {
        mockAxiosPut.mockResolvedValue({ data: { success: true } });
        mockAxiosPost.mockResolvedValue({ data: { success: true } });
        mockFetchUser.mockResolvedValue();

        const { container } = render(<DriverLicenseTab />);
        const fileInput = container.querySelector('input[type="file"]');
        const validImage = new File(['image-bytes'], 'front.jpg', { type: 'image/jpeg' });

        fireEvent.change(fileInput, { target: { files: [validImage] } });

        const submitBtn = screen.getByRole('button', { name: 'Save & Submit for Verification' });
        expect(submitBtn).not.toBeDisabled();

        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(mockAxiosPut).toHaveBeenCalledWith('/api/User/update-profile', expect.any(Object));
            expect(mockAxiosPost).toHaveBeenCalledWith(
                '/api/User/upload-license',
                expect.any(FormData),
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );
            expect(mockFetchUser).toHaveBeenCalledWith('fake-jwt-token');
        });

        expect(mockToastSuccess).toHaveBeenCalledWith(
            'License details and photo submitted for verification!'
        );
    });

    it('shows error and still refreshes user if profile saves but photo upload fails', async () => {
        mockAxiosPut.mockResolvedValue({ data: { success: true } });
        mockAxiosPost.mockResolvedValue({
            data: { success: false, message: 'Cloud storage error' },
        });
        mockFetchUser.mockResolvedValue();

        const { container } = render(<DriverLicenseTab />);
        const fileInput = container.querySelector('input[type="file"]');
        const validImage = new File(['image-bytes'], 'front.png', { type: 'image/png' });

        fireEvent.change(fileInput, { target: { files: [validImage] } });
        fireEvent.click(screen.getByRole('button', { name: 'Save & Submit for Verification' }));

        await waitFor(() => {
            expect(mockToastError).toHaveBeenCalledWith('Cloud storage error');
            expect(mockFetchUser).toHaveBeenCalledWith('fake-jwt-token');
        });
        expect(mockToastSuccess).not.toHaveBeenCalled();
    });
});