import React, { useEffect, useMemo, useState } from 'react';
import Title from "../../components/admin/Title.jsx";
import CarFormFields from "../../components/CarFormFields.jsx";
import Pagination from "../../components/Pagination.jsx";
import { useAppContext } from "../../context/AppContext.jsx";
import { getCarPricing } from "../../utils/pricing.js";
import { toast } from "react-hot-toast";

const ITEMS_PER_PAGE = 8;

function ManageCars() {
    const { currency, axios, isAdmin, fetchCars: refreshGlobalCars } = useAppContext();
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    // State za Edit modal
    const [editingCar, setEditingCar] = useState(null);
    const [newImageFile, setNewImageFile] = useState(null);
    const [newImagePreview, setNewImagePreview] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);

    // 1. Dohvaćanje svih automobila iz baze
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

    // Vrati na prethodnu stranicu ako se obriše jedina preostala stavka na zadnjoj stranici
    useEffect(() => {
        const totalPages = Math.max(1, Math.ceil(cars.length / ITEMS_PER_PAGE));
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [cars.length, currentPage]);

    // Oslobodi object URL iz memorije kada se promijeni ili zatvori preview
    useEffect(() => {
        return () => {
            if (newImagePreview) {
                URL.revokeObjectURL(newImagePreview);
            }
        };
    }, [newImagePreview]);

    const paginatedCars = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return cars.slice(start, start + ITEMS_PER_PAGE);
    }, [cars, currentPage]);

    // 2. Promjena statusa dostupnosti (Available <-> Unavailable)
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

    // 3. Brisanje automobila
    const deleteCar = async (carId, carName) => {
        const confirmed = window.confirm(`Are you sure you want to delete ${carName}?`);
        if (!confirmed) return;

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

    // Otvaranje modala sa normalizovanim poljima
    const openEditModal = (car) => {
        setNewImageFile(null);
        setNewImagePreview(null);
        setEditingCar({
            ...car,
            fuelType: car.fuelType || car.fuel_type || 'Petrol',
            seatingCapacity: Number(car.seatingCapacity ?? car.seating_capacity ?? 5),
            discountPercentage: Number(car.discountPercentage ?? car.DiscountPercentage ?? 0),
        });
    };

    const closeEditModal = () => {
        setEditingCar(null);
        setNewImageFile(null);
        setNewImagePreview(null);
    };

    const handleImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setNewImageFile(file);
        setNewImagePreview(URL.createObjectURL(file));
    };

    const clearSelectedImage = () => {
        setNewImageFile(null);
        setNewImagePreview(null);
    };

    // 4. Spremanje izmjena iz Edit modala (multipart/form-data)
    const handleUpdateCar = async (e) => {
        e.preventDefault();
        if (!editingCar || isUpdating) return;

        const discountNum = Number(editingCar.discountPercentage || 0);
        if (discountNum < 0 || discountNum > 90) {
            toast.error("Discount percentage must be between 0 and 90.");
            return;
        }

        setIsUpdating(true);
        try {
            const formData = new FormData();
            formData.append('brand', editingCar.brand.trim());
            formData.append('model', editingCar.model.trim());
            formData.append('year', String(Number(editingCar.year)));
            formData.append('pricePerDay', String(Number(editingCar.pricePerDay)));
            formData.append('discountPercentage', String(discountNum));
            formData.append('category', editingCar.category);
            formData.append('transmission', editingCar.transmission);
            formData.append('fuelType', editingCar.fuelType);
            formData.append('seatingCapacity', String(Number(editingCar.seatingCapacity)));
            formData.append('location', editingCar.location);
            formData.append('description', editingCar.description.trim());

            if (newImageFile) {
                formData.append('image', newImageFile);
            }

            const { data } = await axios.put(`/api/Admin/update-car/${editingCar.id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (data.success || data.Message || data.message) {
                toast.success(data.message || data.Message || "Car updated successfully");
                closeEditModal();
                await fetchAdminCars();
                if (refreshGlobalCars) await refreshGlobalCars();
            } else {
                toast.error(data.message || "Failed to update car");
            }
        } catch (error) {
            console.error(error);
            const validationErrors = error.response?.data?.errors;
            if (validationErrors) {
                const firstError = Object.values(validationErrors).flat()[0];
                toast.error(firstError || "Validation error");
            } else {
                toast.error(error.response?.data?.message || error.response?.data?.Message || "Error updating car");
            }
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="px-6 py-10 md:px-12 flex-1 max-w-6xl mx-auto text-sm">
            <Title
                title={"Manage Cars"}
                subTitle={"View, update, and manage your entire vehicle fleet in one place."}
            />

            <div className="mt-8 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/60 border-b border-slate-100 text-slate-400 font-semibold text-xs uppercase tracking-wider">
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
                                    <tr key={car.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                                        <td className="p-4 pl-6 flex items-center gap-3.5">
                                            <div className="size-12 rounded-xl overflow-hidden border border-slate-100 shrink-0 bg-slate-50">
                                                <img
                                                    src={car.image || car.imageUrl}
                                                    alt={`${car.brand} ${car.model}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900 tracking-tight">
                                                    {car.brand} {car.model}
                                                </p>
                                                <p className="text-xs text-slate-400 font-medium mt-0.5 max-md:hidden">
                                                    {seats} seats • {car.transmission}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="p-4 font-medium text-slate-700 max-md:hidden">
                                            <span className="px-2.5 py-1 bg-slate-100/70 border border-slate-200/50 rounded-md text-xs font-semibold text-slate-600">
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
                                            <span className={`px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md border ${
                                                available
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100/60'
                                                    : 'bg-rose-50 text-rose-700 border-rose-100/60'
                                            }`}>
                                                {available ? 'Available' : 'Unavailable'}
                                            </span>
                                        </td>

                                        <td className="p-4 pr-6">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {/* Toggle Availability */}
                                                <button
                                                    onClick={() => toggleAvailability(car.id)}
                                                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors duration-200 cursor-pointer"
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

                                                {/* Edit Car */}
                                                <button
                                                    onClick={() => openEditModal(car)}
                                                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors duration-200 cursor-pointer"
                                                    title="Edit car"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>

                                                {/* Delete Car */}
                                                <button
                                                    onClick={() => deleteCar(car.id, `${car.brand} ${car.model}`)}
                                                    className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors duration-200 cursor-pointer"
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

            {/* Modal za uređivanje automobila */}
            {editingCar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-xl w-full max-w-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="text-base font-bold text-slate-900">
                                Edit {editingCar.brand} {editingCar.model}
                            </h2>
                            <button
                                type="button"
                                onClick={closeEditModal}
                                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleUpdateCar} className="space-y-4">
                            {/* Sekcija za zamjenu slike */}
                            <div className="flex items-center gap-4 p-3.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                                <div className="w-24 h-16 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0">
                                    <img
                                        src={newImagePreview || editingCar.image || editingCar.imageUrl}
                                        alt={`${editingCar.brand} ${editingCar.model}`}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-slate-800">
                                        {newImageFile ? 'New image selected' : 'Vehicle Photo'}
                                    </p>
                                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                        {newImageFile ? newImageFile.name : 'Optional — keep current photo or upload a replacement'}
                                    </p>

                                    <div className="flex items-center gap-2 mt-2">
                                        <label className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                                            Change Photo
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageSelect}
                                                className="hidden"
                                            />
                                        </label>

                                        {newImageFile && (
                                            <button
                                                type="button"
                                                onClick={clearSelectedImage}
                                                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                                            >
                                                Undo
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <CarFormFields
                                car={editingCar}
                                onChange={(field, value) => setEditingCar(prev => ({ ...prev, [field]: value }))}
                                currency={currency}
                                compact
                            />

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isUpdating}
                                    className="px-5 py-2 rounded-xl bg-primary text-white font-semibold hover:opacity-90 cursor-pointer disabled:opacity-50"
                                >
                                    {isUpdating ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageCars;