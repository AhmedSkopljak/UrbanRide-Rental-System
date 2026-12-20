import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import { toast } from 'react-hot-toast';

function SecurityPreferencesTab() {
    const { user, token, axios } = useAppContext();

    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [isSubscribed, setIsSubscribed] = useState(false);
    const [newsletterLoading, setNewsletterLoading] = useState(false);

    useEffect(() => {
        if (!user || !token) return;

        const fetchNewsletterStatus = async () => {
            try {
                const { data } = await axios.get('/api/Newsletter/status');
                if (data.success) {
                    setIsSubscribed(data.isSubscribed);
                }
            } catch (error) {
                console.error(error);
            }
        };

        fetchNewsletterStatus();
    }, [user, token, axios]);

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
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Current password is incorrect.');
        } finally {
            setChangingPassword(false);
        }
    };

    const handleToggleNewsletter = async () => {
        if (newsletterLoading) return;

        try {
            setNewsletterLoading(true);
            const { data } = await axios.post('/api/Newsletter/toggle');
            if (data.success) {
                setIsSubscribed(data.isSubscribed);
                toast.success(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update newsletter preference.');
        } finally {
            setNewsletterLoading(false);
        }
    };

    return (
        <div className="p-6 sm:p-8 space-y-8 text-sm">
            {/* Password change */}
            <form onSubmit={handleChangePassword} className="space-y-5 max-w-md">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">Change Password</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Use a strong password of at least 8 characters.
                    </p>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Current Password
                    </label>
                    <input
                        type="password"
                        required
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        New Password (min. 8 characters)
                    </label>
                    <input
                        type="password"
                        required
                        minLength={8}
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Confirm New Password
                    </label>
                    <input
                        type="password"
                        required
                        minLength={8}
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <button
                    type="submit"
                    disabled={changingPassword}
                    className="px-6 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                    {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
            </form>

            <hr className="border-slate-100" />

            {/* Secure newsletter subscription management */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h3 className="text-sm font-bold text-slate-900">
                        Newsletter & Exclusive Offers
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                        Receive seasonal rental discounts and fleet updates on{' '}
                        <span className="font-semibold text-slate-700">{user.email}</span>
                    </p>
                </div>

                <button
                    type="button"
                    disabled={newsletterLoading}
                    onClick={handleToggleNewsletter}
                    aria-pressed={isSubscribed}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                        isSubscribed ? 'bg-primary' : 'bg-slate-200'
                    }`}
                >
                    <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white ring-0 transition duration-200 ease-in-out ${
                            isSubscribed ? 'translate-x-5' : 'translate-x-0'
                        }`}
                    />
                </button>
            </div>
        </div>
    );
}

export default SecurityPreferencesTab;