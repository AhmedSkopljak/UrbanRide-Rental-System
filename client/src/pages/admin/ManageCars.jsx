import React, { useEffect, useState } from 'react';
import Title from "../../components/admin/Title.jsx";
import { useAppContext } from "../../context/AppContext.jsx";
import { toast } from "react-hot-toast";

function ManageCars() {
    const { currency, axios, isAdmin, fetchCars: refreshGlobalCars } = useAppContext();
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);

    // State za Edit modal
    const [editingCar, setEditingCar] = useState(null);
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
        setEditingCar({
            ...car,
            fuelType: car.fuelType || car.fuel_type || 'Petrol',
            seatingCapacity: car.seatingCapacity ?? car.seating_capacity ?? 5,
        });
    };

    // 4. Spremanje izmjena iz Edit modala
    const handleUpdateCar = async (e) => {
        e.preventDefault();
        if (!editingCar || isUpdating) return;

        setIsUpdating(true);
        try {
            const payload = {
                brand: editingCar.brand.trim(),
                model: editingCar.model.trim(),
                year: Number(editingCar.year),
                pricePerDay: Number(editingCar.pricePerDay),
                category: editingCar.category,
                transmission: editingCar.transmission,
                fuelType: editingCar.fuelType,
                seatingCapacity: Number(editingCar.seatingCapacity),
                location: editingCar.location,
                description: editingCar.description.trim()
            };

            const { data } = await axios.put(`/api/Admin/update-car/${editingCar.id}`, payload);
            if (data.success || data.Message || data.message) {
                toast.success(data.message || data.Message || "Car updated successfully");
                setEditingCar(null);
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
                            cars.map((car) => {
                                const available = car.isAvailable ?? car.isAvaliable ?? true;
                                const seats = car.seatingCapacity ?? car.seating_capacity;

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
                                            {currency}{car.pricePerDay} <span className="text-xs font-normal text-slate-400">/ day</span>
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

            {/* Modal za uređivanje automobila */}
            {editingCar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-xl w-full max-w-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h2 className="text-base font-bold text-slate-900">
                                Edit {editingCar.brand} {editingCar.model}
                            </h2>
                            <button
                                onClick={() => setEditingCar(null)}
                                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleUpdateCar} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold uppercase text-slate-500">Brand</label>
                                    <input
                                        type="text"
                                        required
                                        minLength={2}
                                        maxLength={50}
                                        value={editingCar.brand}
                                        onChange={e => setEditingCar({ ...editingCar, brand: e.target.value })}
                                        className="mt-1 w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold uppercase text-slate-500">Model</label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={50}
                                        value={editingCar.model}
                                        onChange={e => setEditingCar({ ...editingCar, model: e.target.value })}
                                        className="mt-1 w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-xs font-semibold uppercase text-slate-500">Year</label>
                                    <input
                                        type="number"
                                        min="1990"
                                        max="2027"
                                        required
                                        value={editingCar.year}
                                        onChange={e => setEditingCar({ ...editingCar, year: e.target.value })}
                                        className="mt-1 w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold uppercase text-slate-500">Daily Price ({currency})</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="10000"
                                        required
                                        value={editingCar.pricePerDay}
                                        onChange={e => setEditingCar({ ...editingCar, pricePerDay: e.target.value })}
                                        className="mt-1 w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold uppercase text-slate-500">Category</label>
                                    <select
                                        value={editingCar.category}
                                        onChange={e => setEditingCar({ ...editingCar, category: e.target.value })}
                                        className="mt-1 w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                                    >
                                        <option value="Sedan">Sedan</option>
                                        <option value="SUV">SUV</option>
                                        <option value="Van">Van</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-xs font-semibold uppercase text-slate-500">Transmission</label>
                                    <select
                                        value={editingCar.transmission}
                                        onChange={e => setEditingCar({ ...editingCar, transmission: e.target.value })}
                                        className="mt-1 w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                                    >
                                        <option value="Automatic">Automatic</option>
                                        <option value="Manual">Manual</option>
                                        <option value="Semi-automatic">Semi-automatic</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold uppercase text-slate-500">Fuel Type</label>
                                    <select
                                        value={editingCar.fuelType}
                                        onChange={e => setEditingCar({ ...editingCar, fuelType: e.target.value })}
                                        className="mt-1 w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                                    >
                                        <option value="Gas">Gas</option>
                                        <option value="Diesel">Diesel</option>
                                        <option value="Petrol">Petrol</option>
                                        <option value="Electric">Electric</option>
                                        <option value="Hybrid">Hybrid</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold uppercase text-slate-500">Seats</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="15"
                                        required
                                        value={editingCar.seatingCapacity}
                                        onChange={e => setEditingCar({ ...editingCar, seatingCapacity: e.target.value })}
                                        className="mt-1 w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-semibold uppercase text-slate-500">Location</label>
                                <select
                                    value={editingCar.location}
                                    onChange={e => setEditingCar({ ...editingCar, location: e.target.value })}
                                    className="mt-1 w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                                >
                                    <option value="New York">New York</option>
                                    <option value="Los Angeles">Los Angeles</option>
                                    <option value="Houston">Houston</option>
                                    <option value="Chicago">Chicago</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-xs font-semibold uppercase text-slate-500">Description</label>
                                <textarea
                                    rows={3}
                                    required
                                    minLength={10}
                                    maxLength={1000}
                                    value={editingCar.description}
                                    onChange={e => setEditingCar({ ...editingCar, description: e.target.value })}
                                    className="mt-1 w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-slate-400 resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingCar(null)}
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