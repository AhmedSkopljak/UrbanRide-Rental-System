import React, { useEffect, useMemo, useState } from 'react';
import { useAppContext } from "../../context/AppContext.jsx";
import FilterTabs from "../../components/FilterTabs.jsx";
import Pagination from "../../components/Pagination.jsx";
import { toast } from "react-hot-toast";

const ITEMS_PER_PAGE = 8;

const VERIFICATION_MAP = {
    0: 'Unverified',
    1: 'Pending',
    2: 'Verified',
    3: 'Rejected'
};

const BASE_FILTER_TABS = [
    { key: 'All', label: 'All' },
    { key: 'Pending', label: 'Pending' },
    { key: 'Verified', label: 'Verified' },
    { key: 'Rejected', label: 'Rejected' },
    { key: 'Unverified', label: 'Unverified' }
];

const normalizeVerification = (val) => {
    if (val === null || val === undefined) return 'Unverified';
    if (typeof val === 'number') return VERIFICATION_MAP[val] || 'Unverified';
    const str = String(val).trim();
    if (/^\d+$/.test(str)) return VERIFICATION_MAP[Number(str)] || 'Unverified';
    return str || 'Unverified';
};

const getVerificationBadge = (status) => {
    switch (status.toLowerCase()) {
        case 'verified':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200/70';
        case 'pending':
            return 'bg-amber-50 text-amber-700 border-amber-200/70';
        case 'rejected':
            return 'bg-rose-50 text-rose-700 border-rose-200/70';
        default:
            return 'bg-slate-100 text-slate-600 border-slate-200';
    }
};

function ManageUsers() {
    const { axios } = useAppContext();

    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);

    // Modal state
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [rejectNote, setRejectNote] = useState('');
    const [processingAction, setProcessingAction] = useState(false);

    const fetchDrivers = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/api/Admin/drivers');
            if (data.success || data.Success) {
                setDrivers(data.drivers || data.Drivers || []);
            } else {
                toast.error(data.message || data.Message || 'Failed to load drivers.');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Error loading drivers.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrivers();
    }, []);

    // Close modal on Escape
    useEffect(() => {
        if (!selectedDriver) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setSelectedDriver(null);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedDriver]);

    // Single-pass counts for tabs and pending badge
    const { filterTabs, pendingCount } = useMemo(() => {
        const counts = { All: drivers.length, Pending: 0, Verified: 0, Rejected: 0, Unverified: 0 };
        for (const d of drivers) {
            const key = normalizeVerification(d.verificationStatus);
            const matched = BASE_FILTER_TABS.find(t => t.key.toLowerCase() === key.toLowerCase())?.key || 'Unverified';
            counts[matched] = (counts[matched] || 0) + 1;
        }
        return {
            filterTabs: BASE_FILTER_TABS.map(tab => ({ ...tab, count: counts[tab.key] || 0 })),
            pendingCount: counts.Pending || 0
        };
    }, [drivers]);

    const filteredDrivers = useMemo(() => {
        const q = search.trim().toLowerCase();
        return drivers.filter(d => {
            const vStatus = normalizeVerification(d.verificationStatus);
            if (filterStatus !== 'All' && vStatus.toLowerCase() !== filterStatus.toLowerCase()) {
                return false;
            }
            if (!q) return true;
            return (
                d.name?.toLowerCase().includes(q) ||
                d.email?.toLowerCase().includes(q) ||
                d.driverLicenseNumber?.toLowerCase().includes(q)
            );
        });
    }, [drivers, search, filterStatus]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterStatus]);

    useEffect(() => {
        const totalPages = Math.max(1, Math.ceil(filteredDrivers.length / ITEMS_PER_PAGE));
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [filteredDrivers.length, currentPage]);

    const paginatedDrivers = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredDrivers.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredDrivers, currentPage]);

    const handleVerifyDriver = async (targetStatus) => {
        if (!selectedDriver || processingAction) return;

        // Block approving or rejecting if no license document was uploaded
        if (!selectedDriver.driverLicenseImageUrl) {
            toast.error('Cannot verify or reject a driver who has not submitted a license.');
            return;
        }

        // 2 = Verified, 3 = Rejected
        if (targetStatus === 3 && !rejectNote.trim()) {
            toast.error('Please enter a reason for rejecting this verification.');
            return;
        }

        try {
            setProcessingAction(true);
            const { data } = await axios.patch(`/api/Admin/verify-driver/${selectedDriver.id}`, {
                status: targetStatus,
                note: targetStatus === 3 ? rejectNote.trim() : null
            });

            if (data.success || data.Success) {
                toast.success(data.message || data.Message || 'Driver status updated.');
                setDrivers(prev =>
                    prev.map(d =>
                        d.id === selectedDriver.id
                            ? {
                                ...d,
                                verificationStatus: targetStatus,
                                verificationNote: targetStatus === 3 ? rejectNote.trim() : null
                            }
                            : d
                    )
                );
                setSelectedDriver(null);
                setRejectNote('');
            } else {
                toast.error(data.message || data.Message || 'Failed to update status.');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || 'Error updating verification.');
        } finally {
            setProcessingAction(false);
        }
    };

    const hasLicenseDoc = Boolean(selectedDriver?.driverLicenseImageUrl);

    return (
        <div className="px-4 sm:px-6 md:px-10 py-8 md:py-10 w-full max-w-7xl mx-auto space-y-6 text-sm">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
                        Driver Verification (KYC)
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Review customer driver's licenses and approve accounts eligible to rent vehicles.
                    </p>
                </div>

                {pendingCount > 0 && (
                    <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                        {pendingCount} {pendingCount === 1 ? 'driver' : 'drivers'} awaiting review
                    </span>
                )}
            </div>

            {/* Filters and search */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <FilterTabs
                    tabs={filterTabs}
                    activeTab={filterStatus}
                    onTabChange={setFilterStatus}
                />

                <input
                    type="text"
                    placeholder="Search by name, email or license #..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="border border-slate-200 focus:border-primary outline-none px-3.5 py-2 rounded-lg text-xs w-full md:w-72 bg-white transition-colors"
                />
            </div>

            {/* Drivers table */}
            <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-400 text-xs font-medium">
                        Loading drivers...
                    </div>
                ) : filteredDrivers.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 text-xs font-medium">
                        No drivers match your current filter.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                            <tr className="border-b border-slate-200/70 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                                <th className="py-3.5 px-5">Driver</th>
                                <th className="py-3.5 px-4">Contact</th>
                                <th className="py-3.5 px-4">Driver License</th>
                                <th className="py-3.5 px-4">Bookings</th>
                                <th className="py-3.5 px-4">KYC Status</th>
                                <th className="py-3.5 px-5 text-right">Action</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                            {paginatedDrivers.map(d => {
                                const vStatus = normalizeVerification(d.verificationStatus);
                                const initials = (d.name || 'U').slice(0, 2).toUpperCase();

                                return (
                                    <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="py-3.5 px-5">
                                            <div className="flex items-center gap-3">
                                                {d.image ? (
                                                    <img
                                                        src={d.image}
                                                        alt={d.name}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="size-9 rounded-full object-cover border border-slate-200 shrink-0"
                                                    />
                                                ) : (
                                                    <div className="size-9 rounded-full bg-primary/10 text-primary font-semibold flex items-center justify-center shrink-0">
                                                        {initials}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-semibold text-slate-900">{d.name}</p>
                                                    <p className="text-slate-400">{d.email}</p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="py-3.5 px-4 text-slate-600">
                                            <p className="font-medium">{d.phoneNumber || '—'}</p>
                                            <p className="text-[11px] text-slate-400">
                                                {d.city ? `${d.city}${d.country ? `, ${d.country}` : ''}` : 'No address'}
                                            </p>
                                        </td>

                                        <td className="py-3.5 px-4 text-slate-600">
                                            <p className="font-semibold text-slate-800">
                                                {d.driverLicenseNumber || 'Not provided'}
                                            </p>
                                            {d.licenseExpiryDate && (
                                                <p className="text-[11px] text-slate-400">
                                                    Exp: {String(d.licenseExpiryDate).split('T')[0]}
                                                </p>
                                            )}
                                        </td>

                                        <td className="py-3.5 px-4 font-semibold text-slate-700">
                                            {d.reservationsCount ?? 0}
                                        </td>

                                        <td className="py-3.5 px-4">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide border ${getVerificationBadge(vStatus)}`}>
                                                {vStatus}
                                            </span>
                                        </td>

                                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedDriver(d);
                                                    setRejectNote(d.verificationNote || '');
                                                }}
                                                className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-dull text-white font-semibold transition-colors cursor-pointer"
                                            >
                                                Review KYC
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {!loading && filteredDrivers.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={filteredDrivers.length}
                    itemsPerPage={ITEMS_PER_PAGE}
                    onPageChange={setCurrentPage}
                />
            )}

            {/* Modal */}
            {selectedDriver && (
                <div
                    onClick={() => setSelectedDriver(null)}
                    className="fixed inset-0 z-50 bg-slate-950/40 flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto"
                    >
                        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-950">
                                    Driver Verification — {selectedDriver.name}
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">{selectedDriver.email}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedDriver(null)}
                                className="size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                aria-label="Close modal"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Driver details */}
                        <div className="grid grid-cols-2 gap-4 bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 text-xs">
                            <div>
                                <span className="text-slate-400 font-semibold uppercase text-[10px]">Phone</span>
                                <p className="font-semibold text-slate-800 mt-0.5">{selectedDriver.phoneNumber || '—'}</p>
                            </div>
                            <div>
                                <span className="text-slate-400 font-semibold uppercase text-[10px]">Date of Birth</span>
                                <p className="font-semibold text-slate-800 mt-0.5">
                                    {selectedDriver.dateOfBirth ? String(selectedDriver.dateOfBirth).split('T')[0] : '—'}
                                </p>
                            </div>
                            <div>
                                <span className="text-slate-400 font-semibold uppercase text-[10px]">License Number</span>
                                <p className="font-semibold text-slate-800 mt-0.5">{selectedDriver.driverLicenseNumber || '—'}</p>
                            </div>
                            <div>
                                <span className="text-slate-400 font-semibold uppercase text-[10px]">License Expiry</span>
                                <p className="font-semibold text-slate-800 mt-0.5">
                                    {selectedDriver.licenseExpiryDate ? String(selectedDriver.licenseExpiryDate).split('T')[0] : '—'}
                                </p>
                            </div>
                            <div className="col-span-2">
                                <span className="text-slate-400 font-semibold uppercase text-[10px]">Address</span>
                                <p className="font-semibold text-slate-800 mt-0.5">
                                    {[selectedDriver.address, selectedDriver.city, selectedDriver.country].filter(Boolean).join(', ') || '—'}
                                </p>
                            </div>
                        </div>

                        {/* Driver's license image */}
                        <div className="space-y-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Uploaded Driver's License
                            </span>
                            {hasLicenseDoc ? (
                                <a
                                    href={selectedDriver.driverLicenseImageUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block border border-slate-200 rounded-xl overflow-hidden bg-slate-50 hover:opacity-95 transition-opacity"
                                    title="Click to open full size"
                                >
                                    <img
                                        src={selectedDriver.driverLicenseImageUrl}
                                        alt="Driver License"
                                        className="w-full max-h-64 object-contain mx-auto"
                                    />
                                </a>
                            ) : (
                                <div className="p-8 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400">
                                    User has not uploaded a driver's license photo yet.
                                </div>
                            )}
                        </div>

                        {/* Rejection reason — only shown when driver actually uploaded a license */}
                        {hasLicenseDoc ? (
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Rejection Note (required only if rejecting)
                                </label>
                                <textarea
                                    rows={2}
                                    placeholder="e.g. License photo is blurry or expired..."
                                    value={rejectNote}
                                    onChange={e => setRejectNote(e.target.value)}
                                    className="w-full border border-slate-200 focus:border-primary outline-none p-3 rounded-lg text-xs transition-colors"
                                />
                            </div>
                        ) : (
                            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200/70 rounded-lg px-3.5 py-2.5">
                                Actions are disabled because this driver has not submitted a driver's license photo yet.
                            </p>
                        )}

                        {/* Action buttons */}
                        <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-1">
                            <button
                                type="button"
                                disabled={processingAction || !hasLicenseDoc}
                                onClick={() => handleVerifyDriver(3)}
                                className="px-4 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                Reject Driver
                            </button>

                            <button
                                type="button"
                                disabled={processingAction || !hasLicenseDoc}
                                onClick={() => handleVerifyDriver(2)}
                                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                {processingAction ? 'Saving...' : 'Approve Driver'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageUsers;