import React, { useState, useEffect } from 'react';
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

const MAX_GALLERY_IMAGES = 4;

function AddCar() {
    const { axios, currency, fetchCars } = useAppContext();

    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [galleryImages, setGalleryImages] = useState([]);
    const [galleryPreviews, setGalleryPreviews] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [car, setCar] = useState(INITIAL_CAR_STATE);
    const [activeTab, setActiveTab] = useState('general');

    // Safe object URL lifecycle for main image
    useEffect(() => {
        if (!image) {
            setImagePreview(null);
            return;
        }
        const url = URL.createObjectURL(image);
        setImagePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);

    // Safe object URL lifecycle for gallery images
    useEffect(() => {
        if (!galleryImages.length) {
            setGalleryPreviews([]);
            return;
        }
        const urls = galleryImages.map((file) => URL.createObjectURL(file));
        setGalleryPreviews(urls);
        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [galleryImages]);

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

    const handleGalleryChange = (fileList) => {
        const files = Array.from(fileList || []);
        if (!files.length) return;

        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        const maxFileSize = 5 * 1024 * 1024;
        const remaining = MAX_GALLERY_IMAGES - galleryImages.length;

        if (remaining <= 0) {
            toast.error(`You can upload up to ${MAX_GALLERY_IMAGES} additional gallery images.`);
            return;
        }

        const validFiles = [];
        for (const file of files) {
            if (!allowedTypes.includes(file.type.toLowerCase())) {
                toast.error(`"${file.name}" must be JPG, PNG, or WEBP.`);
                continue;
            }
            if (file.size > maxFileSize) {
                toast.error(`"${file.name}" exceeds the 5MB limit.`);
                continue;
            }
            validFiles.push(file);
        }

        if (validFiles.length > remaining) {
            toast(`Only the first ${remaining} image(s) were added (max ${MAX_GALLERY_IMAGES}).`, { icon: "ℹ️" });
        }

        if (validFiles.length > 0) {
            setGalleryImages(prev => [...prev, ...validFiles.slice(0, remaining)]);
            clearFieldError('galleryImages');
        }
    };

    const removeGalleryImage = (indexToRemove) => {
        setGalleryImages(prev => prev.filter((_, idx) => idx !== indexToRemove));
        clearFieldError('galleryImages');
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

        if (galleryImages.length > MAX_GALLERY_IMAGES) {
            newErrors.galleryImages = `You can upload up to ${MAX_GALLERY_IMAGES} additional gallery images.`;
        } else {
            for (const file of galleryImages) {
                if (!allowedTypes.includes(file.type.toLowerCase())) {
                    newErrors.galleryImages = "Gallery images must be JPG, PNG, or WEBP.";
                    break;
                }
                if (file.size > maxFileSize) {
                    newErrors.galleryImages = "Each gallery image must be 5MB or less.";
                    break;
                }
            }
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

        const generalFields = ['image', 'galleryImages', 'brand', 'model', 'year', 'category', 'pricePerDay', 'discountPercentage'];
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

            galleryImages.forEach((file) => {
                formData.append('GalleryImages', file);
            });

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
                setGalleryImages([]);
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
        <div className="space-y-4">
            {/* Main Cover Photo */}
            <div>
                <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4 p-3.5 sm:p-4 rounded-xl border border-dashed transition-colors ${
                    errors.image
                        ? 'border-rose-400 bg-rose-50/20'
                        : 'border-slate-200 bg-slate-50/60'
                }`}>
                    <label htmlFor="car-image" className="cursor-pointer shrink-0">
                        <div className={`size-20 rounded-xl overflow-hidden border bg-white flex items-center justify-center transition-colors ${
                            errors.image ? 'border-rose-300' : 'border-slate-200 hover:border-primary/50'
                        }`}>
                            <img
                                src={imagePreview || assets.upload_icon}
                                alt="car preview"
                                className={imagePreview ? "w-full h-full object-cover" : "w-6 h-6 opacity-40"}
                            />
                        </div>
                        <input
                            type="file"
                            id="car-image"
                            accept="image/jpeg,image/png,image/webp"
                            hidden
                            onChange={(e) => handleImageChange(e.target.files?.[0])}
                        />
                    </label>
                    <div>
                        <p className="font-semibold text-slate-800">Main cover photo <span className="text-rose-500">*</span></p>
                        <p className="text-xs text-slate-500 mt-0.5">Shown on vehicle cards and as the primary photo. JPG, PNG or WEBP (Max 5MB).</p>
                    </div>
                </div>
                {errors.image && <p className="text-xs text-rose-500 font-medium mt-1.5">{errors.image}</p>}
            </div>

            {/* Optional Gallery Photos */}
            <div>
                <div className={`p-3.5 sm:p-4 rounded-xl border border-dashed transition-colors ${
                    errors.galleryImages
                        ? 'border-rose-400 bg-rose-50/20'
                        : 'border-slate-200 bg-slate-50/40'
                }`}>
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <div>
                            <p className="text-xs font-semibold text-slate-800">
                                Additional gallery photos <span className="text-slate-400 font-normal">(optional)</span>
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                                Add different angles or interior shots ({galleryImages.length}/{MAX_GALLERY_IMAGES}).
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {galleryPreviews.map((url, idx) => (
                            <div
                                key={`${url}-${idx}`}
                                className="relative size-16 sm:size-20 rounded-xl overflow-hidden border border-slate-200 bg-white group"
                            >
                                <img
                                    src={url}
                                    alt={`Gallery ${idx + 1}`}
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeGalleryImage(idx)}
                                    aria-label="Remove image"
                                    className="absolute top-1 right-1 size-5 rounded-full bg-slate-900/75 hover:bg-rose-600 text-white text-[11px] flex items-center justify-center cursor-pointer transition-colors"
                                >
                                    ×
                                </button>
                            </div>
                        ))}

                        {galleryImages.length < MAX_GALLERY_IMAGES && (
                            <label
                                htmlFor="car-gallery-images"
                                className="size-16 sm:size-20 rounded-xl border border-dashed border-slate-300 hover:border-primary bg-white hover:bg-primary/5 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors text-slate-500 hover:text-primary"
                            >
                                <span className="text-lg leading-none">+</span>
                                <span className="text-[10px] font-medium">Add</span>
                                <input
                                    type="file"
                                    id="car-gallery-images"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    hidden
                                    onChange={(e) => {
                                        handleGalleryChange(e.target.files);
                                        e.target.value = '';
                                    }}
                                />
                            </label>
                        )}
                    </div>
                </div>
                {errors.galleryImages && <p className="text-xs text-rose-500 font-medium mt-1.5">{errors.galleryImages}</p>}
            </div>
        </div>
    );

    return (
        <div className="px-4 sm:px-6 md:px-10 py-8 md:py-10 flex-1 w-full max-w-3xl mx-auto text-sm">
            <Title
                title="Add New Car"
                subTitle="Add a new car with custom specifications and pricing."
            />

            <form
                onSubmit={onSubmitHandler}
                noValidate
                className="mt-6 sm:mt-8 bg-white border border-slate-200/80 rounded-xl p-4 sm:p-6 md:p-8 space-y-6"
            >
                <TabbedCarForm
                    car={car}
                    onChange={handleChange}
                    errors={errors}
                    currency={currency}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    imageSlot={imageUploadSlot}
                />

                {/* Footer Navigation / Submit */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        {activeTab !== 'general' && (
                            <button
                                type="button"
                                onClick={() => setActiveTab(activeTab === 'features' ? 'specs' : 'general')}
                                className="flex-1 sm:flex-initial px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 cursor-pointer transition-colors"
                            >
                                ← Previous
                            </button>
                        )}
                        {activeTab !== 'features' && (
                            <button
                                type="button"
                                onClick={() => setActiveTab(activeTab === 'general' ? 'specs' : 'features')}
                                className="flex-1 sm:flex-initial px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer transition-colors"
                            >
                                Next →
                            </button>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dull text-white rounded-lg font-semibold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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