import React, { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import { toast } from 'react-hot-toast';

const toDateInput = (val) => (val ? String(val).split('T')[0] : '');

function DriverLicenseTab() {
    const { user, token, axios, fetchUser } = useAppContext();
    const [savingInfo, setSavingInfo] = useState(false);
    const [uploadingDoc, setUploadingDoc] = useState(false);
    const licenseInputRef = useRef(null);

    const [licenseNumber, setLicenseNumber] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [licenseFile, setLicenseFile] = useState(null);
    const [licensePreview, setLicensePreview] = useState('');

    useEffect(() => {
        if (!user) return;
        setLicenseNumber(user.driverLicenseNumber || '');
        setExpiryDate(toDateInput(user.licenseExpiryDate));
        setLicensePreview(user.driverLicenseImageUrl || '');
    }, [user]);

    const handleSaveInfo = async (e) => {
        e.preventDefault();
        if (savingInfo) return;

        try {
            setSavingInfo(true);
            const payload = {
                name: user.name,
                phoneNumber: user.phoneNumber || null,
                dateOfBirth: toDateInput(user.dateOfBirth) || null,
                address: user.address || null,
                city: user.city || null,
                country: user.country || null,
                driverLicenseNumber: licenseNumber.trim() || null,
                licenseExpiryDate: expiryDate || null
            };

            const { data } = await axios.put('/api/User/update-profile', payload);

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || 'License info saved!');
                await fetchUser(token);
            } else {
                toast.error(data.message || data.Message || 'Failed to save license info.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Error saving license info.');
        } finally {
            setSavingInfo(false);
        }
    };

    const handleDocumentUpload = async (e) => {
        e.preventDefault();
        if (!licenseFile) {
            toast.error("Please select a photo of your driver's license first.");
            return;
        }
        if (uploadingDoc) return;

        try {
            setUploadingDoc(true);
            const formData = new FormData();
            formData.append('licenseImage', licenseFile);

            const { data } = await axios.post('/api/User/upload-license', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || 'License uploaded for verification!');
                setLicenseFile(null);
                await fetchUser(token);
            } else {
                toast.error(data.message || data.Message || 'Failed to upload license.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Error uploading license.');
        } finally {
            setUploadingDoc(false);
        }
    };

    return (
        <div className="p-6 sm:p-8 space-y-8 text-sm">
            <form onSubmit={handleSaveInfo} className="space-y-5">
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

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={savingInfo}
                        className="px-6 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                    >
                        {savingInfo ? 'Saving...' : 'Save License Info'}
                    </button>
                </div>
            </form>

            <hr className="border-slate-100" />

            <form onSubmit={handleDocumentUpload} className="space-y-4">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">Driver's License Document Photo</h3>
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
                            <p className="text-xs text-primary font-semibold">Click to replace document image</p>
                        </div>
                    ) : (
                        <div className="py-6 space-y-2">
                            <p className="text-xs font-semibold text-slate-700">Click to select driver's license photo</p>
                            <p className="text-[11px] text-slate-400">PNG, JPG or WEBP (clear, readable text)</p>
                        </div>
                    )}

                    <input
                        ref={licenseInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                setLicenseFile(file);
                                setLicensePreview(URL.createObjectURL(file));
                            }
                        }}
                        className="hidden"
                    />
                </div>

                {licenseFile && (
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={uploadingDoc}
                            className="px-6 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {uploadingDoc ? 'Uploading Document...' : 'Submit License for Verification'}
                        </button>
                    </div>
                )}
            </form>
        </div>
    );
}

export default DriverLicenseTab;