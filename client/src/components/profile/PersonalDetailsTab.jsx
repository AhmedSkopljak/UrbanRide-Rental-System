import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import { toast } from 'react-hot-toast';

const toDateInput = (val) => (val ? String(val).split('T')[0] : '');

function PersonalDetailsTab() {
    const { user, token, axios, fetchUser } = useAppContext();
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        name: '',
        phoneNumber: '',
        dateOfBirth: '',
        address: '',
        city: '',
        country: ''
    });

    useEffect(() => {
        if (!user) return;
        setForm({
            name: user.name || '',
            phoneNumber: user.phoneNumber || '',
            dateOfBirth: toDateInput(user.dateOfBirth),
            address: user.address || '',
            city: user.city || '',
            country: user.country || ''
        });
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (saving) return;

        if (!form.name.trim()) {
            toast.error('Full name is required.');
            return;
        }

        try {
            setSaving(true);
            const payload = {
                name: form.name.trim(),
                phoneNumber: form.phoneNumber.trim() || null,
                dateOfBirth: form.dateOfBirth || null,
                address: form.address.trim() || null,
                city: form.city.trim() || null,
                country: form.country.trim() || null,
                driverLicenseNumber: user.driverLicenseNumber || null,
                licenseExpiryDate: toDateInput(user.licenseExpiryDate) || null
            };

            const { data } = await axios.put('/api/User/update-profile', payload);

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || 'Profile saved successfully!');
                await fetchUser(token);
            } else {
                toast.error(data.message || data.Message || 'Failed to save profile.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Error saving profile.');
        } finally {
            setSaving(false);
        }
    };

    const updateField = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    return (
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Full Name *
                    </label>
                    <input
                        type="text"
                        required
                        value={form.name}
                        onChange={updateField('name')}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Phone Number *
                    </label>
                    <input
                        type="tel"
                        placeholder="+387 61 123 456"
                        value={form.phoneNumber}
                        onChange={updateField('phoneNumber')}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Date of Birth *
                    </label>
                    <input
                        type="date"
                        value={form.dateOfBirth}
                        onChange={updateField('dateOfBirth')}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Country
                    </label>
                    <input
                        type="text"
                        placeholder="Bosnia and Herzegovina"
                        value={form.country}
                        onChange={updateField('country')}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        City
                    </label>
                    <input
                        type="text"
                        placeholder="Sarajevo"
                        value={form.city}
                        onChange={updateField('city')}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Street Address
                    </label>
                    <input
                        type="text"
                        placeholder="Zmaja od Bosne 12"
                        value={form.address}
                        onChange={updateField('address')}
                        className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2.5 rounded-xl text-slate-800 transition-colors"
                    />
                </div>
            </div>

            <div className="pt-2 flex justify-end">
                <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 bg-primary hover:bg-primary-dull text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Personal Details'}
                </button>
            </div>
        </form>
    );
}

export default PersonalDetailsTab;