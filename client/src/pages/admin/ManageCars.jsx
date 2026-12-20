import React, { useEffect, useMemo, useState } from 'react';
import Title from "../../components/admin/Title.jsx";
import Pagination from "../../components/Pagination.jsx";
import EditCarModal from "../../components/admin/EditCarModal.jsx";
import { useAppContext } from "../../context/AppContext.jsx";
import { getCarPricing } from "../../utils/pricing.js";
import { toast } from "react-hot-toast";

const ITEMS_PER_PAGE = 8;

function ManageCars() {
    const { currency, axios, isAdmin, fetchCars: refreshGlobalCars } = useAppContext();
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [editingCar, setEditingCar] = useState(null);

    const fetchAdminCars = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/api/Admin/cars');
            if (data.success || Array.isArray(data) || data.cars || data.Cars) {
                const list = data.cars || data.Cars || (Array.isArray(data) ? data : []);
                setCars(list);
            } else {
                toast.error(data.message || "Failed to load cars");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Error fetching cars");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAdmin) {
            fetchAdminCars();
        }
    }, [isAdmin]);

    useEffect(() => {
        const totalPages = Math.max(1, Math.ceil(cars.length / ITEMS_PER_PAGE));
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [cars.length, currentPage]);

    const paginatedCars = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return cars.slice(start, start + ITEMS_PER_PAGE);
    }, [cars, currentPage]);

    const toggleAvailability = async (carId) => {
        try {
            const { data } = await axios.patch(`/api/Admin/toggle-availability/${carId}`);
            if (data.success || data.Message || data.message) {
                toast.success(data.message || data.Message || "Car availability updated");
                await fetchAdminCars();
                if (refreshGlobalCars) await refreshGlobalCars();
            } else {
                toast.error(data.message || "Failed to update availability");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || "Error updating status");
        }
    };

    const deleteCar = async (carId, carName) => {
        if (!window.confirm(`Are you sure you want to delete ${carName}?`)) return;

        try {
            const { data } = await axios.delete(`/api/Admin/delete-car/${carId}`);
            if (data.success || data.Message || data.message) {
                toast.success(data.message || data.Message || "Car deleted successfully");
                setCars(prev => prev.filter(c => c.id !== carId));
                if (refreshGlobalCars) await refreshGlobalCars();
            } else {
                toast.error(data.message || "Failed to delete car");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || error.response?.data?.Message || "Error deleting car");
        }
    };

    const handleUpdated = async () => {
        await fetchAdminCars();
        if (refreshGlobalCars) await refreshGlobalCars();
    };

    return (
        <div className="px-4 sm:px-6 md:px-10 py-8 md:py-10 flex-1 max-w-6xl mx-auto text-sm">
            <Title
                title="Manage Cars"
                subTitle="View, update, and manage your entire vehicle fleet in one place."
            />

            <div className="mt-7 bg-white border border-slate-200/80 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/70 border-b border-slate-200/70 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                        <tr>
                            <th className="p-4 pl-6">Car</th>
                            <th className="p-4 max-md:hidden">Category</th>
                            <th className="p-4">Daily Rate</th>
                            <th className="p-4 max-md:hidden">Status</th>
                            <th className="p-4 pr-6 text-right">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-slate-400">
                                    Loading vehicles...
                                </td>
                            </tr>
                        ) : cars.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-slate-400">
                                    No cars found. Add your first vehicle from the sidebar.
                                </td>
                            </tr>
                        ) : (
                            paginatedCars.map((car) => {
                                const available = car.isAvailable ?? car.isAvaliable ?? true;
                                const seats = car.seatingCapacity ?? car.seating_capacity;
                                const { basePrice, discountPercentage, hasCarDiscount, effectiveDailyPrice } = getCarPricing(car);

                                return (
                                    <tr key={car.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-4 pl-6 flex items-center gap-3.5">
                                            <div className="size-12 rounded-lg overflow-hidden border border-slate-200/70 shrink-0 bg-slate-50">
                                                <img
                                                    src={car.image || car.imageUrl}
                                                    alt={`${car.brand} ${car.model}`}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900">
                                                    {car.brand} {car.model}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-0.5 max-md:hidden">
                                                    {seats} seats · {car.transmission}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="p-4 max-md:hidden">
                                                <span className="px-2 py-0.5 bg-slate-100 rounded text-xs font-medium text-slate-600">
                                                    {car.category}
                                                </span>
                                        </td>

                                        <td className="p-4 font-semibold text-slate-900">
                                            {hasCarDiscount ? (
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-1.5">
                                                            <span className="text-emerald-700 font-bold">
                                                                {currency}{effectiveDailyPrice.toFixed(2)}
                                                            </span>
                                                        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-50 text-rose-600 rounded">
                                                                -{discountPercentage}%
                                                            </span>
                                                    </div>
                                                    <span className="text-xs font-normal text-slate-400 line-through">
                                                            {currency}{basePrice.toFixed(2)} / day
                                                        </span>
                                                </div>
                                            ) : (
                                                <>
                                                    {currency}{basePrice.toFixed(2)}{' '}
                                                    <span className="text-xs font-normal text-slate-400">/ day</span>
                                                </>
                                            )}
                                        </td>

                                        <td className="p-4 max-md:hidden">
                                                <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded border ${
                                                    available
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                                                        : 'bg-rose-50 text-rose-700 border-rose-200/70'
                                                }`}>
                                                    {available ? 'Available' : 'Unavailable'}
                                                </span>
                                        </td>

                                        <td className="p-4 pr-6">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleAvailability(car.id)}
                                                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                                                    title={available ? "Mark as Unavailable" : "Mark as Available"}
                                                >
                                                    {available ? (
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.018 10.018 0 014.122-.887c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18" />
                                                        </svg>
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setEditingCar(car)}
                                                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
                                                    title="Edit car"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => deleteCar(car.id, `${car.brand} ${car.model}`)}
                                                    className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                                                    title="Delete car"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {!loading && cars.length > 0 && (
                <Pagination
                    currentPage={currentPage}
                    totalItems={cars.length}
                    itemsPerPage={ITEMS_PER_PAGE}
                    onPageChange={setCurrentPage}
                />
            )}

            {editingCar && (
                <EditCarModal
                    car={editingCar}
                    currency={currency}
                    axios={axios}
                    onClose={() => setEditingCar(null)}
                    onUpdated={handleUpdated}
                />
            )}
        </div>
    );
}

export default ManageCars;