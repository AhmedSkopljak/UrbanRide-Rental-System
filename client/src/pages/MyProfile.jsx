import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAppContext } from "../context/AppContext.jsx";
import { toast } from "react-hot-toast";

const VERIFICATION_STATUS_MAP = {
    0: 'Unverified',
    1: 'Pending',
    2: 'Verified',
    3: 'Rejected',
};

const normalizeVerificationStatus = (status) => {
    if (status === null || status === undefined) return 'Unverified';
    if (typeof status === 'number') return VERIFICATION_STATUS_MAP[status] || 'Unverified';
    const str = String(status).trim();
    if (/^\d+$/.test(str)) return VERIFICATION_STATUS_MAP[Number(str)] || 'Unverified';
    return str || 'Unverified';
};

const toDateInput = (val) => {
    if (!val) return '';
    return String(val).split('T')[0];
};

function MyProfile() {
    const { user, token, axios, fetchUser, setShowLogin } = useAppContext();

    const [activeTab, setActiveTab] = useState('personal');
    const [savingProfile, setSavingProfile] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [uploadingLicense, setUploadingLicense] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const avatarInputRef = useRef(null);
    const licenseInputRef = useRef(null);

    const [profileForm, setProfileForm] = useState({
        name: '',
        phoneNumber: '',
        dateOfBirth: '',
        address: '',
        city: '',
        country: '',
        driverLicenseNumber: '',
        licenseExpiryDate: ''
    });

    const [licenseFile, setLicenseFile] = useState(null);
    const [licensePreview, setLicensePreview] = useState('');

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // Popuni formu čim se user učita
    useEffect(() => {
        if (!user) return;
        setProfileForm({
            name: user.name || '',
            phoneNumber: user.phoneNumber || '',
            dateOfBirth: toDateInput(user.dateOfBirth),
            address: user.address || '',
            city: user.city || '',
            country: user.country || '',
            driverLicenseNumber: user.driverLicenseNumber || '',
            licenseExpiryDate: toDateInput(user.licenseExpiryDate)
        });
        setLicensePreview(user.driverLicenseImageUrl || '');
    }, [user]);

    // Izračun popunjenosti profila vozača
    const completionStats = useMemo(() => {
        if (!user) return { percent: 0, missing: [] };
        const checks = [
            { ok: Boolean(user.phoneNumber), label: 'Phone number' },
            { ok: Boolean(user.dateOfBirth), label: 'Date of birth' },
            { ok: Boolean(user.address && user.city), label: 'Address & city' },
            { ok: Boolean(user.driverLicenseNumber), label: 'License number' },
            { ok: Boolean(user.licenseExpiryDate), label: 'License expiry date' },
            { ok: Boolean(user.driverLicenseImageUrl), label: 'License photo' }
        ];
        const done = checks.filter(c => c.ok).length;
        const missing = checks.filter(c => !c.ok).map(c => c.label);
        return {
            percent: Math.round((done / checks.length) * 100),
            missing
        };
    }, [user]);

    const verificationStatus = normalizeVerificationStatus(user?.verificationStatus);

    const getVerificationBadge = () => {
        switch (verificationStatus.toLowerCase()) {
            case 'verified':
                return {
                    label: 'Verified Driver',
                    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    dot: 'bg-emerald-500'
                };
            case 'pending':
                return {
                    label: 'Pending Verification',
                    classes: 'bg-amber-50 text-amber-700 border-amber-200',
                    dot: 'bg-amber-500'
                };
            case 'rejected':
                return {
                    label: 'Verification Rejected',
                    classes: 'bg-rose-50 text-rose-700 border-rose-200',
                    dot: 'bg-rose-500'
                };
            default:
                return {
                    label: 'Unverified Driver',
                    classes: 'bg-slate-100 text-slate-600 border-slate-200',
                    dot: 'bg-slate-400'
                };
        }
    };

    // 1. Upload profilne slike
    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file || uploadingAvatar) return;

        try {
            setUploadingAvatar(true);
            const formData = new FormData();
            formData.append('Image', file);

            const { data } = await axios.patch('/api/User/update-image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || 'Profile picture updated!');
                await fetchUser(token);
            } else {
                toast.error(data.message || data.Message || 'Failed to update profile picture.');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Error uploading avatar.');
        } finally {
            setUploadingAvatar(false);
            e.target.value = '';
        }
    };

    // 2. Spremanje ličnih podataka i podataka o vozačkoj dozvoli
    const handleSaveProfile = async (e) => {
        e.preventDefault();
        if (savingProfile) return;

        if (!profileForm.name.trim()) {
            toast.error('Full name is required.');
            return;
        }

        try {
            setSavingProfile(true);
            const payload = {
                name: profileForm.name.trim(),
                phoneNumber: profileForm.phoneNumber.trim() || null,
                dateOfBirth: profileForm.dateOfBirth || null,
                address: profileForm.address.trim() || null,
                city: profileForm.city.trim() || null,
                country: profileForm.country.trim() || null,
                driverLicenseNumber: profileForm.driverLicenseNumber.trim() || null,
                licenseExpiryDate: profileForm.licenseExpiryDate || null
            };

            const { data } = await axios.put('/api/User/update-profile', payload);

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || 'Profile saved successfully!');
                await fetchUser(token);
            } else {
                toast.error(data.message || data.Message || 'Failed to save profile.');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Error saving profile.');
        } finally {
            setSavingProfile(false);
        }
    };

    // 3. Upload fotografije vozačke dozvole
    const handleLicenseUpload = async (e) => {
        e.preventDefault();
        if (!licenseFile) {
            toast.error('Please select a photo of your driver\'s license first.');
            return;
        }
        if (uploadingLicense) return;

        try {
            setUploadingLicense(true);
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
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Error uploading license.');
        } finally {
            setUploadingLicense(false);
        }
    };

    // 4. Promjena lozinke
    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (changingPassword) return;

        if (passwordForm.newPassword.length < 8) {
            toast.error('New password must be at least 8 characters long.');
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error('New password and confirmation do not match.');
            return;
        }

        try {
            setChangingPassword(true);
            const { data } = await axios.put('/api/User/change-password', {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            });

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || 'Password changed successfully!');
                setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                toast.error(data.message || data.Message || 'Failed to change password.');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Current password is incorrect.');
        } finally {
            setChangingPassword(false);
        }
    };

    if (!token) {
        return (
            <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-20 max-w-3xl mx-auto text-center min-h-[70vh] flex flex-col items-center justify-center">
                <h2 className="text-xl font-bold text-slate-900">Sign in to manage your driver profile</h2>
                <p className="text-sm text-slate-400 mt-2 max-w-md">
                    Complete your contact details and driver's license verification to book vehicles faster.
                </p>
                <button
                    onClick={() => setShowLogin(true)}
                    className="mt-6 px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dull transition-colors cursor-pointer"
                >
                    Log In
                </button>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="py-24 text-center text-sm text-slate-400 font-medium min-h-[70vh]">
                Loading profile...
            </div>
        );
    }

    const badge = getVerificationBadge();
    const initials = (user.name || 'U')
        .split(' ')
        .map(part => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <div className="px-6 md:px-16 lg:px-24 xl:px-32 py-12 max-w-7xl mx-auto min-h-[80vh]">
            <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                    Driver Profile & Verification
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                    Manage your personal details, driver's license documents, and account security.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* LIJEVA KARTICA: Sažetak profila i avatar */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
                    <div className="flex flex-col items-center text-center">
                        <div className="relative group">
                            {user.image ? (
                                <img
                                    src={user.image}
                                    alt={user.name}
                                    className="size-24 rounded-full object-cover border-2 border-slate-100 shadow-xs"
                                />
                            ) : (
                                <div className="size-24 rounded-full bg-slate-900 text-white flex items-center justify-center text-2xl font-bold tracking-wider">
                                    {initials}
                                </div>
                            )}

                            <button
                                type="button"
                                disabled={uploadingAvatar}
                                onClick={() => avatarInputRef.current?.click()}
                                className="absolute bottom-0 right-0 size-8 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-primary-dull transition-colors cursor-pointer disabled:opacity-50"
                                title="Change profile photo"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                            <input
                                ref={avatarInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                        </div>

                        {uploadingAvatar && (
                            <span className="text-xs text-primary font-medium mt-2">Uploading photo...</span>
                        )}

                        <h2 className="text-lg font-bold text-slate-900 mt-4">{user.name}</h2>
                        <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>

                        <span className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badge.classes}`}>
                            <span className={`size-1.5 rounded-full ${badge.dot}`}></span>
                            {badge.label}
                        </span>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Napredak popunjenosti profila */}
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-700">Profile Completeness</span>
                            <span className="font-bold text-slate-900">{completionStats.percent}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-500 rounded-full ${
                                    completionStats.percent === 100 ? 'bg-emerald-500' : 'bg-primary'
                                }`}
                                style={{ width: `${completionStats.percent}%` }}
                            />
                        </div>
                        {completionStats.missing.length > 0 ? (
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                                Missing: <span className="text-slate-600 font-medium">{completionStats.missing.join(', ')}</span>
                            </p>
                        ) : (
                            <p className="text-[11px] text-emerald-600 font-medium">
                                All required driver details are complete.
                            </p>
                        )}
                    </div>

                    {/* Napomena ako je verifikacija odbijena */}
                    {verificationStatus.toLowerCase() === 'rejected' && user.verificationNote && (
                        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-xs text-rose-700 space-y-1">
                            <p className="font-bold">Admin Note:</p>
                            <p>{user.verificationNote}</p>
                        </div>
                    )}

                    {user.createdAt && (
                        <p className="text-[11px] text-slate-400 text-center pt-1">
                            Member since {toDateInput(user.createdAt)}
                        </p>
                    )}
                </div>

                {/* DESNA KARTICA: Tabovi za uređivanje */}
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
                    {/* Navigacija tabova */}
                    <div className="flex border-b border-slate-100 bg-slate-50/50 px-4 sm:px-6 pt-3 gap-2 overflow-x-auto">
                        {[
                            { id: 'personal', label: 'Personal & Contact' },
                            { id: 'license', label: "Driver's License" },
                            { id: 'security', label: 'Security' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                                    activeTab === tab.id
                                        ? 'border-primary text-primary bg-white'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* TAB 1: Lični i kontakt podaci */}
                    {activeTab === 'personal' && (
                        <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 space-y-5 text-sm">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={profileForm.name}
                                        onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        placeholder="+387 61 123 456"
                                        value={profileForm.phoneNumber}
                                        onChange={e => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Date of Birth *
                                    </label>
                                    <input
                                        type="date"
                                        value={profileForm.dateOfBirth}
                                        onChange={e => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Country
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Bosnia and Herzegovina"
                                        value={profileForm.country}
                                        onChange={e => setProfileForm({ ...profileForm, country: e.target.value })}
                                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        City
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Sarajevo"
                                        value={profileForm.city}
                                        onChange={e => setProfileForm({ ...profileForm, city: e.target.value })}
                                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Street Address
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Zmaja od Bosne 12"
                                        value={profileForm.address}
                                        onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
                                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                    />
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={savingProfile}
                                    className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    {savingProfile ? 'Saving...' : 'Save Personal Details'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* TAB 2: Vozačka dozvola i KYC verifikacija */}
                    {activeTab === 'license' && (
                        <div className="p-6 sm:p-8 space-y-8 text-sm">
                            <form onSubmit={handleSaveProfile} className="space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                            Driver's License Number *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 04AB12345"
                                            value={profileForm.driverLicenseNumber}
                                            onChange={e => setProfileForm({ ...profileForm, driverLicenseNumber: e.target.value })}
                                            className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                        />
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                            License Expiry Date *
                                        </label>
                                        <input
                                            type="date"
                                            value={profileForm.licenseExpiryDate}
                                            onChange={e => setProfileForm({ ...profileForm, licenseExpiryDate: e.target.value })}
                                            className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={savingProfile}
                                        className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                        {savingProfile ? 'Saving...' : 'Save License Info'}
                                    </button>
                                </div>
                            </form>

                            <hr className="border-slate-100" />

                            {/* Upload slike vozačke dozvole */}
                            <form onSubmit={handleLicenseUpload} className="space-y-4">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Driver's License Document Photo
                                    </h3>
                                    <p className="text-xs text-slate-400 mt-0.5">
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
                                                className="max-h-52 mx-auto rounded-xl border border-slate-200 object-contain shadow-xs"
                                            />
                                            <p className="text-xs text-primary font-semibold">
                                                Click to replace document image
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="py-6 space-y-2">
                                            <p className="text-xs font-semibold text-slate-700">
                                                Click to select driver's license photo
                                            </p>
                                            <p className="text-[11px] text-slate-400">
                                                PNG, JPG or WEBP (clear, readable text)
                                            </p>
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
                                            disabled={uploadingLicense}
                                            className="px-6 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                            {uploadingLicense ? 'Uploading Document...' : 'Submit License for Verification'}
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>
                    )}

                    {/* TAB 3: Promjena lozinke */}
                    {activeTab === 'security' && (
                        <form onSubmit={handleChangePassword} className="p-6 sm:p-8 space-y-5 text-sm max-w-md">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Current Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.currentPassword}
                                    onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                    className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    New Password (min. 8 characters)
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={8}
                                    value={passwordForm.newPassword}
                                    onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                    className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Confirm New Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={8}
                                    value={passwordForm.confirmPassword}
                                    onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                    className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={changingPassword}
                                className="px-6 py-2.5 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                            >
                                {changingPassword ? 'Updating...' : 'Update Password'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

export default MyProfile;