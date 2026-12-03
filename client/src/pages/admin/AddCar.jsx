import React, { useState } from 'react';
import Title from "../../components/admin/Title.jsx";
import { assets } from "../../assets/assets.js";
import { useAppContext } from "../../context/AppContext.jsx";
import { toast } from "react-hot-toast";

function AddCar() {
    const { axios, currency, fetchCars } = useAppContext();

    const [image, setImage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const [car, setCar] = useState({
        brand: '',
        model: '',
        year: '',
        pricePerDay: '',
        category: '',
        transmission: '',
        fuel_type: '',
        seating_capacity: '',
        location: '',
        description: '',
    });

    const handleChange = (field, value) => {
        setCar(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => {
                const updated = { ...prev };
                delete updated[field];
                return updated;
            });
        }
    };

    const handleImageChange = (file) => {
        if (!file) return;
        setImage(file);
        if (errors.image) {
            setErrors(prev => {
                const updated = { ...prev };
                delete updated.image;
                return updated;
            });
        }
    };

    const validateForm = () => {
        const newErrors = {};
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        const maxFileSize = 5 * 1024 * 1024; // 5MB

        // Slika
        if (!image) {
            newErrors.image = "Vehicle photo is required.";
        } else if (!allowedTypes.includes(image.type.toLowerCase())) {
            newErrors.image = "Only JPG, PNG, and WEBP formats are allowed.";
        } else if (image.size > maxFileSize) {
            newErrors.image = "Image size cannot exceed 5MB.";
        }

        // Brand & Model
        if (!car.brand.trim()) {
            newErrors.brand = "Brand is required.";
        } else if (car.brand.trim().length < 2 || car.brand.trim().length > 50) {
            newErrors.brand = "Brand must be between 2 and 50 characters.";
        }

        if (!car.model.trim()) {
            newErrors.model = "Model is required.";
        } else if (car.model.trim().length > 50) {
            newErrors.model = "Model cannot exceed 50 characters.";
        }

        // Year
        const yearNum = Number(car.year);
        if (!car.year) {
            newErrors.year = "Year is required.";
        } else if (yearNum < 1990 || yearNum > 2027) {
            newErrors.year = "Year must be between 1990 and 2027.";
        }

        // Daily Price
        const priceNum = Number(car.pricePerDay);
        if (!car.pricePerDay) {
            newErrors.pricePerDay = "Daily price is required.";
        } else if (priceNum < 1 || priceNum > 10000) {
            newErrors.pricePerDay = "Price must be between 1 and 10,000.";
        }

        // Dropdowns
        if (!car.category) {
            newErrors.category = "Please select a category.";
        }

        if (!car.transmission) {
            newErrors.transmission = "Please select a transmission type.";
        }

        if (!car.fuel_type) {
            newErrors.fuel_type = "Please select a fuel type.";
        }

        // Seating Capacity
        const seatsNum = Number(car.seating_capacity);
        if (!car.seating_capacity) {
            newErrors.seating_capacity = "Seating capacity is required.";
        } else if (seatsNum < 1 || seatsNum > 15) {
            newErrors.seating_capacity = "Seating capacity must be between 1 and 15.";
        }

        // Location
        if (!car.location) {
            newErrors.location = "Please select a location.";
        }

        // Description
        if (!car.description.trim()) {
            newErrors.description = "Description is required.";
        } else if (car.description.trim().length < 10 || car.description.trim().length > 1000) {
            newErrors.description = "Description must be between 10 and 1000 characters.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getInputClass = (fieldError, isSelect = false) =>
        `px-4 py-2.5 rounded-xl text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none transition-all duration-200 border ${
            isSelect ? 'cursor-pointer ' : ''
        }${
            fieldError
                ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                : 'border-slate-200 bg-slate-50/30 focus:border-slate-400'
        }`;

    const onSubmitHandler = async (e) => {
        e.preventDefault();

        if (isLoading) return;
        if (!validateForm()) return;

        setIsLoading(true);

        try {
            const formData = new FormData();
            formData.append('Image', image);
            formData.append('Brand', car.brand.trim());
            formData.append('Model', car.model.trim());
            formData.append('Year', Number(car.year));
            formData.append('PricePerDay', Number(car.pricePerDay));
            formData.append('Category', car.category);
            formData.append('Transmission', car.transmission);
            formData.append('FuelType', car.fuel_type);
            formData.append('SeatingCapacity', Number(car.seating_capacity));
            formData.append('Location', car.location);
            formData.append('Description', car.description.trim());

            const { data } = await axios.post('/api/Admin/add-car', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (data.success || data.car || data.Car) {
                toast.success(data.message || data.Message || "Car added successfully!");
                await fetchCars();

                setImage(null);
                setErrors({});
                setCar({
                    brand: '',
                    model: '',
                    year: '',
                    pricePerDay: '',
                    category: '',
                    transmission: '',
                    fuel_type: '',
                    seating_capacity: '',
                    location: '',
                    description: '',
                });
            } else {
                toast.error(data.message || data.Message || "Failed to add car");
            }
        } catch (error) {
            console.error(error);
            const validationErrors = error.response?.data?.errors;
            if (validationErrors) {
                // Mapiranje grešaka sa .NET backenda direktno ispod odgovarajućih polja
                const backendFieldErrors = {};
                const fieldMap = {
                    Image: 'image',
                    Brand: 'brand',
                    Model: 'model',
                    Year: 'year',
                    PricePerDay: 'pricePerDay',
                    Category: 'category',
                    Transmission: 'transmission',
                    FuelType: 'fuel_type',
                    SeatingCapacity: 'seating_capacity',
                    Location: 'location',
                    Description: 'description',
                };

                Object.entries(validationErrors).forEach(([key, messages]) => {
                    const mappedKey = fieldMap[key] || key.toLowerCase();
                    backendFieldErrors[mappedKey] = Array.isArray(messages) ? messages[0] : messages;
                });

                setErrors(prev => ({ ...prev, ...backendFieldErrors }));
            } else {
                toast.error(error.response?.data?.message || error.response?.data?.Message || "Error adding car");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="px-6 py-10 md:px-12 flex-1 max-w-5xl mx-auto text-sm">
            <Title
                title={"Add New Car"}
                subTitle={"Add a new car with custom specifications and pricing."}
            />

            <form onSubmit={onSubmitHandler} noValidate className="mt-8 bg-white border border-slate-100 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
                {/* Upload slike */}
                <div>
                    <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl border border-dashed transition-colors ${
                        errors.image
                            ? 'border-rose-400 bg-rose-50/20'
                            : 'border-slate-200 bg-slate-50/60'
                    }`}>
                        <label htmlFor="car-image" className="cursor-pointer shrink-0">
                            <div className={`size-20 rounded-xl overflow-hidden border bg-white flex items-center justify-center transition-colors ${
                                errors.image ? 'border-rose-300' : 'border-slate-200 hover:border-slate-300'
                            }`}>
                                <img
                                    src={image ? URL.createObjectURL(image) : assets.upload_icon}
                                    alt="car preview"
                                    className={image ? "w-full h-full object-cover" : "w-6 h-6 opacity-40"}
                                />
                            </div>
                            <input
                                type="file"
                                id="car-image"
                                accept="image/jpeg,image/png,image/webp"
                                hidden
                                onChange={(e) => handleImageChange(e.target.files[0])}
                            />
                        </label>
                        <div>
                            <p className="font-semibold text-slate-800">Upload vehicle photo</p>
                            <p className="text-xs text-slate-400 mt-0.5">Recommended format: JPG, PNG or WEBP (Max 5MB)</p>
                        </div>
                    </div>
                    {errors.image && <p className="text-xs text-rose-500 font-medium mt-1.5">{errors.image}</p>}
                </div>

                {/* Brand & Model */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Brand</label>
                        <input
                            type="text"
                            placeholder="e.g. Mercedes, Audi, BMW..."
                            className={getInputClass(errors.brand)}
                            value={car.brand}
                            onChange={e => handleChange('brand', e.target.value)}
                        />
                        {errors.brand && <p className="text-xs text-rose-500 font-medium">{errors.brand}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Model</label>
                        <input
                            type="text"
                            placeholder="e.g. G-Class, A4, M8..."
                            className={getInputClass(errors.model)}
                            value={car.model}
                            onChange={e => handleChange('model', e.target.value)}
                        />
                        {errors.model && <p className="text-xs text-rose-500 font-medium">{errors.model}</p>}
                    </div>
                </div>

                {/* Year, Price & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Year</label>
                        <input
                            type="number"
                            placeholder="2026"
                            className={getInputClass(errors.year)}
                            value={car.year}
                            onChange={e => handleChange('year', e.target.value)}
                        />
                        {errors.year && <p className="text-xs text-rose-500 font-medium">{errors.year}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Daily Price ({currency})</label>
                        <input
                            type="number"
                            placeholder="199"
                            className={getInputClass(errors.pricePerDay)}
                            value={car.pricePerDay}
                            onChange={e => handleChange('pricePerDay', e.target.value)}
                        />
                        {errors.pricePerDay && <p className="text-xs text-rose-500 font-medium">{errors.pricePerDay}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Category</label>
                        <select
                            onChange={e => handleChange('category', e.target.value)}
                            value={car.category}
                            className={getInputClass(errors.category, true)}
                        >
                            <option value="">Select a Category</option>
                            <option value="Sedan">Sedan</option>
                            <option value="SUV">SUV</option>
                            <option value="Van">Van</option>
                        </select>
                        {errors.category && <p className="text-xs text-rose-500 font-medium">{errors.category}</p>}
                    </div>
                </div>

                {/* Transmission, Fuel Type & Seating Capacity */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Transmission</label>
                        <select
                            onChange={e => handleChange('transmission', e.target.value)}
                            value={car.transmission}
                            className={getInputClass(errors.transmission, true)}
                        >
                            <option value="">Select Transmission</option>
                            <option value="Automatic">Automatic</option>
                            <option value="Manual">Manual</option>
                            <option value="Semi-automatic">Semi-automatic</option>
                        </select>
                        {errors.transmission && <p className="text-xs text-rose-500 font-medium">{errors.transmission}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Fuel Type</label>
                        <select
                            onChange={e => handleChange('fuel_type', e.target.value)}
                            value={car.fuel_type}
                            className={getInputClass(errors.fuel_type, true)}
                        >
                            <option value="">Select Fuel Type</option>
                            <option value="Gas">Gas</option>
                            <option value="Diesel">Diesel</option>
                            <option value="Petrol">Petrol</option>
                            <option value="Electric">Electric</option>
                            <option value="Hybrid">Hybrid</option>
                        </select>
                        {errors.fuel_type && <p className="text-xs text-rose-500 font-medium">{errors.fuel_type}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Seating Capacity</label>
                        <input
                            type="number"
                            placeholder="5"
                            className={getInputClass(errors.seating_capacity)}
                            value={car.seating_capacity}
                            onChange={e => handleChange('seating_capacity', e.target.value)}
                        />
                        {errors.seating_capacity && <p className="text-xs text-rose-500 font-medium">{errors.seating_capacity}</p>}
                    </div>
                </div>

                {/* Location */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Location</label>
                    <select
                        onChange={e => handleChange('location', e.target.value)}
                        value={car.location}
                        className={getInputClass(errors.location, true)}
                    >
                        <option value="">Select Location</option>
                        <option value="New York">New York</option>
                        <option value="Los Angeles">Los Angeles</option>
                        <option value="Houston">Houston</option>
                        <option value="Chicago">Chicago</option>
                    </select>
                    {errors.location && <p className="text-xs text-rose-500 font-medium">{errors.location}</p>}
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Description</label>
                    <textarea
                        rows={4}
                        placeholder="Add key features, condition, or special rental rules..."
                        className={`${getInputClass(errors.description)} resize-none`}
                        value={car.description}
                        onChange={e => handleChange('description', e.target.value)}
                    />
                    {errors.description && <p className="text-xs text-rose-500 font-medium">{errors.description}</p>}
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold cursor-pointer shadow-sm hover:opacity-90 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <img src={assets.tick_icon} alt="" className="w-4 h-4 brightness-0 invert" />
                        {isLoading ? "Listing Car..." : "List Your Car"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddCar;