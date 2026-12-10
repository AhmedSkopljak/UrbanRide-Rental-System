import React, { useEffect, useMemo, useState } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import FilterTabs from '../../components/FilterTabs.jsx';
import Pagination from '../../components/Pagination.jsx';
import { toast } from 'react-hot-toast';

const ITEMS_PER_PAGE = 8;

function ManageNewsletter() {
    const { axios } = useAppContext();

    const [subscribers, setSubscribers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [processingId, setProcessingId] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

    const fetchSubscribers = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/api/Newsletter/subscribers');
            if (data.success || data.Success) {
                setSubscribers(data.subscribers || data.Subscribers || []);
            } else {
                toast.error(data.message || 'Failed to load subscribers.');
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Error loading newsletter subscribers.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubscribers();
    }, []);

    const stats = useMemo(() => {
        const total = subscribers.length;
        const active = subscribers.filter(s => s.isActive).length;
        const inactive = total - active;
        return { total, active, inactive };
    }, [subscribers]);

    const filterTabs = useMemo(() => [
        { key: 'All', label: 'All', count: stats.total },
        { key: 'Active', label: 'Active', count: stats.active },
        { key: 'Unsubscribed', label: 'Unsubscribed', count: stats.inactive }
    ], [stats]);

    const filteredSubscribers = useMemo(() => {
        return subscribers.filter(s => {
            const matchesSearch =
                !search.trim() ||
                s.email?.toLowerCase().includes(search.toLowerCase());

            if (!matchesSearch) return false;
            if (filterStatus === 'Active') return s.isActive;
            if (filterStatus === 'Unsubscribed') return !s.isActive;
            return true;
        });
    }, [subscribers, search, filterStatus]);

    // Resetuj na 1. stranicu kada se promijeni pretraga ili filter tab
    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterStatus]);

    // Vrati na prethodnu stranicu ako se obriše jedina preostala stavka na zadnjoj stranici
    useEffect(() => {
        const totalPages = Math.max(1, Math.ceil(filteredSubscribers.length / ITEMS_PER_PAGE));
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [filteredSubscribers.length, currentPage]);

    const paginatedSubscribers = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredSubscribers.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredSubscribers, currentPage]);

    const handleToggleStatus = async (subscriber) => {
        if (processingId) return;

        try {
            setProcessingId(subscriber.id);
            const { data } = await axios.patch(`/api/Newsletter/${subscriber.id}/toggle-status`);
            if (data.success || data.Success) {
                toast.success(data.message || 'Subscriber status updated.');
                await fetchSubscribers();
            } else {
                toast.error(data.message || 'Failed to update status.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating subscriber status.');
        } finally {
            setProcessingId(null);
        }
    };

    const handleDelete = async (subscriber) => {
        if (processingId) return;

        try {
            setProcessingId(subscriber.id);
            const { data } = await axios.delete(`/api/Newsletter/${subscriber.id}`);
            if (data.success || data.Success) {
                toast.success(data.message || 'Subscriber deleted.');
                await fetchSubscribers();
            } else {
                toast.error(data.message || 'Failed to delete subscriber.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error deleting subscriber.');
        } finally {
            setProcessingId(null);
        }
    };

    const handleCopyActiveEmails = async () => {
        const activeEmails = subscribers
            .filter(s => s.isActive)
            .map(s => s.email)
            .join(', ');

        if (!activeEmails) {
            toast.error('There are no active subscribers to copy.');
            return;
        }

        try {
            await navigator.clipboard.writeText(activeEmails);
            toast.success(`Copied ${stats.active} active email(s) to clipboard!`);
        } catch {
            toast.error('Failed to copy emails to clipboard.');
        }
    };

    const handleExportCsv = () => {
        if (filteredSubscribers.length === 0) {
            toast.error('No records to export.');
            return;
        }

        const headers = ['ID', 'Email', 'Status', 'SubscribedAt'];
        const rows = filteredSubscribers.map(s => [
            s.id,
            s.email,
            s.isActive ? 'Active' : 'Unsubscribed',
            s.subscribedAt ? String(s.subscribedAt).replace('T', ' ').slice(0, 19) : ''
        ]);

        const csvContent =
            'data:text/csv;charset=utf-8,' +
            [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `urbanride_newsletter_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('CSV exported successfully.');
    };

    return (
        <div className="p-6 md:p-10 w-full max-w-7xl space-y-8 text-sm">
            {/* Zaglavlje + brze akcije */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-950 tracking-tight">
                        Newsletter Subscribers
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                        Manage mailing list subscriptions, clean up inactive records, and export active recipients.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleCopyActiveEmails}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                        Copy Active Emails ({stats.active})
                    </button>
                    <button
                        type="button"
                        onClick={handleExportCsv}
                        className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Statistika (KPI kartice) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Total Records
                    </p>
                    <p className="text-2xl font-extrabold text-slate-950 mt-1">{stats.total}</p>
                </div>

                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                        Active Subscribers
                    </p>
                    <p className="text-2xl font-extrabold text-slate-950 mt-1">{stats.active}</p>
                </div>

                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Unsubscribed
                    </p>
                    <p className="text-2xl font-extrabold text-slate-950 mt-1">{stats.inactive}</p>
                </div>
            </div>

            {/* Filteri i pretraga */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <FilterTabs
                    tabs={filterTabs}
                    activeTab={filterStatus}
                    onTabChange={setFilterStatus}
                />

                <input
                    type="text"
                    placeholder="Search by email address..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="border border-slate-200 focus:border-slate-900 outline-none px-4 py-2 rounded-xl text-xs w-full md:w-72 bg-white"
                />
            </div>

            {/* Tabela pretplatnika */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-400 text-xs font-medium">
                        Loading subscribers...
                    </div>
                ) : filteredSubscribers.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 text-xs font-medium">
                        No subscribers match your current filter.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                                <th className="py-3.5 px-5">Email Address</th>
                                <th className="py-3.5 px-4">Subscribed Date</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-5 text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                            {paginatedSubscribers.map(sub => {
                                const isBusy = processingId === sub.id;

                                return (
                                    <tr key={sub.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="py-4 px-5 font-semibold text-slate-900">
                                            {sub.email}
                                        </td>

                                        <td className="py-4 px-4 text-slate-500">
                                            {sub.subscribedAt
                                                ? String(sub.subscribedAt).replace('T', ' ').slice(0, 16)
                                                : '—'}
                                        </td>

                                        <td className="py-4 px-4">
                                            <span
                                                className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border ${
                                                    sub.isActive
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                                }`}
                                            >
                                                {sub.isActive ? 'Active' : 'Unsubscribed'}
                                            </span>
                                        </td>

                                        <td className="py-4 px-5 text-right whitespace-nowrap space-x-2">
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleToggleStatus(sub)}
                                                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer disabled:opacity-50 border ${
                                                    sub.isActive
                                                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                                }`}
                                            >
                                                {sub.isActive ? 'Deactivate' : 'Activate'}
                                            </button>

                                            {!sub.isActive && (
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleDelete(sub)}
                                                    className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold transition-colors cursor-pointer disabled:opacity-50"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {!loading && filteredSubscribers.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={filteredSubscribers.length}
                    itemsPerPage={ITEMS_PER_PAGE}
                    onPageChange={setCurrentPage}
                />
            )}
        </div>
    );
}

export default ManageNewsletter;