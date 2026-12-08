import React, { useMemo, useRef, useState } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import { toast } from 'react-hot-toast';

const VERIFICATION_STATUS_MAP = {
    0: 'Unverified', 1: 'Pending', 2: 'Verified', 3: 'Rejected'
};

const normalizeVerificationStatus = (status) => {
    if (status === null || status === undefined) return 'Unverified';
    if (typeof status === 'number') return VERIFICATION_STATUS_MAP[status] || 'Unverified';
    const str = String(status).trim();
    if (/^\d+$/.test(str)) return VERIFICATION_STATUS_MAP[Number(str)] || 'Unverified';
    return str || 'Unverified';
};

const BADGE_STYLES = {
    verified: { label: 'Verified Driver', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    pending: { label: 'Pending Verification', classes: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
    rejected: { label: 'Verification Rejected', classes: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
    unverified: { label: 'Unverified Driver', classes: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' }
};

function ProfileSidebar() {
    const { user, token, axios, fetchUser } = useAppContext();
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const avatarInputRef = useRef(null);

    const completionStats = useMemo(() => {
        const checks = [
            { ok: Boolean(user.phoneNumber), label: 'Phone number' },
            { ok: Boolean(user.dateOfBirth), label: 'Date of birth' },
            { ok: Boolean(user.address && user.city), label: 'Address & city' },
            { ok: Boolean(user.driverLicenseNumber), label: 'License number' },
            { ok: Boolean(user.licenseExpiryDate), label: 'License expiry date' },
            { ok: Boolean(user.driverLicenseImageUrl), label: 'License photo' }
        ];
        const done = checks.filter((c) => c.ok).length;
        return {
            percent: Math.round((done / checks.length) * 100),
            missing: checks.filter((c) => !c.ok).map((c) => c.label)
        };
    }, [user]);

    const statusKey = normalizeVerificationStatus(user.verificationStatus).toLowerCase();
    const badge = BADGE_STYLES[statusKey] || BADGE_STYLES.unverified;

    const initials = (user.name || 'U')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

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
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Error uploading avatar.');
        } finally {
            setUploadingAvatar(false);
            e.target.value = '';
        }
    };

    return (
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

            {statusKey === 'rejected' && user.verificationNote && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-xs text-rose-700 space-y-1">
                    <p className="font-bold">Admin Note:</p>
                    <p>{user.verificationNote}</p>
                </div>
            )}

            {user.createdAt && (
                <p className="text-[11px] text-slate-400 text-center pt-1">
                    Member since {String(user.createdAt).split('T')[0]}
                </p>
            )}
        </div>
    );
}

export default ProfileSidebar;