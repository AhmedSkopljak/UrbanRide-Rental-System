import React, { useEffect, useMemo, useState } from 'react';
import Title from "../../components/admin/Title.jsx";
import Pagination from "../../components/Pagination.jsx";
import { useAppContext } from "../../context/AppContext.jsx";
import { getCarPricing } from "../../utils/pricing.js";
import { toast } from "react-hot-toast";
import {
    BRAND_LIST,
    CAR_BRANDS_MODELS,
    CATEGORY_OPTIONS,
    FUEL_OPTIONS,
    LOCATION_OPTIONS,
    SEATING_OPTIONS,
    TRANSMISSION_OPTIONS
} from "../../components/constants/CarOptions.jsx";

const ITEMS_PER_PAGE = 8;

const FEATURE_OPTIONS = [
    'GPS Navigation',
    '360° Camera System',
    'Rear Parking Camera',
    'Apple CarPlay & Android Auto',
    'Bluetooth & USB',
    'Heated Seats',
    'Leather Interior',
    'Panoramic Sunroof',
    'Adaptive Cruise Control',
    'Keyless Entry & Start',
    'Premium Sound System',
    'All-Wheel Drive (AWD)',
    'Parking Sensors',
    'Full Insurance Coverage',
];

function ManageCars() {
    const { currency, axios, isAdmin, fetchCars: refreshGlobalCars } = useAppContext();
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    // State for Edit modal
    const [editingCar, setEditingCar] = useState(null);
    const [activeTab, setActiveTab] = useState('general'); // 'general' | 'specs' | 'features'
    const [newImageFile, setNewImageFile] = useState(null);
    const [newImagePreview, setNewImagePreview] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);

    // Custom brand/model/feature states for modal
    const [isCustomBrand, setIsCustomBrand] = useState(false);
    const [isCustomModel, setIsCustomModel] = useState(false);
    const [customFeature, setCustomFeature] = useState('');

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

    useEffect(() => {
        return () => {
            if (newImagePreview) {
                URL.revokeObjectURL(newImagePreview);
            }
        };
    }, [newImagePreview]);

    useEffect(() => {
        if (!editingCar) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') closeEditModal();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [editingCar]);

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

    const openEditModal = (car) => {
        setNewImageFile(null);
        setNewImagePreview(null);
        setCustomFeature('');
        setActiveTab('general');

        const brandInList = BRAND_LIST.includes(car.brand);
        setIsCustomBrand(!brandInList);
        const modelsForBrand = brandInList ? (CAR_BRANDS_MODELS[car.brand] || []) : [];
        setIsCustomModel(!brandInList || !modelsForBrand.includes(car.model));

        setEditingCar({
            ...car,
            fuelType: car.fuelType || car.fuel_type || 'Petrol',
            seatingCapacity: Number(car.seatingCapacity ?? car.seating_capacity ?? 5),
            discountPercentage: Number(car.discountPercentage ?? car.DiscountPercentage ?? 0),
            features: Array.isArray(car.features) ? car.features : [],
        });
    };

    const closeEditModal = () => {
        setEditingCar(null);
        setNewImageFile(null);
        setNewImagePreview(null);
    };

    const updateField = (field, value) => {
        setEditingCar(prev => ({ ...prev, [field]: value }));
    };

    const handleBrandSelect = (value) => {
        if (value === '__OTHER__') {
            setIsCustomBrand(true);
            setIsCustomModel(true);
            updateField('brand', '');
            updateField('model', '');
        } else {
            setIsCustomBrand(false);
            setIsCustomModel(false);
            updateField('brand', value);
            updateField('model', '');
        }
    };

    const handleModelSelect = (value) => {
        if (value === '__OTHER__') {
            setIsCustomModel(true);
            updateField('model', '');
        } else {
            setIsCustomModel(false);
            updateField('model', value);
        }
    };

    const toggleFeature = (feature) => {
        const current = editingCar.features || [];
        const exists = current.includes(feature);
        updateField(
            'features',
            exists ? current.filter((item) => item !== feature) : [...current, feature]
        );
    };

    const handleAddCustomFeature = () => {
        const trimmed = customFeature.trim().replace(/,/g, '');
        if (!trimmed) return;
        const current = editingCar.features || [];
        if (!current.some((f) => f.toLowerCase() === trimmed.toLowerCase())) {
            updateField('features', [...current, trimmed]);
        }
        setCustomFeature('');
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

            (editingCar.features || []).forEach((feature) => {
                formData.append('features', feature);
            });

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

    const inputClass =
        "w-full px-4 py-2.5 rounded-xl text-slate-800 placeholder-slate-400 border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-slate-400 focus:outline-none transition-all duration-150";

    const availableModels = editingCar && !isCustomBrand && editingCar.brand
        ? (CAR_BRANDS_MODELS[editingCar.brand] || [])
        : [];

    const selectedFeatures = editingCar?.features || [];
    const allFeatureOptions = [
        ...FEATURE_OPTIONS,
        ...selectedFeatures.filter((f) => !FEATURE_OPTIONS.includes(f))
    ];

    const basePrice = Number(editingCar?.pricePerDay || 0);
    const discountPct = Number(editingCar?.discountPercentage || 0);
    const promoDailyPrice = discountPct > 0 && discountPct <= 90 && basePrice > 0
        ? ((basePrice * (100 - discountPct)) / 100).toFixed(2)
        : null;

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

                                                <button
                                                    onClick={() => openEditModal(car)}
                                                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors duration-200 cursor-pointer"
                                                    title="Edit car"
                                                >
                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>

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

            {/* Tabbed Edit Car Modal */}
            {editingCar && (
                <div
                    onClick={closeEditModal}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 sm:p-6"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden"
                    >
                        {/* Header */}
                        <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-slate-100 shrink-0">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">
                                        Edit {editingCar.brand} {editingCar.model}
                                    </h2>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        Switch tabs to update basic info, specifications, or equipment
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    className="size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                    aria-label="Close modal"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Clean Navigation Tabs */}
                            <div className="flex gap-2 mt-5 p-1 bg-slate-100/80 rounded-xl">
                                {[
                                    { id: 'general', label: 'General & Pricing' },
                                    { id: 'specs', label: 'Specs & Description' },
                                    { id: 'features', label: `Features (${selectedFeatures.length})` },
                                ].map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                            activeTab === tab.id
                                                ? 'bg-white text-slate-900 shadow-xs'
                                                : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Body */}
                        <form id="edit-car-form" onSubmit={handleUpdateCar} className="p-6 sm:p-8 overflow-y-auto flex-1">
                            {/* TAB 1: GENERAL & PRICING */}
                            {activeTab === 'general' && (
                                <div className="space-y-6">
                                    {/* Photo */}
                                    <div className="flex items-center gap-4 p-4 bg-slate-50/70 border border-slate-100 rounded-xl">
                                        <div className="w-28 h-18 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0">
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
                                            <p className="text-xs text-slate-400 truncate mt-0.5">
                                                {newImageFile ? newImageFile.name : 'Keep current photo or upload a new one'}
                                            </p>
                                            <div className="flex items-center gap-2 mt-2.5">
                                                <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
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
                                                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                                    >
                                                        Undo
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Brand & Model */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="flex flex-col gap-1.5">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Brand</label>
                                                {isCustomBrand && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleBrandSelect('')}
                                                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                                                    >
                                                        Back to list
                                                    </button>
                                                )}
                                            </div>
                                            {isCustomBrand ? (
                                                <input
                                                    type="text"
                                                    className={inputClass}
                                                    value={editingCar.brand}
                                                    onChange={e => updateField('brand', e.target.value)}
                                                />
                                            ) : (
                                                <select
                                                    value={editingCar.brand}
                                                    onChange={e => handleBrandSelect(e.target.value)}
                                                    className={`${inputClass} cursor-pointer`}
                                                >
                                                    <option value="">Select Brand</option>
                                                    {BRAND_LIST.map((b) => (
                                                        <option key={b} value={b}>{b}</option>
                                                    ))}
                                                    <option value="__OTHER__">+ Other (Custom brand)</option>
                                                </select>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Model</label>
                                                {isCustomModel && !isCustomBrand && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleModelSelect('')}
                                                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                                                    >
                                                        Back to list
                                                    </button>
                                                )}
                                            </div>
                                            {isCustomModel ? (
                                                <input
                                                    type="text"
                                                    className={inputClass}
                                                    value={editingCar.model}
                                                    onChange={e => updateField('model', e.target.value)}
                                                />
                                            ) : (
                                                <select
                                                    value={editingCar.model}
                                                    disabled={!editingCar.brand}
                                                    onChange={e => handleModelSelect(e.target.value)}
                                                    className={`${inputClass} cursor-pointer disabled:opacity-50`}
                                                >
                                                    <option value="">Select Model</option>
                                                    {availableModels.map((m) => (
                                                        <option key={m} value={m}>{m}</option>
                                                    ))}
                                                    {editingCar.brand && <option value="__OTHER__">+ Other (Custom model)</option>}
                                                </select>
                                            )}
                                        </div>
                                    </div>

                                    {/* Year & Category */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Year</label>
                                            <input
                                                type="number"
                                                className={inputClass}
                                                value={editingCar.year}
                                                onChange={e => updateField('year', e.target.value)}
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Category</label>
                                            <select
                                                value={editingCar.category}
                                                onChange={e => updateField('category', e.target.value)}
                                                className={`${inputClass} cursor-pointer`}
                                            >
                                                <option value="">Select Category</option>
                                                {!CATEGORY_OPTIONS.includes(editingCar.category) && editingCar.category && (
                                                    <option value={editingCar.category}>{editingCar.category}</option>
                                                )}
                                                {CATEGORY_OPTIONS.map((cat) => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Price & Discount */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                Daily Price ({currency})
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                className={inputClass}
                                                value={editingCar.pricePerDay}
                                                onChange={e => updateField('pricePerDay', e.target.value)}
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                Discount (%)
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="90"
                                                className={inputClass}
                                                value={editingCar.discountPercentage ?? 0}
                                                onChange={e => updateField('discountPercentage', e.target.value)}
                                            />
                                            {promoDailyPrice && (
                                                <p className="text-xs font-semibold text-emerald-600">
                                                    Promo rate: {currency}{promoDailyPrice} / day
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: SPECS & DESCRIPTION */}
                            {activeTab === 'specs' && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Transmission</label>
                                            <select
                                                value={editingCar.transmission}
                                                onChange={e => updateField('transmission', e.target.value)}
                                                className={`${inputClass} cursor-pointer`}
                                            >
                                                {TRANSMISSION_OPTIONS.map((tr) => (
                                                    <option key={tr} value={tr}>{tr}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Fuel Type</label>
                                            <select
                                                value={editingCar.fuelType}
                                                onChange={e => updateField('fuelType', e.target.value)}
                                                className={`${inputClass} cursor-pointer`}
                                            >
                                                {FUEL_OPTIONS.map((fuel) => (
                                                    <option key={fuel} value={fuel}>{fuel}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Seating Capacity</label>
                                            <select
                                                value={editingCar.seatingCapacity}
                                                onChange={e => updateField('seatingCapacity', e.target.value)}
                                                className={`${inputClass} cursor-pointer`}
                                            >
                                                {SEATING_OPTIONS.map((seats) => (
                                                    <option key={seats} value={seats}>{seats} Seats</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Location</label>
                                            <select
                                                value={editingCar.location}
                                                onChange={e => updateField('location', e.target.value)}
                                                className={`${inputClass} cursor-pointer`}
                                            >
                                                {!LOCATION_OPTIONS.includes(editingCar.location) && editingCar.location && (
                                                    <option value={editingCar.location}>{editingCar.location}</option>
                                                )}
                                                {LOCATION_OPTIONS.map((city) => (
                                                    <option key={city} value={city}>{city}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Description</label>
                                        <textarea
                                            rows={5}
                                            placeholder="Describe condition, driving experience, or special rules..."
                                            className={`${inputClass} resize-none`}
                                            value={editingCar.description}
                                            onChange={e => updateField('description', e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* TAB 3: FEATURES & AMENITIES */}
                            {activeTab === 'features' && (
                                <div className="space-y-5">
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs font-medium text-slate-500">
                                            Select all features included with this vehicle
                                        </p>
                                        {selectedFeatures.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => updateField('features', [])}
                                                className="text-xs font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                                            >
                                                Clear all
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        {allFeatureOptions.map((feature) => {
                                            const checked = selectedFeatures.includes(feature);
                                            return (
                                                <label
                                                    key={feature}
                                                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer select-none transition-all ${
                                                        checked
                                                            ? 'border-slate-900 bg-slate-900 text-white'
                                                            : 'border-slate-200 bg-slate-50/40 text-slate-600 hover:border-slate-300 hover:bg-white'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => toggleFeature(feature)}
                                                        className="sr-only"
                                                    />
                                                    <span
                                                        className={`flex items-center justify-center size-4 rounded border shrink-0 ${
                                                            checked
                                                                ? 'bg-white border-white text-slate-900'
                                                                : 'border-slate-300 bg-white'
                                                        }`}
                                                    >
                                                        {checked && (
                                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        )}
                                                    </span>
                                                    <span>{feature}</span>
                                                </label>
                                            );
                                        })}
                                    </div>

                                    <div className="flex gap-2 pt-2">
                                        <input
                                            type="text"
                                            placeholder="Add custom feature (e.g. Akrapovič Exhaust)..."
                                            value={customFeature}
                                            onChange={(e) => setCustomFeature(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleAddCustomFeature();
                                                }
                                            }}
                                            className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50/40 text-slate-800 placeholder-slate-400 focus:bg-white focus:border-slate-400 focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddCustomFeature}
                                            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition-colors shrink-0"
                                        >
                                            + Add
                                        </button>
                                    </div>
                                </div>
                            )}
                        </form>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 px-6 sm:px-8 py-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
                            <button
                                type="button"
                                onClick={closeEditModal}
                                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="edit-car-form"
                                disabled={isUpdating}
                                className="px-6 py-2.5 rounded-xl bg-primary text-white font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                            >
                                {isUpdating ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageCars;