import React, { useState } from 'react';
import Title from "../../components/admin/Title.jsx";
import TabbedCarForm from "../../components/TabbedCarForm.jsx";
import { assets } from "../../assets/assets.js";
import { useAppContext } from "../../context/AppContext.jsx";
import { toast } from "react-hot-toast";

const INITIAL_CAR_STATE = {
    brand: '',
    model: '',
    year: '',
    pricePerDay: '',
    discountPercentage: 0,
    category: '',
    transmission: '',
    fuelType: '',
    seatingCapacity: '',
    location: '',
    description: '',
    features: [],
};

function AddCar() {
    const { axios, currency, fetchCars } = useAppContext();

    const [image, setImage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [car, setCar] = useState(INITIAL_CAR_STATE);
    const [activeTab, setActiveTab] = useState('general');

    const clearFieldError = (field) => {
        if (errors[field]) {
            setErrors(prev => {
                const updated = { ...prev };
                delete updated[field];
                return updated;
            });
        }
    };

    const handleChange = (field, value) => {
        setCar(prev => ({ ...prev, [field]: value }));
        clearFieldError(field);
    };

    const handleImageChange = (file) => {
        if (!file) return;
        setImage(file);
        clearFieldError('image');
    };

    const validateForm = () => {
        const newErrors = {};
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        const maxFileSize = 5 * 1024 * 1024;
        const maxAllowedYear = new Date().getFullYear() + 1;

        if (!image) {
            newErrors.image = "Vehicle photo is required.";
        } else if (!allowedTypes.includes(image.type.toLowerCase())) {
            newErrors.image = "Only JPG, PNG, and WEBP formats are allowed.";
        } else if (image.size > maxFileSize) {
            newErrors.image = "Image size cannot exceed 5MB.";
        }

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

        const yearNum = Number(car.year);
        if (!car.year) {
            newErrors.year = "Year is required.";
        } else if (yearNum < 1990 || yearNum > maxAllowedYear) {
            newErrors.year = `Year must be between 1990 and ${maxAllowedYear}.`;
        }

        const priceNum = Number(car.pricePerDay);
        if (!car.pricePerDay) {
            newErrors.pricePerDay = "Daily price is required.";
        } else if (priceNum < 1 || priceNum > 10000) {
            newErrors.pricePerDay = "Price must be between 1 and 10,000.";
        }

        const discountNum = Number(car.discountPercentage || 0);
        if (discountNum < 0 || discountNum > 90) {
            newErrors.discountPercentage = "Discount must be between 0% and 90%.";
        }

        if (!car.category) newErrors.category = "Please select a category.";
        if (!car.transmission) newErrors.transmission = "Please select a transmission type.";
        if (!car.fuelType) newErrors.fuelType = "Please select a fuel type.";
        if (!car.seatingCapacity) newErrors.seatingCapacity = "Please select seating capacity.";
        if (!car.location) newErrors.location = "Please select a location.";

        if (!car.description.trim()) {
            newErrors.description = "Description is required.";
        } else if (car.description.trim().length < 10 || car.description.trim().length > 1000) {
            newErrors.description = "Description must be between 10 and 1000 characters.";
        }

        setErrors(newErrors);

        const generalFields = ['image', 'brand', 'model', 'year', 'category', 'pricePerDay', 'discountPercentage'];
        const specsFields = ['transmission', 'fuelType', 'seatingCapacity', 'location', 'description'];
        if (generalFields.some(f => newErrors[f])) {
            setActiveTab('general');
        } else if (specsFields.some(f => newErrors[f])) {
            setActiveTab('specs');
        }

        return Object.keys(newErrors).length === 0;
    };

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        if (isLoading || !validateForm()) return;

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append('Image', image);
            formData.append('Brand', car.brand.trim());
            formData.append('Model', car.model.trim());
            formData.append('Year', Number(car.year));
            formData.append('PricePerDay', Number(car.pricePerDay));
            formData.append('DiscountPercentage', Number(car.discountPercentage || 0));
            formData.append('Category', car.category);
            formData.append('Transmission', car.transmission);
            formData.append('FuelType', car.fuelType);
            formData.append('SeatingCapacity', Number(car.seatingCapacity));
            formData.append('Location', car.location);
            formData.append('Description', car.description.trim());

            (car.features || []).forEach((feature) => {
                formData.append('Features', feature);
            });

            const { data } = await axios.post('/api/Admin/add-car', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (data.success || data.car || data.Car) {
                toast.success(data.message || data.Message || "Car added successfully!");
                await fetchCars();
                setImage(null);
                setErrors({});
                setCar(INITIAL_CAR_STATE);
                setActiveTab('general');
            } else {
                toast.error(data.message || data.Message || "Failed to add car");
            }
        } catch (error) {
            console.error(error);
            const validationErrors = error.response?.data?.errors;
            if (validationErrors) {
                const backendFieldErrors = {};
                Object.entries(validationErrors).forEach(([key, messages]) => {
                    const camelKey = key.charAt(0).toLowerCase() + key.slice(1);
                    backendFieldErrors[camelKey] = Array.isArray(messages) ? messages[0] : messages;
                });
                setErrors(prev => ({ ...prev, ...backendFieldErrors }));
            } else {
                toast.error(error.response?.data?.message || error.response?.data?.Message || "Error adding car");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const imageUploadSlot = (
        <div>
            <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4 p-3.5 sm:p-4 rounded-xl border border-dashed transition-colors ${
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
    );

    return (
        <div className="px-4 sm:px-6 py-6 sm:py-10 md:px-12 flex-1 w-full max-w-3xl mx-auto text-sm">
            <Title
                title={"Add New Car"}
                subTitle={"Add a new car with custom specifications and pricing."}
            />

            <form onSubmit={onSubmitHandler} noValidate className="mt-6 sm:mt-8 bg-white border border-slate-100 rounded-2xl p-4 sm:p-6 md:p-8 shadow-sm space-y-6">
                <TabbedCarForm
                    car={car}
                    onChange={handleChange}
                    errors={errors}
                    currency={currency}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    imageSlot={imageUploadSlot}
                />

                {/* Mobile-Friendly Footer Navigation / Submit */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        {activeTab !== 'general' && (
                            <button
                                type="button"
                                onClick={() => setActiveTab(activeTab === 'features' ? 'specs' : 'general')}
                                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer transition-colors"
                            >
                                ← Previous
                            </button>
                        )}
                        {activeTab !== 'features' && (
                            <button
                                type="button"
                                onClick={() => setActiveTab(activeTab === 'general' ? 'specs' : 'features')}
                                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer transition-colors"
                            >
                                Next →
                            </button>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2.5 bg-primary text-white rounded-xl font-semibold cursor-pointer shadow-sm hover:opacity-90 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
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