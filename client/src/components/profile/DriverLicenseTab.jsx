import React, { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import { toast } from 'react-hot-toast';

const toDateInput = (val) => (val ? String(val).split('T')[0] : '');

function DriverLicenseTab() {
    const { user, token, axios, fetchUser } = useAppContext();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const licenseInputRef = useRef(null);

    const [licenseNumber, setLicenseNumber] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [licenseFile, setLicenseFile] = useState(null);
    const [licensePreview, setLicensePreview] = useState('');

    // Sync text inputs only when user object updates
    useEffect(() => {
        if (!user) return;
        setLicenseNumber(user.driverLicenseNumber || '');
        setExpiryDate(toDateInput(user.licenseExpiryDate));
    }, [user]);

    // Manage document preview independently with safe URL cleanup
    useEffect(() => {
        if (licenseFile) {
            const url = URL.createObjectURL(licenseFile);
            setLicensePreview(url);
            return () => URL.revokeObjectURL(url);
        }
        setLicensePreview(user?.driverLicenseImageUrl || '');
    }, [licenseFile, user?.driverLicenseImageUrl]);

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        const maxFileSize = 5 * 1024 * 1024;

        if (!allowedTypes.includes(file.type.toLowerCase())) {
            toast.error('Only JPG, PNG, and WEBP image formats are allowed.');
            return;
        }
        if (file.size > maxFileSize) {
            toast.error('Image size cannot exceed 5MB.');
            return;
        }

        setLicenseFile(file);
        e.target.value = '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const trimmedNumber = licenseNumber.trim();
        if (!trimmedNumber) {
            toast.error("Please enter your driver's license number.");
            return;
        }
        if (!expiryDate) {
            toast.error('Please select the license expiry date.');
            return;
        }
        if (!licenseFile && !user?.driverLicenseImageUrl) {
            toast.error("Please upload a photo of your driver's license.");
            return;
        }

        setIsSubmitting(true);
        try {
            // 1. Always save license info first
            const payload = {
                name: user.name,
                phoneNumber: user.phoneNumber || null,
                dateOfBirth: toDateInput(user.dateOfBirth) || null,
                address: user.address || null,
                city: user.city || null,
                country: user.country || null,
                driverLicenseNumber: trimmedNumber,
                licenseExpiryDate: expiryDate
            };

            const { data: profileData } = await axios.put('/api/User/update-profile', payload);

            if (!(profileData.success || profileData.Success)) {
                toast.error(profileData.message || profileData.Message || 'Failed to save license info.');
                return;
            }

            // 2. If a new document photo was selected, upload it right after
            if (licenseFile) {
                const formData = new FormData();
                formData.append('licenseImage', licenseFile);

                const { data: uploadData } = await axios.post('/api/User/upload-license', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                if (!(uploadData.success || uploadData.Success)) {
                    toast.error(uploadData.message || uploadData.Message || 'License info saved, but photo upload failed.');
                    await fetchUser(token);
                    return;
                }

                setLicenseFile(null);
            }

            // 3. Refresh user once both steps succeed
            await fetchUser(token);
            toast.success(
                licenseFile
                    ? 'License details and photo submitted for verification!'
                    : 'License information saved!'
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.response?.data?.Message ||
                'An error occurred while saving your license details.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const hasChanges =
        licenseFile !== null ||
        licenseNumber.trim() !== (user?.driverLicenseNumber || '') ||
        expiryDate !== toDateInput(user?.licenseExpiryDate);

    return (
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Driver's License Number *
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. 04AB12345"
                        value={licenseNumber}
                        onChange={(e) => setLicenseNumber(e.target.value)}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        License Expiry Date *
                    </label>
                    <input
                        type="date"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>
            </div>

            <div className="space-y-2.5 pt-2">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">Driver's License Document Photo *</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Upload a clear photo of the front side of your valid driver's license for admin verification.
                    </p>
                </div>

                <div
                    onClick={() => licenseInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-primary/50 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50/40"
                >
                    {licensePreview ? (
                        <div className="space-y-3">
                            <img
                                src={licensePreview}
                                alt="Driver License Preview"
                                className="max-h-52 mx-auto rounded-xl border border-slate-200 object-contain"
                            />
                            <p className="text-xs text-primary font-semibold">
                                {licenseFile ? `Selected: ${licenseFile.name} — click to change` : 'Click to replace document image'}
                            </p>
                        </div>
                    ) : (
                        <div className="py-6 space-y-2">
                            <p className="text-xs font-semibold text-slate-700">Click to select driver's license photo</p>
                            <p className="text-[11px] text-slate-400">JPG, PNG or WEBP (Max 5MB, clear readable text)</p>
                        </div>
                    )}

                    <input
                        ref={licenseInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                    type="submit"
                    disabled={isSubmitting || !hasChanges}
                    className="px-6 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting
                        ? licenseFile
                            ? 'Saving & Uploading...'
                            : 'Saving...'
                        : licenseFile
                            ? 'Save & Submit for Verification'
                            : 'Save Changes'}
                </button>
            </div>
        </form>
    );
}

export default DriverLicenseTab;