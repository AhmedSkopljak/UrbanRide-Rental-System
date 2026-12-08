import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext.jsx';
import ProfileSidebar from '../components/profile/ProfileSidebar.jsx';
import PersonalDetailsTab from '../components/profile/PersonalDetailsTab.jsx';
import DriverLicenseTab from '../components/profile/DriverLicenseTab.jsx';
import SecurityPreferencesTab from '../components/profile/SecurityPreferencesTab.jsx';

const TABS = [
    { id: 'personal', label: 'Personal & Contact' },
    { id: 'license', label: "Driver's License" },
    { id: 'security', label: 'Security & Preferences' }
];

function MyProfile() {
    const { user, token, setShowLogin } = useAppContext();
    const [activeTab, setActiveTab] = useState('personal');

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
                <ProfileSidebar />

                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
                    <div className="flex border-b border-slate-100 bg-slate-50/50 px-4 sm:px-6 pt-3 gap-2 overflow-x-auto">
                        {TABS.map((tab) => (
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

                    {activeTab === 'personal' && <PersonalDetailsTab />}
                    {activeTab === 'license' && <DriverLicenseTab />}
                    {activeTab === 'security' && <SecurityPreferencesTab />}
                </div>
            </div>
        </div>
    );
}

export default MyProfile;